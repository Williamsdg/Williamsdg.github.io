/* Northline concept: the demo dashboard.
 *
 * One page, hash routes:  #/overview  #/athletes  #/athletes/<slug>  #/editor/<slug>
 *                         #/inbox  #/inbox/<id>  #/opportunities  #/content/<tab>
 *
 * Everything shown here is read from the shared store (T5.get()) and every edit goes back
 * through T5.update(), so the agency site and the player sites change without a second step.
 * Nothing is sent anywhere: the data lives in this browser's localStorage.
 *
 * How editing works:
 *   - Any control with data-bind="<path>" writes to that path. Paths start at the state root
 *     ("agency.hero.line1") or at a record ("athlete:<slug>.site.hero.headline", "inq:<id>.notes",
 *     "opp:<id>.title"). Text saves 300ms after the last keystroke; switches and menus save at once.
 *   - Lists (facts, videos, news ...) use the row-add / row-del / row-up / row-down actions.
 *   - data-rr on a control repaints the view after it saves; data-echo="<path>" mirrors a value.
 */
(function (w, d) {
  'use strict';
  var T5 = w.T5;
  if (!T5) return;
  var esc = T5.esc, DAY = 864e5;

  var STATUS = [['new', 'New'], ['review', 'In Review'], ['contacted', 'Contacted'], ['closed', 'Closed']];
  var STATUS_TONE = { new: 'red', review: 'amber', contacted: 'blue', closed: '' };
  var TYPES = { application: 'Athlete application', brand: 'Brand inquiry', message: 'General message' };
  var TYPE_TABS = [['all', 'All'], ['application', 'Athlete applications'], ['brand', 'Brand inquiries'], ['message', 'General messages']];
  var STAGES = ['Lead', 'In discussion', 'Proposal', 'Confirmed', 'Closed'];
  var LEVELS = ['High School', 'College', 'Pro'];
  var SPORTS = ['Football', 'Basketball', 'Baseball', 'Softball', 'Soccer', 'Track & Field', 'Volleyball', 'Other'];
  var KINDS = ['Highlights', 'Game film', 'Interview', 'Feature', 'Athlete'];
  var LAYOUTS = [['a', 'A · Field General', 'Cinematic and editorial'], ['b', 'B · Enforcer', 'Hard-edged and aggressive']];
  var COLORS = { a: { accent: '#1463FF', ink: '#04060B', paper: '#F3F6FB' }, b: { accent: '#FFD60A', ink: '#0B0B0C', paper: '#EFEDE6' } };
  var PRESETS = [
    ['Electric', '#1463FF', '#04060B', '#F3F6FB'], ['Maize', '#FFD60A', '#0B0B0C', '#EFEDE6'], ['Crimson', '#E8283B', '#0A0A0B', '#F5F3EE'],
    ['Forest', '#21B36B', '#06120C', '#F1F5F0'], ['Ember', '#FF6A1A', '#0C0907', '#F6F1EA'], ['Violet', '#8B5CF6', '#0B0814', '#F4F2FA']
  ];
  var CTABS = [['homepage', 'Homepage'], ['services', 'Services'], ['featured', 'Featured athletes'], ['news', 'News'], ['media', 'Media spotlight'], ['testimonials', 'Testimonials'], ['shared', 'Shared content']];
  var QLABEL = {
    name: 'Name', org: 'Organization', email: 'Email', phone: 'Phone', sport: 'Sport', position: 'Position', level: 'Level',
    gradYear: 'Graduation year', school: 'School', location: 'Location', minor: 'Under 18', guardian: 'Parent or guardian',
    guardianEmail: 'Guardian email', guardianPhone: 'Guardian phone', links: 'Links', athletes: 'Athletes requested',
    campaign: 'Campaign type', timeline: 'Timeline', source: 'Sent from'
  };
  var QSKIP = { id: 1, type: 1, status: 1, at: 1, daysAgo: 1, sample: 1, notes: 1, message: 1, oppId: 1 };
  var ICON = {
    plus: '<path d="M12 5v14M5 12h14"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    back: '<path d="M15 6l-6 6 6 6"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'
  };

  var view = d.getElementById('view'), main = d.getElementById('main'), side = d.getElementById('side'), scrim = d.getElementById('scrim');
  var dlgConfirm = d.getElementById('dlg-confirm'), dlgMedia = d.getElementById('dlg-media'), dlgAth = d.getElementById('dlg-athlete'), dlgOpp = d.getElementById('dlg-opp');
  var fileInput = d.getElementById('file');

  /* What the person is looking at. None of this is saved. */
  var ui = {
    ath: { q: '', sport: '', level: '' },
    inbox: { type: 'all', status: 'all', q: '' },
    editor: { device: 'desktop', tab: 'edit', open: { site: true, hero: true, colors: true }, last: '' },
    share: 'easton-reyes'
  };
  var cur = { name: '', arg: '' };
  var busy = false, pending = {}, timer = 0, lastNote = { k: '', at: 0 };
  var pickCb = null, uploadPath = '', openOpp = '', memIn = false, frameRO = null;

  /* ------------------------------------------------------------ small helpers */
  function S() { return T5.get(); }
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function fid(path) { return 'f-' + path.replace(/[^a-zA-Z0-9]+/g, '-'); }
  function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function chip(text, tone) { return '<span class="chip' + (tone ? ' chip--' + tone : '') + '">' + esc(text) + '</span>'; }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  function today() { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function ymd(ts) { var t = new Date(ts); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function ext(label, href) { return '<a class="tlink ext" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(label) + icon('ext') + '</a>'; }
  function statusChip(a) { return a.status === 'welcomed' ? chip('Welcomed 2026', 'green') : a.status === 'sample' ? chip('Sample profile', 'amber') : chip('Added in dashboard', 'blue'); }
  function avatar(a, big) {
    return '<span class="av' + (big ? ' av--l' : '') + '">' + (a.photo ? '<img src="' + esc(T5.img(a.photo, 'sm')) + '" alt="">' : esc(a.pos || (a.name || '?').slice(0, 2).toUpperCase())) + '</span>';
  }
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 0;
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function slugify(name) {
    var s = String(name).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'athlete';
    var out = s, n = 2;
    while (T5.athlete(out)) out = s + '-' + n++;
    return out;
  }

  /* Fill in anything a saved or seeded record is missing, so the views never meet undefined. */
  function normalise() {
    var s = S(), ag = s.agency;
    ['testimonials', 'media', 'news', 'featured', 'services'].forEach(function (k) { if (!Array.isArray(ag[k])) ag[k] = []; });
    ag.testimonials.forEach(function (t) { if (!t.id) t.id = T5.uid('t'); t.quote = t.quote || ''; t.name = t.name || ''; t.role = t.role || ''; t.approved = !!t.approved; });
    if (!ag.contact) ag.contact = { heading: '', body: '' };
    s.athletes.forEach(function (a) {
      ['facts', 'stats', 'honors', 'milestones', 'review', 'about'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
      if (a.photo == null) a.photo = '';
      var st = a.site = a.site || {};
      if (st.enabled == null) st.enabled = false;
      st.layout = st.layout === 'b' ? 'b' : 'a';
      st.colors = st.colors || {};
      ['accent', 'ink', 'paper'].forEach(function (k) { if (!st.colors[k]) st.colors[k] = COLORS[st.layout][k]; });
      st.hero = st.hero || {};
      ['kicker', 'headline', 'tagline', 'image'].forEach(function (k) { if (st.hero[k] == null) st.hero[k] = ''; });
      ['videos', 'gallery', 'news', 'sponsors', 'socials'].forEach(function (k) { if (!Array.isArray(st[k])) st[k] = []; });
      ['storyHeading', 'merch', 'domain'].forEach(function (k) { if (st[k] == null) st[k] = ''; });
    });
    s.inquiries.forEach(function (q) { if (q.notes == null) q.notes = ''; });
    s.opportunities.forEach(function (o) {
      if (!Array.isArray(o.athletes)) o.athletes = [];
      if (!Array.isArray(o.history)) o.history = [];
      if (!o.due) o.due = Date.now() + 14 * DAY;
    });
    if (!Array.isArray(s.subscribers)) s.subscribers = [];
    if (!Array.isArray(s.activity)) s.activity = [];
  }

  /* ------------------------------------------------------------ reading and writing paths */
  function ref(path) {
    var s = S(), parts = path.split('.'), head = parts.shift(), o, m = /^([a-z]+):(.+)$/.exec(head);
    if (m) o = m[1] === 'athlete' ? T5.athlete(m[2]) : m[1] === 'inq' ? byId(s.inquiries, m[2]) : m[1] === 'opp' ? byId(s.opportunities, m[2]) : null;
    else { o = s; parts.unshift(head); }
    if (!o || !parts.length) return null;
    while (parts.length > 1) { o = o[parts.shift()]; if (o == null) return null; }
    return { o: o, k: parts[0] };
  }
  function val(path) { var r = ref(path); return r ? r.o[r.k] : ''; }

  function setPath(path, v) {
    var r = ref(path); if (!r) return;
    var prev = r.o[r.k];
    r.o[r.k] = v;
    if (/^athlete:[^.]+\.name$/.test(path)) { var p = String(v).trim().split(/\s+/); r.o.first = p[0] || ''; r.o.last = p.slice(1).join(' '); }
    if (/^opp:[^.]+\.stage$/.test(path) && prev !== v) r.o.history.push({ at: Date.now(), text: 'Stage changed to ' + v + '.' });
  }

  /* The line written to "Recent content updates". Returns '' for edits that are nobody's news. */
  function noteFor(path) {
    var m = /^athlete:([^.]+)\.(.*)$/.exec(path), a;
    if (m) { a = T5.athlete(m[1]); return (a ? a.name : 'Athlete') + (/^(site\.|about)/.test(m[2]) ? ': website updated' : ': profile updated'); }
    if (/^inq:/.test(path)) return '';
    m = /^opp:([^.]+)/.exec(path);
    if (m) { a = byId(S().opportunities, m[1]); return 'Opportunity updated: ' + (a ? a.title : ''); }
    if (/^agency\.hero/.test(path)) return 'Homepage: hero updated';
    if (/^agency\.philosophy/.test(path)) return 'Homepage: philosophy updated';
    if (/^agency\.partners/.test(path)) return 'Partner section updated';
    if (/^agency\.join/.test(path)) return 'Join section updated';
    if (/^agency\.(contact|email)/.test(path)) return 'Contact details updated';
    m = /^agency\.services\.(\d+)/.exec(path);
    if (m) return 'Services: ' + S().agency.services[m[1]].title + ' updated';
    if (/^agency\.news/.test(path)) return 'Agency news updated';
    if (/^agency\.media/.test(path)) return 'Media spotlight updated';
    if (/^agency\.testimonials/.test(path)) return 'Testimonials updated';
    if (/^agency\.featured/.test(path)) return 'Homepage: featured athletes updated';
    return 'Content updated';
  }

  /* One activity line per burst of editing, not one per keystroke. */
  function burst(note) {
    if (!note) return undefined;
    var now = Date.now();
    if (lastNote.k === note && now - lastNote.at < 90000) { lastNote.at = now; return undefined; }
    lastNote = { k: note, at: now };
    return note;
  }

  function setSave(st) {
    var el = d.getElementById('save'); if (!el) return;
    el.setAttribute('data-s', st);
    el.innerHTML = st === 'saving' ? 'Saving…' : st === 'error' ? 'Not saved' : '<span class="l">All changes saved</span><span class="s">Saved</span>';
  }

  /* Every write goes through here. If the browser refuses to store it, the change is undone. */
  function commit(fn, note) {
    var before = JSON.stringify(S());
    busy = true;
    var ok = T5.update(fn, burst(note));
    busy = false;
    if (!ok) {
      var s = S(), old = JSON.parse(before);
      Object.keys(s).forEach(function (k) { delete s[k]; });
      Object.keys(old).forEach(function (k) { s[k] = old[k]; });
      lastNote = { k: '', at: 0 };
      setSave('error');
      toast('This browser could not save that change, so it was undone. Its storage for this demo is full: try a smaller image.', 'error');
      render();
      return false;
    }
    setSave('saved');
    return true;
  }

  function elVal(el) {
    var t = el.getAttribute('data-type');
    if (t === 'bool') return el.checked;
    if (t === 'date-ts') return el.value ? new Date(el.value + 'T12:00:00').getTime() : Date.now();
    return el.value;
  }

  function queue(el) {
    var path = el.getAttribute('data-bind'), v = elVal(el);
    if (el.hasAttribute('data-hex')) {
      if (!/^#[0-9a-f]{6}$/i.test(v)) { el.setAttribute('aria-invalid', 'true'); return; }
      el.removeAttribute('aria-invalid');
    }
    pending[path] = v;
    $$('[data-bind="' + path + '"]').forEach(function (o) { if (o !== el && o.value.toLowerCase() !== String(v).toLowerCase()) o.value = v; });
    setSave('saving');
    w.clearTimeout(timer);
    timer = w.setTimeout(flush, 300);
    live(el);
  }

  function flush() {
    if (timer) { w.clearTimeout(timer); timer = 0; }
    var paths = Object.keys(pending);
    if (!paths.length) return;
    var p = pending; pending = {};
    if (commit(function () { paths.forEach(function (k) { setPath(k, p[k]); }); }, noteFor(paths[0]))) paths.forEach(echo);
  }

  /* Mirror a saved value into anything on screen that repeats it. */
  function echo(path) {
    var v = val(path);
    $$('[data-echo="' + path + '"]').forEach(function (n) { n.textContent = v; });
    if (/\.site\.colors\./.test(path)) { var c = d.getElementById('ed-contrast'), a = T5.athlete(cur.arg); if (c && a) c.outerHTML = contrastLine(a); }
  }

  /* Hints that should move while you type, before anything is saved. */
  function live(el) {
    if (!el.hasAttribute('data-embed')) return;
    var h = d.getElementById(el.id + '-hint');
    if (h) h.outerHTML = embedHint(el.value, el.id);
  }
  function embedHint(url, id) {
    var e = T5.embed(url), cls = 'hint', text = 'No link yet: shows a labelled placeholder.';
    if (e) { cls += ' hint--ok'; text = e.kind === 'youtube' ? 'Plays from YouTube.' : e.kind === 'vimeo' ? 'Plays from Vimeo.' : 'Plays as a video file.'; }
    else if ((url || '').trim()) { cls += ' hint--bad'; text = 'Link not recognised. Use a YouTube, Vimeo or .mp4 link.'; }
    return '<p class="' + cls + '" id="' + id + '-hint">' + text + '</p>';
  }

  /* ------------------------------------------------------------ form pieces */
  function field(label, path, o) {
    o = o || {};
    var id = fid(path), v = val(path);
    if (v == null) v = '';
    var common = ' id="' + id + '" data-bind="' + esc(path) + '"' + (o.rr ? ' data-rr' : '') + (o.attrs || '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '');
    var ctl;
    if (o.type === 'textarea') ctl = '<textarea' + common + ' rows="' + (o.rows || 3) + '">' + esc(v) + '</textarea>';
    else if (o.type === 'select') {
      var opts = o.options.map(function (op) { return Array.isArray(op) ? op : [op, op]; });
      if (!opts.some(function (op) { return String(op[0]) === String(v); })) opts.push([v, v || 'Not set']);
      ctl = '<span class="sel"><select' + common + '>' + opts.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (String(op[0]) === String(v) ? ' selected' : '') + '>' + esc(op[1]) + '</option>'; }).join('') + '</select></span>';
    } else ctl = '<input type="' + (o.type || 'text') + '"' + common + ' value="' + esc(v) + '">';
    var hint = o.embed ? embedHint(v, id) : o.hint ? '<p class="hint">' + o.hint + '</p>' : '';
    return '<div class="f' + (o.cls ? ' ' + o.cls : '') + '"><label for="' + id + '">' + esc(label) + '</label>' + ctl + hint + '</div>';
  }

  function sw(label, path, o) {
    o = o || {};
    var id = fid(path);
    return '<label class="sw" for="' + id + '"><input type="checkbox" role="switch" id="' + id + '" data-bind="' + esc(path) + '" data-type="bool" data-rr' + (val(path) ? ' checked' : '') + '>' +
      '<span class="sw__t" aria-hidden="true"></span><span class="' + (o.hide ? 'vh' : 'sw__l') + '">' + esc(label) + '</span></label>';
  }

  function srcOptions() {
    var src = S().sources || {};
    return [['', 'No source']].concat(Object.keys(src).map(function (k) { return [k, src[k].name]; }));
  }

  /* A list you can add to, reorder and trim. o.row(pathOfItem, item, index) returns the fields. */
  function rows(listPath, o) {
    var arr = val(listPath) || [];
    var body = arr.length ? arr.map(function (it, i) {
      return '<div class="row' + (o.cls ? ' ' + o.cls : '') + '"><div class="row__b">' + o.row(listPath + '.' + i, it, i) + '</div><div class="row__t">' +
        '<button type="button" class="btn btn--g ib" data-act="row-up" data-list="' + esc(listPath) + '" data-i="' + i + '" aria-label="Move up"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button>' +
        '<button type="button" class="btn btn--g ib" data-act="row-down" data-list="' + esc(listPath) + '" data-i="' + i + '" aria-label="Move down"' + (i < arr.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button>' +
        '<button type="button" class="btn btn--g ib" data-act="row-del" data-list="' + esc(listPath) + '" data-i="' + i + '" aria-label="Remove">' + icon('x') + '</button></div></div>';
    }).join('') : '<p class="empty-s">' + o.empty + '</p>';
    var add = o.addHtml != null ? o.addHtml : '<button type="button" class="btn btn--s" data-act="row-add" data-list="' + esc(listPath) + '" data-tpl="' + o.tpl + '">' + icon('plus') + esc(o.add) + '</button>';
    return '<div class="rows" data-rows="' + esc(listPath) + '">' + body + add + '</div>';
  }

  var NEW = {
    fact: function () { return { k: '', v: '', src: '' }; },
    stat: function () { return { value: '', label: '', src: '' }; },
    honor: function () { return { t: '', src: '' }; },
    milestone: function () { return { when: '', title: '', text: '', src: '' }; },
    para: function () { return ''; },
    video: function () { return { id: T5.uid('v'), kind: 'Highlights', title: '', url: '' }; },
    news: function () { return { id: T5.uid('n'), date: today(), title: '', text: '' }; },
    anews: function () { return { id: T5.uid('n'), date: today(), title: '', text: '', athlete: '' }; },
    link: function () { return { label: '', url: '' }; },
    slot: function () { return { id: T5.uid('m'), kind: 'Feature', title: '', dur: '', poster: 'lights-mist', url: '' }; },
    tm: function () { return { id: T5.uid('t'), quote: '', name: '', role: '', approved: false }; }
  };

  function head(o) {
    return '<header class="sh"><div class="sh__t">' + (o.back ? '<a class="back" href="' + o.back[0] + '">' + icon('back') + esc(o.back[1]) + '</a>' : '') +
      '<p class="eyebrow">' + esc(o.eyebrow) + '</p><h1 tabindex="-1"' + (o.echo ? ' data-echo="' + o.echo + '"' : '') + '>' + esc(o.title) + '</h1>' +
      (o.sub ? '<p class="sh__sub">' + o.sub + '</p>' : '') + '</div>' + (o.actions ? '<div class="sh__a">' + o.actions + '</div>' : '') + '</header>';
  }

  /* ------------------------------------------------------------ overview */
  function spark(vals, label) {
    var W = 320, H = 64, max = Math.max.apply(null, vals) || 1;
    var pts = vals.map(function (v, i) { return [(i * W / (vals.length - 1)).toFixed(1), (H - 3 - v / max * (H - 8)).toFixed(1)]; });
    var line = pts.map(function (p) { return p.join(','); }).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(label) + '">' +
      '<path d="M0,' + H + ' L' + line.replace(/ /g, ' L') + ' L' + W + ',' + H + ' Z" fill="#141416" opacity=".07"/>' +
      '<polyline points="' + line + '" fill="none" stroke="#141416" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  }

  function vOverview() {
    var s = S(), all = s.athletes, an = s.analytics || { sites: {}, top: [], note: '' };
    var newOf = function (type) { return s.inquiries.filter(function (q) { return q.type === type && q.status === 'new'; }).length; };
    var tiles = [
      ['#/athletes', '', 'Total athletes', all.length, all.filter(function (a) { return a.visible; }).length + ' visible on the site'],
      ['#/editor', '', 'Active player websites', all.filter(function (a) { return a.visible && a.site.enabled; }).length, 'Published and visible'],
      ['#/inbox', ' data-inbox="brand"', 'New sponsorship inquiries', newOf('brand'), 'Waiting for a first reply'],
      ['#/inbox', ' data-inbox="application"', 'New athlete applications', newOf('application'), 'Waiting for a first reply']
    ];
    var traffic = Object.keys(an.sites).map(function (k) {
      var x = an.sites[k], v = x.visits, sum = v.reduce(function (a, b) { return a + b; }, 0), half = Math.floor(v.length / 2);
      var first = v.slice(0, half).reduce(function (a, b) { return a + b; }, 0), second = v.slice(half).reduce(function (a, b) { return a + b; }, 0);
      var delta = first ? Math.round((second - first) / first * 100) : 0;
      return '<div class="traffic__row"><div><p class="traffic__name">' + esc(x.label) + '</p><p class="traffic__n">' + num(sum) + '</p><p class="traffic__d">visits · ' + (delta >= 0 ? '+' : '') + delta + '% vs the week before</p></div>' +
        '<div>' + spark(v, x.label + ': ' + num(sum) + ' visits in ' + v.length + ' days, from ' + v[0] + ' a day to ' + v[v.length - 1] + ' a day') +
        '<p class="spark__axis" aria-hidden="true"><span>' + v.length + ' days ago</span><span>Today</span></p></div></div>';
    }).join('');
    var top = (an.top || []).map(function (t) { return '<li><span>' + esc(t[0]) + '</span><span class="mono">' + t[1] + '%</span><i><b style="width:' + t[1] / (an.top[0][1] || 1) * 100 + '%"></b></i></li>'; }).join('');
    var log = s.activity.slice(0, 9).map(function (a) { return '<li><time>' + esc(T5.ago(a.at)) + '</time><span>' + esc(a.text) + '</span></li>'; }).join('');
    var open = all.filter(function (a) { return !a.approved && a.status !== 'sample'; });
    var samples = all.filter(function (a) { return a.status === 'sample'; }).length;
    var todo = open.map(function (a) {
      return '<li><div class="todo__h"><b>' + esc(a.name) + '</b><a class="btn btn--s" href="#/athletes/' + esc(a.slug) + '">Review</a></div>' +
        (a.review.length ? '<ul class="notes">' + a.review.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '<p class="empty-s">Details are not approved yet. No open notes.</p>') + '</li>';
    }).join('');
    return '<section class="screen" data-screen="overview">' +
      head({ eyebrow: 'Overview', title: 'Northline at a glance', sub: 'Athletes, their websites and what came in through the forms.', actions: chip('Sample data', 'amber') }) +
      '<div class="tiles">' + tiles.map(function (t) {
        return '<a class="tile" href="' + t[0] + '"' + t[1] + '><span class="tile__l">' + t[2] + '</span><span><span class="tile__n">' + t[3] + '</span><br><span class="tile__m">' + t[4] + '</span></span></a>';
      }).join('') + '</div>' +
      '<div class="cols cols--wide"><section class="panel"><div class="panel__h"><h2>Website activity</h2><p>' + esc(an.note || '') + '</p></div><div class="traffic">' + traffic + '</div></section>' +
      '<section class="panel"><div class="panel__h"><h2>Top pages</h2><p>Share of visits · sample</p></div><ul class="bars">' + top + '</ul></section></div>' +
      '<div class="cols" style="margin-top:16px"><section class="panel"><div class="panel__h"><h2>Recent content updates</h2><p>Newest first</p></div>' +
      (log ? '<ul class="log">' + log + '</ul>' : '<p class="empty-s">Nothing has changed yet.</p>') + '</section>' +
      '<section class="panel"><div class="panel__h"><h2>Needs attention</h2><p>Details waiting for Northline to confirm</p></div>' +
      (todo ? '<ul class="todo">' + todo + '</ul>' : '<p class="empty-s">Every athlete’s details are approved.</p>') +
      (samples ? '<p class="hint" style="margin-top:12px">' + samples + ' sample ' + (samples === 1 ? 'profile is a placeholder' : 'profiles are placeholders') + '. <a class="tlink" href="#/athletes">Replace them with real athletes</a>.</p>' : '') +
      '</section></div></section>';
  }

  /* ------------------------------------------------------------ athletes */
  function athRows() {
    var f = ui.ath, q = f.q.trim().toLowerCase();
    var list = S().athletes.filter(function (a) {
      if (f.sport && a.sport !== f.sport) return false;
      if (f.level && a.level !== f.level) return false;
      return !q || [a.name, a.nick, a.sport, a.position, a.pos, a.level, a.school, a.location].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    if (!list.length) return { n: 0, html: '<tr><td class="c-who" colspan="8"><div class="empty"><b>No athletes match.</b><span>Try a different search, or clear the filters.</span><button type="button" class="btn btn--s" data-act="ath-clear">Clear filters</button></div></td></tr>' };
    return {
      n: list.length,
      html: list.map(function (a) {
        var p = 'athlete:' + a.slug + '.';
        return '<tr><td class="c-who"><a class="who" href="#/athletes/' + esc(a.slug) + '">' + avatar(a) + '<span class="who__t"><b>' + esc(a.name) + '</b><span>' + esc(a.position) + (a.school ? ' · ' + esc(a.school) : '') + '</span></span></a></td>' +
          '<td data-l="Sport">' + esc(a.sport) + '</td><td data-l="Level">' + esc(a.level) + '</td><td data-l="Status">' + statusChip(a) + '</td>' +
          '<td data-l="Website"><a class="tlink" href="#/editor/' + esc(a.slug) + '">' + (a.site.enabled ? 'On' : 'Off') + ' · Layout ' + a.site.layout.toUpperCase() + '</a></td>' +
          '<td data-l="Public">' + sw('Visible on the public site: ' + a.name, p + 'visible', { hide: true }) + '</td>' +
          '<td data-l="Approved">' + sw('Details approved by Northline: ' + a.name, p + 'approved', { hide: true }) + '</td>' +
          '<td class="c-act"><a class="btn btn--s" href="#/athletes/' + esc(a.slug) + '">Edit</a></td></tr>';
      }).join('')
    };
  }
  function softAthletes() {
    var b = d.getElementById('ath-body'); if (!b) return;
    var r = athRows(); b.innerHTML = r.html;
    d.getElementById('ath-n').textContent = r.n + ' of ' + S().athletes.length;
  }
  function optList(first, list, cur0) {
    return '<option value="">' + first + '</option>' + list.map(function (x) { return '<option' + (x === cur0 ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('');
  }
  function uniq(key) {
    var out = [];
    S().athletes.forEach(function (a) { if (a[key] && out.indexOf(a[key]) < 0) out.push(a[key]); });
    return out.sort();
  }

  function vAthletes(r) {
    if (r.arg) return vAthlete(T5.athlete(r.arg));
    var rr = athRows();
    return '<section class="screen" data-screen="athletes">' +
      head({ eyebrow: 'Athlete manager', title: 'Athletes', sub: 'Every athlete record, who is public, and whose details Northline has approved.', actions: '<button type="button" class="btn btn--p" data-act="ath-add">' + icon('plus') + 'Add athlete</button>' }) +
      '<div class="bar"><div class="f"><label class="vh" for="ath-q">Search athletes</label><input type="search" id="ath-q" placeholder="Search by name, position or school" value="' + esc(ui.ath.q) + '"></div>' +
      '<span class="sel"><select id="ath-sport" aria-label="Filter by sport">' + optList('All sports', uniq('sport'), ui.ath.sport) + '</select></span>' +
      '<span class="sel"><select id="ath-level" aria-label="Filter by level">' + optList('All levels', LEVELS, ui.ath.level) + '</select></span>' +
      '<span class="bar__n" id="ath-n">' + rr.n + ' of ' + S().athletes.length + '</span></div>' +
      '<table class="tbl"><thead><tr><th scope="col">Athlete</th><th scope="col">Sport</th><th scope="col">Level</th><th scope="col">Status</th><th scope="col">Website</th><th scope="col">Public</th><th scope="col">Approved</th><th scope="col"><span class="vh">Actions</span></th></tr></thead>' +
      '<tbody id="ath-body">' + rr.html + '</tbody></table></section>';
  }

  function photoBlock(path, o) {
    var v = val(path);
    return '<div class="photo">' + (o.avatar || '<div class="thumb">' + (v ? '<img src="' + esc(T5.img(v, 'sm')) + '" alt="">' : '') + '</div>') +
      '<div class="photo__a"><button type="button" class="btn btn--s" data-act="photo-lib" data-path="' + esc(path) + '">Choose from library</button>' +
      '<button type="button" class="btn btn--s" data-act="photo-upload" data-path="' + esc(path) + '">Upload</button>' +
      (v && o.clear ? '<button type="button" class="btn btn--s btn--g" data-act="photo-clear" data-path="' + esc(path) + '">Remove</button>' : '') + '</div></div>';
  }

  function vAthlete(a) {
    if (!a) return '<section class="screen" data-screen="athlete">' + head({ eyebrow: 'Athlete manager', title: 'Athlete not found', back: ['#/athletes', 'Athletes'] }) + '<div class="empty"><b>That record is not here.</b><span>It may have been deleted, or the demo data was reset.</span><a class="btn btn--s" href="#/athletes">Back to athletes</a></div></section>';
    var p = 'athlete:' + a.slug + '.', so = srcOptions();
    var review = a.review.length ? '<ul class="todo">' + a.review.map(function (n, i) {
      return '<li><div class="todo__h"><span>' + esc(n) + '</span><button type="button" class="btn btn--s" data-act="review-done" data-slug="' + esc(a.slug) + '" data-i="' + i + '">Mark resolved</button></div></li>';
    }).join('') + '</ul>' : '<p class="empty-s">Nothing is waiting for review.</p>';
    return '<section class="screen" data-screen="athlete">' +
      head({
        back: ['#/athletes', 'Athletes'], eyebrow: a.sport + ' · ' + a.position, title: a.name, echo: p + 'name',
        sub: statusChip(a) + ' ' + chip(a.visible ? 'Public' : 'Hidden', a.visible ? '' : 'red') + ' ' + chip(a.approved ? 'Details approved' : 'Details pending', a.approved ? 'green' : 'amber'),
        actions: '<a class="btn btn--p" href="#/editor/' + esc(a.slug) + '">Edit website</a>' +
          '<a class="btn" href="' + esc(T5.profileUrl(a.slug)) + '" target="_blank" rel="noopener">View profile' + icon('ext') + '</a>' +
          '<a class="btn" href="' + esc(T5.playerUrl(a.slug)) + '" target="_blank" rel="noopener">View website' + icon('ext') + '</a>'
      }) +
      '<div class="cols cols--wide"><div>' +
      '<section class="panel"><div class="panel__h"><h2>Details</h2><p>Shown on the directory card, the agency profile and the player site</p></div><div class="g2">' +
      field('Name', p + 'name') + field('Nickname', p + 'nick', { ph: 'Optional' }) +
      field('Sport', p + 'sport', { type: 'select', options: SPORTS, rr: true }) + field('Position', p + 'position', { rr: false }) +
      field('Position abbreviation', p + 'pos', { ph: 'QB' }) + field('Level', p + 'level', { type: 'select', options: LEVELS, rr: true }) +
      field('Class year', p + 'classYear', { ph: '2027' }) + field('School', p + 'school') +
      field('Location', p + 'location', { ph: 'City, State' }) + field('Next school', p + 'next', { ph: 'Optional' }) +
      field('Short bio', p + 'bio', { type: 'textarea', rows: 3, cls: 'span2' }) + '</div></section>' +
      '<section class="panel"><div class="panel__h"><h2>Facts</h2><p>Label, value and where it was reported</p></div>' +
      rows(p + 'facts', { tpl: 'fact', add: 'Add fact', empty: 'No facts yet.', row: function (ip) { return '<div class="g3">' + field('Label', ip + '.k') + field('Value', ip + '.v') + field('Source', ip + '.src', { type: 'select', options: so }) + '</div>'; } }) + '</section>' +
      '<section class="panel"><div class="panel__h"><h2>Stats</h2><p>Only publicly reported numbers, with a source</p></div>' +
      rows(p + 'stats', { tpl: 'stat', add: 'Add stat', empty: 'No stats yet.', row: function (ip) { return '<div class="g3">' + field('Value', ip + '.value') + field('Label', ip + '.label') + field('Source', ip + '.src', { type: 'select', options: so }) + '</div>'; } }) + '</section>' +
      '<section class="panel"><div class="panel__h"><h2>Honors</h2></div>' +
      rows(p + 'honors', { tpl: 'honor', add: 'Add honor', empty: 'No honors yet.', row: function (ip) { return '<div class="g2">' + field('Honor', ip + '.t') + field('Source', ip + '.src', { type: 'select', options: so }) + '</div>'; } }) + '</section>' +
      '<section class="panel"><div class="panel__h"><h2>Milestones</h2><p>The journey shown on the player site</p></div>' +
      rows(p + 'milestones', { tpl: 'milestone', add: 'Add milestone', empty: 'No milestones yet.', row: function (ip) { return '<div class="g3">' + field('When', ip + '.when') + field('Title', ip + '.title') + field('Source', ip + '.src', { type: 'select', options: so }) + '</div>' + field('Text', ip + '.text', { type: 'textarea', rows: 2 }); } }) + '</section>' +
      '</div><div>' +
      '<section class="panel"><div class="panel__h"><h2>Publishing</h2></div><div class="sws">' +
      '<div>' + sw('Visible on the public site', p + 'visible') + '<p>Off hides this athlete from the homepage, the directory and their own website, all at once.</p></div>' +
      '<div>' + sw('Details approved by Northline', p + 'approved') + '<p>Until this is on, public pages mark reported details as pending confirmation.</p></div></div></section>' +
      '<section class="panel"><div class="panel__h"><h2>To confirm before launch</h2><p>' + a.review.length + ' open</p></div>' + review + '</section>' +
      '<section class="panel"><div class="panel__h"><h2>Portrait photo</h2></div>' + photoBlock(p + 'photo', { avatar: avatar(a, true), clear: true }) +
      '<p class="hint" style="margin-top:10px">Use only photography the athlete and Northline have the rights to. Uploads are resized and kept in this browser.</p></section>' +
      (a.status === 'welcomed'
        ? '<section class="panel"><div class="panel__h"><h2>Remove</h2></div><p class="hint">Welcomed athletes cannot be deleted in the demo. Turn off “Visible on the public site” to hide them everywhere.</p></section>'
        : '<section class="panel danger"><div class="panel__h"><h2>Delete athlete</h2></div><p class="hint" style="margin-bottom:10px">Removes the record, the profile and the website.</p><button type="button" class="btn btn--d" data-act="ath-del" data-slug="' + esc(a.slug) + '">Delete ' + esc(a.name) + '</button></section>') +
      '</div></div></section>';
  }

  function athleteForm() {
    var f = function (label, name, o) {
      o = o || {};
      var ctl = o.options ? '<span class="sel"><select id="na-' + name + '" name="' + name + '">' + o.options.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></span>'
        : o.area ? '<textarea id="na-' + name + '" name="' + name + '" rows="3"></textarea>'
        : '<input type="text" id="na-' + name + '" name="' + name + '"' + (o.req ? ' required' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>';
      return '<div class="f' + (o.cls ? ' ' + o.cls : '') + '"><label for="na-' + name + '">' + label + '</label>' + ctl + '</div>';
    };
    return '<form class="dlg__in" data-form="athlete" novalidate><div class="dlg__h"><h2 id="dlg-athlete-h">Add athlete</h2><button type="button" class="btn btn--g ib" data-close aria-label="Close">' + icon('x') + '</button></div>' +
      '<p class="hint">Creates the record, a directory profile and a website in one step. Only add athletes Northline has approved for publication.</p>' +
      '<div class="g2">' + f('Name', 'name', { req: true, ph: 'First and last name' }) + f('Sport', 'sport', { options: SPORTS }) +
      f('Position', 'position', { req: true, ph: 'Wide Receiver' }) + f('Position abbreviation', 'pos', { ph: 'WR' }) +
      f('Level', 'level', { options: LEVELS }) + f('Class year', 'classYear', { ph: '2028' }) +
      f('School', 'school') + f('Location', 'location', { ph: 'City, State' }) + f('Next school (optional)', 'next') + '</div>' +
      f('Short bio', 'bio', { area: true }) +
      '<fieldset class="f" style="border:0;padding:0;margin:0"><legend class="lab" style="padding:0;margin-bottom:5px">Website layout</legend><div class="layouts">' +
      LAYOUTS.map(function (l, i) { return '<label class="pick"><input type="radio" name="layout" value="' + l[0] + '"' + (i ? '' : ' checked') + '><span><b>' + l[1] + '</b><small>' + l[2] + '</small></span></label>'; }).join('') + '</div></fieldset>' +
      '<p class="hint hint--bad" id="na-err" role="alert" hidden></p>' +
      '<div class="dlg__f"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn--p">Create athlete</button></div></form>';
  }

  function createAthlete(form) {
    var g = function (n) { return (form.elements[n].value || '').trim(); }, err = d.getElementById('na-err');
    var name = g('name'), position = g('position');
    if (!name || !position) { err.textContent = 'Add a name and a position to create the record.'; err.hidden = false; form.elements[name ? 'position' : 'name'].focus(); return; }
    var layout = form.elements.layout.value === 'b' ? 'b' : 'a', parts = name.split(/\s+/), slug = slugify(name), level = g('level');
    var rec = {
      slug: slug, name: name, first: parts[0], last: parts.slice(1).join(' '), nick: '',
      sport: g('sport'), position: position, pos: (g('pos') || position.split(/\s+/).map(function (x) { return x.charAt(0); }).join('')).toUpperCase().slice(0, 4),
      level: level, classYear: g('classYear'), school: g('school'), location: g('location'), next: g('next'),
      status: 'added', visible: true, approved: false, photo: '', bio: g('bio'), about: g('bio') ? [g('bio')] : [],
      facts: [], stats: [], honors: [], milestones: [], review: [],
      site: {
        enabled: true, layout: layout, domain: '', colors: JSON.parse(JSON.stringify(COLORS[layout])),
        hero: { kicker: position + ' · ' + level, headline: name, tagline: '', image: 'lights-mist-c' },
        storyHeading: '', videos: [], gallery: [], news: [], sponsors: [], socials: [], merch: ''
      }
    };
    if (commit(function (s) { s.athletes.push(rec); }, name + ' added to the roster')) {
      dlgAth.close();
      toast('Athlete added');
      w.location.hash = '#/athletes/' + slug;
    }
  }

  /* ------------------------------------------------------------ website editor */
  function frameUrl(slug) { var u = T5.playerUrl(slug); return u + (u.indexOf('?') < 0 ? '?' : '&') + 'embed=1'; }
  function contrastLine(a) {
    var c = contrast(a.site.colors.accent, a.site.colors.ink), txt = c.toFixed(1) + ':1';
    return c < 3
      ? '<p class="hint hint--warn" id="ed-contrast" role="status">Accent on ink is ' + txt + '. Under 3:1 is hard to read: pick a lighter accent or a darker ink.</p>'
      : '<p class="hint hint--ok" id="ed-contrast" role="status">Accent on ink is ' + txt + '. Readable.</p>';
  }
  function grp(name, title, meta, body) {
    return '<details class="grp" data-grp="' + name + '"' + (ui.editor.open[name] ? ' open' : '') + '><summary>' + title + (meta ? '<small>' + meta + '</small>' : '') + '</summary><div class="grp__b">' + body + '</div></details>';
  }
  function colorField(label, path) {
    var v = val(path), id = fid(path);
    return '<div class="f"><label for="' + id + '">' + label + '</label><div class="colour"><input type="color" data-bind="' + path + '" value="' + esc(/^#[0-9a-f]{6}$/i.test(v) ? v : '#000000') + '" aria-label="' + label + ' color picker">' +
      '<input type="text" id="' + id + '" data-bind="' + path + '" data-hex value="' + esc(v) + '" maxlength="7" spellcheck="false" autocomplete="off"></div></div>';
  }

  function editorForm(a) {
    var p = 'athlete:' + a.slug + '.', sp = p + 'site.', st = a.site;
    var addr = new w.URL(T5.playerUrl(a.slug), w.location.href);
    return grp('site', 'Site', st.enabled ? 'Published' : 'Off',
      '<div>' + sw('Website published', sp + 'enabled') + '<p class="hint">Turn off to take the website down. The directory profile stays.</p></div>' +
      '<fieldset class="f" style="border:0;padding:0;margin:0"><legend class="lab" style="padding:0;margin-bottom:5px">Layout</legend><div class="layouts">' +
      LAYOUTS.map(function (l) { return '<label class="pick"><input type="radio" name="ed-layout" data-bind="' + sp + 'layout" data-rr value="' + l[0] + '"' + (st.layout === l[0] ? ' checked' : '') + '><span><b>' + l[1] + '</b><small>' + l[2] + '</small></span></label>'; }).join('') + '</div></fieldset>' +
      field('Custom domain', sp + 'domain', { ph: 'athletename.com', hint: 'Custom domain or agency-hosted page. Leave empty to use the Northline-hosted address: <span class="mono">' + esc(addr.pathname + addr.search) + '</span>' })) +
      grp('hero', 'Hero', '',
        field('Kicker', sp + 'hero.kicker') + field('Headline', sp + 'hero.headline') + field('Tagline', sp + 'hero.tagline', { type: 'textarea', rows: 2 }) +
        '<div class="f"><span class="lab">Hero image</span>' + photoBlock(sp + 'hero.image', {}) + '</div>') +
      grp('colors', 'Colors', '',
        '<div class="g3">' + colorField('Accent', sp + 'colors.accent') + colorField('Ink', sp + 'colors.ink') + colorField('Paper', sp + 'colors.paper') + '</div>' + contrastLine(a) +
        '<div class="f"><span class="lab">Presets</span><div class="presets">' + PRESETS.map(function (x, i) { return '<button type="button" class="preset" data-act="preset" data-i="' + i + '"><i style="background:linear-gradient(135deg,' + x[1] + ' 50%,' + x[2] + ' 50%)"></i>' + x[0] + '</button>'; }).join('') + '</div></div>') +
      grp('story', 'Story', a.about.length + (a.about.length === 1 ? ' paragraph' : ' paragraphs'),
        field('Story heading', sp + 'storyHeading') +
        '<div class="f"><span class="lab">Biography</span>' + rows(p + 'about', { tpl: 'para', add: 'Add paragraph', empty: 'No biography yet.', row: function (ip, it, i) { return field('Paragraph ' + (i + 1), ip, { type: 'textarea', rows: 4 }); } }) + '</div>') +
      grp('videos', 'Videos', String(st.videos.length),
        rows(sp + 'videos', { tpl: 'video', add: 'Add video', empty: 'No videos yet.', row: function (ip) { return '<div class="g2">' + field('Title', ip + '.title') + field('Kind', ip + '.kind', { type: 'select', options: KINDS }) + '</div>' + field('Video link', ip + '.url', { type: 'url', ph: 'https://youtu.be/…', embed: true, attrs: ' data-embed' }); } })) +
      grp('gallery', 'Gallery', String(st.gallery.length),
        rows(sp + 'gallery', { cls: 'row--thumb', empty: 'No photos yet.', addHtml: '<button type="button" class="btn btn--s" data-act="gallery-add">' + icon('plus') + 'Add from library</button>', row: function (ip, it) { return '<div class="thumb"><img src="' + esc(T5.img(it.img, 'sm')) + '" alt=""></div>' + field('Caption', ip + '.cap'); } })) +
      grp('news', 'News', String(st.news.length),
        rows(sp + 'news', { tpl: 'news', add: 'Add news item', empty: 'No news yet.', row: function (ip) { return '<div class="g2">' + field('Date', ip + '.date', { ph: 'YYYY-MM-DD, or just a year' }) + field('Title', ip + '.title') + '</div>' + field('Text', ip + '.text', { type: 'textarea', rows: 2 }); } })) +
      grp('sponsors', 'Sponsor links', String(st.sponsors.length),
        '<p class="hint">Only add sponsors the athlete and Northline have authorized.</p>' +
        rows(sp + 'sponsors', { tpl: 'link', add: 'Add sponsor link', empty: 'None listed.', row: function (ip) { return '<div class="g2">' + field('Label', ip + '.label') + field('Link', ip + '.url', { type: 'url', ph: 'https://' }) + '</div>'; } })) +
      grp('socials', 'Social links', String(st.socials.length),
        rows(sp + 'socials', { tpl: 'link', add: 'Add social link', empty: 'None connected yet.', row: function (ip) { return '<div class="g2">' + field('Label', ip + '.label', { ph: 'Instagram' }) + field('Link', ip + '.url', { type: 'url', ph: 'https://' }) + '</div>'; } })) +
      grp('merch', 'Merchandise', st.merch ? 'Linked' : 'Optional',
        field('Merch link', sp + 'merch', { type: 'url', ph: 'https://', hint: 'Optional. Adds a Shop link to the website.' }));
  }

  function vEditor(r) {
    var a = T5.athlete(r.arg), e = ui.editor;
    ui.editor.last = a.slug;
    var seg = function (act, list, on) { return list.map(function (x) { return '<button type="button" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (on === x[0]) + '">' + x[1] + '</button>'; }).join(''); };
    return '<section class="screen ed" data-screen="editor" id="ed" data-tab="' + e.tab + '">' +
      '<div class="ed__bar"><h1 tabindex="-1">Website editor</h1>' +
      '<span class="sel"><select id="ed-pick" aria-label="Athlete">' + S().athletes.map(function (x) { return '<option value="' + esc(x.slug) + '"' + (x.slug === a.slug ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></span>' +
      '<span class="gap"></span>' +
      '<div class="seg ed__tabs" role="group" aria-label="Show">' + seg('ed-tab', [['edit', 'Edit'], ['preview', 'Preview']], e.tab) + '</div>' +
      '<div class="seg" role="group" aria-label="Preview size" id="ed-devs">' + seg('ed-dev', [['desktop', 'Desktop'], ['mobile', 'Mobile']], e.device) + '</div>' +
      '<a class="btn btn--s" id="ed-open" href="' + esc(T5.playerUrl(a.slug)) + '" target="_blank" rel="noopener">Open in new tab' + icon('ext') + '</a></div>' +
      '<div class="ed__cols"><div class="ed__form" id="ed-form" data-slug="' + esc(a.slug) + '" data-keep="edform">' + editorForm(a) + '</div>' +
      '<div class="ed__prev"><div class="ed__stage" id="ed-stage"><div class="ed__dev" id="ed-dev" data-dev="' + e.device + '">' +
      '<iframe id="ed-frame" title="Live preview of ' + esc(a.name) + '’s website" data-src="' + esc(frameUrl(a.slug)) + '" src="' + esc(frameUrl(a.slug)) + '"></iframe></div></div>' +
      '<p class="ed__cap">Live preview. It updates as you type.</p></div></div></section>';
  }

  function paintEditor() {
    var a = T5.athlete(cur.arg), form = d.getElementById('ed-form'), fr = d.getElementById('ed-frame'), u = frameUrl(a.slug);
    form.innerHTML = editorForm(a);
    if (fr.getAttribute('data-src') !== u) { fr.setAttribute('data-src', u); fr.src = u; }
    d.getElementById('ed-open').href = T5.playerUrl(a.slug);
    d.getElementById('ed').setAttribute('data-tab', ui.editor.tab);
    d.getElementById('ed-dev').setAttribute('data-dev', ui.editor.device);
    $$('[data-act="ed-dev"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === ui.editor.device)); });
    $$('[data-act="ed-tab"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === ui.editor.tab)); });
  }

  /* Scale the preview so a 1280px desktop page, or a 390px phone, fits whatever room there is. */
  function fitFrame() {
    var stage = d.getElementById('ed-stage'), dev = d.getElementById('ed-dev');
    if (!stage || !dev) return;
    var W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    var dw, dh, sc, left = 0, top = 0;
    if (ui.editor.device === 'mobile') {
      dw = 390; sc = Math.min(1, (W - 40) / dw, (H - 40) / 640);
      dh = Math.min(844, (H - 40) / sc); left = (W - dw * sc) / 2; top = Math.max(20, (H - dh * sc) / 2);
    } else { dw = Math.max(W, 1280); sc = W / dw; dh = H / sc; }
    dev.style.width = dw + 'px'; dev.style.height = Math.round(dh) + 'px';
    dev.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px) scale(' + sc.toFixed(4) + ')';
  }

  /* ------------------------------------------------------------ inbox */
  function inboxItems() {
    var f = ui.inbox, q = f.q.trim().toLowerCase();
    return S().inquiries.filter(function (x) {
      if (f.type !== 'all' && x.type !== f.type) return false;
      if (f.status !== 'all' && x.status !== f.status) return false;
      return !q || [x.name, x.org, x.email, x.message, x.sport, x.position, x.school].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return b.at - a.at; });
  }
  function statusName(k) { for (var i = 0; i < STATUS.length; i++) if (STATUS[i][0] === k) return STATUS[i][1]; return k; }
  function inboxList(items, selId) {
    if (!items.length) return '<div class="empty" style="margin:16px;border:0"><b>Nothing here.</b><span>No inquiries match these filters.</span><button type="button" class="btn btn--s" data-act="inbox-clear">Show everything</button></div>';
    return items.map(function (q) {
      return '<a class="msg" href="#/inbox/' + esc(q.id) + '"' + (q.id === selId ? ' aria-current="true"' : '') + '>' + (q.status === 'new' ? '<i class="msg__dot" aria-hidden="true"></i>' : '') +
        '<span class="msg__h"><b>' + esc(q.org || q.name) + '</b><time>' + esc(T5.ago(q.at)) + '</time></span>' +
        '<span class="chips">' + chip(TYPES[q.type] || 'Message') + chip(statusName(q.status), STATUS_TONE[q.status]) + (q.sample ? chip('Sample', 'line') : chip('From the website', 'green')) + '</span>' +
        '<span class="msg__s">' + esc(q.message || '') + '</span></a>';
    }).join('');
  }
  function inboxDetail(q) {
    if (!q) return '<div class="empty"><b>Select an inquiry.</b><span>Applications, brand inquiries and messages from every site land here.</span></div>';
    var keys = Object.keys(QLABEL).filter(function (k) { return k in q; }).concat(Object.keys(q).filter(function (k) { return !(k in QLABEL) && !QSKIP[k]; }));
    var kv = keys.map(function (k) {
      var v = q[k];
      if (k === 'minor') v = v ? 'Yes. Parent or guardian details are below.' : 'No';
      else if (Array.isArray(v)) v = v.join(', ');
      else if (typeof v === 'boolean') v = v ? 'Yes' : 'No';
      if (v == null || v === '') return '';
      return '<div><dt>' + esc(QLABEL[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, function (c) { return c.toUpperCase(); })) + '</dt><dd>' + esc(v) + '</dd></div>';
    }).join('');
    var opp = q.oppId && byId(S().opportunities, q.oppId);
    return '<article class="inq"><div><a class="back only-m" href="#/inbox">' + icon('back') + 'Inbox</a>' +
      '<h2 tabindex="-1" id="inq-h">' + esc(q.org ? q.org : q.name) + '</h2>' +
      '<p class="inq__meta">' + chip(TYPES[q.type] || 'Message') + (q.sample ? chip('Sample', 'line') : chip('From the website', 'green')) + '<span>Received ' + esc(T5.ago(q.at)) + ' · ' + esc(T5.date(q.at)) + '</span></p></div>' +
      '<div class="f"><span class="lab" id="inq-st">Status</span><div class="seg" role="group" aria-labelledby="inq-st" style="justify-self:start;flex-wrap:wrap">' +
      STATUS.map(function (x) { return '<button type="button" data-act="inq-status" data-id="' + esc(q.id) + '" data-v="' + x[0] + '" aria-pressed="' + (q.status === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<dl class="kv">' + kv + '</dl>' +
      (q.message ? '<div class="f"><span class="lab">Message</span><p class="inq__msg">' + esc(q.message) + '</p></div>' : '') +
      field('Internal notes', 'inq:' + q.id + '.notes', { type: 'textarea', rows: 3, ph: 'Only visible in this dashboard', hint: 'Saved with the inquiry. Do not record agreements or financial terms here.' }) +
      '<div class="inq__act">' + (q.type === 'brand'
        ? (opp ? '<span class="chip chip--green">In the tracker</span><button type="button" class="btn btn--s" data-act="opp-go" data-id="' + esc(opp.id) + '">Open opportunity</button>'
          : '<button type="button" class="btn btn--p" data-act="inq-opp" data-id="' + esc(q.id) + '">Create opportunity</button>') : '') +
      '<button type="button" class="btn btn--d" data-act="inq-del" data-id="' + esc(q.id) + '">Delete</button></div></article>';
  }
  function vInbox(r) {
    var s = S(), f = ui.inbox, items = inboxItems(), sel = r.arg ? byId(s.inquiries, r.arg) : null;
    var shown = sel || items[0] || null;
    var n = function (t) { return s.inquiries.filter(function (q) { return t === 'all' || q.type === t; }).length; };
    return '<section class="screen inbox' + (sel ? ' has-sel' : '') + '" data-screen="inbox"><div class="inbox__top">' +
      head({ eyebrow: 'Inquiries', title: 'Inbox', sub: 'Athlete applications, brand inquiries and general messages from the agency site and every player site.' }) +
      '<div class="tabs" role="group" aria-label="Kind of inquiry">' + TYPE_TABS.map(function (t) { return '<button type="button" data-act="inbox-type" data-v="' + t[0] + '" aria-pressed="' + (f.type === t[0]) + '">' + t[1] + '<small>' + n(t[0]) + '</small></button>'; }).join('') + '</div>' +
      '<div class="filters" role="group" aria-label="Status">' + [['all', 'Any status']].concat(STATUS).map(function (x) { return '<button type="button" class="fbtn" data-act="inbox-status" data-v="' + x[0] + '" aria-pressed="' + (f.status === x[0]) + '">' + x[1] + '</button>'; }).join('') +
      '<div class="f"><label class="vh" for="inbox-q">Search the inbox</label><input type="search" id="inbox-q" placeholder="Search" value="' + esc(f.q) + '"></div></div></div>' +
      '<div class="inbox__cols"><div class="inbox__list" id="inbox-list" data-keep="inboxlist">' + inboxList(items, shown && shown.id) + '</div>' +
      '<div class="inbox__detail" id="inbox-detail" data-id="' + esc(shown ? shown.id : '') + '">' + inboxDetail(shown) + '</div></div></section>';
  }
  /* Repaint the list. With listOnly the open inquiry is left alone, so a note being typed is not lost. */
  function softInbox(listOnly) {
    var l = d.getElementById('inbox-list'), det = d.getElementById('inbox-detail'); if (!l || !det) return;
    var items = inboxItems(), sel = cur.arg ? byId(S().inquiries, cur.arg) : null;
    if (listOnly) { l.innerHTML = inboxList(items, sel ? sel.id : det.getAttribute('data-id')); return; }
    var shown = sel || items[0] || null;
    l.innerHTML = inboxList(items, shown && shown.id);
    if (!sel) { det.innerHTML = inboxDetail(shown); det.setAttribute('data-id', shown ? shown.id : ''); }
  }

  /* ------------------------------------------------------------ opportunities */
  function dueLabel(o) {
    var days = Math.ceil((o.due - Date.now()) / DAY), dt = T5.date(o.due);
    if (o.stage === 'Closed') return { t: 'Closed · ' + dt, late: false };
    if (days < 0) return { t: 'Overdue by ' + (-days) + (days === -1 ? ' day' : ' days') + ' · ' + dt, late: true };
    return { t: (days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow' : 'Due in ' + days + ' days') + ' · ' + dt, late: false };
  }
  function oppCard(o) {
    var due = dueLabel(o), who = o.athletes.map(function (sl) { var a = T5.athlete(sl); return a ? chip(a.name, 'line') : ''; }).join('');
    return '<article class="opp"><button type="button" class="opp__t" data-act="opp-open" data-id="' + esc(o.id) + '" data-echo="opp:' + esc(o.id) + '.title">' + esc(o.title) + '</button>' +
      '<p class="opp__b"><span data-echo="opp:' + esc(o.id) + '.brand">' + esc(o.brand) + '</span></p>' +
      '<div class="chips">' + (o.sample ? chip('Sample', 'amber') : '') + (who || chip('No athlete assigned', 'line')) + '</div>' +
      '<p class="opp__due' + (due.late ? ' is-late' : '') + '">' + esc(due.t) + '</p>' +
      '<span class="sel"><select aria-label="Stage: ' + esc(o.title) + '" id="' + fid('opp:' + o.id + '.stage') + '-card" data-bind="opp:' + esc(o.id) + '.stage" data-rr>' + STAGES.map(function (x) { return '<option' + (x === o.stage ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></span></article>';
  }
  function vOpps() {
    var list = S().opportunities;
    return '<section class="screen" data-screen="opportunities">' +
      head({ eyebrow: 'Opportunities', title: 'Sponsorship tracker', sub: 'Who a brand wants, where the conversation stands and what is due next.', actions: '<button type="button" class="btn btn--p" data-act="opp-add">' + icon('plus') + 'Add opportunity</button>' }) +
      '<p class="demo-line" style="margin-bottom:16px"><b>Demo tracker.</b> Do not store agreements or financial terms here.</p>' +
      '<div class="board">' + STAGES.map(function (st) {
        var items = list.filter(function (o) { return o.stage === st; }).sort(function (a, b) { return a.due - b.due; });
        return '<section class="col" aria-label="' + st + '"><div class="col__h"><h2>' + st + '</h2><span>' + items.length + '</span></div><div class="col__list">' +
          (items.length ? items.map(oppCard).join('') : '<p class="col__empty">Nothing at this stage.</p>') + '</div></section>';
      }).join('') + '</div></section>';
  }
  function paintOpp() {
    var o = byId(S().opportunities, openOpp);
    if (!o) { if (dlgOpp.open) dlgOpp.close(); openOpp = ''; return; }
    var p = 'opp:' + o.id + '.';
    dlgOpp.innerHTML = '<div class="dlg__in"><div class="dlg__h"><h2 id="dlg-opp-h" data-echo="' + p + 'title">' + esc(o.title) + '</h2><button type="button" class="btn btn--g ib" data-close aria-label="Close">' + icon('x') + '</button></div>' +
      '<p class="demo-line"><b>Demo tracker.</b> Do not store agreements or financial terms here.</p>' +
      '<div class="g2">' + field('Title', p + 'title') + field('Brand', p + 'brand') +
      field('Stage', p + 'stage', { type: 'select', options: STAGES, rr: true }) +
      '<div class="f"><label for="opp-due">Deadline</label><input type="date" id="opp-due" data-bind="' + p + 'due" data-type="date-ts" data-rr value="' + ymd(o.due) + '"><p class="hint">' + esc(dueLabel(o).t) + '</p></div></div>' +
      '<fieldset class="f" style="border:0;padding:0;margin:0"><legend class="lab" style="padding:0;margin-bottom:5px">Assigned athletes</legend><div class="checks">' +
      S().athletes.map(function (a) { return '<label class="check"><input type="checkbox" id="oa-' + esc(a.slug) + '" data-opp-ath="' + esc(a.slug) + '"' + (o.athletes.indexOf(a.slug) >= 0 ? ' checked' : '') + '>' + esc(a.name) + '</label>'; }).join('') + '</div></fieldset>' +
      '<div class="f"><span class="lab">Activity history</span><ul class="hist">' + o.history.slice().sort(function (a, b) { return b.at - a.at; }).map(function (h) { return '<li><time>' + esc(T5.date(h.at)) + '</time><span>' + esc(h.text) + '</span></li>'; }).join('') + '</ul>' +
      '<form class="inline" data-form="opp-note"><div class="f"><label for="opp-note">Add a note</label><input type="text" id="opp-note" placeholder="What happened?" autocomplete="off"></div><button type="submit" class="btn">Add note</button></form></div>' +
      '<div class="dlg__f"><button type="button" class="btn btn--d" data-act="opp-del" data-id="' + esc(o.id) + '" style="margin-right:auto">Delete</button><button type="button" class="btn btn--p" data-close>Done</button></div></div>';
  }
  function showOpp(id) { openOpp = id; paintOpp(); if (openOpp && !dlgOpp.open) dlgOpp.showModal(); }

  /* ------------------------------------------------------------ agency content */
  function links(list) { return '<p class="view-links"><span class="hint">View on site:</span>' + list.map(function (l) { return ext(l[0], T5.url(l[1])); }).join('') + '</p>'; }
  function cPanel(title, note, body, lk) {
    return '<section class="panel"><div class="panel__h"><h2>' + title + '</h2>' + (note ? '<p>' + note + '</p>' : '') + '</div><div class="stack">' + body + (lk ? links(lk) : '') + '</div></section>';
  }
  var CONTENT = {
    homepage: function () {
      return cPanel('Homepage hero', 'The first thing a visitor reads', field('Kicker', 'agency.hero.kicker') + '<div class="g2">' + field('Headline, line one', 'agency.hero.line1') + field('Headline, line two', 'agency.hero.line2') + '</div>' + field('Supporting line', 'agency.hero.sub', { type: 'textarea', rows: 2 }), [['Homepage', '']]) +
        cPanel('Philosophy', '', field('Statement', 'agency.philosophy.statement') + field('Body', 'agency.philosophy.body', { type: 'textarea', rows: 3 }), [['Homepage', '']]) +
        cPanel('Brand partnerships', 'Homepage section and the Partner page', field('Heading', 'agency.partners.heading') + field('Body', 'agency.partners.body', { type: 'textarea', rows: 3 }), [['Homepage', ''], ['Partner page', 'partners/']]) +
        cPanel('Join the family', 'Homepage section and the Join page', field('Heading', 'agency.join.heading') + field('Body', 'agency.join.body', { type: 'textarea', rows: 3 }), [['Homepage', ''], ['Join page', 'join/']]) +
        cPanel('Contact', 'Footer and the Contact page', '<div class="g2">' + field('Email', 'agency.email', { type: 'email' }) + field('Heading', 'agency.contact.heading') + '</div>' + field('Body', 'agency.contact.body', { type: 'textarea', rows: 3 }), [['Contact page', 'contact/']]);
    },
    services: function () {
      return '<p class="hint" style="margin-bottom:12px">Six service areas. Each one appears in the homepage grid and as a section of the Services page.</p>' +
        S().agency.services.map(function (sv, i) {
          var p = 'agency.services.' + i + '.';
          return '<details class="grp" data-grp="svc' + i + '"' + (ui.editor.open['svc' + i] || (!i && ui.editor.open.svc0 == null) ? ' open' : '') + '><summary><span><span class="mono" style="color:var(--ink-3);margin-right:8px">' + esc(sv.n) + '</span><span data-echo="' + p + 'title">' + esc(sv.title) + '</span></span></summary><div class="grp__b">' +
            field('Title', p + 'title') + field('Lede', p + 'lede', { type: 'textarea', rows: 2 }) +
            (sv.points || []).map(function (pt, j) { return field(pt.h, p + 'points.' + j + '.t', { type: 'textarea', rows: 3 }); }).join('') +
            links([['Services page', 'services/#' + sv.id], ['Homepage', '']]) + '</div></details>';
        }).join('');
    },
    featured: function () {
      var s = S(), feat = s.agency.featured, rest = s.athletes.filter(function (a) { return a.visible && feat.indexOf(a.slug) < 0; });
      var add = rest.length ? '<div class="inline" style="width:100%;max-width:460px"><div class="f"><label for="feat-pick">Add an athlete</label><span class="sel"><select id="feat-pick">' + rest.map(function (a) { return '<option value="' + esc(a.slug) + '">' + esc(a.name) + '</option>'; }).join('') + '</select></span></div><button type="button" class="btn" data-act="feat-add">Add</button></div>'
        : '<p class="empty-s">Every visible athlete is already featured.</p>';
      return cPanel('Featured athletes', 'Drives the homepage talent showcase, in this order', rows('agency.featured', {
        empty: 'No one is featured. The showcase falls back to the directory order.', addHtml: add,
        row: function (ip, slug) { var a = T5.athlete(slug); return a ? '<a class="who" href="#/athletes/' + esc(a.slug) + '">' + avatar(a) + '<span class="who__t"><b>' + esc(a.name) + '</b><span>' + esc(a.position) + ' · ' + esc(a.level) + (a.visible ? '' : ' · Hidden, so not shown') + '</span></span></a>' : '<span class="empty-s">Removed athlete</span>'; }
      }), [['Homepage', '']]);
    },
    news: function () {
      var ath = [['', 'No athlete']].concat(S().athletes.map(function (a) { return [a.slug, a.name]; }));
      return cPanel('Agency news', 'Shown on the homepage. Seeded items are sample content.', rows('agency.news', {
        tpl: 'anews', add: 'Add news item', empty: 'No news yet.',
        row: function (ip, it) { return '<div class="g3">' + field('Date', ip + '.date', { ph: 'YYYY-MM-DD, or just a year' }) + field('Linked athlete', ip + '.athlete', { type: 'select', options: ath }) + '<div class="f"><span class="lab">Label</span><div>' + (it.sample ? chip('Sample', 'amber') : chip('Added here', 'blue')) + '</div></div></div>' + field('Title', ip + '.title') + field('Text', ip + '.text', { type: 'textarea', rows: 2 }); }
      }), [['Homepage', '']]);
    },
    media: function () {
      return cPanel('Media spotlight', 'Video slots on the homepage', '<p class="hint">No footage is rights-cleared yet, so empty slots show a labelled placeholder. Paste a YouTube or Vimeo link to make a slot play.</p>' + rows('agency.media', {
        cls: 'row--thumb', tpl: 'slot', add: 'Add video slot', empty: 'No video slots.',
        row: function (ip, it) {
          return '<div><div class="thumb"><img src="' + esc(T5.img(it.poster, 'sm')) + '" alt=""></div><button type="button" class="tlink" style="font-size:12.5px;margin-top:6px" data-act="photo-lib" data-path="' + ip + '.poster">Change poster</button></div>' +
            '<div class="stack stack--s"><div class="g2">' + field('Title', ip + '.title') + field('Kind', ip + '.kind', { type: 'select', options: KINDS }) + '</div>' + field('Video link', ip + '.url', { type: 'url', ph: 'https://youtu.be/…', embed: true, attrs: ' data-embed' }) + '</div>';
        }
      }), [['Homepage', '']]);
    },
    testimonials: function () {
      var list = S().agency.testimonials, live0 = list.filter(function (t) { return t.approved && t.quote.trim(); }).length;
      return cPanel('Testimonials', live0 + ' published', '<p class="demo-line">' + (live0 ? '' : '<b>None published.</b> ') + 'Add only quotes you have permission to use. Approved testimonials appear on the Join page.</p>' + rows('agency.testimonials', {
        tpl: 'tm', add: 'Add testimonial', empty: 'No testimonials yet.',
        row: function (ip) { return field('Quote', ip + '.quote', { type: 'textarea', rows: 3 }) + '<div class="g2">' + field('Name', ip + '.name', { ph: 'Who said it' }) + field('Role', ip + '.role', { ph: 'Position and school, or Parent' }) + '</div>' + sw('Approved for the site', ip + '.approved'); }
      }), [['Join page', 'join/']]);
    },
    shared: function () {
      var s = S(), a = T5.athlete(ui.share) || s.athletes[0], feat = s.agency.featured.indexOf(a.slug) >= 0;
      var row = function (title, where, quote, to) {
        return '<div class="share__r"><div class="share__src"><b>' + title + '</b><span>' + where + '</span>' + (quote ? '<q>' + esc(quote) + '</q>' : '') + '</div><div class="share__arrow" aria-hidden="true">→</div><ul class="share__to">' +
          to.map(function (t) { return '<li>' + (t[1].charAt(0) === '#' ? '<a class="tlink" href="' + t[1] + '">' + t[0] + '</a>' : ext(t[0], t[1])) + (t[2] ? '<small>' + t[2] + '</small>' : '') + '</li>'; }).join('') + '</ul></div>';
      };
      var prof = T5.profileUrl(a.slug), site = T5.playerUrl(a.slug), dir = T5.url('athletes/'), home = T5.url('');
      return '<section class="panel"><div class="panel__h"><h2>One record, every page</h2><p>Nothing is typed twice</p></div>' +
        '<p style="max-width:70ch;margin-bottom:14px;color:var(--ink-2)">The agency site and the player sites read from the same records as this dashboard. Change something once here and each page below picks it up.</p>' +
        '<div class="f" style="max-width:300px;margin-bottom:18px"><label for="share-pick">Show it for</label><span class="sel"><select id="share-pick">' + s.athletes.map(function (x) { return '<option value="' + esc(x.slug) + '"' + (x.slug === a.slug ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></span></div>' +
        '<div class="share">' +
        row('Short bio', 'Athletes → <a class="tlink" href="#/athletes/' + esc(a.slug) + '">' + esc(a.name) + '</a>', a.bio, [['Talent directory', dir, 'the card'], ['Agency profile', prof], ['Player website', site]]) +
        row('Name, position, level and school', 'Athletes → ' + esc(a.name), a.name + ' · ' + a.position + ' · ' + a.level, [['Homepage', home, feat ? 'talent showcase' : 'when featured'], ['Talent directory', dir, 'card, search and filters'], ['Agency profile', prof], ['Player website', site, 'hero'], ['Partner form', T5.url('partners/'), 'athlete choices']]) +
        row('Reported facts and the approval switch', 'Athletes → ' + esc(a.name), a.approved ? 'Details approved by Northline' : 'Pending confirmation', [['Agency profile', prof, 'marks details as pending until approved'], ['Player website', site]]) +
        row('Hero, colors, videos, gallery and news', '<a class="tlink" href="#/editor/' + esc(a.slug) + '">Website editor</a>', a.site.hero.headline, [['Player website', site, a.site.enabled ? 'published' : 'currently off']]) +
        row('Visibility switch', 'Athletes → ' + esc(a.name), a.visible ? 'Visible' : 'Hidden', [['Homepage', home], ['Talent directory', dir], ['Agency profile', prof], ['Player website', site, 'all at once']]) +
        row('Featured athletes', '<a class="tlink" href="#/content/featured">Agency content → Featured athletes</a>', '', [['Homepage', home, 'talent showcase order']]) +
        row('Service descriptions', '<a class="tlink" href="#/content/services">Agency content → Services</a>', '', [['Homepage', home, 'services grid'], ['Services page', T5.url('services/')]]) +
        row('Forms on every site', 'Join, Partner, Contact and each player website', '', [['Inbox', '#/inbox', 'in this dashboard']]) +
        '</div></section>';
    }
  };
  function vContent(r) {
    var tab = CONTENT[r.arg] ? r.arg : 'homepage';
    return '<section class="screen" data-screen="content">' +
      head({ eyebrow: 'Agency content', title: 'Agency site content', sub: 'Homepage copy, services, featured athletes, news, video slots and testimonials.' }) +
      '<nav class="tabs ctabs" aria-label="Content sections">' + CTABS.map(function (t) { return '<a href="#/content/' + t[0] + '"' + (t[0] === tab ? ' aria-current="true"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>' +
      '<div data-ctab="' + tab + '">' + CONTENT[tab]() + '</div></section>';
  }

  var VIEWS = { overview: vOverview, athletes: vAthletes, editor: vEditor, inbox: vInbox, opportunities: vOpps, content: vContent };
  var NAMES = { overview: 'Overview', athletes: 'Athletes', editor: 'Website editor', inbox: 'Inbox', opportunities: 'Opportunities', content: 'Agency content' };

  /* ------------------------------------------------------------ routing and painting */
  function parse() {
    var p = (w.location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    return { name: p[0] || 'overview', arg: p[1] || '' };
  }

  function chrome() {
    var s = S(), n = s.inquiries.filter(function (q) { return q.status === 'new'; }).length, badge = d.getElementById('nav-inbox');
    $$('#nav a').forEach(function (a) { if (a.getAttribute('data-nav') === cur.name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    badge.hidden = !n; badge.textContent = n; badge.setAttribute('aria-label', n + ' new');
    var tail = '';
    if (cur.arg) {
      var a = (cur.name === 'athletes' || cur.name === 'editor') && T5.athlete(cur.arg);
      tail = a ? a.name : cur.name === 'content' ? (CTABS.filter(function (t) { return t[0] === cur.arg; })[0] || [0, ''])[1] : '';
    }
    d.getElementById('crumb').innerHTML = '<span>Dashboard / </span>' + (tail ? '<span>' + esc(NAMES[cur.name]) + ' / </span><b>' + esc(tail) + '</b>' : '<b>' + esc(NAMES[cur.name]) + '</b>');
    d.title = (tail ? tail + ' · ' : '') + NAMES[cur.name] + ' · Northline Dashboard (demo)';
  }

  function after() {
    main.setAttribute('data-view', cur.name);
    if (frameRO) { frameRO.disconnect(); frameRO = null; }
    if (cur.name === 'editor') {
      fitFrame();
      if ('ResizeObserver' in w) { frameRO = new w.ResizeObserver(fitFrame); frameRO.observe(d.getElementById('ed-stage')); }
    }
    chrome();
  }

  function keepScroll() {
    var o = { main: main.scrollTop, win: w.pageYOffset };
    $$('[data-keep]').forEach(function (n) { o[n.getAttribute('data-keep')] = n.scrollTop; });
    return o;
  }
  function putScroll(o) {
    main.scrollTop = o.main;
    if (w.pageYOffset !== o.win) w.scrollTo(0, o.win);
    $$('[data-keep]').forEach(function (n) { var k = n.getAttribute('data-keep'); if (o[k] != null) n.scrollTop = o[k]; });
  }
  function keepFocus() {
    var a = d.activeElement;
    if (!a || !a.id || a === d.body) return null;
    var o = { id: a.id };
    try { if (typeof a.selectionStart === 'number') { o.s = a.selectionStart; o.e = a.selectionEnd; } } catch (e) { /* not a text control */ }
    return o;
  }
  function putFocus(o) {
    if (!o) return;
    var el = d.getElementById(o.id);
    if (!el) return;
    el.focus({ preventScroll: true });
    try { if (o.s != null) el.setSelectionRange(o.s, o.e); } catch (e) { /* not a text control */ }
  }

  /* Repaint the current view where it stands: scroll position and focus survive. */
  function render() {
    if (!cur.name) return;
    var sc = keepScroll(), fo = keepFocus();
    if (cur.name === 'editor' && d.getElementById('ed-form') && d.getElementById('ed-form').getAttribute('data-slug') === cur.arg) paintEditor();
    else if (cur.name === 'athletes' && !cur.arg && d.getElementById('ath-body')) softAthletes();
    else view.innerHTML = VIEWS[cur.name](cur);
    if (dlgOpp.open) paintOpp();
    after(); putScroll(sc); putFocus(fo);
  }

  function route(first) {
    flush();
    var r = parse(), prev = cur;
    if (!VIEWS[r.name]) { w.location.replace('#/overview'); return; }
    if (r.name === 'editor' && !T5.athlete(r.arg)) {
      var def = T5.athlete(ui.editor.last) || S().athletes.filter(function (a) { return a.site.enabled; })[0] || S().athletes[0];
      w.location.replace('#/editor/' + def.slug); return;
    }
    closeMenu();
    $$('dialog.dlg[open]').forEach(function (x) { x.close(); });
    var same = prev.name === r.name, sc = same ? keepScroll() : null;
    cur = r;
    view.innerHTML = VIEWS[r.name](r);
    after();
    if (same && r.name === 'inbox') { putScroll({ main: 0, win: 0, inboxlist: sc.inboxlist }); if (r.arg && w.matchMedia('(max-width: 900px)').matches) w.scrollTo(0, 0); }
    else { main.scrollTop = 0; if (!first) w.scrollTo(0, 0); }
    if (!first) {
      var h = r.name === 'inbox' && r.arg ? d.getElementById('inq-h') : $('h1', view);
      if (h) h.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------ dialogs, toasts, menu */
  function toast(text, kind) {
    var box = d.getElementById('toasts'), t = d.createElement('div');
    t.className = 'toast' + (kind ? ' toast--' + kind : '');
    t.textContent = text;
    box.appendChild(t);
    w.setTimeout(function () { t.remove(); }, kind === 'error' ? 6000 : 2200);
  }
  function confirmBox(o) {
    return new Promise(function (res) {
      dlgConfirm.innerHTML = '<form method="dialog" class="dlg__in"><h2 id="dlg-confirm-h">' + esc(o.title) + '</h2><p style="color:var(--ink-2)">' + esc(o.body) + '</p>' +
        '<div class="dlg__f"><button class="btn" value="cancel">Cancel</button><button class="btn ' + (o.danger ? 'btn--d' : 'btn--p') + '" value="ok">' + esc(o.ok) + '</button></div></form>';
      dlgConfirm.returnValue = '';
      dlgConfirm.onclose = function () { res(dlgConfirm.returnValue === 'ok'); };
      dlgConfirm.showModal();
    });
  }
  function pickMedia(title, cb) {
    var groups = {}, order = [];
    S().media.forEach(function (m) { if (!groups[m.group]) { groups[m.group] = []; order.push(m.group); } groups[m.group].push(m); });
    pickCb = cb;
    dlgMedia.innerHTML = '<div class="dlg__in"><div class="dlg__h"><h2 id="dlg-media-h">' + esc(title) + '</h2><button type="button" class="btn btn--g ib" data-close aria-label="Close">' + icon('x') + '</button></div>' +
      '<p class="hint">Licensed library photos. Sources are listed on the site’s photo credits page.</p><div class="lib">' +
      order.map(function (g) { return '<div><h3>' + esc(g) + '</h3><div class="lib__g">' + groups[g].map(function (m) { return '<button type="button" class="lib__i" data-act="media-pick" data-key="' + esc(m.key) + '"><img src="' + esc(T5.img(m.key, 'sm')) + '" alt="" loading="lazy" width="320" height="200"><span>' + esc(m.label) + '</span></button>'; }).join('') + '</div></div>'; }).join('') +
      '</div></div>';
    dlgMedia.showModal();
  }
  function readImage(file, max, cb) {
    var rd = new w.FileReader();
    rd.onerror = function () { cb(null); };
    rd.onload = function () {
      var img = new w.Image();
      img.onerror = function () { cb(null); };
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = d.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }
  function openMenu() { side.classList.add('is-open'); scrim.hidden = false; $('.top__menu').setAttribute('aria-expanded', 'true'); var a = $('#nav a'); if (a) a.focus(); }
  function closeMenu() { if (!side.classList.contains('is-open')) return; side.classList.remove('is-open'); scrim.hidden = true; $('.top__menu').setAttribute('aria-expanded', 'false'); }

  /* ------------------------------------------------------------ sign-in (demo only) */
  function signedIn() { try { return w.sessionStorage.getItem('nl:admin') === '1' || memIn; } catch (e) { return memIn; } }
  function setIn(v) { memIn = v; try { if (v) w.sessionStorage.setItem('nl:admin', '1'); else w.sessionStorage.removeItem('nl:admin'); } catch (e) { /* kept in memory */ } }
  function show(first) {
    var inn = signedIn();
    d.getElementById('signin').hidden = inn;
    d.getElementById('shell').hidden = !inn;
    if (inn) route(first); else { cur = { name: '', arg: '' }; view.innerHTML = ''; d.title = 'Sign in · Northline Dashboard (demo)'; }
  }

  /* ------------------------------------------------------------ actions */
  function listOf(t) { var r = ref(t.getAttribute('data-list')); return r ? r.o[r.k] : null; }
  function move(t, by) {
    var path = t.getAttribute('data-list'), i = +t.getAttribute('data-i'), j = i + by;
    commit(function () { var a = listOf(t); if (!a || j < 0 || j >= a.length) return; var x = a[i]; a[i] = a[j]; a[j] = x; }, noteFor(path));
    render();
    var b = $('[data-rows="' + path + '"] [data-act="' + (by < 0 ? 'row-up' : 'row-down') + '"][data-i="' + j + '"]');
    if (b && !b.disabled) b.focus(); else { b = $('[data-rows="' + path + '"] [data-act="row-del"][data-i="' + j + '"]'); if (b) b.focus(); }
  }

  var ACT = {
    menu: openMenu,
    'menu-close': closeMenu,
    signout: function () { setIn(false); closeMenu(); show(); d.getElementById('si-email').focus(); },
    reset: function () {
      confirmBox({ title: 'Reset demo data?', body: 'Every edit made in this browser is discarded and the sample data comes back. The agency site and player sites reset too.', ok: 'Reset demo data', danger: true }).then(function (yes) {
        if (!yes) return;
        pending = {}; T5.reset(); normalise(); lastNote = { k: '', at: 0 }; setSave('saved'); closeMenu();
        if (dlgOpp.open) dlgOpp.close();
        route(); toast('Demo data reset');
      });
    },

    'row-add': function (t) {
      var path = t.getAttribute('data-list'), tpl = t.getAttribute('data-tpl');
      commit(function () { var a = listOf(t); if (a) a.push(NEW[tpl]()); }, noteFor(path));
      render();
      var last = $$('[data-rows="' + path + '"] > .row').pop(), f = last && $('input, textarea, select', last);
      if (f) f.focus();
    },
    'row-del': function (t) {
      var path = t.getAttribute('data-list'), i = +t.getAttribute('data-i');
      commit(function () { var a = listOf(t); if (a) a.splice(i, 1); }, noteFor(path));
      render();
      var b = $('[data-rows="' + path + '"] [data-act="row-add"], [data-rows="' + path + '"] .btn'); if (b) b.focus();
    },
    'row-up': function (t) { move(t, -1); },
    'row-down': function (t) { move(t, 1); },

    'ath-add': function () { dlgAth.innerHTML = athleteForm(); dlgAth.showModal(); },
    'ath-clear': function () { ui.ath = { q: '', sport: '', level: '' }; view.innerHTML = vAthletes(cur); after(); d.getElementById('ath-q').focus(); },
    'ath-del': function (t) {
      var a = T5.athlete(t.getAttribute('data-slug'));
      if (!a || a.status === 'welcomed') return;
      confirmBox({ title: 'Delete ' + a.name + '?', body: 'The record, the directory profile and the website are removed. This cannot be undone, short of resetting the demo data.', ok: 'Delete athlete', danger: true }).then(function (yes) {
        if (!yes) return;
        var ok = commit(function (s) {
          s.athletes = s.athletes.filter(function (x) { return x.slug !== a.slug; });
          s.agency.featured = s.agency.featured.filter(function (x) { return x !== a.slug; });
          s.opportunities.forEach(function (o) { o.athletes = o.athletes.filter(function (x) { return x !== a.slug; }); });
        }, a.name + ' removed from the roster');
        if (ok) { toast('Athlete deleted'); w.location.hash = '#/athletes'; }
      });
    },
    'review-done': function (t) {
      var a = T5.athlete(t.getAttribute('data-slug')), i = +t.getAttribute('data-i');
      commit(function () { a.review.splice(i, 1); }, a.name + ': review note resolved');
      render(); toast('Marked resolved');
    },

    'photo-lib': function (t) {
      var path = t.getAttribute('data-path');
      pickMedia('Choose a photo', function (key) { if (commit(function () { setPath(path, key); }, noteFor(path))) { render(); toast('Photo updated'); } });
    },
    'photo-upload': function (t) { uploadPath = t.getAttribute('data-path'); fileInput.value = ''; fileInput.click(); },
    'photo-clear': function (t) { var path = t.getAttribute('data-path'); commit(function () { setPath(path, ''); }, noteFor(path)); render(); },
    'media-pick': function (t) { var cb = pickCb; pickCb = null; dlgMedia.close(); if (cb) cb(t.getAttribute('data-key')); },
    'gallery-add': function () {
      var slug = cur.arg, path = 'athlete:' + slug + '.site.gallery';
      pickMedia('Add a gallery photo', function (key) {
        var lab = (byId(S().media.map(function (m) { return { id: m.key, label: m.label }; }), key) || {}).label || '';
        if (commit(function () { T5.athlete(slug).site.gallery.push({ img: key, cap: lab.replace(/, (black and white|color|colour)$/i, '') }); }, noteFor(path))) { render(); toast('Photo added'); }
      });
    },
    preset: function (t) {
      var x = PRESETS[+t.getAttribute('data-i')], a = T5.athlete(cur.arg);
      commit(function () { a.site.colors.accent = x[1]; a.site.colors.ink = x[2]; a.site.colors.paper = x[3]; }, a.name + ': website updated');
      render();
    },
    'ed-dev': function (t) { ui.editor.device = t.getAttribute('data-v'); paintEditorBar(); fitFrame(); },
    'ed-tab': function (t) { ui.editor.tab = t.getAttribute('data-v'); paintEditorBar(); fitFrame(); },

    'inbox-type': function (t) { ui.inbox.type = t.getAttribute('data-v'); inboxRefilter(t); },
    'inbox-status': function (t) { ui.inbox.status = t.getAttribute('data-v'); inboxRefilter(t); },
    'inbox-clear': function () { ui.inbox = { type: 'all', status: 'all', q: '' }; view.innerHTML = vInbox(cur); after(); },
    'inq-status': function (t) {
      var q = byId(S().inquiries, t.getAttribute('data-id')), v = t.getAttribute('data-v');
      if (!q || q.status === v) return;
      commit(function () { q.status = v; }, 'Inquiry from ' + (q.org || q.name) + ' marked ' + statusName(v));
      render(); toast('Marked ' + statusName(v));
      var b = $('[data-act="inq-status"][data-v="' + v + '"]'); if (b) b.focus();
    },
    'inq-opp': function (t) {
      var q = byId(S().inquiries, t.getAttribute('data-id')); if (!q) return;
      var names = (q.athletes || []).map(function (n) { return String(n).toLowerCase(); });
      var slugs = S().athletes.filter(function (a) { return names.indexOf(a.name.toLowerCase()) >= 0; }).map(function (a) { return a.slug; });
      var o = {
        id: T5.uid('o'), title: (q.campaign || 'New opportunity') + ' · ' + (q.org || q.name), brand: q.org || q.name, stage: 'Lead', athletes: slugs,
        due: Date.now() + 30 * DAY, history: [{ at: Date.now(), text: 'Created from a brand inquiry sent by ' + q.name + '.' }], fromInquiry: q.id, sample: !!q.sample
      };
      var ok = commit(function (s) { s.opportunities.unshift(o); q.oppId = o.id; if (q.status === 'new') q.status = 'review'; }, 'Opportunity created: ' + o.title);
      if (ok) { toast('Opportunity created'); openOpp = o.id; w.location.hash = '#/opportunities'; w.setTimeout(function () { showOpp(o.id); }, 60); }
    },
    'inq-del': function (t) {
      var q = byId(S().inquiries, t.getAttribute('data-id')); if (!q) return;
      confirmBox({ title: 'Delete this inquiry?', body: 'The message from ' + (q.org || q.name) + ' is removed from the inbox.', ok: 'Delete inquiry', danger: true }).then(function (yes) {
        if (!yes) return;
        if (commit(function (s) { s.inquiries = s.inquiries.filter(function (x) { return x.id !== q.id; }); }, 'Inquiry from ' + (q.org || q.name) + ' deleted')) {
          toast('Inquiry deleted');
          if (cur.arg) w.location.hash = '#/inbox'; else render();
        }
      });
    },

    'opp-add': function () {
      var o = { id: T5.uid('o'), title: 'New opportunity', brand: '', stage: 'Lead', athletes: [], due: Date.now() + 30 * DAY, history: [{ at: Date.now(), text: 'Added in the dashboard.' }] };
      if (commit(function (s) { s.opportunities.unshift(o); }, 'Opportunity added')) { render(); showOpp(o.id); var f = d.getElementById(fid('opp:' + o.id + '.title')); if (f) { f.focus(); f.select(); } }
    },
    'opp-open': function (t) { showOpp(t.getAttribute('data-id')); },
    'opp-go': function (t) { var id = t.getAttribute('data-id'); w.location.hash = '#/opportunities'; w.setTimeout(function () { showOpp(id); }, 60); },
    'opp-del': function (t) {
      var o = byId(S().opportunities, t.getAttribute('data-id')); if (!o) return;
      confirmBox({ title: 'Delete this opportunity?', body: '“' + o.title + '” and its history are removed from the tracker.', ok: 'Delete opportunity', danger: true }).then(function (yes) {
        if (!yes) return;
        var ok = commit(function (s) {
          s.opportunities = s.opportunities.filter(function (x) { return x.id !== o.id; });
          s.inquiries.forEach(function (q) { if (q.oppId === o.id) delete q.oppId; });
        }, 'Opportunity deleted: ' + o.title);
        if (ok) { openOpp = ''; if (dlgOpp.open) dlgOpp.close(); render(); toast('Opportunity deleted'); }
      });
    },

    'feat-add': function () {
      var pick = d.getElementById('feat-pick'); if (!pick || !pick.value) return;
      var slug = pick.value;
      commit(function (s) { if (s.agency.featured.indexOf(slug) < 0) s.agency.featured.push(slug); }, 'Homepage: featured athletes updated');
      render(); toast('Added to the showcase');
    }
  };
  function paintEditorBar() {
    d.getElementById('ed').setAttribute('data-tab', ui.editor.tab);
    d.getElementById('ed-dev').setAttribute('data-dev', ui.editor.device);
    $$('[data-act="ed-dev"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === ui.editor.device)); });
    $$('[data-act="ed-tab"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === ui.editor.tab)); });
  }
  function inboxRefilter(t) {
    var act = t.getAttribute('data-act'), v = t.getAttribute('data-v');
    if (cur.arg) { w.location.hash = '#/inbox'; return; }
    view.innerHTML = vInbox(cur); after();
    var b = $('[data-act="' + act + '"][data-v="' + v + '"]'); if (b) b.focus();
  }

  /* ------------------------------------------------------------ events */
  d.addEventListener('click', function (e) {
    var t = e.target;
    if (t.nodeType !== 1) return;
    if (t.tagName === 'DIALOG' && t.classList.contains('dlg')) { t.close(); return; }          // click on a backdrop
    var c = t.closest('[data-close]');
    if (c) { var dl = c.closest('dialog'); if (dl) { flush(); dl.close(); } return; }
    var tile = t.closest('a[data-inbox]');
    if (tile) ui.inbox = { type: tile.getAttribute('data-inbox'), status: 'new', q: '' };
    if (t.closest('#nav a')) closeMenu();
    var a = t.closest('[data-act]');
    if (!a || a.disabled) return;
    var fn = ACT[a.getAttribute('data-act')];
    if (!fn) return;
    flush();
    fn(a, e);
  });

  d.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'ath-q') { ui.ath.q = el.value; softAthletes(); return; }
    if (el.id === 'inbox-q') { ui.inbox.q = el.value; softInbox(); return; }
    if (!el.hasAttribute || !el.hasAttribute('data-bind')) return;
    if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'date' || el.tagName === 'SELECT') return;   // saved on change
    queue(el);
  });

  d.addEventListener('change', function (e) {
    var el = e.target;
    if (el === fileInput) {
      var file = el.files && el.files[0], path = uploadPath;
      if (!file || !path) return;
      if (!/^image\//.test(file.type)) { toast('Choose an image file.', 'error'); return; }
      readImage(file, 1400, function (url) {
        if (!url) { toast('That image could not be read.', 'error'); return; }
        if (commit(function () { setPath(path, url); }, noteFor(path))) { render(); toast('Photo uploaded'); }
      });
      return;
    }
    if (el.id === 'ath-sport') { ui.ath.sport = el.value; softAthletes(); return; }
    if (el.id === 'ath-level') { ui.ath.level = el.value; softAthletes(); return; }
    if (el.id === 'ed-pick') { w.location.hash = '#/editor/' + el.value; return; }
    if (el.id === 'share-pick') { ui.share = el.value; render(); return; }
    if (el.hasAttribute('data-opp-ath')) {
      var o = byId(S().opportunities, openOpp), slug = el.getAttribute('data-opp-ath'), a = T5.athlete(slug);
      if (!o) return;
      commit(function () {
        var i = o.athletes.indexOf(slug);
        if (el.checked && i < 0) { o.athletes.push(slug); o.history.push({ at: Date.now(), text: (a ? a.name : slug) + ' assigned.' }); }
        if (!el.checked && i >= 0) { o.athletes.splice(i, 1); o.history.push({ at: Date.now(), text: (a ? a.name : slug) + ' removed.' }); }
      }, 'Opportunity updated: ' + o.title);
      render();
      return;
    }
    if (!el.hasAttribute('data-bind')) return;
    if (!(el.type === 'checkbox' || el.type === 'radio' || el.type === 'date' || el.tagName === 'SELECT')) return;
    if (el.type === 'radio' && !el.checked) return;
    flush();
    var p = el.getAttribute('data-bind'), v = elVal(el);
    if (!commit(function () { setPath(p, v); }, noteFor(p))) return;
    if (el.hasAttribute('data-rr')) render(); else echo(p);
  });

  d.addEventListener('submit', function (e) {
    var f = e.target, kind = f.getAttribute && f.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    if (kind === 'signin') { setIn(true); show(); toast('Signed in to the demo'); var h = $('h1', view); if (h) h.focus(); }
    else if (kind === 'athlete') createAthlete(f);
    else if (kind === 'opp-note') {
      var inp = d.getElementById('opp-note'), text = inp.value.trim(), o = byId(S().opportunities, openOpp);
      if (!text || !o) { inp.focus(); return; }
      flush();
      commit(function () { o.history.push({ at: Date.now(), text: text }); }, 'Opportunity updated: ' + o.title);
      paintOpp();
      d.getElementById('opp-note').focus();
    }
  });

  // <details> does not bubble its toggle event, so listen on the way down.
  d.addEventListener('toggle', function (e) { var g = e.target.getAttribute && e.target.getAttribute('data-grp'); if (g) ui.editor.open[g] = e.target.open; }, true);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  dlgOpp.addEventListener('close', function () { flush(); openOpp = ''; });
  w.addEventListener('hashchange', function () { if (signedIn()) route(); });
  w.addEventListener('resize', fitFrame);
  w.addEventListener('pagehide', flush);
  d.addEventListener('visibilitychange', function () { if (d.hidden) flush(); });

  // A form sent from the public site in another tab, or a reset from the preview bar, lands here.
  T5.on(function (s, origin) {
    if (busy || !signedIn() || !cur.name) return;
    normalise();
    var a = d.activeElement, typing = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'radio';
    if (typing && origin !== 'reset') { chrome(); softInbox(true); return; }   // do not pull a field out from under someone
    render();
  });

  /* ------------------------------------------------------------ start */
  normalise();
  if (/[?&]demo=1\b/.test(w.location.search)) setIn(true);
  show(true);
})(window, document);
