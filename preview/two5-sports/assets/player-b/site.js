/* Player site, layout B ("Enforcer").
 *
 * The page is one athlete's record from the shared store, drawn as a site:
 *   var A = T5.athlete(T5.pageSlug())
 * Nothing about any athlete is written in this file or in index.html. Change the record in the
 * dashboard and this page redraws itself (T5.on), including its colours.
 *
 * While A.approved is false, every reported fact carries a "pending TWO5 confirmation" marker and its source.
 */
(function (w, d) {
  'use strict';
  var T5 = w.T5;
  var app = d.getElementById('app');
  if (!T5 || !app) return;

  var root = d.documentElement;
  var esc = T5.esc;
  var reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var slug = T5.pageSlug();
  var $ = function (id) { return d.getElementById(id); };

  /* Library photos that show a person. None of them is the athlete, so each gets a caption saying so. */
  var PEOPLE = { 'scrimmage': 1, 'goal-line': 1, 'overhead': 1, 'tackle': 1, 'back-two': 1, 'qb-dusk': 1, 'chalk-talk': 1 };
  /* Pixel sizes of the library photos, so the page does not jump as they load. */
  var SIZE = {
    'lights-mist': [1024, 680], 'field-night': [1024, 768], 'floodlight': [960, 640], 'seats': [1024, 683], 'tunnel': [1024, 683],
    'hash': [768, 1024], 'goal-line': [1024, 681], 'scrimmage': [1024, 576], 'mics': [1300, 867], 'overhead': [1024, 695],
    'helmets': [1300, 867], 'cleats': [1024, 683], 'qb-dusk': [960, 640], 'back-two': [1024, 683], 'tackle': [1024, 731], 'chalk-talk': [1024, 680]
  };
  var TIMELINES = ['This month', 'Within 3 months', 'Within 6 months', 'Just exploring'];

  var A = null;            // the athlete on this page
  var live = false;        // true once the first draw has happened
  var lastKey = null;      // what the last draw was made from
  var filter = 'All';      // library filter
  var shot = 0;            // lightbox position
  var opener = null;       // element to hand focus back to when a dialog closes
  var partner = null;      // the inquiry section is kept between redraws so typing is never lost
  var partnerKey = '';
  var fileNo = 0;

  /* ---------------------------------------------------------------- small helpers */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function safe(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
  function base(key) { return String(key || '').replace(/-c$/, ''); }
  function isPeople(key) { return !!PEOPLE[base(key)]; }
  function isLib(key) { return !!key && !/^(data:|blob:|https?:)/.test(key); }
  function first() { return A.first || (A.name || '').split(' ')[0] || 'the athlete'; }
  function mark() { return ((A.site.hero && A.site.hero.headline) || A.name || '').trim(); }
  function label(key) {
    var m = T5.get().media || [];
    for (var i = 0; i < m.length; i++) if (m[i].key === key) return m[i].label;
    return '';
  }
  function dims(key) { var s = SIZE[base(key)]; return s && isLib(key) ? ' width="' + s[0] + '" height="' + s[1] + '"' : ''; }
  function file(text) { fileNo++; return 'File ' + pad(fileNo) + ' / ' + text; }
  function sh(no, title, id, sub, ctl) {
    return '<header class="sh' + (ctl ? ' sh--row' : '') + '"><div class="sh__in"><p class="sh__no">' + esc(no) + '</p>' +
      '<h2 class="sh__t rv" id="' + id + '">' + esc(title) + '</h2>' + (sub ? '<p class="sh__sub">' + esc(sub) + '</p>' : '') + '</div>' +
      (ctl ? '<div class="sh__ctl">' + ctl + '</div>' : '') + '</header>';
  }
  function ctl(forId, what) {
    return '<button type="button" class="sq" data-rail="prev" data-for="' + forId + '" aria-label="Previous ' + what + '"><span aria-hidden="true">&larr;</span></button>' +
      '<button type="button" class="sq" data-rail="next" data-for="' + forId + '" aria-label="Next ' + what + '"><span aria-hidden="true">&rarr;</span></button>';
  }

  /* Reported, not yet confirmed: a marker on the item, with its source. Gone once the agency approves the record. */
  function src(key) {
    if (A.approved || !key) return '';
    var s = T5.src(key);
    if (!s) return '';
    var name = esc(s.name), u = safe(s.url);
    return '<span class="vr"><i aria-hidden="true"></i><span><span class="sr">Publicly reported, pending TWO5 confirmation. </span>Reported · ' +
      (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + name + '<span class="sr"> (opens in a new tab)</span></a>' : name) + '</span></span>';
  }
  function note() {
    return A.approved ? '' : '<p class="vr-note"><i aria-hidden="true"></i>Publicly reported · pending TWO5 confirmation</p>';
  }

  /* ---------------------------------------------------------------- colour */
  function rgb(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function lum(c) {
    var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function hex(c) { return '#' + c.map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join(''); }

  function colours() {
    var c = (A.site && A.site.colors) || {};
    var ink = rgb(c.ink) || [11, 11, 12], paper = rgb(c.paper) || [239, 237, 230], acc = rgb(c.accent) || [255, 214, 10];
    if (lum(ink) > 0.12) ink = [11, 11, 12];                 // this layout is built on a dark ground
    if (ratio(paper, ink) < 9) paper = [239, 237, 230];      // and a light sheet
    var text = acc.slice(), i = 0;                           // the accent as text on the dark ground: lighten until it reads
    while (ratio(text, ink) < 4.6 && i++ < 24) text = text.map(function (x) { return x + (255 - x) * 0.12; });
    var s = root.style;
    s.setProperty('--ink', hex(ink));
    s.setProperty('--paper', hex(paper));
    s.setProperty('--accent', hex(acc));
    s.setProperty('--on-accent', ratio(acc, ink) >= ratio(acc, [255, 255, 255]) ? hex(ink) : '#FFFFFF');
    s.setProperty('--accent-text', hex(text));
    var meta = d.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', hex(ink));
  }

  /* ---------------------------------------------------------------- pieces */
  function navItems(has) {
    return [['profile', 'Profile', 1], ['film', 'Film', has.film], ['career', 'Career', has.career], ['library', 'Library', has.film],
      ['story', 'Story', 1], ['updates', 'Updates', has.news], ['partner', 'Partner', 1], ['rep', 'Contact', 1]].filter(function (x) { return x[2]; });
  }

  function header(nav) {
    return '<header class="hd">' +
      '<a class="hd__id" href="#top" aria-label="' + esc(A.name) + ', back to top"><span class="hd__name">' + esc(mark()) + '</span>' +
      '<span class="hd__pos">' + esc([A.pos, A.school].filter(Boolean).join(' · ')) + '</span></a>' +
      '<nav class="hd__nav" aria-label="Sections">' + nav.map(function (n) { return '<a href="#' + n[0] + '">' + n[1] + '</a>'; }).join('') + '</nav>' +
      '<div class="hd__act"><button type="button" class="hd__kit" data-kit aria-haspopup="dialog">Media kit</button>' +
      '<a class="hd__by" href="' + T5.base + '" data-curtain="agency"><span>Powered by</span><img src="' + T5.base + 'assets/img/two5-logo-white.svg" alt="TWO5 Sports" width="807" height="186"></a>' +
      '<button type="button" class="hd__menu" data-menu aria-haspopup="dialog">Menu</button></div></header>';
  }

  /* A defensive front that draws itself: the offence set, the front seven, and one pursuit lane in the accent colour. */
  function front() {
    var i = 0, o = [];
    function X(x, y, hot) {
      var s = 13; i++;
      o.push('<path class="' + (hot ? 'hot' : 'xm') + ' draw" pathLength="1" style="--i:' + i + '" d="M' + (x - s) + ' ' + (y - s) + 'L' + (x + s) + ' ' + (y + s) + 'M' + (x + s) + ' ' + (y - s) + 'L' + (x - s) + ' ' + (y + s) + '"/>');
    }
    function O(x, y) { i++; o.push('<circle class="o draw" pathLength="1" style="--i:' + i + '" cx="' + x + '" cy="' + y + '" r="13"/>'); }
    function lane(dd, cls) { i++; o.push('<path class="' + (cls || 'lane') + ' draw" pathLength="1" style="--i:' + i + '" d="' + dd + '"/>'); }
    var x;
    for (x = 100; x <= 1100; x += 100) o.push('<line class="hash pop" style="--i:' + (x / 100) + '" x1="' + x + '" y1="36" x2="' + x + '" y2="58"/><line class="hash pop" style="--i:' + (x / 100) + '" x1="' + x + '" y1="648" x2="' + x + '" y2="670"/>');
    o.push('<line class="los pop" style="--i:2" x1="40" y1="424" x2="1160" y2="424"/>');
    [120, 440, 520, 680, 760, 850, 1080].forEach(function (v) { O(v, 466); });
    i++; o.push('<rect class="o draw" pathLength="1" style="--i:' + i + '" x="587" y="453" width="26" height="26"/>');
    O(980, 500); O(600, 548); O(600, 626);
    [470, 565, 655, 745].forEach(function (v) { X(v, 380); });
    X(120, 352); X(1080, 352); X(430, 292); X(566, 292); X(400, 150); X(800, 150);
    lane('M470 400L452 486'); lane('M565 400L556 486'); lane('M655 400L664 486'); lane('M745 400L770 486');
    lane('M566 314L566 398');
    o.push('<path class="zone pop" style="--i:' + (i + 2) + '" d="M400 172Q410 236 486 246"/><path class="zone pop" style="--i:' + (i + 3) + '" d="M800 172Q812 222 880 232"/>');
    X(706, 296, true);
    lane('M706 320C702 412 668 470 632 580', 'hot hot-lane');
    lane('M654 566L632 580L632 554', 'hot hot-lane');
    i++; o.push('<circle class="hot-fill pop" style="--i:' + (i + 4) + '" cx="706" cy="296" r="4"/>');
    return '<svg class="hero__front" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + o.join('') + '</svg>';
  }

  function hero() {
    var h = A.site.hero || {}, head = mark();
    var words = head.split(/\s+/);
    var lines = head.length > 9 && words.length > 1 ? words : [head];
    var strip = [['Position', A.position], ['School', A.school], ['Class', A.classYear], ['From', A.location]].filter(function (v) { return v[1]; });
    var same = head.toLowerCase() === String(A.name || '').toLowerCase();
    var bits = [A.position, A.school, A.location, A.classYear ? 'Class of ' + A.classYear : '', A.level].filter(Boolean);
    if (!bits.length) bits = [A.name];
    var run = '';
    for (var r = 0; r < 4; r++) run += bits.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('');
    var img = h.image, plate = '';
    if (img) {
      plate = '<figure class="hero__plate"><img src="' + esc(T5.img(img)) + '" alt="' + esc(label(img)) + '"' + dims(img) + ' fetchpriority="high" decoding="async">' +
        (isPeople(img) ? '<figcaption class="cap-note">Concept image, not ' + esc(first()) + '</figcaption>' : '') + '</figure>';
    }
    return '<section class="hero" id="top" aria-labelledby="hero-h">' + front() + '<div class="hero__grain" aria-hidden="true"></div>' +
      '<div class="hero__in">' +
      (strip.length ? '<dl class="hero__strip">' + strip.map(function (v) { return '<div><dt>' + v[0] + '</dt><dd>' + esc(v[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      plate +
      '<h1 class="hero__h" id="hero-h">' + (same ? '' : '<span class="sr">' + esc(A.name) + ', known as </span>') +
      lines.map(function (l) { return '<span class="ln">' + esc(l) + '</span>'; }).join(' ') + '</h1>' +
      '<div class="tape" aria-hidden="true"><div class="tape__run">' + run + run + '</div></div>' +
      '<div class="hero__lock"><div class="hero__who">' +
      (h.kicker ? '<p class="hero__kick">' + esc(h.kicker) + '</p>' : '') +
      (same ? '' : '<p class="hero__name">' + esc(A.name) + '</p>') + '</div>' +
      '<p class="hero__tag">' + esc(h.tagline || '') + '</p>' +
      '<p class="hero__cta">' + (vids().length ? '<a class="btn btn--acc" href="#film">Watch the film</a>' : '') +
      '<a class="btn" href="#partner">Work with ' + esc(head) + '</a></p>' +
      '</div></div></section>';
  }

  function slot() {
    if (A.photo) {
      return '<figure class="slot"><span class="slot__tab">File photo</span><img class="slot__img" src="' + esc(T5.img(A.photo)) + '" alt="' + esc(A.name) + '" loading="lazy" decoding="async"></figure>';
    }
    return '<figure class="slot"><span class="slot__tab">File photo</span>' +
      '<div class="slot__ph" role="img" aria-label="Portrait placeholder"><span class="slot__pos" aria-hidden="true">' + esc(A.pos || (A.name || '?').charAt(0)) + '</span></div>' +
      '<figcaption class="slot__cap">Portrait slot · awaiting rights-cleared photography</figcaption></figure>';
  }

  function profile() {
    var about = A.about || [];
    var facts = (A.facts || []).filter(function (f) { return f && f.k && f.v; });
    return '<section id="profile" class="sec sec--paper on-paper" aria-labelledby="profile-h"><div class="wrap">' +
      sh(file('Player profile'), 'The file', 'profile-h') +
      '<div class="file__grid">' + slot() + '<div class="file__body">' +
      (A.bio ? '<p class="file__bio">' + esc(A.bio) + '</p>' : '') +
      (about[0] ? '<p class="file__p">' + esc(about[0]) + '</p>' : '') +
      (facts.length ? '<div class="file__facts">' + note() + '<dl class="facts">' + facts.map(function (f) {
        return '<div class="facts__r"><dt>' + esc(f.k) + '</dt><dd>' + esc(f.v) + src(f.src) + '</dd></div>';
      }).join('') + '</dl></div>' : '') +
      '</div></div></div></section>';
  }

  function vids() { return ((A.site && A.site.videos) || []).filter(function (v) { return v && v.title; }); }

  function clip(v, n) {
    var all = vids(), idx = all.indexOf(v), e = T5.embed(v.url);
    var yt = e && e.kind === 'youtube' ? /embed\/([\w-]{11})/.exec(e.src) : null;
    return '<button type="button" class="clip" data-video="' + idx + '" aria-haspopup="dialog">' +
      '<span class="clip__screen">' +
      (yt ? '<img src="https://i.ytimg.com/vi/' + yt[1] + '/hqdefault.jpg" alt="" loading="lazy" decoding="async">' : '<span class="clip__no" aria-hidden="true">' + pad(n) + '</span>') +
      '<span class="clip__br" aria-hidden="true"></span><span class="clip__tc" aria-hidden="true">' + (e ? 'Ready' : 'TC 00:00:00:00') + '</span>' +
      '<span class="clip__play" aria-hidden="true"></span></span>' +
      '<span class="clip__meta"><span class="clip__kind">' + esc(v.kind || 'Video') + ' · Clip ' + pad(n) + '</span>' +
      '<span class="clip__title">' + esc(v.title) + '</span>' +
      '<span class="clip__state">' + (e ? 'Play video' : 'Reserved for rights-cleared film') + '</span></span></button>';
  }

  function film() {
    var all = vids();
    if (!all.length) return '';
    var hi = all.filter(function (v) { return /highlight|film|reel/i.test(v.kind || ''); });
    var list = hi.length ? hi : all.slice(0, 3);
    var open = list.some(function (v) { return !T5.embed(v.url); });
    return '<section id="film" class="sec sec--edge" aria-labelledby="film-h"><div class="wrap">' +
      sh(file('Highlights'), 'Film room', 'film-h', open ? 'Cut-ups and game film. A slot stays reserved until its footage is rights-cleared.' : 'Cut-ups and game film.', ctl('film-rail', 'clip')) +
      '</div><div class="rail" id="film-rail" role="region" aria-label="Highlight clips" tabindex="0"><ul>' +
      list.map(function (v, i) { return '<li class="' + (i === 0 ? 'is-lead' : '') + '">' + clip(v, i + 1) + '</li>'; }).join('') +
      '<li class="rail__more"><a href="#library"><span class="rail__k">' + pad(all.length) + ' in the library</span><span class="rail__t">Open the full library</span></a></li>' +
      '</ul></div></section>';
  }

  function career() {
    var stats = (A.stats || []).filter(function (s) { return s && s.value; });
    var honors = (A.honors || []).filter(function (s) { return s && s.t; });
    var ms = (A.milestones || []).filter(function (s) { return s && s.title; });
    if (!stats.length && !honors.length && !ms.length) return '';
    return '<section id="career" class="sec sec--g" aria-labelledby="career-h"><div class="wrap">' +
      sh(file('Career'), 'On record', 'career-h', A.approved ? '' : 'Numbers and honours as they were publicly reported. Each one names its source.') +
      (stats.length ? '<div class="nums">' + stats.map(function (s) {
        return '<div class="num"><span class="num__v"><span aria-hidden="true" data-count>' + esc(s.value) + '</span><span class="sr">' + esc(s.value) + '</span></span>' +
          '<span class="num__l">' + esc(s.label) + '</span>' + src(s.src) + '</div>';
      }).join('') + '</div>' : '') +
      (honors.length ? '<ul class="stamps" aria-label="Honours">' + honors.map(function (hn) {
        return '<li class="stamp"><p class="stamp__t">' + esc(hn.t) + '</p>' + src(hn.src) + '</li>';
      }).join('') + '</ul>' : '') +
      (ms.length ? '<div class="tl-head"><h3 id="tl-h">The tape</h3><div class="tl-head__ctl">' + ctl('tl', 'milestone') + '</div></div>' : '') +
      '</div>' +
      (ms.length ? '<div class="tl" id="tl" role="region" aria-labelledby="tl-h" tabindex="0"><ol class="tl__track">' + ms.map(function (m, i) {
        return '<li class="tl__it"><span class="tl__n" aria-hidden="true">' + pad(i + 1) + '</span><p class="tl__when">' + esc(m.when) + '</p>' +
          '<h4 class="tl__t">' + esc(m.title) + '</h4>' + (m.text ? '<p class="tl__x">' + esc(m.text) + '</p>' : '') + src(m.src) + '</li>';
      }).join('') + '</ol></div>' : '') +
      '</section>';
  }

  function kinds() {
    var k = [];
    vids().forEach(function (v) { var x = v.kind || 'Video'; if (k.indexOf(x) < 0) k.push(x); });
    return k;
  }
  function libItems() {
    var all = vids(), n = 0;
    var out = all.map(function (v, i) {
      if (filter !== 'All' && (v.kind || 'Video') !== filter) return '';
      n++;
      return '<li>' + clip(v, i + 1) + '</li>';
    }).join('');
    return n ? out : '<li class="lib__empty">Nothing filed under ' + esc(filter) + ' yet.</li>';
  }
  function library() {
    var all = vids();
    if (!all.length) return '';
    var ks = kinds();
    if (filter !== 'All' && ks.indexOf(filter) < 0) filter = 'All';
    return '<section id="library" class="sec sec--edge" aria-labelledby="library-h"><div class="wrap">' +
      sh(file('Media'), 'The library', 'library-h', 'Every video on file: highlights, interviews and features.') +
      (ks.length > 1 ? '<div class="filters" role="group" aria-label="Filter videos by type">' + ['All'].concat(ks).map(function (k) {
        return '<button type="button" data-filter="' + esc(k) + '" aria-pressed="' + (k === filter) + '">' + esc(k) + '</button>';
      }).join('') + '</div>' : '') +
      '<ul class="lib" id="lib">' + libItems() + '</ul></div></section>';
  }

  /* A long statement is set one sentence to a line so it can run as large as the page allows. */
  function statement(text) {
    text = String(text || '').trim();
    var parts = (text.match(/[^.!?]+[.!?]*/g) || [text]).map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length === 1 && text.length > 18) {
      var ws = text.split(/\s+/), a = [], b = ws.slice();
      while (b.length && a.join(' ').length < text.length / 2) a.push(b.shift());
      parts = b.length ? [a.join(' '), b.join(' ')] : [text];
    }
    return parts;
  }

  function gallery() { return ((A.site && A.site.gallery) || []).filter(function (g) { return g && g.img; }); }

  function story() {
    var text = (A.site && A.site.storyHeading) || A.name;
    var from = A.location, to = A.next || A.school, more = (A.about || []).slice(1), g = gallery();
    return '<section id="story" class="story on-accent" aria-labelledby="story-h"><div class="wrap">' +
      '<p class="sh__no">' + esc(file('The story')) + '</p>' +
      '<h2 class="story__h" id="story-h">' + statement(text).map(function (l) { return '<span class="ln">' + esc(l) + '</span>'; }).join(' ') + '</h2>' +
      (from && to ? '<div class="poles"><div class="pole"><span class="pole__k">From</span><span class="pole__v">' + esc(from) + '</span></div>' +
        '<div class="poles__line" aria-hidden="true"><i></i></div>' +
        '<div class="pole pole--to"><span class="pole__k">' + (A.next ? 'Next' : 'Now') + '</span><span class="pole__v">' + esc(to) + '</span></div></div>' : '') +
      more.map(function (p) { return '<p class="story__p">' + esc(p) + '</p>'; }).join('') +
      '</div></section>' +
      (g.length ? '<section class="sec" id="frames" aria-labelledby="frames-h"><div class="wrap">' +
        '<header class="sh"><p class="sh__no">Frames</p><h2 class="sh__t rv" id="frames-h">Off the tape</h2></header>' +
        '<div class="gal">' + g.map(function (it, i) {
          return '<figure class="gal__it"><button type="button" class="gal__btn" data-shot="' + i + '" aria-haspopup="dialog" aria-label="Enlarge image ' + (i + 1) + (it.cap ? ': ' + esc(it.cap) : '') + '">' +
            '<img src="' + esc(T5.img(it.img, 'sm')) + '" alt="' + esc(label(it.img) || it.cap || '') + '"' + dims(it.img) + ' loading="lazy" decoding="async"></button>' +
            '<figcaption><b><span class="gal__n">' + pad(i + 1) + '</span>' + esc(it.cap || '') + '</b>' +
            (isPeople(it.img) ? '<span class="cap-note">Concept image, not ' + esc(first()) + '</span>' : '') + '</figcaption></figure>';
        }).join('') + '</div></div></section>' : '');
  }

  function news() {
    var items = ((A.site && A.site.news) || []).filter(function (n) { return n && n.title; });
    var soc = ((A.site && A.site.socials) || []).filter(function (s) { return s && s.label && safe(s.url); });
    if (!items.length && !soc.length) return '';
    return '<section id="updates" class="sec sec--paper on-paper" aria-labelledby="updates-h"><div class="wrap">' +
      sh(file('News'), 'Updates', 'updates-h') +
      (items.length ? '<ol class="news">' + items.map(function (n) {
        return '<li class="news__it"><p class="news__d">' + esc(T5.date(n.date, true)) + '</p><div><h3 class="news__t">' + esc(n.title) + '</h3>' +
          (n.text ? '<p class="news__x">' + esc(n.text) + '</p>' : '') + '</div></li>';
      }).join('') + '</ol>' : '') +
      (soc.length ? '<p class="socials"><span class="socials__k">Follow</span>' + soc.map(function (s) {
        return '<a class="btn btn--ink" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '<span class="sr"> (opens in a new tab)</span></a>';
      }).join('') + '</p>' : '') +
      '</div></section>';
  }

  function partnerHTML(no) {
    var types = (T5.get().agency.partners && T5.get().agency.partners.types) || [];
    var fld = function (id, lab, html, full, opt) {
      return '<div class="fld' + (full ? ' fld--full' : '') + '"><label for="pf-' + id + '">' + lab + (opt ? ' <span>(optional)</span>' : '') + '</label>' + html +
        '<p class="fld__err" id="pf-' + id + '-err" hidden></p></div>';
    };
    return '<div class="wrap"><div class="deal">' +
      '<div class="deal__copy"><header class="sh"><p class="sh__no">' + esc(no) + '</p>' +
      '<h2 class="sh__t rv" id="partner-h">Work with ' + esc(mark()) + '</h2></header>' +
      '<p class="deal__p">Sponsorship, appearance and media requests for ' + esc(first()) + ' go through TWO5 Sports. Tell the agency what you have in mind and it goes straight to them.</p>' +
      (types.length ? '<p class="deal__k">What TWO5 can discuss</p><ul class="tags">' + types.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="deal__fine">No fees and no current sponsors are listed on this page. Every request is reviewed by TWO5 Sports.</p></div>' +
      '<div class="deal__form on-paper">' +
      '<form id="pf" novalidate aria-labelledby="pf-h">' +
      '<h3 class="form__h" id="pf-h">Start the conversation</h3><p class="form__sub">Routed to TWO5 Sports. All fields are required unless marked optional.</p>' +
      '<div class="form__grid">' +
      fld('name', 'Your name', '<input id="pf-name" name="name" type="text" autocomplete="name" placeholder="Full name" required>') +
      fld('org', 'Company or brand', '<input id="pf-org" name="org" type="text" autocomplete="organization" placeholder="Company name" required>') +
      fld('email', 'Work email', '<input id="pf-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="name@company.com" required>', true) +
      fld('campaign', 'Type of work', '<select id="pf-campaign" name="campaign" required><option value="">Choose one</option>' + types.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select>') +
      fld('timeline', 'Timeline', '<select id="pf-timeline" name="timeline">' + TIMELINES.map(function (t, i) { return '<option' + (i === 1 ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>', false, true) +
      fld('message', 'What do you have in mind?', '<textarea id="pf-message" name="message" rows="5" placeholder="The campaign, the audience and what you would ask of the athlete." required></textarea>', true) +
      '</div><div class="form__foot"><button type="submit" class="btn btn--solid">Send to TWO5</button>' +
      '<p class="form__demo">Demo form. Nothing is emailed: the inquiry is filed in the TWO5 dashboard inbox in this browser.</p></div></form>' +
      '<div class="form__ok" id="pf-ok" tabindex="-1" hidden><h3 class="form__h">Filed with TWO5 Sports</h3>' +
      '<p>This is a concept site, so nothing was emailed. Your inquiry is now in the TWO5 dashboard inbox, tagged to ' + esc(A.name) + ', where the agency would pick it up.</p>' +
      '<p class="form__row"><a class="btn btn--solid" href="' + T5.url('demo-admin/') + '" data-curtain="admin">Open the dashboard inbox</a>' +
      '<button type="button" class="btn btn--ink btn--plain" data-again>Send another</button></p></div>' +
      '</div></div></div>';
  }

  function rep(no) {
    var ag = T5.get().agency || {}, mail = ag.email || 'info@two5sports.com';
    return '<section id="rep" class="sec sec--g" aria-labelledby="rep-h"><div class="wrap"><div class="rep">' +
      '<div class="rep__main"><p class="sh__no" style="margin-bottom:22px">' + esc(no) + '</p>' +
      '<a class="rep__logo" href="' + T5.base + '" data-curtain="agency"><img src="' + T5.base + 'assets/img/two5-logo-white.svg" alt="TWO5 Sports" width="807" height="186" loading="lazy"></a>' +
      '<h2 class="rep__h" id="rep-h">Represented by TWO5 Sports</h2>' +
      (A.approved ? '' : '<p class="rep__flag"><span class="vr-note"><i aria-hidden="true"></i>Subject to confirmation</span></p>') +
      '<p class="rep__p">TWO5 Sports is the NIL and athlete management agency founded by LeSean “Shady” McCoy: two-time Super Bowl champion, six-time Pro Bowler and the Philadelphia Eagles’ all-time leading rusher.</p></div>' +
      '<div class="rep__side"><p class="rep__k">Contact representation</p>' +
      '<a class="rep__mail" href="mailto:' + esc(mail) + '">' + esc(mail) + '</a>' +
      '<div class="rep__btns"><a class="btn btn--acc" href="' + T5.base + '" data-curtain="agency">Visit TWO5 Sports</a>' +
      '<a class="btn" href="' + esc(T5.profileUrl(A.slug)) + '" data-curtain="agency">' + esc(first()) + '’s agency profile</a></div></div>' +
      '</div></div></section>';
  }

  function footer() {
    var merch = safe(A.site.merch), dom = String(A.site.domain || '').trim();
    return '<footer class="ft"><div class="wrap"><div class="ft__top">' +
      '<a class="ft__by" href="' + T5.base + '" data-curtain="agency"><span>Powered by</span><img src="' + T5.base + 'assets/img/two5-logo-white.svg" alt="TWO5 Sports" width="807" height="186" loading="lazy"></a>' +
      '<div class="ft__links"><button type="button" data-kit aria-haspopup="dialog">Media kit</button>' +
      (merch ? '<a href="' + esc(merch) + '" target="_blank" rel="noopener">Shop<span class="sr"> (opens in a new tab)</span></a>' : '') +
      '<a href="' + T5.url('credits/') + '" data-curtain="agency">Photo credits</a><a href="#top">Back to top</a></div></div>' +
      '<p class="ft__fine">Concept site. Details pending confirmation by TWO5 Sports and the athlete.' + (dom ? ' Planned address: ' + esc(dom) + '.' : '') + '</p>' +
      '</div></footer>';
  }

  function kit() {
    var ag = T5.get().agency || {}, mail = ag.email || 'info@two5sports.com';
    var facts = (A.facts || []).filter(function (f) { return f && f.k && f.v; });
    var honors = (A.honors || []).filter(function (h) { return h && h.t; });
    var full = A.nick ? (A.first || '') + ' “' + A.nick + '” ' + (A.last || '') : A.name;
    var where = w.location.origin + w.location.pathname + (root.getAttribute('data-slug') ? '' : w.location.search.replace(/[?&]embed=1/, ''));
    function line(k, v, s) {
      var so = s && T5.src(s);
      return '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + (so ? '<small>Source: ' + esc(so.name) + '</small>' : '') + '</dd></div>';
    }
    $('kit-body').innerHTML =
      '<div class="kit__top"><p class="kit__k">Media kit</p><p class="kit__act">' +
      '<button type="button" class="btn btn--solid btn--plain" data-print>Print / Save as PDF</button><button type="button" class="x" data-close>Close</button></p></div>' +
      '<h2 class="kit__h" id="kit-h">' + esc(full.trim()) + '</h2>' +
      '<p class="kit__sub">' + esc([A.position, A.school, A.classYear ? 'Class of ' + A.classYear : '', A.location].filter(Boolean).join(' · ')) + '</p>' +
      (A.bio ? '<p class="kit__bio">' + esc(A.bio) + '</p>' : '') +
      (A.about || []).map(function (p) { return '<p class="kit__bio">' + esc(p) + '</p>'; }).join('') +
      (facts.length || honors.length ? '<div class="kit__sec"><h3>' + (A.approved ? 'Facts' : 'Reported facts') + '</h3><dl class="kit__facts">' +
        facts.map(function (f) { return line(f.k, f.v, f.src); }).join('') +
        honors.map(function (h, i) { return line(i ? '' : 'Honours', h.t, h.src); }).join('') + '</dl>' +
        (A.approved ? '' : '<p class="kit__note">Publicly reported and pending confirmation by TWO5 Sports. Check with the agency before publishing.</p>') + '</div>' : '') +
      '<div class="kit__sec"><h3>Sponsorship, media and appearances</h3><p class="kit__contact"><b>TWO5 Sports</b>' +
      '<a href="mailto:' + esc(mail) + '">' + esc(mail) + '</a><span>Founded by LeSean “Shady” McCoy</span><span>' + esc(where) + '</span></p></div>';
  }

  function unpublished() {
    d.title = 'Site not published | Powered by TWO5 Sports';
    var why = !slug ? 'No athlete was chosen for this page.'
      : !A ? 'There is no athlete at this address on the TWO5 platform.'
      : !A.visible ? 'This athlete is hidden in the TWO5 dashboard.'
      : 'This athlete’s site is switched off in the TWO5 dashboard.';
    app.innerHTML = '<main id="main" class="off" tabindex="-1"><div class="off__in"><p class="off__k">Powered by TWO5 Sports</p>' +
      '<h1 class="off__h">This site is not published</h1><p class="off__p">' + why + ' The agency decides when an athlete’s site goes public.</p>' +
      '<p class="off__row"><a class="btn btn--acc" href="' + T5.base + '" data-curtain="agency">Back to TWO5 Sports</a>' +
      '<a class="btn" href="' + T5.url('athletes/') + '" data-curtain="agency">See the athletes</a></p></div></main>';
    partner = null; partnerKey = '';
  }

  /* ---------------------------------------------------------------- draw */
  function render() {
    A = T5.athlete(slug);
    var st = T5.get();
    var key = JSON.stringify([A, st.agency && st.agency.partners && st.agency.partners.types, st.agency && st.agency.email, st.sources]);
    if (key === lastKey) return;
    lastKey = key;
    if (!A || !A.visible || !A.site || !A.site.enabled) { unpublished(); live = true; return; }
    if (!A.site.hero) A.site.hero = {};

    colours();
    d.title = [A.name, [A.position, A.school].filter(Boolean).join(', ')].filter(Boolean).join(' | ');
    fileNo = 0;

    var has = { film: vids().length > 0, career: !!((A.stats || []).length || (A.honors || []).length || (A.milestones || []).length), news: !!(((A.site.news || []).length) || ((A.site.socials || []).length)) };
    var body = hero() + profile() + film() + career() + library() + story() + news();
    var pNo = file('Sponsorship'), rNo = file('Representation');
    var pKey = JSON.stringify([A.name, mark(), first(), st.agency.partners && st.agency.partners.types, pNo]);

    app.classList.toggle('is-live', live);
    app.innerHTML = header(navItems(has)) + '<main id="main" tabindex="-1">' + body +
      '<section id="partner" class="sec sec--edge" aria-labelledby="partner-h"></section>' + rep(rNo) + '</main>' + footer();

    var holder = $('partner');
    if (partner && pKey === partnerKey) holder.parentNode.replaceChild(partner, holder);
    else { holder.innerHTML = partnerHTML(pNo); partner = holder; partnerKey = pKey; }

    $('menu-nav').innerHTML = navItems(has).map(function (n, i) { return '<a href="#' + n[0] + '"><span>' + pad(i + 1) + '</span>' + n[1] + '</a>'; }).join('');
    kit();
    fit();
    fitNums();
    counts();
    [].forEach.call(app.querySelectorAll('.rail, .tl'), ends);
    live = true;
  }

  /* ---------------------------------------------------------------- type that fills its line */
  function fitOne(el, width, max) {
    var lines = el.querySelectorAll('.ln');
    if (!lines.length || width <= 0) return;
    el.style.fontSize = '200px';
    var widest = 0;
    [].forEach.call(lines, function (l) { widest = Math.max(widest, l.getBoundingClientRect().width); });
    if (!widest) { el.style.fontSize = ''; return; }
    el.style.fontSize = Math.max(34, Math.min(200 * width / widest, max)).toFixed(1) + 'px';
  }
  function inner(el) {
    var cs = w.getComputedStyle(el);
    return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  }
  function fit() {
    var h = app.querySelector('.hero__h'), s = app.querySelector('.story__h');
    if (h) {
      var box = h.parentNode, n = h.querySelectorAll('.ln').length, desk = w.innerWidth >= 900, room;
      if (desk) {
        var cs = w.getComputedStyle(box), used = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(w.getComputedStyle(h).paddingTop);
        [].forEach.call(box.children, function (k) {
          var ks = w.getComputedStyle(k);
          if (k === h || ks.position === 'absolute') return;
          used += k.offsetHeight + parseFloat(ks.marginTop) + parseFloat(ks.marginBottom);
        });
        var above = box.getBoundingClientRect().top + (w.scrollY || w.pageYOffset || 0);
        room = Math.min(w.innerHeight, 1040) - above - used;
      } else {
        room = w.innerHeight * 0.46;
      }
      fitOne(h, inner(box) - 2, Math.max(desk ? 200 : 110, room / (0.8 * n)));
    }
    if (s) {
      var m = s.querySelectorAll('.ln').length;
      fitOne(s, inner(s.parentNode) - 2, Math.max(120, 460 / Math.sqrt(m)));
    }
  }
  /* The big numerals share one size: the largest at which the longest of them still fits its cell. */
  function fitNums() {
    var cells = app.querySelectorAll('.num'), scale = 1, base = 0;
    [].forEach.call(cells, function (c) {
      var v = c.querySelector('.num__v'), now = v.querySelector('[data-count]'), full = v.querySelector('.sr');
      v.style.fontSize = '';
      var keep = now.textContent;
      now.textContent = full.textContent;                    // measure the real value, not a count in progress
      base = parseFloat(w.getComputedStyle(v).fontSize);
      var room = c.clientWidth - parseFloat(w.getComputedStyle(c).paddingRight) - 2;
      if (v.scrollWidth > room) scale = Math.min(scale, room / v.scrollWidth);
      now.textContent = keep;
    });
    if (scale < 1) [].forEach.call(cells, function (c) { c.querySelector('.num__v').style.fontSize = (base * scale * 0.98).toFixed(1) + 'px'; });
  }
  function fitAll() { fit(); fitNums(); }
  var fitT;
  w.addEventListener('resize', function () { w.clearTimeout(fitT); fitT = w.setTimeout(fitAll, 80); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitAll);
  w.addEventListener('load', fitAll);

  /* ---------------------------------------------------------------- reveals and count-ups */
  var IO = 'IntersectionObserver' in w;
  var seen = IO ? new w.IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target;
      if (t.classList.contains('poles')) t.classList.add('in');
      [].forEach.call(t.children, function (c) { if (c.classList.contains('rv')) c.classList.add('in'); });
      seen.unobserve(t);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0 }) : null;
  // A box that is clipped shut reports no area of its own, so its parent is the one that is watched.
  function watch(n) {
    if (!seen || reduced) { n.classList.add('in'); return; }
    seen.observe(n.classList.contains('rv') ? n.parentNode : n);
  }
  // Anything drawn later (a redraw, a filter change) is picked up here, so it can never sit hidden.
  if (w.MutationObserver) {
    new w.MutationObserver(function (muts) {
      muts.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.matches('.rv, .poles')) watch(n);
          [].forEach.call(n.querySelectorAll('.rv, .poles'), watch);
        });
      });
    }).observe(app, { childList: true, subtree: true });
  } else {
    root.className = root.className.replace(/\bjs\b/, 'no-js');
  }

  function counts() {
    [].forEach.call(app.querySelectorAll('[data-count]'), function (el) {
      var full = el.textContent, m = /^(\D*?)(\d[\d,]*)(\D*)$/.exec(full.trim());
      if (!m || reduced || live || !IO) return;
      var to = parseInt(m[2].replace(/,/g, ''), 10), comma = /,/.test(m[2]);
      if (!(to > 1)) return;
      var done = false;
      function put(v) { el.textContent = m[1] + (comma ? v.toLocaleString('en-US') : String(v)) + m[3]; }
      function end() { done = true; el.textContent = full; }
      put(0);
      var io = new w.IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        var t0 = w.performance.now(), dur = 900;
        w.setTimeout(end, dur + 400);                 // the clock always wins, even if frames stall
        (function tick(now) {
          if (done) return;
          var p = Math.min(1, (now - t0) / dur);
          put(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) w.requestAnimationFrame(tick); else end();
        })(t0);
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  /* ---------------------------------------------------------------- rails */
  function ends(el) {
    var max = el.scrollWidth - el.clientWidth - 2;
    if (max > 0) el.setAttribute('tabindex', '0'); else el.removeAttribute('tabindex');   // only a keyboard stop when it scrolls
    [].forEach.call(d.querySelectorAll('[data-rail][data-for="' + el.id + '"]'), function (b) {
      b.disabled = b.getAttribute('data-rail') === 'prev' ? el.scrollLeft <= 2 : el.scrollLeft >= max;
    });
  }
  d.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && t.id && /^(film-rail|tl)$/.test(t.id)) ends(t);
  }, true);
  w.addEventListener('resize', function () { [].forEach.call(app.querySelectorAll('.rail, .tl'), ends); });

  // Drag the timeline with a mouse, the way you would pull tape.
  var drag = null;
  d.addEventListener('pointerdown', function (e) {
    var t = e.target.closest && e.target.closest('.tl');
    if (!t || e.pointerType !== 'mouse' || e.button !== 0 || t.scrollWidth <= t.clientWidth) return;
    if (e.target.closest('a, button')) return;
    drag = { el: t, x: e.clientX, left: t.scrollLeft, moved: false };
  });
  d.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    drag.moved = true;
    drag.el.classList.add('is-drag');
    drag.el.scrollLeft = drag.left - dx;
  });
  function drop() { if (drag) { drag.el.classList.remove('is-drag'); drag = null; } }
  d.addEventListener('pointerup', drop);
  d.addEventListener('pointercancel', drop);

  /* ---------------------------------------------------------------- dialogs */
  function open(dl, from) {
    opener = from || d.activeElement;
    if (dl.open) return;
    if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
  }
  function shut(dl) { if (dl.close) dl.close(); else dl.removeAttribute('open'); }
  [].forEach.call(d.querySelectorAll('dialog.dlg'), function (dl) {
    dl.addEventListener('close', function () {
      if (dl.id === 'player') $('player-stage').innerHTML = '';     // stops playback
      if (opener && d.contains(opener) && opener.focus) opener.focus();
      opener = null;
    });
    dl.addEventListener('click', function (e) { if (e.target === dl) shut(dl); });   // the backdrop
  });

  function play(i, from) {
    var v = vids()[i];
    if (!v) return;
    var e = T5.embed(v.url), stage = $('player-stage');
    $('player-k').textContent = (v.kind || 'Video') + (e ? '' : ' · placeholder');
    $('player-t').textContent = v.title;
    if (!e) {
      stage.innerHTML = '<div class="slate"><p class="slate__k">Clip ' + pad(i + 1) + ' · TC 00:00:00:00</p><p class="slate__h">Reserved for rights-cleared film</p>' +
        '<p class="slate__p">No footage has been cleared for this concept, so nothing plays here yet. Add a YouTube, Vimeo or video file link in the TWO5 dashboard and this slot plays it.</p></div>';
    } else if (e.kind === 'file') {
      stage.innerHTML = '<video src="' + esc(e.src) + '" controls autoplay playsinline></video>';
    } else {
      stage.innerHTML = '<iframe src="' + esc(e.src) + '" title="' + esc(v.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    }
    open($('player'), from);
  }

  function frame(i) {
    var g = gallery();
    if (!g.length) return;
    shot = (i + g.length) % g.length;
    var it = g[shot];
    $('shot-fig').innerHTML = '<img src="' + esc(T5.img(it.img)) + '" alt="' + esc(label(it.img) || it.cap || '') + '"' + dims(it.img) + '>' +
      '<figcaption><b>' + esc(it.cap || '') + '</b>' + (isPeople(it.img) ? '<span class="cap-note">Concept image, not ' + esc(first()) + '</span>' : '') + '</figcaption>';
    $('shot-n').textContent = 'Frame ' + pad(shot + 1) + ' / ' + pad(g.length);
  }
  $('shot').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); frame(shot + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); frame(shot - 1); }
  });

  /* ---------------------------------------------------------------- clicks */
  d.addEventListener('click', function (e) {
    var t = e.target, el;
    if (!t.closest) return;
    if ((el = t.closest('[data-video]'))) { play(parseInt(el.getAttribute('data-video'), 10), el); return; }
    if ((el = t.closest('[data-shot]'))) { frame(parseInt(el.getAttribute('data-shot'), 10)); open($('shot'), el); return; }
    if ((el = t.closest('[data-shot-step]'))) { frame(shot + parseInt(el.getAttribute('data-shot-step'), 10)); return; }
    if ((el = t.closest('[data-kit]'))) { var from = el; if ($('menu').open) shut($('menu')); open($('kit'), d.contains(from) ? from : null); return; }
    if ((el = t.closest('[data-menu]'))) { open($('menu'), el); return; }
    if ((el = t.closest('[data-print]'))) { w.print(); return; }
    if ((el = t.closest('[data-close]'))) { shut(el.closest('dialog')); return; }
    if ((el = t.closest('[data-again]'))) { again(); return; }
    if ((el = t.closest('[data-filter]'))) {
      filter = el.getAttribute('data-filter');
      [].forEach.call(el.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === el)); });
      var lib = $('lib'); if (lib) lib.innerHTML = libItems();
      return;
    }
    if ((el = t.closest('[data-rail]'))) {
      var r = $(el.getAttribute('data-for'));
      if (!r) return;
      var li = r.querySelector('li'), step = li ? li.getBoundingClientRect().width + 20 : r.clientWidth * 0.8;
      r.scrollBy({ left: el.getAttribute('data-rail') === 'next' ? step : -step, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    if ((el = t.closest('#menu a[href^="#"]'))) { opener = null; shut($('menu')); }
  });

  /* ---------------------------------------------------------------- the inquiry form */
  var RULES = [
    ['name', function (v) { return v.trim().length >= 2; }, 'Enter your name.'],
    ['org', function (v) { return v.trim().length >= 2; }, 'Enter your company or brand.'],
    ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, 'Enter an email address, like name@company.com.'],
    ['campaign', function (v) { return !!v; }, 'Choose the type of work.'],
    ['message', function (v) { return v.trim().length >= 10; }, 'Add a sentence or two about what you have in mind.']
  ];
  function check(form, rule, quiet) {
    var f = form.elements[rule[0]], err = $('pf-' + rule[0] + '-err'), ok = rule[1](f.value);
    if (ok || !quiet) {
      f.setAttribute('aria-invalid', String(!ok));
      if (ok) { f.removeAttribute('aria-describedby'); err.hidden = true; err.textContent = ''; }
      else { f.setAttribute('aria-describedby', err.id); err.hidden = false; err.textContent = rule[2]; }
    }
    return ok;
  }
  d.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.id !== 'pf') return;
    e.preventDefault();
    var bad = RULES.filter(function (r) { return !check(form, r); });
    if (bad.length) { form.elements[bad[0][0]].focus(); return; }
    var f = form.elements;
    T5.addInquiry({
      type: 'brand', name: f.name.value.trim(), org: f.org.value.trim(), email: f.email.value.trim(),
      athletes: [A.name], campaign: f.campaign.value, timeline: f.timeline.value, message: f.message.value.trim(),
      source: A.name + ' site'
    });
    form.hidden = true;
    var ok = $('pf-ok');
    ok.hidden = false;
    ok.focus();
  });
  // Once a field has been flagged, clear the flag as soon as it is put right.
  d.addEventListener('input', function (e) {
    var f = e.target;
    if (!f.form || f.form.id !== 'pf' || f.getAttribute('aria-invalid') !== 'true') return;
    RULES.forEach(function (r) { if (r[0] === f.name) check(f.form, r, true); });
  });
  function again() {
    var form = $('pf'), ok = $('pf-ok');
    if (!form) return;
    form.reset();
    [].forEach.call(form.querySelectorAll('[aria-invalid]'), function (n) { n.removeAttribute('aria-invalid'); });
    ok.hidden = true; form.hidden = false;
    form.elements.name.focus();
  }

  /* ---------------------------------------------------------------- go */
  render();
  T5.on(render);
})(window, document);
