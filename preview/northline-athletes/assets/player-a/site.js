/* Northline concept: player site, layout A ("Field General").
 *
 * Every word of athlete content on this page comes from the shared store:
 *   var a = T5.athlete(T5.pageSlug())
 * so one template serves any athlete, and a dashboard edit shows up here live (T5.on).
 * Nothing here invents a fact. Reported details carry their source until Northline approves them.
 */
(function (w, d) {
  'use strict';
  var T5 = w.T5;
  if (!T5) return;

  var html = d.documentElement;
  var esc = T5.esc;
  var slug = T5.pageSlug();
  var reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var motion = !reduced && 'IntersectionObserver' in w;
  if (motion) html.classList.add('motion');

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function part(name) { return $('[data-el="' + name + '"]'); }
  function safeUrl(u) { return /^https?:\/\//i.test((u || '').trim()) ? u.trim() : ''; }

  var site = $('#site'), off = $('#off'), hdr = $('#hdr'), hero = $('#top'), driveSec = $('#drive');
  var a = null;            // the athlete this page is about
  var sig = '';            // last rendered state, to skip renders that change nothing here
  var renders = 0;
  var curVid = 0, lbIdx = 0, statsSeen = false, lit = false;

  /* Library photos that show a person. They are atmosphere, never the athlete, and say so. */
  var PERSON = { 'qb-dusk': 1, 'back-two': 1, 'tackle': 1, 'goal-line': 1, 'scrimmage': 1, 'overhead': 1, 'chalk-talk': 1, 'cleats': 1, 'tunnel': 1 };
  function isUpload(key) { return /^(data:|blob:|https?:)/.test(key || ''); }
  function showsPerson(key) { return !isUpload(key) && (!!PERSON[String(key || '').replace(/-c$/, '')] || (/^nl-/.test(key || '') && !/^nl-(stadium|smoke-b)/.test(key || ''))); }
  function first() { return (a && (a.first || a.name.split(' ')[0])) || ''; }
  function notLabel() { return 'Stock photo'; }

  /* ------------------------------------------------------------------ colour */
  function rgb(h) {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    var n = parseInt(h, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function lum(c) {
    var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(x, y) { var lx = lum(x), ly = lum(y); return (Math.max(lx, ly) + 0.05) / (Math.min(lx, ly) + 0.05); }
  function mix(x, y, t) { return x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }); }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
  function rgba(c, al) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; }
  /* Walk a colour toward a target until it clears a contrast ratio against a background. */
  function toward(c, target, bg, min) {
    for (var t = 0; t <= 1.0001; t += 0.04) { var m = mix(c, target, t); if (contrast(m, bg) >= min) return m; }
    return target;
  }

  function theme() {
    var col = (a && a.site && a.site.colors) || {};
    var acc = rgb(col.accent) || [20, 99, 255], ink = rgb(col.ink) || [4, 6, 11], paper = rgb(col.paper) || [243, 246, 251];
    var W = [255, 255, 255], K = [11, 11, 12];
    var onInk = contrast(paper, ink) >= 7 ? paper : (lum(ink) > 0.4 ? K : W);
    var onPaper = contrast(ink, paper) >= 7 ? ink : (lum(paper) > 0.4 ? K : W);
    var onAcc = contrast(W, acc) >= 4.5 ? W : (contrast(K, acc) >= contrast(W, acc) ? K : W);
    var set = {
      '--accent': hex(acc), '--ink': hex(ink), '--paper': hex(paper),
      '--on-accent': hex(onAcc), '--on-ink': hex(onInk), '--on-paper': hex(onPaper),
      '--accent-soft': hex(toward(acc, onInk, ink, 5.4)),          // small accent text on the dark ground
      '--accent-deep': hex(toward(acc, onPaper, paper, 5)),        // small accent text on the light ground
      '--mut-ink': hex(toward(mix(onInk, ink, 0.4), onInk, ink, 6)),
      '--mut-paper': hex(toward(mix(onPaper, paper, 0.36), onPaper, paper, 6)),
      '--ink-2': hex(mix(ink, onInk, 0.065)), '--paper-2': hex(mix(paper, onPaper, 0.07)),
      '--ln-ink': rgba(onInk, 0.17), '--ln-paper': rgba(onPaper, 0.17), '--ln-accent': rgba(onAcc, 0.34)
    };
    for (var k in set) html.style.setProperty(k, set[k]);
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', hex(ink));
  }

  /* ------------------------------------------------------------------ verification marker */
  function vf(key, plain) {
    if (!a || a.approved || !key) return '';
    var s = T5.src(key); if (!s) return '';
    var nm = esc(s.name), u = safeUrl(s.url);
    return '<span class="vf"><i aria-hidden="true"></i><span><span class="sr">Pending agency approval. </span>Source: ' +
      (u && !plain ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + nm + '<span class="sr"> (opens in a new tab)</span></a>' : nm) + '</span></span>';
  }
  function hasSources() {
    var all = [].concat(a.facts || [], a.stats || [], a.honors || [], a.milestones || []);
    return all.some(function (x) { return x.src && T5.src(x.src); });
  }

  function show(id, on) {
    var s = d.getElementById(id); if (s) s.hidden = !on;
    $$('[data-nav="' + id + '"]').forEach(function (n) { n.hidden = !on; });
  }

  /* ------------------------------------------------------------------ plain text slots */
  function text() {
    var t = {
      pos: a.pos || '', name: a.name, first: first(), last: a.last || a.name,
      kicker: a.site.hero.kicker || [a.position, a.school].filter(Boolean).join(' · '),
      tagline: a.site.hero.tagline || a.bio || '', storyHeading: a.site.storyHeading || a.bio || ''
    };
    $$('[data-t]').forEach(function (n) { var k = n.getAttribute('data-t'); if (k in t) n.textContent = t[k]; });
    $('.hdr__pos').hidden = !t.pos;
    d.title = a.name + ' | ' + [a.position, a.school].filter(Boolean).join(', ');
  }

  /* ------------------------------------------------------------------ hero */
  function nameLines(s) {
    var words = String(s || '').trim().split(/\s+/).filter(Boolean);
    if (words.length <= 3) return words;
    var out = [words[0]], total = words.join(' ').length;      // long names: balance into two lines
    for (var i = 1; i < words.length; i++) {
      if (out.length === 1 && out[0].length + 1 + words[i].length <= total / 2 + 2) out[0] += ' ' + words[i];
      else if (out.length === 1) out.push(words[i]);
      else out[1] += ' ' + words[i];
    }
    return out;
  }

  function heroRender() {
    var key = a.site.hero.image || 'lights-mist-c', img = part('heroimg');
    if (img.getAttribute('data-key') !== key) {
      img.setAttribute('data-key', key);
      if (isUpload(key)) { img.removeAttribute('srcset'); img.src = key; }
      else { img.srcset = T5.img(key, 'sm') + ' 900w, ' + T5.img(key) + ' 1800w'; img.sizes = '100vw'; img.src = T5.img(key); }
    }
    var cap = part('herocap');
    cap.hidden = !showsPerson(key); cap.textContent = notLabel();

    var h1 = part('heroname'), head = a.site.hero.headline || a.name;
    h1.setAttribute('aria-label', head);
    h1.innerHTML = nameLines(head).map(function (l) { return '<span class="ln" aria-hidden="true"><span class="ln__t">' + esc(l) + '</span></span>'; }).join('');

    var from = a.school || '', to = a.next || '';
    part('heropath').innerHTML = (from ? '<b>' + esc(from) + '</b>' : '') +
      (from && to ? '<span aria-hidden="true">&rarr;</span><span class="sr"> to </span>' : '') + (to ? '<b>' + esc(to) + '</b>' : '') +
      (a.location ? '<br>' + esc(a.location) : '');
  }

  /* The name is fitted, not sized: Anybody's width axis is tuned line by line until every line runs edge to edge. */
  var meas;
  function measure(txt, wd) {
    if (!meas) { var mb = d.createElement('div'); mb.className = 'hero__measbox'; mb.setAttribute('aria-hidden', 'true'); meas = d.createElement('span'); meas.className = 'hero__meas'; mb.appendChild(meas); d.body.appendChild(mb); }
    meas.style.fontVariationSettings = '"wdth" ' + wd;
    meas.textContent = txt;
    return meas.getBoundingClientRect().width;      // width at 100px
  }
  function fitName() {
    var h1 = part('heroname'), lines = $$('.ln__t', h1);
    var box = h1.clientWidth - 2, heroH = hero.clientHeight;
    if (!lines.length || box < 50 || !heroH) return;
    var small = w.innerWidth < 760;
    var WMIN = small ? 74 : 96, WMAX = 150, LH = 0.87;
    var byHeight = heroH * (small ? 0.4 : 0.55) / (lines.length * LH);
    var widest = 0;
    lines.forEach(function (l) { widest = Math.max(widest, measure(l.textContent, WMIN)); });
    var F = Math.max(30, Math.min(byHeight, box * 100 / widest));
    var target = box * 100 / F;
    lines.forEach(function (l) {
      var txt = l.textContent, wd;
      if (measure(txt, WMAX) <= target) wd = WMAX;
      else if (measure(txt, WMIN) >= target) wd = WMIN;
      else { var lo = WMIN, hi = WMAX; for (var i = 0; i < 9; i++) { var mid = (lo + hi) / 2; if (measure(txt, mid) > target) hi = mid; else lo = mid; } wd = lo; }
      l.style.fontVariationSettings = '"wdth" ' + wd.toFixed(1);
      l.style.fontStretch = wd.toFixed(1) + '%';
    });
    h1.style.fontSize = F.toFixed(1) + 'px';
    var over = 0;                                                   // belt and braces: never wider than the page
    lines.forEach(function (l) { over = Math.max(over, l.getBoundingClientRect().width); });
    if (over > box + 1) h1.style.fontSize = (F * box / over).toFixed(1) + 'px';
  }
  function light() { if (lit) return; lit = true; hero.classList.add('is-lit'); }

  /* ------------------------------------------------------------------ 01 story */
  function story() {
    part('about').innerHTML = (a.about && a.about.length ? a.about : [a.bio || '']).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    part('facts').innerHTML = (a.facts || []).map(function (f) {
      return '<div><dt>' + esc(f.k) + '</dt><dd>' + esc(f.v) + vf(f.src) + '</dd></div>';
    }).join('');
    part('facts').hidden = !(a.facts || []).length;
    part('portrait').innerHTML = a.photo
      ? '<img src="' + esc(T5.img(a.photo)) + '" alt="' + esc(a.name) + '" loading="lazy" decoding="async">'
      : '<div class="ph" role="img" aria-label="Portrait slot, awaiting rights-cleared photography"><span class="ph__pos" aria-hidden="true">' + esc(a.pos || first().charAt(0)) + '</span>' +
        '<p class="ph__lbl" aria-hidden="true">Portrait slot<span>Awaiting rights-cleared photography</span></p></div>';
    var need = !a.approved && hasSources();
    $$('[data-el="legend"]').forEach(function (n) { n.hidden = !need; });
    part('legend2').hidden = !!a.approved;
  }

  /* ------------------------------------------------------------------ 02 highlight reel */
  function reel() {
    var vs = a.site.videos || [];
    show('reel', vs.length > 0);
    if (!vs.length) return;
    if (curVid >= vs.length) curVid = 0;
    var v = vs[curVid], ready = !!T5.embed(v.url), key = a.site.hero.image || 'lights-mist-c';
    var poster = isUpload(key) ? key : T5.img(key, 'sm');
    part('stage').innerHTML =
      '<div class="screen">' +
        '<img class="screen__img" src="' + esc(poster) + '" alt="" loading="lazy" decoding="async">' +
        '<p class="screen__bars"><span class="screen__rec"><i aria-hidden="true"></i>Reel ' + pad(curVid + 1) + ' / ' + pad(vs.length) + '</span><span>' + (ready ? 'Ready to play' : 'Slot reserved') + '</span></p>' +
        '<button class="screen__play" type="button" data-play aria-haspopup="dialog" aria-label="' + (ready ? 'Play: ' : 'Open the reserved slot: ') + esc(v.title) + '"></button>' +
        '<div class="screen__meta"><p class="screen__kind">' + esc(v.kind || 'Video') + '</p><h3 class="screen__title">' + esc(v.title) + '</h3>' +
        (ready ? '' : '<p class="screen__note">Reserved for rights-cleared footage</p>') + '</div>' +
      '</div>' +
      '<ol class="playlist" aria-label="Playlist">' + vs.map(function (x, i) {
        return '<li><button class="pl" type="button" data-vid="' + i + '" aria-pressed="' + (i === curVid) + '">' +
          '<span class="pl__n" aria-hidden="true">' + pad(i + 1) + '</span><span class="pl__kind">' + esc(x.kind || 'Video') + '</span>' +
          '<span class="pl__title">' + esc(x.title) + '</span><span class="pl__state">' + (T5.embed(x.url) ? 'Ready to play' : 'Reserved for rights-cleared footage') + '</span></button></li>';
      }).join('') + '</ol>';
  }

  var tcTimer = 0;
  function playVideo(opener) {
    var v = (a.site.videos || [])[curVid]; if (!v) return;
    var em = T5.embed(v.url), frame = part('vframe');
    $('#vdlg-t').textContent = v.title;
    if (em && em.kind === 'file') frame.innerHTML = '<video src="' + esc(em.src) + '" controls autoplay playsinline></video>';
    else if (em) frame.innerHTML = '<iframe src="' + esc(em.src) + '" title="' + esc(v.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    else {
      frame.innerHTML = '<div class="slate"><div class="slate__in"><span class="slate__ring" aria-hidden="true"><b>' + pad(curVid + 1) + '</b></span>' +
        '<p class="slate__k">Concept placeholder</p><p class="slate__h">Reserved for rights-cleared footage</p>' +
        '<p class="slate__p">“' + esc(v.title) + '” plays here once the film is cleared. A YouTube, Vimeo or video file link added in the Northline dashboard fills this slot.</p></div>' +
        '<span class="slate__tc" aria-hidden="true">00:00:00:00</span><span class="slate__tag" aria-hidden="true">' + esc(v.kind || 'Video') + '</span></div>';
      var tc = $('.slate__tc', frame), t0 = Date.now();
      if (motion) tcTimer = w.setInterval(function () {
        var ms = Date.now() - t0, s = Math.floor(ms / 1000);
        tc.textContent = '00:' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + ':' + pad(Math.floor((ms % 1000) / 41.7) % 24);
      }, 83);
    }
    openDlg($('#vdlg'), opener);
  }

  /* ------------------------------------------------------------------ 03 athletic profile */
  function statHTML(s, lead) {
    var val = '<span class="stat__v"><span aria-hidden="true" data-count="' + esc(s.value) + '">' + esc(s.value) + '</span><span class="sr">' + esc(s.value) + '</span></span>';
    return lead
      ? '<div class="stat stat--lead rv">' + val + '<div class="stat__side"><p class="stat__l">' + esc(s.label) + '</p>' + vf(s.src) + '</div></div>'
      : '<div class="stat rv">' + val + '<p class="stat__l">' + esc(s.label) + '</p>' + vf(s.src) + '</div>';
  }
  function profile() {
    var st = a.stats || [], hn = a.honors || [];
    show('profile', st.length + hn.length > 0);
    part('stats').innerHTML = (st[0] ? statHTML(st[0], true) : '') +
      (st.length > 1 ? '<div class="stats__row">' + st.slice(1).map(function (s) { return statHTML(s, false); }).join('') + '</div>' : '');
    part('honors').hidden = !hn.length;
    part('honors').innerHTML = hn.length ? '<p class="honors__lbl">Honors</p><ul>' + hn.map(function (h) {
      return '<li class="rv"><span class="honors__t">' + esc(h.t) + '</span>' + vf(h.src) + '</li>';
    }).join('') + '</ul>' : '';
  }
  /* Numbers too wide for their column shrink to fit, whatever the dashboard types in. */
  function fitStats() {
    $$('.stat__v').forEach(function (v) {
      v.style.fontSize = '';
      var cell = v.parentElement, cs = w.getComputedStyle(cell);
      var avail = cell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (cell.classList.contains('stat--lead') && w.innerWidth >= 720) avail = avail * 0.74;
      var inner = v.firstElementChild, wid = inner ? inner.getBoundingClientRect().width : 0;
      if (wid > avail && avail > 0) v.style.fontSize = (parseFloat(w.getComputedStyle(v).fontSize) * avail / wid * 0.98).toFixed(1) + 'px';
    });
  }
  function countUp() {
    statsSeen = true;
    $$('[data-count]').forEach(function (n) {
      var final = n.getAttribute('data-count'), m = /^(\D*)(\d[\d,]*)(\D*)$/.exec(final);
      if (!m || !motion) { n.textContent = final; return; }       // "14-0", "6-1", "3★": shown as they are
      var end = parseInt(m[2].replace(/,/g, ''), 10), commas = m[2].indexOf(',') > -1, t0 = 0, dur = 1150;
      if (!isFinite(end) || end === 0) { n.textContent = final; return; }
      (function tick(now) {
        if (!t0) t0 = now;
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3), val = Math.round(end * e);
        n.textContent = m[1] + (commas ? val.toLocaleString('en-US') : val) + m[3];
        if (p < 1) w.requestAnimationFrame(tick); else n.textContent = final;
      })(w.performance.now());
    });
  }

  /* ------------------------------------------------------------------ 04 the drive */
  var dr = { N: 0, mode: '', act: -1, pts: [], arcs: [], live: [], len: [], mk: [], ball: null, svg: null, items: [] };
  var EZ = 0.07;                                                     // each end zone, as a share of the field
  function yards(i, N) { return N < 2 ? 50 : 10 + (i / (N - 1)) * 95; }   // from the own goal line; past 100 is the end zone
  function spot(i, N) { var y = yards(i, N), r = Math.round(y); return y >= 100 ? 'End zone' : r === 50 ? 'Midfield' : r < 50 ? 'Own ' + r : 'Opp ' + (100 - r); }
  function fracX(i, N) { var y = yards(i, N); return y >= 100 ? 1 - EZ + EZ * 0.36 : EZ + (y / 100) * (1 - 2 * EZ); }
  function dwell(t) { var u = clamp((t - 0.2) / 0.6, 0, 1); return u * u * (3 - 2 * u); }   // the ball rests on each play

  function driveBuild() {
    var ms = a.milestones || [], N = ms.length;
    show('drive', N > 0);
    dr.N = N; dr.act = -1;
    if (!N) return;
    part('plays').innerHTML = ms.map(function (m, i) {
      return '<li class="play" data-i="' + i + '"><div class="play__in">' +
        '<p class="play__head"><span class="play__n">Play ' + pad(i + 1) + '</span><span class="play__spot">' + spot(i, N) + '</span></p>' +
        '<p class="play__when">' + esc(m.when) + '</p><h3 class="play__title">' + esc(m.title) + '</h3>' +
        '<p class="play__text">' + esc(m.text) + '</p>' + vf(m.src) + '</div></li>';
    }).join('');
    dr.items = $$('.play', part('plays'));

    // the field: end zones named for where the athlete starts and where the drive is headed
    var to = a.next || a.school || 'End zone', from = a.next ? (a.school || '').replace(/ High School$/, ' HS') : (a.location || '');
    var f = '<div class="field__ez"><span>' + esc(from) + '</span></div><div class="field__ez field__ez--r"><span>' + esc(to) + '</span></div>' +
      '<i class="field__hash field__hash--t"></i><i class="field__hash field__hash--b"></i>';
    for (var k = 1; k <= 9; k++) {
      var x = (EZ + k * (1 - 2 * EZ) / 10) * 100, n = k <= 5 ? k * 10 : (10 - k) * 10;
      f += '<i class="field__yl' + (k === 5 ? ' field__yl--mid' : '') + '" style="left:' + x.toFixed(2) + '%"></i>' +
        '<b class="field__num field__num--t" style="left:' + x.toFixed(2) + '%">' + n + '</b><b class="field__num field__num--b" style="left:' + x.toFixed(2) + '%">' + n + '</b>';
    }
    f += '<svg aria-hidden="true" focusable="false"></svg>';
    for (var i = 0; i < N; i++) f += '<span class="mk" data-i="' + i + '"><b>' + pad(i + 1) + '</b></span>';
    f += '<span class="ball"></span>';
    var field = part('field');
    field.innerHTML = f;
    dr.svg = $('svg', field); dr.mk = $$('.mk', field); dr.ball = $('.ball', field);
    dr.mode = '';
    driveMode();
  }

  function fieldDraw() {
    var field = part('field'), W = field.clientWidth, H = field.clientHeight, N = dr.N;
    if (!W || !H || !N) return false;
    var base = H * 0.6, ghost = '', live = '';
    dr.pts = []; dr.arcs = [];
    for (var i = 0; i < N; i++) dr.pts.push({ x: fracX(i, N) * W, y: base });
    for (i = 0; i < N - 1; i++) {
      var p0 = dr.pts[i], p1 = dr.pts[i + 1], c = { x: (p0.x + p1.x) / 2, y: base - Math.min(H * 0.4, (p1.x - p0.x) * 0.62) };
      dr.arcs.push({ p0: p0, c: c, p1: p1 });
      var path = 'M' + p0.x.toFixed(1) + ' ' + p0.y.toFixed(1) + ' Q' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ' ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1);
      ghost += '<path class="arc arc--ghost" d="' + path + '"/>'; live += '<path class="arc arc--live" d="' + path + '"/>';
    }
    dr.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    dr.svg.innerHTML = ghost + live;
    dr.live = $$('.arc--live', dr.svg);
    dr.len = dr.live.map(function (p) { return p.getTotalLength(); });
    dr.live.forEach(function (p, j) { p.style.strokeDasharray = dr.len[j] + ' ' + dr.len[j]; });
    dr.mk.forEach(function (m, j) { m.style.left = dr.pts[j].x.toFixed(1) + 'px'; m.style.top = base.toFixed(1) + 'px'; });
    $$('.field__ez span', field).forEach(function (s) {             // long school names: tighten, then trim, to stay inside the end zone
      if (!s.hasAttribute('data-full')) s.setAttribute('data-full', s.textContent);
      var full = s.getAttribute('data-full'), max = H * 0.9, n = full.length;
      s.textContent = full; s.style.letterSpacing = '';
      if (s.offsetHeight > max) s.style.letterSpacing = '.04em';
      while (s.offsetHeight > max && n > 4) { n--; s.textContent = full.slice(0, n).trim() + '\u2026'; }
    });
    return true;
  }

  /* Which way the drive is shown: pinned field (wide + motion), sideline rail (phones), or all laid out (reduced motion). */
  function driveMode() {
    var N = dr.N; if (!N) return;
    var want = !motion ? 'static' : (N >= 2 && N <= 8 && w.innerWidth >= 960 && w.innerHeight >= 620) ? 'pin' : 'rail';
    if (want !== dr.mode) {
      driveSec.classList.remove('drive--static', 'drive--pin', 'drive--rail');
      driveSec.classList.add('drive--' + want);
      dr.mode = want; dr.act = -1;
      dr.items.forEach(function (li, i) {
        var box = li.firstElementChild;
        li.classList.remove('is-now'); li.classList.toggle('is-past', want === 'static');
        if (want === 'pin') { box.setAttribute('role', 'button'); box.setAttribute('tabindex', '0'); box.setAttribute('aria-label', 'Go to play ' + (i + 1) + ': ' + $('.play__title', li).textContent); }
        else { box.removeAttribute('role'); box.removeAttribute('tabindex'); box.removeAttribute('aria-label'); }
      });
    }
    driveSec.style.setProperty('--plays', N);
    part('drivecount').hidden = want !== 'pin';
    if (w.innerWidth >= 960 && fieldDraw() && want !== 'pin') driveAt(1);      // static field: the whole drive, drawn
    if (want === 'static') driveSec.style.setProperty('--p', 1);
    driveTick();
  }

  /* Put the ball p of the way down the field (0..1). */
  function driveAt(p) {
    var N = dr.N; if (!dr.pts.length) return;
    if (N < 2) { dr.ball.style.transform = 'translate(' + dr.pts[0].x + 'px,' + dr.pts[0].y + 'px)'; dr.mk[0].classList.add('is-past', 'is-now'); return 0; }
    var f = p * (N - 1), k = Math.min(N - 2, Math.floor(f)), t = dwell(f - k), u = 1 - t, A = dr.arcs[k];
    dr.live.forEach(function (path, j) { path.style.strokeDashoffset = (dr.len[j] * (1 - (j < k ? 1 : j > k ? 0 : t))).toFixed(1); });
    var x = u * u * A.p0.x + 2 * u * t * A.c.x + t * t * A.p1.x, y = u * u * A.p0.y + 2 * u * t * A.c.y + t * t * A.p1.y;
    var dx = 2 * u * (A.c.x - A.p0.x) + 2 * t * (A.p1.x - A.c.x), dy = 2 * u * (A.c.y - A.p0.y) + 2 * t * (A.p1.y - A.c.y);
    var rot = Math.atan2(dy, dx) * Math.min(1, t * 5, u * 5);         // nose follows the arc, level at rest
    dr.ball.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + rot.toFixed(3) + 'rad)';
    var act = t >= 0.5 ? k + 1 : k;
    dr.mk.forEach(function (m, j) { m.classList.toggle('is-past', j <= act); m.classList.toggle('is-now', j === act); });
    return act;
  }

  function driveNow(i) {
    if (i === dr.act) return;
    dr.act = i;
    var m = (a.milestones || [])[i]; if (!m) return;
    part('now').innerHTML = '<div class="now__in"><p class="now__when">' + esc(m.when) + '<span class="now__spot">Ball on: ' + spot(i, dr.N) + '</span></p>' +
      '<h3 class="now__title">' + esc(m.title) + '</h3><p class="now__text">' + esc(m.text) + '</p>' + vf(m.src, true) + '</div>';
    part('drivecount').innerHTML = 'Play <b>' + pad(i + 1) + '</b> / ' + pad(dr.N);
    dr.items.forEach(function (li, j) { li.classList.toggle('is-now', j === i); li.classList.toggle('is-past', j < i); });
  }

  function driveTick() {
    if (!dr.N || driveSec.hidden) return;
    if (dr.mode === 'pin') {
      var r = driveSec.getBoundingClientRect(), stick = w.innerHeight - hdr.offsetHeight, span = r.height - stick;
      var p = span > 0 ? clamp((hdr.offsetHeight - r.top) / span, 0, 1) : 0;
      driveNow(driveAt(p));
    } else if (dr.mode === 'rail') {
      var list = part('plays'), lr = list.getBoundingClientRect();
      var q = lr.height ? clamp((w.innerHeight * 0.62 - lr.top) / lr.height, 0, 1) : 0;
      driveSec.style.setProperty('--p', q.toFixed(4));
      dr.items.forEach(function (li) { li.classList.toggle('is-past', li.offsetTop + 34 <= q * lr.height); });
    }
  }
  function driveGo(i) {                                              // jump the page to a given play (pinned mode)
    if (dr.mode !== 'pin' || dr.N < 2) return;
    var r = driveSec.getBoundingClientRect(), stick = w.innerHeight - hdr.offsetHeight;
    var top = w.scrollY + r.top - hdr.offsetHeight + (i / (dr.N - 1)) * (r.height - stick);
    w.scrollTo({ top: Math.round(top) + 1, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------ 05 gallery */
  function galItems() { return (a.site.gallery || []).filter(function (g) { return g && g.img; }); }
  function gallery() {
    var gs = galItems();
    show('gallery', gs.length > 0);
    part('gallery').innerHTML = gs.map(function (g, i) {
      var up = isUpload(g.img), person = showsPerson(g.img);
      return '<button class="gal__it rv' + (up ? ' gal__it--fit' : '') + '" type="button" data-gal="' + i + '" aria-haspopup="dialog" aria-label="Open photo ' + (i + 1) + (g.cap ? ': ' + esc(g.cap) : '') + '">' +
        '<img src="' + esc(up ? g.img : T5.img(g.img, 'sm')) + '" alt="" loading="lazy" decoding="async">' +
        '<span class="gal__n" aria-hidden="true">' + pad(i + 1) + '</span>' +
        '<span class="gal__cap"><b>' + esc(g.cap || '') + '</b>' + (person ? '<small>' + esc(notLabel()) + '</small>' : '') + '</span></button>';
    }).join('');
    part('galnote').textContent = a.photo ? '' : 'Atmosphere photography. Photos of ' + first() + ' are added once rights are cleared.';
    part('galnote').hidden = !!a.photo;
  }
  function lbShow(i) {
    var gs = galItems(); if (!gs.length) return;
    lbIdx = (i + gs.length) % gs.length;
    var g = gs[lbIdx], img = part('lbximg');
    img.src = T5.img(g.img); img.alt = g.cap || 'Photo ' + (lbIdx + 1);
    part('lbxn').textContent = pad(lbIdx + 1) + ' / ' + pad(gs.length);
    part('lbxcap').innerHTML = '<b>' + esc(g.cap || '') + '</b>' + (showsPerson(g.img) ? '<small>' + esc(notLabel()) + '</small>' : '');
    $$('.lbx__nav').forEach(function (b) { b.hidden = gs.length < 2; });
  }

  /* ------------------------------------------------------------------ 06 news + connect */
  function news() {
    var ns = a.site.news || [];
    var soc = (a.site.socials || []).filter(function (s) { return s && s.label && safeUrl(s.url); });
    var sp = (a.site.sponsors || []).filter(function (s) { return s && s.label; });
    var merch = safeUrl(a.site.merch);
    show('news', ns.length + soc.length + sp.length > 0 || !!merch);
    part('news').hidden = !ns.length;
    part('news').innerHTML = ns.map(function (n) {
      return '<article class="nw rv"><p class="nw__date">' + esc(T5.date(n.date, true)) + '</p><div><h3 class="nw__title">' + esc(n.title) + '</h3>' +
        (n.text ? '<p class="nw__text">' + esc(n.text) + '</p>' : '') + '</div></article>';
    }).join('');
    function ext(s) { var u = safeUrl(s.url); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s.label) + '<span class="sr"> (opens in a new tab)</span></a>' : '<span class="connect__quiet">' + esc(s.label) + '</span>'; }
    var out = '';
    if (soc.length) out += '<p class="connect__row"><span class="connect__lbl">Follow</span>' + soc.map(ext).join('') + '</p>';
    if (sp.length) out += '<p class="connect__row"><span class="connect__lbl">Partners</span>' + sp.map(ext).join('') + '</p>';
    if (merch) out += '<p class="connect__row"><span class="connect__lbl">Shop</span><a href="' + esc(merch) + '" target="_blank" rel="noopener">Official merchandise<span class="sr"> (opens in a new tab)</span></a></p>';
    if (!soc.length && !sp.length) out += '<p class="connect__quiet">Social accounts and authorized partners appear here once they are confirmed.</p>';
    else if (!soc.length) out += '<p class="connect__quiet">Social accounts appear here once ' + esc(first()) + ' connects them.</p>';
    else if (!sp.length) out += '<p class="connect__quiet">Partners appear here once authorized.</p>';
    part('connect').innerHTML = out;
  }

  /* ------------------------------------------------------------------ 07 inquiry form */
  var form = $('#inqform'), formWrap = part('formwrap'), formHome = null;
  function formOptions() {
    var sel = $('#f-campaign'); if (sel.options.length) return;
    var types = ((T5.get().agency.partners || {}).types || []).slice();
    if (types.indexOf('Media or interview') < 0) types.splice(Math.max(0, types.length - 1), 0, 'Media or interview');
    sel.innerHTML = '<option value="">Choose one</option>' + types.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('');
  }
  function fieldError(input, msg) {
    var box = input.closest('.fld'), old = $('.fld__err', box), id = input.id + '-err';
    if (old) old.remove();
    if (!msg) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
    input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id);
    var p = d.createElement('p'); p.className = 'fld__err'; p.id = id; p.textContent = msg;
    box.appendChild(p);
  }
  function check(input) {
    var v = input.value.trim(), label = $('label', input.closest('.fld')).firstChild.textContent.trim().toLowerCase(), msg = '';
    if (!v) msg = input.tagName === 'SELECT' ? 'Choose an option.' : 'Add ' + (label === 'email' ? 'an email address' : label === 'message' ? 'a short message' : label) + '.';
    else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'That email address does not look complete.';
    fieldError(input, msg);
    return !msg;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fields = $$('input, select, textarea', form), bad = fields.filter(function (f) { return !check(f); });
    if (bad.length) { bad[0].focus(); return; }
    var q = T5.addInquiry({
      type: 'brand', name: form.name.value.trim(), org: form.org.value.trim(), email: form.email.value.trim(),
      athletes: [a.name], campaign: form.campaign.value, timeline: form.timeline.value, message: form.message.value.trim(),
      source: a.name + ' site'
    });
    form.reset();
    formHome = form.parentNode;
    form.hidden = true;
    var done = d.createElement('div');
    done.className = 'sent'; done.setAttribute('role', 'status'); done.setAttribute('tabindex', '-1');
    done.innerHTML = '<p class="sent__k">Demo · filed, not emailed</p><h3 class="sent__h">Routed to Northline.</h3>' +
      '<p>Thanks, ' + esc(q.name.split(' ')[0]) + '. In this concept nothing is sent: your inquiry about ' + esc(a.name) + ' was filed in the Northline dashboard inbox in this browser, which is where the agency would pick it up.</p>' +
      '<p class="sent__row"><a class="btn" href="' + T5.url('demo-admin/') + '" data-curtain="admin">Open the dashboard inbox <i aria-hidden="true"></i></a>' +
      '<button class="btn btn--line" type="button" data-again>Send another</button></p>';
    formWrap.appendChild(done);
    done.focus();
  });
  form.addEventListener('focusout', function (e) { if (e.target.matches && e.target.matches('[aria-invalid="true"]')) check(e.target); });

  /* ------------------------------------------------------------------ Northline, footer, media kit */
  function tail() {
    part('profilelink').href = T5.profileUrl(a.slug);
    var bits = [a.position, a.classYear ? 'Class of ' + a.classYear : '', a.school, a.location].filter(Boolean).map(esc).join(' · ');
    var dom = (a.site.domain || '').trim();
    part('ftrmeta').innerHTML = bits + (dom ? '<br>' + esc(dom) : '');
  }
  function kitHTML() {
    var ag = T5.get().agency, pending = !a.approved;
    var line = [a.position, a.level, a.classYear ? 'Class of ' + a.classYear : ''].filter(Boolean).join(' · ');
    var where = [a.school, a.location].filter(Boolean).join(' · ') + (a.next ? ' · Next: ' + a.next : '');
    var facts = (a.facts || []).map(function (f) {
      var s = pending && f.src && T5.src(f.src);
      return '<div><dt>' + esc(f.k) + '</dt><dd>' + esc(f.v) + (s ? '<small>Source: ' + esc(s.name) + '</small>' : '') + '</dd></div>';
    }).join('');
    var stats = (a.stats || []).slice(0, 5).map(function (s) { return '<div><b>' + esc(s.value) + '</b><span>' + esc(s.label) + '</span></div>'; }).join('');
    var honors = (a.honors || []).map(function (h) { return '<li>' + esc(h.t) + '</li>'; }).join('');
    return '<div class="kit__head"><p class="kit__k">Media kit · ' + esc(T5.date(Date.now(), true)) + '</p><h2 class="kit__name">' + esc(a.name) + '</h2>' +
      '<p class="kit__line">' + esc(line) + (where ? '<br>' + esc(where) : '') + '</p></div>' +
      '<div class="kit__cols"><div><h3>Bio</h3>' + [a.bio].concat(a.about || []).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      (honors ? '<h3 style="margin-top:18px">Honors</h3><ul class="kit__list">' + honors + '</ul>' : '') + '</div>' +
      '<div>' + (facts ? '<h3>At a glance</h3><dl class="kit__facts">' + facts + '</dl>' : '') + '</div></div>' +
      (stats ? '<div><h3>By the numbers</h3><div class="kit__stats">' + stats + '</div></div>' : '') +
      '<div class="kit__contact"><b>Media and sponsorship inquiries</b><span>Northline, on behalf of ' + esc(a.name) + '</span><a href="mailto:' + esc(ag.email) + '">' + esc(ag.email) + '</a></div>' +
      '<p class="kit__fine">' + (pending ? 'Concept media kit. Details marked pending are awaiting agency approval. ' : '') +
      'Photography and footage are supplied by Northline once rights are cleared.</p>';
  }

  /* ------------------------------------------------------------------ not published */
  function offRender() {
    var k = part('offk'), p = part('offp');
    if (a) {
      theme();
      k.textContent = a.name;
      p.textContent = a.visible ? 'This athlete site is switched off in the Northline dashboard. Switch it on there and it appears here.' : 'This athlete is not listed publicly right now.';
    } else {
      k.textContent = 'Athlete site';
      p.textContent = slug ? 'There is no athlete at this address.' : 'No athlete was chosen for this page.';
    }
    d.title = 'Not published | Powered by Northline';
  }

  /* ------------------------------------------------------------------ dialogs */
  var openers = {};
  function openDlg(dlg, opener) {
    if (!dlg || dlg.open) return;
    openers[dlg.id] = opener || d.activeElement;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function closeDlg(dlg) { if (!dlg) return; if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('close', function () {
      if (dlg.id === 'vdlg') { w.clearInterval(tcTimer); part('vframe').innerHTML = ''; }
      var o = openers[dlg.id];
      if (o && d.contains(o) && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) { o.focus(); } }
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(dlg); });          // the backdrop
  });

  d.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-open]'))) {
      var id = b.getAttribute('data-open'), from = b.closest('dialog');
      if (id === 'kit') part('kit').innerHTML = kitHTML();
      if (from) { var back = openers[from.id]; closeDlg(from); openDlg(d.getElementById(id), back); }
      else openDlg(d.getElementById(id), b);
      return;
    }
    if ((b = t.closest('[data-close]'))) { closeDlg(b.closest('dialog')); return; }
    if ((b = t.closest('[data-print]'))) {
      $('#kitprint').innerHTML = '<div class="kit__sheet">' + kitHTML() + '</div>';
      html.classList.add('print-kit');
      w.print();
      return;
    }
    if ((b = t.closest('[data-vid]'))) {
      curVid = +b.getAttribute('data-vid'); reel();
      var again = $('[data-vid="' + curVid + '"]'); if (again) again.focus();
      return;
    }
    if ((b = t.closest('[data-play]'))) { playVideo(b); return; }
    if ((b = t.closest('[data-gal]'))) { lbShow(+b.getAttribute('data-gal')); openDlg($('#lbx'), b); return; }
    if ((b = t.closest('[data-lbx]'))) { lbShow(lbIdx + (+b.getAttribute('data-lbx'))); return; }
    if ((b = t.closest('[data-again]'))) { b.closest('.sent').remove(); form.hidden = false; $('#f-name').focus(); return; }
    if ((b = t.closest('.drive--pin .play__in'))) { driveGo(+b.parentNode.getAttribute('data-i')); return; }
    if ((b = t.closest('#navsheet nav a'))) { closeDlg($('#navsheet')); return; }                  // then the link jumps as usual
  });
  d.addEventListener('keydown', function (e) {
    if ($('#lbx').open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); lbShow(lbIdx + (e.key === 'ArrowLeft' ? -1 : 1)); return; }
    var box = e.target.closest && e.target.closest('.drive--pin .play__in');
    if (box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); driveGo(+box.parentNode.getAttribute('data-i')); }
  });
  w.addEventListener('afterprint', function () { html.classList.remove('print-kit'); });

  /* ------------------------------------------------------------------ scroll + reveal */
  var io = null, statsIo = null;
  if (motion) {
    io = new w.IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.01 });
    statsIo = new w.IntersectionObserver(function (en) {
      if (en.some(function (x) { return x.isIntersecting; })) { statsIo.disconnect(); countUp(); }
    }, { threshold: 0.2 });
  }
  function watch() {
    var fresh = $$('.rv:not([data-rv])');
    fresh.forEach(function (n, i) {
      n.setAttribute('data-rv', '');
      if (!io || renders > 1) { n.classList.add('in'); return; }     // a live edit should not replay the entrance
      if (n.parentNode && n.parentNode.classList.contains('stats__row')) n.style.setProperty('--d', (i % 6) * 0.06 + 's');
      io.observe(n);
    });
    if (statsSeen || !statsIo) { if (!statsSeen) statsSeen = true; }
    else if (part('stats').firstChild) statsIo.observe(part('stats'));
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (site.hidden) return;
    var hr = hero.getBoundingClientRect(), hh = hdr.offsetHeight;
    hdr.classList.toggle('is-solid', hr.bottom <= hh + 6);
    if (motion && hr.bottom > 0) part('heroimg').style.transform = 'translate3d(0,' + clamp(-hr.top * 0.1, 0, hr.height * 0.055).toFixed(1) + 'px,0)';
    driveTick();
    var here = '';                                                    // which section the header points at
    $$('main > section[id]').forEach(function (s) { if (!s.hidden && s.getBoundingClientRect().top <= hh + 140) here = s.id; });
    $$('.hdr__nav a').forEach(function (l) { l.classList.toggle('is-here', l.getAttribute('data-nav') === here); });
  }
  function onScroll() { if (!ticking) { ticking = true; w.requestAnimationFrame(frame); } }
  w.addEventListener('scroll', onScroll, { passive: true });

  var rz = 0;
  function layout() { if (site.hidden) return; fitName(); fitStats(); driveMode(); frame(); }
  w.addEventListener('resize', function () { w.cancelAnimationFrame(rz); rz = w.requestAnimationFrame(layout); });

  /* ------------------------------------------------------------------ render */
  function render() {
    a = T5.athlete(slug);
    var ok = !!(a && a.visible && a.site && a.site.enabled);
    site.hidden = !ok; off.hidden = ok;
    if (!ok) { sig = ''; offRender(); return; }
    var now = JSON.stringify(a) + '|' + T5.get().agency.email + '|' + JSON.stringify(T5.get().sources || {});
    if (now === sig) return;
    sig = now; renders++;
    a.site.hero = a.site.hero || {};
    theme(); text(); heroRender(); story(); reel(); profile(); driveBuild(); gallery(); news(); formOptions(); tail();
    if ($('#kit').open) part('kit').innerHTML = kitHTML();
    if (statsSeen) $$('[data-count]').forEach(function (n) { n.textContent = n.getAttribute('data-count'); });
    watch();
    layout();
  }

  render();
  T5.on(render);

  // Fit once the display face is in, then let the lights come on. A wall-clock stop keeps the hero from ever waiting on a font.
  var fontsIn = d.fonts && d.fonts.load ? d.fonts.load('900 100px Anybody') : null;
  if (fontsIn && fontsIn.then) fontsIn.then(function () { layout(); light(); }, light);
  w.setTimeout(function () { layout(); light(); }, fontsIn ? 1100 : 60);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(layout);
  w.addEventListener('load', layout);
})(window, document);
