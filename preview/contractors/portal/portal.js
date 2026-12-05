/* Customer portal demo engine. One codebase, six brand skins (see portal.css).
   Static, no libraries. State lives in sessionStorage per brand and is cleared when the tab closes. */
(function () {
  'use strict';

  var qs = new URLSearchParams(location.search);
  var C = window.WD_CONCEPT((qs.get('c') || 'halden-rowe').toLowerCase());
  var slug = C.slug;
  var D = window.WD_PORTAL[slug];
  var KEY = 'wdportal:' + slug;
  var app = document.getElementById('app');
  var layer = document.getElementById('layer');
  var toastEl = document.getElementById('toast');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SITE = '../viewer.html?c=' + slug + '&v=site';
  var DEMO_LINE = 'Demo portal · sample data · resets when you close the tab';

  /* ── state ── */
  var mem = null;
  function blank() { return { in: false, props: {}, msgs: [], appts: {} }; }
  function load() {
    try { var s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return Object.assign(blank(), s); } catch (e) { /* storage blocked: fall back to memory */ }
    return mem || blank();
  }
  function save() { mem = S; try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* memory only */ } }
  var S = load();
  var pendingAck = false;

  /* ── helpers ── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function day(off) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return d; }
  var thisYear = new Date().getFullYear();
  function fShort(off) { var d = day(off); return d.toLocaleDateString('en-US', d.getFullYear() === thisYear ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }); }
  function fLong(off) { return day(off).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
  function fInline(off) {
    if (off === 0) return 'today'; if (off === 1) return 'tomorrow'; if (off === -1) return 'yesterday';
    var d = day(off);
    return d.toLocaleDateString('en-US', d.getFullYear() === thisYear ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function fRel(off) {
    if (off === 0) return 'Today'; if (off === 1) return 'Tomorrow'; if (off === -1) return 'Yesterday';
    if (off > 1 && off < 14) return 'In ' + off + ' days';
    if (off < -1 && off > -14) return (-off) + ' days ago';
    if (off >= 14 && off < 70) return 'In ' + Math.round(off / 7) + ' weeks';
    if (off >= 70) return 'In ' + Math.round(off / 30.4) + ' months';
    return fShort(off);
  }
  function fTime(t) { var p = t.split(':'), h = +p[0], m = p[1]; return ((h + 11) % 12 + 1) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function fStamp(iso) { var d = new Date(iso); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  function fill(s) { return String(s).replace(/\{d:(-?\d+)\}/g, function (_, n) { return fInline(+n); }); }
  function val(v) { return (v && typeof v === 'object' && 'd' in v) ? fShort(v.d) : fill(v); }
  function money(n) {
    var neg = n < 0; n = Math.abs(n);
    var s = n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return (neg ? '−' : '') + '$' + s;
  }
  function num(n) { return n.toLocaleString('en-US'); }

  var I = {
    home: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5.5h-5V20H4z"/>',
    timeline: '<path d="M7 4v16M7 6h10M7 12h7M7 18h10"/><circle cx="7" cy="6" r="1.4"/><circle cx="7" cy="12" r="1.4"/><circle cx="7" cy="18" r="1.4"/>',
    photos: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/>',
    proposals: '<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4M9.5 14.5l2 2 3.5-4"/>',
    messages: '<path d="M4 5.5h16v11h-9l-4.5 3.5v-3.5H4z"/>',
    appointments: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    documents: '<path d="M3.5 7V19h17V8.5h-8.5L10 6H3.5z"/>',
    payments: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M3.5 10.5h17M7 15h4"/>',
    more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3c0 1-1 2-2 2C10.5 19.5 4.500 13.5 4.5 5.500c0-1 1-2 2-2z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    left: '<path d="M14.5 5.500 8 12l6.5 6.5"/>',
    right: '<path d="M9.500 5.500 16 12l-6.500 6.5"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M12 12.500v5M9.500 15h5"/>',
    print: '<path d="M7 9V4h10v5M7 17H4.500V9.500h15V17H17M7 14h10v6H7z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4.500 4.500"/>',
    out: '<path d="M10 4.500H5v15h5M14 8l4 4-4 4M18 12H9.500"/>',
    site: '<path d="M10 6H5v13h13v-5M13 4.500h6.500V11M19 5l-8 8"/>',
    reset: '<path d="M5 12a7 7 0 1 0 2.500-5.400M5 4.500v4.500h4.500"/>'
  };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }

  function wordmark() {
    var n = slug === 'halden-rowe' ? 'Halden <i>&amp;</i> Rowe' : esc(C.name);
    return '<span class="wm-name">' + n + '</span><span class="wm-sub">Customer portal</span>';
  }

  var NAV = [
    ['home', 'Home', 'home'], ['timeline', 'Timeline', 'timeline'], ['photos', 'Photos', 'photos'], ['proposals', 'Proposals', 'proposals'],
    ['messages', 'Messages', 'messages'], ['appointments', 'Appointments', 'appointments'], ['documents', 'Documents', 'documents'], ['payments', 'Payments', 'payments']
  ];
  var TABS = ['home', 'timeline', 'photos', 'messages'];

  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ── layers: dialogs, sheets, lightbox (focus trap, Esc, focus restore) ── */
  var openLayerState = null, lastTrigger = null;
  function closeLayer() {
    if (!openLayerState) return;
    var st = openLayerState; openLayerState = null;
    document.removeEventListener('keydown', st.onKey, true);
    st.node.remove(); document.body.classList.remove('locked');
    app.removeAttribute('inert');
    if (st.onClose) st.onClose();
    if (st.prev && document.contains(st.prev) && st.prev.focus) st.prev.focus();
  }
  function focusables(n) { return Array.prototype.filter.call(n.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea,select,[tabindex="0"]'), function (x) { return x.offsetParent !== null; }); }
  function openLayer(html, o) {
    o = o || {};
    closeLayer();
    var node = el(html), prev = document.activeElement;
    /* Safari does not focus a button on click, so fall back to the element that was activated */
    if (lastTrigger && document.contains(lastTrigger)) prev = lastTrigger;
    lastTrigger = null;
    layer.appendChild(node); document.body.classList.add('locked'); app.setAttribute('inert', '');
    var st = { node: node, prev: prev, onClose: o.onClose };
    st.onKey = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeLayer(); return; }
      if (o.onKey && o.onKey(e)) return;
      if (e.key === 'Tab') {
        var f = focusables(node); if (!f.length) { e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !node.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !node.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', st.onKey, true);
    node.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeLayer(); });
    openLayerState = st;
    var target = node.querySelector('[data-autofocus]') || node.querySelector('[role="dialog"]');
    if (target) target.focus({ preventScroll: true });
    return node;
  }
  function dialog(o) {
    return openLayer('<div class="dlg-wrap ' + (o.cls || '') + '"><div class="dlg-scrim" data-close></div>' +
      '<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title" tabindex="-1">' +
      '<header class="dlg-head"><h2 id="dlg-title">' + esc(o.title) + '</h2><button type="button" class="icon-btn" data-close aria-label="Close">' + ic('close') + '</button></header>' +
      '<div class="dlg-body">' + o.body + '</div>' + (o.foot ? '<footer class="dlg-foot">' + o.foot + '</footer>' : '') + '</div></div>', o);
  }
  function dialogDone(node, title, text, btn) {
    node.querySelector('.dlg-body').innerHTML = '<div class="done"><span class="done-mark">' + ic('check') + '</span><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div>';
    var foot = node.querySelector('.dlg-foot');
    foot.innerHTML = '<button type="button" class="btn btn-primary" data-close data-autofocus>' + esc(btn || 'Done') + '</button>';
    node.querySelector('#dlg-title').textContent = title;
    foot.querySelector('button').focus();
  }
  function busy(btn, label) { btn.disabled = true; btn.classList.add('is-busy'); btn.dataset.label = btn.textContent; btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + esc(label); }
  function fieldError(input, msg) {
    var err = input.parentNode.querySelector('.err');
    if (msg) { input.setAttribute('aria-invalid', 'true'); err.textContent = msg; err.hidden = false; input.focus(); }
    else { input.removeAttribute('aria-invalid'); err.textContent = ''; err.hidden = true; }
    return !msg;
  }

  /* ── sign in ── */
  function viewSignin() {
    app.innerHTML =
      '<div class="signin"><div class="signin-brand"><div class="wordmark">' + wordmark() + '</div>' +
      '<div class="signin-pitch"><h1>' + esc(D.voice.signinTitle) + '</h1><p>' + esc(D.voice.signinSub) + '</p></div>' +
      '<p class="signin-fine">' + esc(C.full) + ' is a fictional company created by Williams Digital to demonstrate a website concept.</p></div>' +
      '<main class="signin-panel" id="main"><form class="signin-form" novalidate>' +
      '<h2>Sign in</h2><p class="muted">This demo signs you in as a sample customer. The details are filled in for you.</p>' +
      '<div class="field"><label for="si-email">Email</label><input id="si-email" type="email" autocomplete="off" value="' + esc(D.customer.email) + '"><p class="err" hidden></p></div>' +
      '<div class="field"><label for="si-pass">Password</label><input id="si-pass" type="password" autocomplete="off" value="demo-portal"><p class="err" hidden></p></div>' +
      '<button type="submit" class="btn btn-primary btn-block">Enter demo portal</button>' +
      '<p class="fine">Demo portal. No real account or password.</p>' +
      '<a class="text-link" href="' + SITE + '" target="_top">' + ic('left') + 'Back to ' + esc(C.name) + ' website</a>' +
      '</form></main></div>';
    var form = app.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = form.querySelector('#si-email');
      if (!fieldError(em, /^\S+@\S+\.\S+$/.test(em.value.trim()) ? '' : 'Enter an email address. Any address works in this demo.')) return;
      var b = form.querySelector('button[type=submit]'); busy(b, 'Opening your portal');
      setTimeout(function () { S.in = true; save(); shellBuilt = false; if (location.hash.indexOf('#/home') === 0) route(); else location.hash = '#/home'; }, reduce ? 150 : 700);
    });
  }

  /* ── shell ── */
  var shellBuilt = false;
  function buildShell() {
    var side = NAV.map(function (n) { return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + ic(n[2]) + '<span>' + n[1] + '</span>' + (n[0] === 'proposals' ? '<b class="count" data-count hidden></b>' : '') + '</a>'; }).join('');
    var tabs = TABS.map(function (t) { var n = NAV.filter(function (x) { return x[0] === t; })[0]; return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + ic(n[2]) + '<span>' + n[1] + '</span></a>'; }).join('') +
      '<button type="button" data-act="more" data-nav="more" aria-haspopup="dialog">' + ic('more') + '<span>More</span><b class="count" data-count hidden></b></button>';
    var acct = '<button type="button" class="acct" data-act="account" aria-haspopup="dialog"><span class="avatar" aria-hidden="true">' + esc(D.customer.initials) + '</span><span class="acct-text"><span class="acct-name">' + esc(D.customer.name) + '</span><span class="acct-sub">Account</span></span></button>';
    app.innerHTML =
      '<div class="shell">' +
      '<aside class="side"><a class="wordmark" href="#/home">' + wordmark() + '</a><nav class="side-nav" aria-label="Portal sections">' + side + '</nav>' +
      '<div class="side-foot"><a class="side-link" href="' + SITE + '" target="_top">' + ic('site') + '<span>Back to ' + esc(C.name) + ' website</span></a>' + acct + '<p class="demo-note">' + DEMO_LINE + '</p></div></aside>' +
      '<header class="top"><a class="wordmark" href="#/home">' + wordmark() + '</a><button type="button" class="avatar-btn" data-act="account" aria-label="Account menu" aria-haspopup="dialog"><span class="avatar" aria-hidden="true">' + esc(D.customer.initials) + '</span></button></header>' +
      '<main id="main" tabindex="-1"><div id="view"></div>' +
      '<footer class="foot"><p class="demo-note">' + DEMO_LINE + '</p><p>' + esc(C.full) + ' is a fictional company created by Williams Digital to demonstrate a website concept.</p></footer></main>' +
      '<nav class="tabs" aria-label="Sections">' + tabs + '</nav></div>';
    shellBuilt = true;
  }
  function openCount() { return D.proposals.filter(function (p) { return !S.props[p.id]; }).length; }
  function markNav(sec) {
    var inTabs = TABS.indexOf(sec) > -1;
    app.querySelectorAll('[data-nav]').forEach(function (a) {
      var on = a.dataset.nav === sec || (a.dataset.nav === 'more' && !inTabs);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var n = openCount();
    app.querySelectorAll('[data-count]').forEach(function (b) { b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', n + ' awaiting your review'); });
  }

  /* ── home ── */
  function propStatus(p) {
    var st = S.props[p.id];
    if (!st) return { key: 'open', label: 'Awaiting your review' };
    if (st.status === 'approved') return { key: 'ok', label: 'Approved' };
    return { key: 'chg', label: 'Changes requested' };
  }
  function chip(key, label) { return '<span class="chip chip-' + key + '">' + esc(label) + '</span>'; }
  function tableCard(x) {
    return '<section class="card table-card"><div class="card-head"><h2>' + esc(x.title) + '</h2>' + (x.note ? '<p class="tag">' + esc(x.note) + '</p>' : '') + '</div>' +
      '<div class="table-scroll"><table class="tbl"><thead><tr>' + x.cols.map(function (c, i) { return '<th scope="col"' + (i ? ' class="r"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      x.rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) {
          var t = val(c), last = i === r.length - 1;
          if (last && x.cols[i] === '%') return '<td class="r" data-l="Complete"><span class="mini-bar" aria-hidden="true"><i style="width:' + (+t) + '%"></i></span><span class="mono">' + esc(t) + '%</span></td>';
          if (last && x.cols[i] === 'Status') return '<td class="r" data-l="">' + chip(t === 'Good' ? 'ok' : t === 'Needs attention' ? 'open' : 'next', t) + '</td>';
          return i ? '<td class="r mono" data-l="' + esc(x.cols[i]) + '">' + esc(t) + '</td>' : '<th scope="row">' + esc(t) + '</th>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  function photoImg(p, cls) {
    return '<img class="' + (cls || '') + '" src="img/' + slug + '/' + p.f + '" alt="' + esc(p.alt) + '" width="1000" height="667" loading="lazy" onerror="this.hidden=true;this.parentNode.classList.add(\'noimg\')">';
  }
  function viewHome() {
    var P = D.project, pct = P.pct;
    var prog = P.bar
      ? '<div class="prog prog-bar"><p class="prog-num"><span class="mono">' + pct + '</span><small>%</small></p><p class="prog-label">' + esc(P.pctLabel) + '</p><div class="bar" role="img" aria-label="' + pct + ' percent complete"><i data-fill="' + pct + '"></i></div></div>'
      : '<div class="prog prog-ring"><svg viewBox="0 0 120 120" width="148" height="148" role="img" aria-label="' + pct + ' percent complete"><circle class="ring-track" cx="60" cy="60" r="52"/><circle class="ring-fill" cx="60" cy="60" r="52" transform="rotate(-90 60 60)" stroke-dasharray="326.73" stroke-dashoffset="326.73" data-ring="' + pct + '"/></svg><p class="prog-num"><span class="mono">' + pct + '</span><small>%</small></p><p class="prog-label">' + esc(P.pctLabel) + '</p></div>';
    var steps = P.steps ? '<ol class="steps" aria-label="Ticket status">' + P.steps.map(function (s, i) { return '<li class="' + (i < P.step ? 'is-done' : i === P.step ? 'is-now' : '') + '"' + (i === P.step ? ' aria-current="step"' : '') + '><span>' + esc(s) + '</span></li>'; }).join('') + '</ol>' : '';
    var hero =
      '<section class="hero" aria-labelledby="hero-phase"><div class="hero-top"><div class="hero-id"><p class="hero-proj">' + esc(P.title) + '</p><p class="hero-ref mono">Ref ' + esc(P.ref) + '</p></div>' +
      '<div class="hero-phase"><p class="hero-k">Current phase</p><h2 id="hero-phase">' + esc(P.phase) + '</h2><p class="hero-note">' + esc(P.phaseNote) + '</p></div>' + prog + '</div>' + steps +
      '<div class="hero-cols"><div><h3>This week</h3><ul class="week">' + P.week.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="hero-next"><h3>Next milestone</h3><p class="next-label">' + esc(P.next.label) + '</p><p class="next-date"><span class="mono">' + fLong(P.next.d) + '</span><span class="next-rel">' + fRel(P.next.d) + '</span></p>' +
      '<a class="btn btn-hero" href="#/timeline">View full timeline</a></div></div>' +
      '<dl class="hero-stats">' + P.stats.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd class="mono">' + esc(val(s[1])) + '</dd></div>'; }).join('') + '</dl></section>';

    var open = 0;
    var att = D.attention.map(function (a) {
      var done = a.proposal && ((S.props[a.proposal] && S.props[a.proposal].status === 'approved') || (a.alt && S.props[a.alt] && S.props[a.alt].status === 'approved'));
      var chg = !done && a.proposal && S.props[a.proposal];
      if (!done) open++;
      return '<li><a class="att' + (done ? ' is-done' : '') + '" href="' + a.href + '"><span class="att-mark" aria-hidden="true">' + (done ? ic('check') : '') + '</span><span class="att-body"><span class="att-kind">' + esc(done ? 'Done' : chg ? 'Changes requested' : a.kind) + '</span><span class="att-title">' + esc(fill(a.title)) + '</span><span class="att-sub">' + esc(done ? 'Approved. Thank you.' : fill(a.sub)) + '</span></span>' + ic('right') + '</a></li>';
    }).join('');
    var L = D.lead;
    var lead = '<section class="card lead"><p class="card-k">' + esc(D.voice.leadLabel) + '</p><div class="lead-who"><span class="avatar avatar-lg" aria-hidden="true">' + esc(L.initials) + '</span><div><h2>' + esc(L.name) + '</h2><p class="muted">' + esc(L.role) + '</p></div></div>' +
      '<div class="btn-row"><a class="btn btn-primary" href="tel:' + C.tel + '">' + ic('phone') + 'Call ' + esc(C.phone) + '</a><a class="btn btn-ghost" href="#/messages">' + ic('messages') + 'Send a message</a></div></section>';
    var ap = D.appts[0], apS = apptWhen(ap);
    var next = '<section class="card next-appt"><p class="card-k">Next visit</p><h2>' + esc(ap.title) + '</h2><p class="mono when">' + fLong(apS.d) + ', ' + fTime(apS.t) + '</p><a class="text-link" href="#/appointments">All appointments' + ic('right') + '</a></section>';
    var ph = D.photos[0];
    var latest = '<section class="card latest"><a class="latest-link" href="#/photos"><span class="ph">' + photoImg(ph) + '</span><span class="latest-text"><span class="card-k">Latest photo, ' + esc(ph.d > -14 ? fRel(ph.d).toLowerCase() : fShort(ph.d)) + '</span><span class="latest-cap">' + esc(ph.cap) + '</span></span></a></section>';

    return '<div class="page-head"><h1>' + esc(D.voice.hello) + '</h1><p class="lede">' + esc(D.voice.homeSub) + '</p></div>' + hero +
      '<div class="home-grid"><section class="card attention"><div class="card-head"><h2>Needs your attention</h2><span class="count-pill">' + (open ? open + ' open' : 'All caught up') + '</span></div><ul class="att-list">' + att + '</ul></section>' +
      '<div class="home-side">' + lead + next + latest + '</div></div>' +
      (D.extras ? '<div class="extras">' + D.extras.map(tableCard).join('') + '</div>' : '');
  }
  function afterHome() {
    var r = app.querySelector('[data-ring]'), b = app.querySelector('[data-fill]');
    var go = function () {
      if (r) r.style.strokeDashoffset = (326.73 * (1 - r.dataset.ring / 100)).toFixed(2);
      if (b) b.style.transform = 'scaleX(' + (b.dataset.fill / 100) + ')';
    };
    if (reduce) go(); else requestAnimationFrame(function () { requestAnimationFrame(go); });
  }

  /* ── timeline ── */
  function viewTimeline() {
    var T = D.timeline, doneN = T.filter(function (t) { return t.status === 'done'; }).length;
    var nowI = T.findIndex(function (t) { return t.status === 'now'; });
    return '<div class="page-head"><h1>' + esc(D.voice.timelineTitle) + '</h1><p class="lede">' + doneN + ' of ' + T.length + ' phases complete. Dates shift with weather and inspections, and this page always shows the current plan.</p></div>' +
      '<ol class="tl">' + T.map(function (t, i) {
        var label = t.status === 'done' ? 'Complete' : t.status === 'now' ? 'In progress' : 'Upcoming';
        var range = t.s === t.e ? fShort(t.s) : fShort(t.s) + ' to ' + fShort(t.e);
        var items = t.items.map(function (it) {
          var txt = Array.isArray(it) ? it[0] : it, dn = t.status === 'done' || (Array.isArray(it) && it[1]);
          return '<li class="' + (dn ? 'is-done' : '') + '"><span class="tick" aria-hidden="true">' + (dn ? ic('check') : '') + '</span><span>' + esc(txt) + '<span class="sr"> (' + (dn ? 'done' : 'not yet done') + ')</span></span></li>';
        }).join('');
        return '<li class="tl-item is-' + t.status + '"><span class="tl-dot" aria-hidden="true">' + (t.status === 'done' ? ic('check') : '') + '</span>' +
          '<details' + (i === nowI ? ' open' : '') + '><summary><span class="tl-head"><span class="tl-title">' + esc(t.title) + '</span><span class="tl-date mono">' + range + '</span></span>' + chip(t.status === 'done' ? 'ok' : t.status === 'now' ? 'now' : 'next', label) + '<span class="tl-chev" aria-hidden="true">' + ic('right') + '</span></summary>' +
          '<div class="tl-body"><p>' + esc(t.sum) + '</p><ul class="checks">' + items + '</ul>' + (t.note ? '<p class="note">' + esc(t.note) + '</p>' : '') + '</div></details></li>';
      }).join('') + '</ol>';
  }

  /* ── photos + lightbox ── */
  function weekKey(off) { var d = day(off), wd = (d.getDay() + 6) % 7; return off - wd; }
  function viewPhotos() {
    var groups = [], map = {}, thisWk = weekKey(0);
    D.photos.forEach(function (p, i) {
      var k = weekKey(p.d);
      if (!map[k]) { map[k] = { k: k, list: [] }; groups.push(map[k]); }
      map[k].list.push({ p: p, i: i });
    });
    return '<div class="page-head"><h1>' + esc(D.voice.photosTitle) + '</h1><p class="lede">' + D.photos.length + ' photos from your project, newest first. Select a photo to view it full size.</p></div>' +
      groups.map(function (g) {
        var label = g.k === thisWk ? 'This week' : g.k === thisWk - 7 ? 'Last week' : 'Week of ' + fShort(g.k);
        return '<section class="ph-group"><h2>' + label + '</h2><div class="ph-grid">' + g.list.map(function (x) {
          return '<figure class="ph-card"><button type="button" class="ph" data-act="photo" data-i="' + x.i + '" aria-label="View photo: ' + esc(x.p.alt) + '">' + photoImg(x.p) + '</button><figcaption><span class="mono ph-date">' + fShort(x.p.d) + '</span>' + esc(x.p.cap) + '</figcaption></figure>';
        }).join('') + '</div></section>';
      }).join('') + '<p class="tag tag-line">Sample photos for demonstration. Stock photography, not a real ' + esc(C.name) + ' job.</p>';
  }
  function lightbox(i) {
    var n = D.photos.length;
    var node = openLayer('<div class="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" tabindex="-1"><div class="lb-bar"><p class="lb-count mono" aria-live="polite"></p><button type="button" class="icon-btn" data-close aria-label="Close photo viewer" data-autofocus>' + ic('close') + '</button></div>' +
      '<div class="lb-stage"><button type="button" class="lb-nav lb-prev" aria-label="Previous photo">' + ic('left') + '</button><div class="lb-frame ph"></div><button type="button" class="lb-nav lb-next" aria-label="Next photo">' + ic('right') + '</button></div>' +
      '<div class="lb-cap"><p class="lb-date mono"></p><p class="lb-text"></p></div></div>', {
      onKey: function (e) { if (e.key === 'ArrowRight') { show(i + 1); return true; } if (e.key === 'ArrowLeft') { show(i - 1); return true; } return false; }
    });
    var frame = node.querySelector('.lb-frame');
    function show(k) {
      i = (k + n) % n; var p = D.photos[i];
      frame.classList.remove('noimg');
      frame.innerHTML = '<img src="img/' + slug + '/' + p.f + '" alt="' + esc(p.alt) + '" width="1000" height="667" onerror="this.hidden=true;this.parentNode.classList.add(\'noimg\')">';
      node.querySelector('.lb-count').textContent = 'Photo ' + (i + 1) + ' of ' + n;
      node.querySelector('.lb-date').textContent = fLong(p.d);
      node.querySelector('.lb-text').textContent = p.cap;
      node.dataset.index = i;
    }
    node.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1); });
    node.querySelector('.lb-next').addEventListener('click', function () { show(i + 1); });
    var x0 = null, y0 = 0;
    node.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    node.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    show(i);
  }

  /* ── proposals ── */
  function propTotals(p) {
    var sub = p.items.reduce(function (a, r) { return a + r[2] * r[4]; }, 0);
    var adj = (p.adjust || []).reduce(function (a, r) { return a + r[1]; }, 0);
    return { sub: sub, total: sub + adj };
  }
  function viewProposals() {
    return '<div class="page-head"><h1>Proposals</h1><p class="lede">Estimates, selections and change orders that need a decision from you.</p></div><div class="prop-list">' +
      D.proposals.map(function (p) {
        var st = propStatus(p), t = propTotals(p);
        return '<a class="card prop-card" href="#/proposals/' + p.id + '"><span class="prop-top"><span class="card-k">' + esc(p.kind) + '</span>' + chip(st.key, st.label) + '</span><span class="prop-title">' + esc(p.title) + '</span>' +
          '<span class="prop-meta"><span class="mono">' + esc(p.ref) + '</span><span>Sent ' + fInline(p.d) + '</span></span><span class="prop-bottom"><span class="prop-total"><small>' + esc(p.totalLabel) + '</small><b class="mono">' + money(t.total) + '</b></span><span class="btn btn-ghost btn-sm">' + (st.key === 'open' ? 'Review' : 'View') + '</span></span></a>';
      }).join('') + '</div><p class="tag tag-line">Sample pricing for demonstration only.</p>';
  }
  function viewProposal(id) {
    var p = D.proposals.filter(function (x) { return x.id === id; })[0];
    if (!p) return viewProposals();
    var st = propStatus(p), rec = S.props[p.id], t = propTotals(p);
    var banner = '';
    if (rec && rec.status === 'approved') banner = '<div class="banner banner-ok" role="status"><span class="done-mark">' + ic('check') + '</span><div><p><b>Approved by ' + esc(rec.name) + '</b> on ' + fStamp(rec.at) + '.</p><p class="fine">Demo: no legally binding signature is captured. This resets when you close the tab.</p></div></div>';
    else if (rec) banner = '<div class="banner banner-chg" role="status"><div><p><b>Changes requested</b> on ' + fStamp(rec.at) + '.</p><p class="quote">' + esc(rec.note) + '</p><p class="fine">Your note was also added to Messages. You can still approve this version.</p></div></div>';
    var rows = p.items.map(function (r) {
      return '<tr><th scope="row"><span class="li-desc">' + esc(r[0]) + '</span><span class="li-detail">' + esc(r[1]) + '</span></th><td class="mono li-qty" data-l="Qty">' + num(r[2]) + ' ' + esc(r[3]) + '</td><td class="mono li-rate" data-l="Rate">' + (r[4] ? money(r[4]) : 'Included') + '</td><td class="mono li-amt" data-l="Amount">' + money(r[2] * r[4]) + '</td></tr>';
    }).join('');
    var actions = rec && rec.status === 'approved'
      ? '<button type="button" class="btn btn-ghost" data-act="print">' + ic('print') + 'Print</button>'
      : '<button type="button" class="btn btn-primary" data-act="approve" data-id="' + p.id + '">Approve</button><button type="button" class="btn btn-ghost" data-act="changes" data-id="' + p.id + '">Request changes</button><button type="button" class="btn btn-ghost btn-print" data-act="print">' + ic('print') + 'Print</button>';
    return '<a class="back" href="#/proposals">' + ic('left') + 'All proposals</a>' +
      '<div class="prop-layout"><article class="card doc prop-doc"><header class="prop-head"><div class="print-only print-brand">' + esc(C.full) + '</div><p class="card-k">' + esc(p.kind) + '</p><h1>' + esc(p.title) + '</h1>' +
      '<dl class="meta"><div><dt>Reference</dt><dd class="mono">' + esc(p.ref) + '</dd></div><div><dt>Sent</dt><dd class="mono">' + fShort(p.d) + '</dd></div><div><dt>Valid until</dt><dd class="mono">' + fShort(p.d + p.valid) + '</dd></div><div><dt>Prepared for</dt><dd>' + esc(D.customer.name) + '</dd></div></dl></header>' + banner +
      '<p class="prop-intro">' + esc(p.intro) + '</p>' +
      '<table class="tbl items"><thead><tr><th scope="col">Item</th><th scope="col" class="r">Qty</th><th scope="col" class="r">Rate</th><th scope="col" class="r">Amount</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<dl class="totals"><div><dt>Subtotal</dt><dd class="mono">' + money(t.sub) + '</dd></div>' + (p.adjust || []).map(function (a) { return '<div><dt>' + esc(a[0]) + '</dt><dd class="mono">' + money(a[1]) + '</dd></div>'; }).join('') +
      '<div class="grand"><dt>' + esc(p.totalLabel) + '</dt><dd class="mono">' + money(t.total) + '</dd></div></dl>' +
      '<section class="terms"><h2>Terms summary</h2><ul>' + p.terms.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="tag">Sample terms and sample pricing for demonstration. Not an offer.</p></section></article>' +
      '<aside class="prop-side"><div class="card decide"><p class="card-k">Your decision</p><p class="decide-total mono">' + money(t.total) + '</p><p class="muted">' + esc(p.totalLabel) + '</p><p class="decide-status">' + chip(st.key, st.label) + '</p><div class="decide-actions">' + actions + '</div><p class="fine">Demo: no legally binding signature is captured.</p></div></aside></div>' +
      '<div class="actionbar"><div class="actionbar-in">' + actions + '</div></div>';
  }
  function approveFlow(id) {
    var p = D.proposals.filter(function (x) { return x.id === id; })[0], t = propTotals(p);
    var node = dialog({ title: 'Confirm your approval',
      body: '<form id="approve-form" novalidate><p class="dlg-sum"><span>' + esc(p.title) + '</span><b class="mono">' + money(t.total) + '</b></p>' +
        '<div class="field"><label for="ap-name">Type your full name to approve</label><input id="ap-name" type="text" autocomplete="off" placeholder="' + esc(D.customer.name) + '" data-autofocus><p class="err" hidden></p></div>' +
        '<p class="fine">Demo: no legally binding signature is captured. Nothing is sent, and this approval resets when you close the tab.</p></form>',
      foot: '<button type="button" class="btn btn-ghost" data-close>Cancel</button><button type="submit" form="approve-form" class="btn btn-primary">Approve</button>' });
    node.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = node.querySelector('#ap-name'), v = inp.value.trim();
      if (!fieldError(inp, v.length < 3 ? 'Type your full name to approve.' : !/\s/.test(v) && !/&/.test(v) ? 'Enter both your first and last name.' : '')) return;
      busy(node.querySelector('button[type=submit]'), 'Approving');
      setTimeout(function () {
        S.props[id] = { status: 'approved', name: v, at: new Date().toISOString() }; save();
        dialogDone(node, 'Approved', D.lead.name + ' will see your approval and confirm the next step. In this demo nothing is sent.', 'Done');
        route(true);
      }, 900);
    });
  }
  function changesFlow(id) {
    var p = D.proposals.filter(function (x) { return x.id === id; })[0];
    var node = dialog({ title: 'Request changes',
      body: '<form id="chg-form" novalidate><p class="muted">Tell ' + esc(D.lead.name) + ' what you would like changed on “' + esc(p.title) + '”.</p>' +
        '<div class="field"><label for="chg-note">What should change?</label><textarea id="chg-note" rows="5" maxlength="800" data-autofocus></textarea><p class="err" hidden></p></div><p class="fine">Demo form. Nothing is sent.</p></form>',
      foot: '<button type="button" class="btn btn-ghost" data-close>Cancel</button><button type="submit" form="chg-form" class="btn btn-primary">Send request</button>' });
    node.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var ta = node.querySelector('#chg-note'), v = ta.value.trim();
      if (!fieldError(ta, v.length < 10 ? 'Add a little more detail so the team knows what to change (at least 10 characters).' : '')) return;
      busy(node.querySelector('button[type=submit]'), 'Sending');
      setTimeout(function () {
        var at = new Date().toISOString();
        S.props[id] = { status: 'changes', note: v, at: at };
        S.msgs.push({ from: 'me', at: at, text: 'Change request on “' + p.title + '”: ' + v }); save();
        dialogDone(node, 'Request sent', 'Your note is on the proposal and in Messages. In production ' + D.lead.name + ' would send a revised version for you to review.', 'Done');
        route(true);
      }, 900);
    });
  }

  /* ── messages ── */
  function bubble(m) {
    var me = m.from === 'me';
    var when = m.at ? new Date(m.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : fTime(m.t);
    return '<li class="msg ' + (me ? 'msg-me' : 'msg-team') + (m.demo ? ' msg-demo' : '') + '">' + (me ? '' : '<span class="avatar" aria-hidden="true">' + esc((m.who || '').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span>') +
      '<div class="msg-b"><p class="msg-meta"><b>' + esc(me ? 'You' : m.who) + '</b><span class="mono">' + when + '</span>' + (m.demo ? '<span class="chip chip-demo">Simulated</span>' : '') + '</p><p class="msg-text">' + esc(m.text) + '</p></div></li>';
  }
  function viewMessages() {
    var out = '', last = null;
    var all = D.thread.map(function (m) { return Object.assign({ off: m.d }, m); }).concat(S.msgs.map(function (m) { return Object.assign({ off: 0 }, m); }));
    all.forEach(function (m) {
      if (m.off !== last) { out += '<li class="msg-day"><span>' + (m.off === 0 ? 'Today' : m.off === -1 ? 'Yesterday' : fLong(m.off)) + '</span></li>'; last = m.off; }
      out += bubble(m);
    });
    if (pendingAck) out += '<li class="msg msg-team msg-typing" aria-label="Reply on the way"><span class="avatar" aria-hidden="true">' + esc(D.lead.initials) + '</span><div class="msg-b"><span class="dots"><i></i><i></i><i></i></span></div></li>';
    return '<div class="page-head"><h1>Messages</h1><p class="lede">Your conversation with ' + esc(D.lead.name) + ' and the ' + esc(C.name) + ' team.</p></div>' +
      '<div class="msg-layout"><section class="card thread-card" aria-label="Conversation"><ol class="thread" id="thread">' + out + '</ol>' +
      '<form class="composer" id="composer" novalidate><div class="field"><label for="msg-text">Ask a question or send an update</label><textarea id="msg-text" rows="3" maxlength="1000" placeholder="Type your message"></textarea><p class="err" hidden></p></div>' +
      '<div class="composer-row"><p class="fine">Demo form. Nothing is sent.</p><button type="submit" class="btn btn-primary">Send message</button></div></form></section>' +
      '<aside class="card msg-side"><p class="card-k">' + esc(D.voice.leadLabel) + '</p><div class="lead-who"><span class="avatar avatar-lg" aria-hidden="true">' + esc(D.lead.initials) + '</span><div><h2>' + esc(D.lead.name) + '</h2><p class="muted">' + esc(D.lead.role) + '</p></div></div><p class="muted">Usually replies within one business day. For anything urgent, call.</p><a class="btn btn-ghost btn-block" href="tel:' + C.tel + '">' + ic('phone') + esc(C.phone) + '</a></aside></div>';
  }
  function afterMessages() {
    var form = app.querySelector('#composer'); if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ta = form.querySelector('textarea'), v = ta.value.trim();
      if (!fieldError(ta, !v ? 'Write your message first.' : v.length < 3 ? 'That is a little short. Add a few more words.' : '')) return;
      S.msgs.push({ from: 'me', at: new Date().toISOString(), text: v }); save();
      pendingAck = true; route(true);
      var t = app.querySelector('#thread'); if (t && t.lastElementChild) t.lastElementChild.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      toast('Message added to the thread');
      setTimeout(function () {
        pendingAck = false;
        S.msgs.push({ from: 'team', who: D.lead.name, demo: true, at: new Date().toISOString(), text: 'Demo reply: in production your project lead would answer here.' }); save();
        if (current()[0] === 'messages' && S.in) { route(true); var t2 = app.querySelector('#thread'); if (t2 && t2.lastElementChild) t2.lastElementChild.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
      }, 1800);
    });
  }

  /* ── appointments ── */
  function apptWhen(a) { var r = S.appts[a.id]; return r ? { d: a.windows[r.w][0], t: a.windows[r.w][1], moved: true } : { d: a.d, t: a.t, moved: false }; }
  function fDur(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + (h === 1 ? ' hour' : ' hours') : '') + (h && r ? ' ' : '') + (r ? r + ' min' : ''); }
  function viewAppointments() {
    return '<div class="page-head"><h1>Appointments</h1><p class="lede">Upcoming visits and meetings. Add them to your calendar or ask for a different time.</p></div><div class="appt-list">' +
      D.appts.map(function (a) {
        var w = apptWhen(a), dt = day(w.d);
        return '<article class="card appt"><div class="appt-date" aria-hidden="true"><span class="appt-mon">' + dt.toLocaleDateString('en-US', { month: 'short' }) + '</span><span class="appt-day mono">' + dt.getDate() + '</span><span class="appt-dow">' + dt.toLocaleDateString('en-US', { weekday: 'short' }) + '</span></div>' +
          '<div class="appt-main"><p class="appt-rel">' + chip(w.moved ? 'chg' : w.d <= 1 ? 'now' : 'next', w.moved ? 'Reschedule requested' : fRel(w.d)) + '</p><h2>' + esc(a.title) + '</h2><p class="mono when">' + fLong(w.d) + ', ' + fTime(w.t) + ' <span class="muted">(' + fDur(a.dur) + ')</span></p>' +
          (w.moved ? '<p class="fine">Was ' + fInline(a.d) + ' at ' + fTime(a.t) + '. In production the team would confirm the new time.</p>' : '') +
          '<dl class="appt-meta"><div><dt>With</dt><dd>' + esc(a.who) + '</dd></div><div><dt>Where</dt><dd>' + esc(a.where) + '</dd></div><div><dt>Good to know</dt><dd>' + esc(a.notes) + '</dd></div></dl>' +
          '<div class="btn-row"><button type="button" class="btn btn-primary" data-act="ics" data-id="' + a.id + '">' + ic('cal') + 'Add to calendar</button><button type="button" class="btn btn-ghost" data-act="resched" data-id="' + a.id + '">Request reschedule</button></div></div></article>';
      }).join('') + '</div>';
  }
  function reschedFlow(id) {
    var a = D.appts.filter(function (x) { return x.id === id; })[0], cur = S.appts[id];
    var node = dialog({ title: 'Request a new time',
      body: '<form id="rs-form" novalidate><p class="muted">' + esc(a.title) + ' is set for ' + fInline(a.d) + ' at ' + fTime(a.t) + '. Pick one of the open windows.</p>' +
        '<fieldset class="field opts"><legend>Available windows</legend>' + a.windows.map(function (w, i) {
          return '<label class="opt"><input type="radio" name="win" value="' + i + '"' + (cur && cur.w === i ? ' checked' : '') + (i === 0 ? ' data-autofocus' : '') + '><span><b>' + fLong(w[0]) + '</b><span class="mono">' + fTime(w[1]) + '</span></span></label>';
        }).join('') + '<p class="err" hidden></p></fieldset><p class="fine">Demo form. Nothing is sent.</p></form>',
      foot: '<button type="button" class="btn btn-ghost" data-close>Keep current time</button><button type="submit" form="rs-form" class="btn btn-primary">Request this time</button>' });
    node.querySelector('form').addEventListener('change', function () { node.querySelector('.opts .err').hidden = true; });
    node.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var pick = node.querySelector('input[name=win]:checked'), err = node.querySelector('.opts .err');
      if (!pick) { err.textContent = 'Choose one of the windows.'; err.hidden = false; node.querySelector('input[name=win]').focus(); return; }
      err.hidden = true;
      busy(node.querySelector('button[type=submit]'), 'Sending request');
      setTimeout(function () {
        S.appts[id] = { w: +pick.value }; save();
        var w = a.windows[+pick.value];
        dialogDone(node, 'Reschedule requested', 'New time requested: ' + fLong(w[0]) + ' at ' + fTime(w[1]) + '. In production ' + D.lead.name + ' would confirm it and your calendar invite would update.', 'Done');
        route(true);
      }, 900);
    });
  }
  function icsDownload(id) {
    var a = D.appts.filter(function (x) { return x.id === id; })[0], w = apptWhen(a);
    var s = day(w.d), tp = w.t.split(':'); s.setHours(+tp[0], +tp[1], 0, 0);
    var e = new Date(s.getTime() + a.dur * 60000);
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var loc = function (d) { return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + 'T' + p2(d.getHours()) + p2(d.getMinutes()) + '00'; };
    var utc = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); };
    var tx = function (t) { return String(t).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n'); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Contractor Concept Collection//Customer Portal Demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + slug + '-' + a.id + '-' + loc(s) + '@portal-demo.example', 'DTSTAMP:' + utc(new Date()), 'DTSTART:' + loc(s), 'DTEND:' + loc(e),
      'SUMMARY:' + tx(C.name + ': ' + a.title), 'LOCATION:' + tx(a.where), 'DESCRIPTION:' + tx('With ' + a.who + '. ' + a.notes + ' (Sample appointment from a demo portal. ' + C.full + ' is a fictional company.)'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
    var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    var link = document.createElement('a'); link.href = url; link.download = slug + '-' + a.id + '.ics';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('Calendar file downloaded');
  }

  /* ── documents ── */
  var docQ = '', docType = 'All';
  function docRows() {
    var q = docQ.trim().toLowerCase();
    var list = D.docs.filter(function (d) { return (docType === 'All' || d.type === docType) && (!q || (d.title + ' ' + d.type).toLowerCase().indexOf(q) > -1); });
    if (!list.length) return '<li class="empty"><p><b>No documents match.</b></p><p class="muted">Try a different word or choose “All”.</p><button type="button" class="btn btn-ghost btn-sm" data-act="doc-clear">Clear search</button></li>';
    return list.map(function (d) {
      return '<li class="doc-row"><span class="doc-ic" aria-hidden="true">' + ic('proposals') + '</span><span class="doc-main"><span class="doc-title">' + esc(d.title) + '</span><span class="doc-meta"><span class="chip chip-next">' + esc(d.type) + '</span><span class="mono">' + fShort(d.d) + '</span><span class="mono">' + esc(d.size) + '</span></span></span><button type="button" class="btn btn-ghost btn-sm" data-act="doc" data-id="' + d.id + '" aria-label="View ' + esc(d.title) + '">View</button></li>';
    }).join('');
  }
  function viewDocuments() {
    var types = ['All']; D.docs.forEach(function (d) { if (types.indexOf(d.type) < 0) types.push(d.type); });
    return '<div class="page-head"><h1>Documents</h1><p class="lede">Agreements, permits, reports and warranties, all in one place.</p></div>' +
      '<section class="card docs-card"><div class="docs-tools"><div class="search"><label class="sr" for="doc-q">Search documents</label>' + ic('search') + '<input id="doc-q" type="search" placeholder="Search documents" value="' + esc(docQ) + '" autocomplete="off"></div>' +
      '<div class="filters" role="group" aria-label="Filter by type">' + types.map(function (t) { return '<button type="button" class="filter" data-act="doc-type" data-type="' + esc(t) + '" aria-pressed="' + (t === docType) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>' +
      '<p class="sr" role="status" id="doc-count"></p><ul class="doc-list" id="doc-list">' + docRows() + '</ul></section><p class="tag tag-line">Sample documents. “View” opens a generated preview, not a real file.</p>';
  }
  function refreshDocs() {
    var l = app.querySelector('#doc-list'); if (!l) return;
    l.innerHTML = docRows();
    app.querySelectorAll('.filter').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === docType)); });
    var n = l.querySelectorAll('.doc-row').length; app.querySelector('#doc-count').textContent = n + ' document' + (n === 1 ? '' : 's') + ' shown';
  }
  function afterDocuments() { var q = app.querySelector('#doc-q'); if (q) q.addEventListener('input', function () { docQ = q.value; refreshDocs(); }); }
  function kv(rows) { return '<dl class="sd-kv">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>'; }
  function ul(items) { return '<ul>' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function payTable() { return '<table class="tbl"><thead><tr><th scope="col">Item</th><th scope="col" class="r">Date</th><th scope="col" class="r">Amount</th></tr></thead><tbody>' + D.payments.rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="r mono">' + fShort(r[1]) + '</td><td class="r mono">' + (r[2] ? money(r[2]) : 'Included') + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function docBody(d) {
    var T = D.timeline, near = T.reduce(function (b, t) { return Math.abs(t.s - d.d) < Math.abs(b.s - d.d) ? t : b; }, T[0]);
    var town = D.customer.address.split(',').slice(-2, -1)[0] || C.city.split(',')[0];
    var plain = function (it) { return Array.isArray(it) ? it[0] : it; };
    var sample = 'SAMPLE-' + d.id.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) + '-' + D.project.ref.replace(/\D/g, '').slice(-4);
    switch (d.type) {
      case 'Contract': return '<h3>Parties</h3><p>' + esc(C.full) + ' (“Contractor”) and ' + esc(D.customer.name) + ' (“Client”).</p><h3>Scope of work</h3><p>' + esc(D.project.title) + ', carried out in the following phases:</p>' + ul(T.map(function (t) { return t.title; })) +
        '<h3>Schedule</h3>' + kv([['Start', fShort(T[0].s)], ['Planned completion', fShort(T[T.length - 1].e)], ['Schedule changes', 'Weather, inspections and client changes may adjust dates. The portal timeline shows the current plan.']]) +
        '<h3>' + esc(D.payments.title) + '</h3>' + payTable() + '<h3>General terms (sample)</h3>' + ul(['Changes to scope are priced and approved in writing as change orders before work proceeds.', 'The Contractor carries general liability and workers’ compensation insurance for the duration of the work.', 'Warranty terms are set out in the warranty document on file.']) +
        '<div class="sd-sign"><div><span>Client</span><i>Signed electronically (sample)</i></div><div><span>Contractor</span><i>Signed electronically (sample)</i></div></div>';
      case 'Permit': return kv([['Permit number', sample], ['Issued by', 'Building department, ' + town.trim() + ' (sample)'], ['Issued', fShort(d.d)], ['Status', 'Approved'], ['Site', D.customer.address], ['Contractor', C.full], ['Work described', d.title + ' for ' + D.project.title]]) +
        '<h3>Required inspections</h3>' + ul(near.items.map(plain).slice(0, 4).concat(['Final inspection'])) + '<p>This card must be posted on site and available to the inspector.</p>';
      case 'Insurance': return kv([['Insured', C.full], ['Certificate holder', D.customer.name], ['Certificate number', sample], ['Issued', fShort(d.d)]]) +
        '<table class="tbl"><thead><tr><th scope="col">Coverage</th><th scope="col" class="r">Limit</th></tr></thead><tbody><tr><th scope="row">General liability, each occurrence</th><td class="r mono">$1,000,000</td></tr><tr><th scope="row">General liability, aggregate</th><td class="r mono">$2,000,000</td></tr><tr><th scope="row">Automobile liability</th><td class="r mono">$1,000,000</td></tr><tr><th scope="row">Workers’ compensation</th><td class="r mono">Statutory</td></tr><tr><th scope="row">Umbrella</th><td class="r mono">$2,000,000</td></tr></tbody></table>' +
        '<p>Sample limits and sample policy details. No insurer is named because none exists for this fictional company.</p>' + (/approval/.test(d.id) ? '<h3>Claim decision</h3><p>The claim for storm damage at ' + esc(D.customer.address) + ' is approved for full replacement, subject to the policy deductible. Sample wording.</p>' : '');
      case 'Warranty': return '<h3>What is covered</h3>' + ul(['Workmanship: defects in installation are repaired at no cost during the workmanship period.', 'Materials and equipment: covered by the manufacturer under its own terms, registered in your name.', 'A walkthrough at completion, with any punch-list items corrected before final payment.']) +
        '<h3>What is not covered</h3>' + ul(['Damage from storms, accidents or alterations by others.', 'Normal wear, and maintenance items described in your care guide.']) + '<h3>How to make a claim</h3><p>Message your project lead in this portal or call ' + esc(C.phone) + '. We respond within two business days. Sample terms.</p>';
      case 'Selections': var p0 = D.proposals[0]; return '<p>Selections recorded for ' + esc(D.project.title) + '.</p><table class="tbl"><thead><tr><th scope="col">Item</th><th scope="col">Selection</th></tr></thead><tbody>' + p0.items.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table><p>Sample selections.</p>';
      case 'Plans': return '<div class="sd-plan" role="img" aria-label="Placeholder drawing sheet"><svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet"><rect x="6" y="6" width="388" height="228" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M40 60h150v110H40zM190 90h110v80H190zM40 120h70M110 60v60M190 130h60M250 130v40M300 110h50v60h-50" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M300 190h94M300 190v44M300 210h94" stroke="currentColor" stroke-width="1"/><text x="306" y="204" font-size="8" fill="currentColor">' + esc(D.project.ref) + '</text><text x="306" y="225" font-size="8" fill="currentColor">SAMPLE SHEET</text></svg></div><h3>Sheet index</h3>' + ul(T.slice(0, 6).map(function (t, i) { return 'Sheet ' + (i + 1) + ': ' + t.title; }));
      case 'Invoice': return kv([['Billed to', D.customer.name], ['Reference', sample], ['Date', fShort(d.d)]]) + payTable() + '<p>Sample figures. Online payments would be connected in production.</p>';
      case 'RFI': var q = D.thread.filter(function (m) { return m.from === 'me'; }).pop(), ans = D.thread[D.thread.length - 1]; return '<h3>Question</h3><p>' + esc(q.text) + '</p><h3>Response</h3><p>' + esc(ans.text) + '</p>' + kv([['Submitted by', D.customer.name], ['Answered by', ans.who + ', ' + C.name], ['Cost impact', 'None'], ['Schedule impact', 'None']]);
      default: return '<h3>Summary</h3><p>' + esc(near.sum) + '</p><h3>Findings</h3>' + ul(near.items.map(plain)) + (near.note ? '<h3>Notes</h3><p>' + esc(near.note) + '</p>' : '') + kv([['Prepared by', D.lead.name + ', ' + D.lead.role], ['Site', D.customer.address], ['Date', fShort(d.d)]]);
    }
  }
  function docView(id) {
    var d = D.docs.filter(function (x) { return x.id === id; })[0];
    dialog({ cls: 'dlg-doc', title: d.title,
      body: '<article class="sd"><p class="sd-flag">Sample document</p><div class="sd-water" aria-hidden="true">SAMPLE DOCUMENT</div><header class="sd-head"><div><p class="sd-co">' + esc(C.full) + '</p><p class="sd-addr">' + esc(C.city) + ' · ' + esc(C.phone) + '</p></div><div class="sd-ref"><p>' + esc(d.type) + '</p><p class="mono">' + esc(D.project.ref) + '</p><p class="mono">' + fShort(d.d) + '</p></div></header><h2 class="sd-title">' + esc(d.title) + '</h2><p class="sd-for">Prepared for ' + esc(D.customer.name) + ', ' + esc(D.customer.address) + '</p>' + docBody(d) + '<p class="sd-foot">Generated sample for a demo portal. ' + esc(C.full) + ' is a fictional company. This is not a real ' + esc(d.type.toLowerCase()) + '.</p></article>',
      foot: '<button type="button" class="btn btn-ghost" data-act="print">' + ic('print') + 'Print</button><button type="button" class="btn btn-primary" data-close data-autofocus>Close</button>' });
  }

  /* ── payments (information only) ── */
  function viewPayments() {
    var P = D.payments;
    var paid = P.rows.filter(function (r) { return /^(Paid|Received)$/.test(r[3]); }).reduce(function (a, r) { return a + r[2]; }, 0);
    return '<div class="page-head"><h1>' + esc(P.title) + '</h1><p class="lede">' + esc(P.note) + '</p></div>' +
      '<section class="card pay-card"><ul class="pay-list">' + P.rows.map(function (r) {
        var k = /^(Paid|Received|Included)$/.test(r[3]) ? 'ok' : /Approved|Due/.test(r[3]) ? 'now' : 'next';
        return '<li><span class="pay-main"><span class="pay-label">' + esc(r[0]) + '</span><span class="mono pay-date">' + fShort(r[1]) + '</span></span><span class="pay-amt"><b class="mono">' + (r[2] ? money(r[2]) : 'Included') + '</b>' + chip(k, r[3]) + '</span></li>';
      }).join('') + '</ul><dl class="totals"><div class="grand"><dt>Paid or received to date</dt><dd class="mono">' + money(paid) + '</dd></div></dl></section>' +
      '<div class="banner banner-info"><div><p><b>This page is information only.</b></p><p>Online payments would be connected in production. This demo never asks for card or bank details.</p></div></div><p class="tag tag-line">Demo figures.</p>';
  }

  /* ── account + more sheets ── */
  function accountSheet() {
    dialog({ cls: 'dlg-menu', title: 'Account',
      body: '<div class="acct-card"><span class="avatar avatar-lg" aria-hidden="true">' + esc(D.customer.initials) + '</span><div><p class="acct-name">' + esc(D.customer.name) + '</p><p class="muted">' + esc(D.customer.email) + '</p><p class="muted">' + esc(D.customer.address) + '</p></div></div>' +
        '<ul class="menu"><li><a href="' + SITE + '" target="_top">' + ic('site') + '<span>Back to ' + esc(C.name) + ' website</span></a></li><li><button type="button" data-act="reset">' + ic('reset') + '<span>Reset demo data<small>Clears approvals, messages and reschedules</small></span></button></li><li><button type="button" data-act="signout">' + ic('out') + '<span>Sign out</span></button></li></ul><p class="fine">' + DEMO_LINE + '</p>' });
  }
  function moreSheet() {
    var n = openCount();
    dialog({ cls: 'dlg-menu', title: 'More',
      body: '<ul class="menu">' + NAV.filter(function (x) { return TABS.indexOf(x[0]) < 0; }).map(function (x) { return '<li><a href="#/' + x[0] + '" data-close>' + ic(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === 'proposals' && n ? '<b class="count">' + n + '</b>' : '') + '</a></li>'; }).join('') +
        '<li class="menu-gap"><a href="' + SITE + '" target="_top">' + ic('site') + '<span>Back to ' + esc(C.name) + ' website</span></a></li><li><button type="button" data-act="account">' + ic('home') + '<span>Account, reset and sign out</span></button></li></ul>' });
  }

  /* ── router ── */
  function current() { return (location.hash.replace(/^#\/?/, '') || 'home').split('/'); }
  var lastSec = null;
  function route(keep) {
    if (!S.in) { closeLayer(); shellBuilt = false; lastSec = null; viewSignin(); document.body.dataset.view = 'signin'; return; }
    if (!shellBuilt) buildShell();
    var r = current(), sec = r[0], html, after;
    if (sec === 'timeline') html = viewTimeline();
    else if (sec === 'photos') html = viewPhotos();
    else if (sec === 'proposals') html = r[1] ? viewProposal(r[1]) : viewProposals();
    else if (sec === 'messages') { html = viewMessages(); after = afterMessages; }
    else if (sec === 'appointments') html = viewAppointments();
    else if (sec === 'documents') { html = viewDocuments(); after = afterDocuments; }
    else if (sec === 'payments') html = viewPayments();
    else { sec = 'home'; html = viewHome(); after = afterHome; }
    var view = app.querySelector('#view');
    view.innerHTML = html; view.className = 'view view-' + sec + (r[1] ? ' view-detail' : '');
    document.body.dataset.view = sec + (r[1] ? '-detail' : '');
    markNav(sec);
    if (after) after();
    if (!keep) {
      window.scrollTo(0, 0);
      if (lastSec !== null) app.querySelector('#main').focus({ preventScroll: true });
    } else if (sec === 'home') {
      /* re-render in place: no need to replay the ring */
    }
    lastSec = sec;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    lastTrigger = b.closest('#layer') ? null : b;
    var act = b.dataset.act, id = b.dataset.id;
    if (act === 'account') accountSheet();
    else if (act === 'more') moreSheet();
    else if (act === 'photo') lightbox(+b.dataset.i);
    else if (act === 'approve') approveFlow(id);
    else if (act === 'changes') changesFlow(id);
    else if (act === 'print') window.print();
    else if (act === 'ics') icsDownload(id);
    else if (act === 'resched') reschedFlow(id);
    else if (act === 'doc') docView(id);
    else if (act === 'doc-type') { docType = b.dataset.type; refreshDocs(); }
    else if (act === 'doc-clear') { docQ = ''; docType = 'All'; var q = app.querySelector('#doc-q'); q.value = ''; refreshDocs(); q.focus(); }
    else if (act === 'reset') { S = blank(); S.in = true; save(); pendingAck = false; closeLayer(); route(true); toast('Demo data reset'); }
    else if (act === 'signout') { S.in = false; save(); closeLayer(); history.replaceState(null, '', location.pathname + location.search); route(); var h = app.querySelector('.signin-form h2'); if (h) { h.tabIndex = -1; h.focus(); } }
  });
  window.addEventListener('hashchange', function () { closeLayer(); route(); });
  route();
})();
