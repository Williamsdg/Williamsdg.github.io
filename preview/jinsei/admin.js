/* Jinsei Management — the demo operations dashboard (admin.html).
   Vanilla JS, no build step. Every read and write goes through window.JZ (store.js):
     JZ.edit()  staff edits  -> the draft only; guests see them after Publish
     JZ.quick() service-floor changes (86 list, close early, portions left) -> live and draft at once
   Layout of this file:
     1. helpers            5. publishing workflow       9. cocktails        13. hours & location
     2. form controls      6. photos (picker, upload)   10. happy hour      14. announcements
     3. dialogs + toasts   7. overview                  11. specials        15. reservations, gallery, content
     4. chrome + render    8. menu management           12. availability    16. settings, boot
   Each view has one render() that returns HTML; inputs write into ui[view] through data-f paths. */
(function () {
  'use strict';
  var J = window.JZ, ART = window.JZArt;
  if (!J || !ART) { document.getElementById('main').innerHTML = '<p style="padding:40px">Jinsei Management could not load its data files.</p>'; return; }
  var esc = J.esc;

  /* =====================================================================
     1. helpers
     ===================================================================== */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) {
    var ks = p.split('.'), last = ks.pop();
    var t = ks.reduce(function (a, k, i) { if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1] || last) ? [] : {}; return a[k]; }, o);
    t[last] = v;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function cash(n) { return n == null || n === '' || isNaN(n) ? '' : '$' + J.money(n); }
  function num(n) { return n == null || n === '' || isNaN(n) ? '' : J.money(n); }
  function listText(a) { a = a.filter(Boolean); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function byOrder(a, b) { return (a.order || 0) - (b.order || 0); }
  function maxOrder(list) { return list.reduce(function (m, x) { return Math.max(m, x.order || 0); }, 0); }
  function findIn(list, id) { for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i]; return null; }
  function uniqueId(list, base) { base = base || J.uid('x'); var id = base, n = 2; while (findIn(list, id)) id = base + '-' + n++; return id; }
  function attrs(o) { var s = ''; if (o) for (var k in o) if (o[k] != null) s += ' data-' + k + '="' + esc(o[k]) + '"'; return s; }
  function catOf(d, id) { return findIn(d.categories, id) || { id: id, name: id, jp: '' }; }
  function secOf(d, id) { return findIn(d.drinkSections, id) || { id: id, name: id, cols: [] }; }

  /* ---- time, always Birmingham (America/Chicago) ---- */
  function today() { return J.chi(J.now()).ymd; }
  function realToday() { return J.chi(new Date()).ymd; }
  /* datetime-local inputs hold Birmingham wall-clock text, never the viewer's own zone */
  function isoToInput(iso) { if (!iso) return ''; var c = J.chi(new Date(iso)); return c.ymd + 'T' + c.hm; }
  function inputToIso(v) { if (!v || !/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)) return null; return J.chiDate(v.slice(0, 10), v.slice(11, 16)).toISOString(); }
  function dayWord(ymd) { var t = today(); return ymd === t ? 'today' : ymd === J.addDays(t, 1) ? 'tomorrow' : ymd === J.addDays(t, -1) ? 'yesterday' : J.dShort(ymd); }
  function whenTxt(d) { var c = J.chi(new Date(d)); return dayWord(c.ymd) + ' at ' + J.t12(c.hm); }
  function shortWhen(d) { var c = J.chi(new Date(d)); return J.DOW3[c.dow] + ' ' + J.t12(c.hm); }
  function ago(iso) {
    var s = Math.round((J.now() - new Date(iso)) / 1000);
    if (s < 45) return 'Just now'; if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' hr ago'; return J.dShort(J.chi(new Date(iso)).ymd);
  }
  /* countdown: "1:12:05", "12:05"; days fall back to words */
  function clockTxt(ms) {
    var p = J.clockParts(ms);
    if (p.d) return J.span(ms);
    return (p.h ? p.h + ':' + pad(p.m) : p.m) + ':' + pad(p.s);
  }
  function countdown(at, fmt) { return '<span class="count" data-count-to="' + new Date(at).toISOString() + '" data-fmt="' + (fmt || 'words') + '">' + (fmt === 'clock' ? clockTxt(new Date(at) - J.now()) : J.span(new Date(at) - J.now())) + '</span>'; }
  /* the close of the service that is running now, or the next one */
  function serviceEnd(doc, from) {
    from = from || J.now();
    var info = J.dayInfo(doc, J.chi(from).ymd);
    if (!info.closed && from < info.closeAt) return info.closeAt;
    var n = J.nextOpen(doc, from); return n ? n.closeAt : null;
  }
  function daysTxt(days) {
    days = (days || []).slice().sort();
    if (days.length === 7) return 'Seven days a week';
    if (!days.length) return 'No days selected';
    var run = days.every(function (d, i) { return i === 0 || d === days[i - 1] + 1; });
    if (run && days.length > 2) return J.DOW[days[0]] + ' to ' + J.DOW[days[days.length - 1]];
    return listText(days.map(function (d) { return J.DOW[d] + 's'; }));
  }
  function nextHoliday(taken) {
    var t = today(), y = +t.slice(0, 4), list = [];
    function tgiving(yr) { var d = 1; while (J.dowOf(yr + '-11-' + pad(d)) !== 4) d++; return yr + '-11-' + pad(d + 21); }
    [y, y + 1].forEach(function (yr) { list.push([yr + '-12-25', 'Christmas Day'], [yr + '-01-01', 'New Year’s Day'], [yr + '-07-04', 'Independence Day'], [tgiving(yr), 'Thanksgiving']); });
    list = list.filter(function (x) { return x[0] > t && taken.indexOf(x[0]) < 0; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    return list[0] || [J.addDays(t, 7), 'Holiday'];
  }

  /* ---- small inline icons (functional only) ---- */
  function svg(d, vb) { return '<svg class="i" viewBox="' + (vb || '0 0 16 16') + '" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    up: svg('<path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    down: svg('<path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    plus: svg('<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5"/>'),
    minus: svg('<path d="M3 8h10" stroke="currentColor" stroke-width="1.5"/>'),
    x: svg('<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4"/>'),
    trash: svg('<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" fill="none" stroke="currentColor" stroke-width="1.3"/>'),
    upload: svg('<path d="M8 10.5V3M5 6l3-3 3 3M3 11v2h10v-2" fill="none" stroke="currentColor" stroke-width="1.4"/>'),
    ext: svg('<path d="M9.5 3H13v3.5M13 3L7.5 8.5M11 9.5V13H3V5h3.5" fill="none" stroke="currentColor" stroke-width="1.3"/>'),
    grip: svg('<g fill="currentColor"><circle cx="6" cy="4" r="1.1"/><circle cx="10" cy="4" r="1.1"/><circle cx="6" cy="8" r="1.1"/><circle cx="10" cy="8" r="1.1"/><circle cx="6" cy="12" r="1.1"/><circle cx="10" cy="12" r="1.1"/></g>'),
    back: svg('<path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    search: svg('<circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.4"/>'),
    check: svg('<path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
    clock: svg('<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" stroke-width="1.3"/>')
  };

  /* =====================================================================
     2. form controls — every control writes to ui[view] at its data-f path
     ===================================================================== */
  function fid(p) { return 'f-' + p.replace(/[^a-z0-9]+/gi, '-'); }
  function lbl(label, id, o) { return label ? '<label class="lbl' + (o && o.srLabel ? ' sr' : '') + '" for="' + id + '">' + esc(label) + (o && o.opt ? ' <span class="opt">Optional</span>' : '') + '</label>' : ''; }
  function common(path, id, o) {
    return ' id="' + id + '" data-f="' + path + '"' + (o.cast ? ' data-cast="' + o.cast + '"' : '') + (o.re ? ' data-re="1"' : '') +
      (o.hint ? ' aria-describedby="' + id + '-h"' : '') + (o.ph != null && o.ph !== '' ? ' placeholder="' + esc(o.ph) + '"' : '') +
      (o.req ? ' aria-required="true"' : '') + (o.disabled ? ' disabled' : '') + (o.attrs || '');
  }
  function hintEl(id, o) { return (o.hint ? '<p class="hint" id="' + id + '-h">' + o.hint + '</p>' : '') + '<p class="err" id="' + id + '-e" hidden></p>'; }
  function inp(label, path, val, o) {
    o = o || {}; var id = o.id || fid(path), type = o.type || 'text', c = common(path, id, o), ctl;
    if (type === 'textarea') ctl = '<textarea' + c + ' rows="' + (o.rows || 3) + '">' + esc(val) + '</textarea>';
    else ctl = '<input type="' + type + '"' + c + ' value="' + esc(val == null ? '' : val) + '"' +
      (type === 'number' ? ' inputmode="decimal" min="' + (o.min != null ? o.min : 0) + '"' + (o.max != null ? ' max="' + o.max + '"' : '') + ' step="' + (o.step || 'any') + '"' : '') +
      (type === 'url' ? ' inputmode="url" spellcheck="false" autocomplete="off"' : '') + (type === 'time' ? ' step="900"' : '') + (o.list ? ' list="' + o.list + '"' : '') + '>';
    if (o.prefix) ctl = '<div class="affix"><span class="affix-p" aria-hidden="true">' + o.prefix + '</span>' + ctl + '</div>';
    if (o.suffix) ctl = '<div class="affix affix-s">' + ctl + '<span class="affix-p" aria-hidden="true">' + o.suffix + '</span></div>';
    return '<div class="fld' + (o.cls ? ' ' + o.cls : '') + '">' + lbl(label, id, o) + ctl + hintEl(id, o) + '</div>';
  }
  function sel(label, path, val, opts, o) {
    o = o || {}; var id = o.id || fid(path);
    var h = opts.map(function (x) { var v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(v) === String(val == null ? '' : val) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('');
    return '<div class="fld' + (o.cls ? ' ' + o.cls : '') + '">' + lbl(label, id, o) + '<div class="select"><select' + common(path, id, o) + '>' + h + '</select></div>' + hintEl(id, o) + '</div>';
  }
  function chk(label, path, val, o) {
    o = o || {}; var id = o.id || fid(path);
    return '<label class="chk' + (o.cls ? ' ' + o.cls : '') + '" for="' + id + '"><input type="checkbox"' + common(path, id, o) + (val ? ' checked' : '') + '>' +
      '<span class="chk-box" aria-hidden="true"></span><span class="chk-t">' + esc(label) + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</span></label>';
  }
  function radios(legend, path, val, opts, o) {
    o = o || {}; var name = fid(path);
    return '<fieldset class="fld radios' + (o.cls ? ' ' + o.cls : '') + '"><legend class="lbl">' + esc(legend) + '</legend><div class="radios-row">' + opts.map(function (x, i) {
      var id = name + '-' + i;
      return '<label class="radio" for="' + id + '"><input type="radio" id="' + id + '" name="' + name + '" data-f="' + path + '" value="' + esc(x[0]) + '"' +
        (o.cast ? ' data-cast="' + o.cast + '"' : '') + (o.re ? ' data-re="1"' : '') + (String(x[0]) === String(val) ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>';
    }).join('') + '</div>' + (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '</fieldset>';
  }
  function btn(label, act, o) {
    o = o || {};
    return '<button type="button" class="btn' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + ' data-act="' + act + '"' + attrs(o.data) +
      (o.aria ? ' aria-label="' + esc(o.aria) + '"' : '') + (o.title ? ' title="' + esc(o.title) + '"' : '') + (o.disabled ? ' disabled' : '') + '>' + (o.icon || '') + '<span>' + esc(label) + '</span></button>';
  }
  function ibtn(icon, act, aria, data, disabled, id) {
    return '<button type="button" class="ib" data-act="' + act + '"' + attrs(data) + ' aria-label="' + esc(aria) + '" title="' + esc(aria) + '"' + (id ? ' id="' + id + '"' : '') + (disabled ? ' disabled' : '') + '>' + icon + '</button>';
  }
  function chips(label, path, arr, ph) {
    var id = fid(path) + '-add';
    return '<div class="fld"><label class="lbl" for="' + id + '">' + esc(label) + '</label><div class="chips">' + (arr || []).map(function (x, i) {
      return '<span class="chip">' + esc(x) + '<button type="button" data-act="listDel" data-path="' + path + '" data-i="' + i + '" aria-label="Remove ' + esc(x) + '">' + I.x + '</button></span>';
    }).join('') + '<span class="chip-add"><input type="text" id="' + id + '" class="chip-in" data-chip="' + path + '" placeholder="' + esc(ph || 'Add one') + '" autocomplete="off" enterkeyhint="done">' +
      '<button type="button" class="btn btn-sm" data-act="chipAdd" data-for="' + id + '">Add</button></span></div><p class="hint">Type one and press Enter.</p></div>';
  }
  function tag(text, kind) { return '<span class="tag' + (kind ? ' tag-' + kind : '') + '">' + esc(text) + '</span>'; }
  function sampleTag(on) { return on ? '<span class="tag tag-sample" title="Not published by Jinsei. Sample content for the demo.">Sample</span>' : ''; }
  function grp(title, body, o) { o = o || {}; return '<div class="grp' + (o.cls ? ' ' + o.cls : '') + '">' + (title ? '<h3 class="grp-h">' + esc(title) + (o.aside ? '<span class="grp-a">' + o.aside + '</span>' : '') + '</h3>' : '') + body + '</div>'; }
  function panel(title, body, o) {
    o = o || {};
    return '<section class="panel' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (title ? ' aria-labelledby="' + (o.hid || fid(title)) + '"' : '') + '>' +
      (title ? '<div class="panel-h"><h2 id="' + (o.hid || fid(title)) + '">' + esc(title) + '</h2>' + (o.aside || '') + '</div>' : '') + (o.sub ? '<p class="panel-sub">' + o.sub + '</p>' : '') + body + '</section>';
  }
  function head(title, lede, actions) {
    return '<header class="ph"><div class="ph-t"><h1 id="page-title" tabindex="-1">' + esc(title) + '</h1>' + (lede ? '<p>' + lede + '</p>' : '') + '</div>' + (actions ? '<div class="ph-act">' + actions + '</div>' : '') + '</header>';
  }
  /* value conversion for data-cast */
  function cast(el) {
    var c = el.getAttribute('data-cast'), v = el.type === 'checkbox' ? el.checked : el.value;
    if (c === 'num') { if (v === '' || isNaN(+v)) return null; return Math.max(0, Math.round(+v * 100) / 100); }
    if (c === 'int') return v === '' ? null : Math.max(0, Math.round(+v) || 0);
    if (c === 'not') return !v;
    if (c === 'tri') return v === 'yes' ? true : v === 'no' ? false : null;
    if (c === 'list') return String(v).split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (c === 'season') return v ? { from: today(), to: J.addDays(today(), 90) } : null;
    if (c === 'qty') return v ? 12 : null;
    if (c === 'endclose') return v ? 'close' : '22:00';
    return v;
  }
  function showErr(id, msg) {
    var el = document.getElementById(id), e = document.getElementById(id + '-e');
    if (e) { e.textContent = msg; e.hidden = false; }
    if (el) { el.setAttribute('aria-invalid', 'true'); var d = el.getAttribute('aria-describedby') || ''; if (d.indexOf(id + '-e') < 0) el.setAttribute('aria-describedby', (d + ' ' + id + '-e').trim()); try { el.focus(); } catch (x) {} }
    toast(msg, 'warn');
    return false;
  }
  function clearErr(el) { if (el.getAttribute('aria-invalid')) { el.removeAttribute('aria-invalid'); var e = document.getElementById(el.id + '-e'); if (e) e.hidden = true; } }

  /* =====================================================================
     3. dialogs and toasts
     ===================================================================== */
  var dlg = $('#dlg'), toastEl = $('#toast'), liveEl = $('#live'), toastT = 0;
  function toast(msg, kind) {
    toastEl.textContent = msg; toastEl.className = 'toast on' + (kind ? ' toast-' + kind : '');
    announce(msg);
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.className = 'toast'; }, 3800);
  }
  function announce(msg) { liveEl.textContent = ''; setTimeout(function () { liveEl.textContent = msg; }, 30); }
  /* opens the native <dialog>; resolves with { value, vals } when it closes */
  function openDialog(html, cls, onOpen) {
    return new Promise(function (res) {
      if (dlg.open) dlg.close('');
      dlg.className = 'dlg' + (cls ? ' ' + cls : ''); dlg.innerHTML = html; dlg.returnValue = '';
      dlg.onclose = function () {
        var vals = {};
        $$('[name]', dlg).forEach(function (el) { if (el.type === 'radio') { if (el.checked) vals[el.name] = el.value; } else vals[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
        dlg.onclose = null; res({ value: dlg.returnValue, vals: vals });
      };
      dlg.showModal();
      if (onOpen) onOpen(dlg);
    });
  }
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(''); });
  /* confirm / small form. Resolves false, 'alt', or the values object (truthy) */
  function ask(o) {
    var h = '<form method="dialog" class="dlg-in"><h2 class="dlg-t" id="dlg-t">' + esc(o.title) + '</h2>' + (o.body ? '<div class="dlg-b">' + o.body + '</div>' : '') + (o.html || '') +
      '<div class="dlg-act">' + (o.cancel === false ? '' : '<button class="btn" value="cancel" formnovalidate>' + esc(o.cancel || 'Cancel') + '</button>') +
      (o.alt ? '<button class="btn" value="alt" formnovalidate>' + esc(o.alt) + '</button>' : '') +
      '<button class="btn ' + (o.danger ? 'btn-danger btn-solid' : 'btn-primary') + '" value="ok">' + esc(o.ok || 'OK') + '</button></div></form>';
    return openDialog(h, o.cls, function (d) {
      var f = $('[autofocus]', d) || (o.danger ? $('button[value=cancel]', d) : $('button[value=ok]', d)); if (f) f.focus();
    }).then(function (r) { return r.value === 'ok' ? r.vals : r.value === 'alt' ? 'alt' : false; });
  }

  /* =====================================================================
     4. chrome, routing, rendering, sync
     ===================================================================== */
  var NAV = [
    { g: '', items: [['overview', 'Overview']] },
    { g: 'Service', items: [['availability', 'Availability (86)'], ['specials', 'Tonight’s Specials'], ['announcements', 'Announcements']] },
    { g: 'Menu and bar', items: [['menu', 'Menu Management'], ['cocktails', 'Cocktails'], ['happy-hour', 'Happy Hour']] },
    { g: 'Website', items: [['content', 'Website Content'], ['gallery', 'Gallery'], ['hours', 'Hours & Location'], ['reservations', 'Reservations & Ordering']] },
    { g: '', items: [['settings', 'Settings']] }
  ];
  var TITLES = {}; NAV.forEach(function (g) { g.items.forEach(function (x) { TITLES[x[0]] = x[1]; }); });
  var ui = { view: 'overview' }; Object.keys(TITLES).forEach(function (k) { ui[k] = {}; });
  var V = {}, ACT = {};
  var main = $('#main'), muted = false, pendingRender = false;

  function isDirty(st) { return !!(st && st.form && JSON.stringify(st.form) !== st.base); }
  function setBase(st) { st.base = JSON.stringify(st.form); }
  /* page-level forms follow the draft until someone starts typing */
  function syncForm(st, build) { if (!st.form || !isDirty(st)) { st.form = build(); setBase(st); } }
  /* editor panels: follow the saved item until edited; close if it disappears */
  function syncEditor(st, list, blank, load) {
    if (!st.id) { st.form = null; return; }
    if (st.id === '__new') { if (!st.form) { st.form = blank(); setBase(st); } return; }
    var cur = findIn(list, st.id);
    if (!cur) { st.id = null; st.form = null; return; }
    if (!st.form || !isDirty(st)) { st.form = load ? load(cur) : clone(cur); setBase(st); }
  }
  function saverOf(view) { var v = V[view]; return v && v.saver ? v.saver() : null; }

  function buildNav() {
    var c = navCounts(), h = '';
    NAV.forEach(function (g) {
      h += '<div class="nav-g">' + (g.g ? '<p class="nav-gl">' + esc(g.g) + '</p>' : '') + '<ul>';
      g.items.forEach(function (x) {
        var s = saverOf(x[0]), dirty = s && s.dirty, n = c[x[0]];
        h += '<li><a href="#' + x[0] + '"' + (ui.view === x[0] ? ' aria-current="page"' : '') + '><span>' + esc(x[1]) + '</span>' +
          (dirty ? '<span class="nav-dot" title="Unsaved edits"></span><span class="sr">, unsaved edits</span>' : '') +
          (n ? '<span class="nav-c' + (n.alert ? ' alert' : '') + '"><span aria-hidden="true">' + n.n + '</span><span class="sr">, ' + esc(n.sr) + '</span></span>' : '') + '</a></li>';
      });
      h += '</ul></div>';
    });
    $('#nav').innerHTML = h;
  }
  function navCounts() {
    var Lv = J.live(), un = unavailable(Lv).length, sp = J.activeSpecials(Lv).length, an = J.activeAnnouncements(Lv).length;
    return {
      availability: un ? { n: un, alert: true, sr: plural(un, 'item') + ' unavailable' } : null,
      specials: sp ? { n: sp, sr: sp + ' on the website' } : null,
      announcements: an ? { n: an, sr: an + ' on the website' } : null
    };
  }
  function renderChrome() {
    var df = J.diff(), n = df.length, s = saverOf(ui.view);
    var ds = $('#dstate');
    ds.className = 'dstate ' + (n ? 'is-dirty' : 'is-clean');
    ds.innerHTML = n ? '<span class="dot dot-red" aria-hidden="true"></span>' + plural(n, 'unpublished change') : '<span class="dot dot-green" aria-hidden="true"></span>All changes published';
    ds.setAttribute('aria-label', (n ? plural(n, 'unpublished change') : 'All changes published') + '. Review');
    var u = $('#b-undo'), lab = J.canUndo() ? J.lastUndoLabel() : '';
    u.disabled = !lab; $('#undo-t').textContent = lab ? 'Undo: ' + lab : 'Undo';
    u.title = lab ? 'Undo the last change: ' + lab : 'Nothing to undo'; u.setAttribute('aria-label', lab ? 'Undo last change: ' + lab : 'Undo last change, nothing to undo');
    var pb = $('#b-publish'); pb.disabled = !n && !(s && s.dirty); pb.title = pb.disabled ? 'Nothing to publish' : 'Publish the draft to the website';
    var pc = pb.querySelector('.pc'); if (pc) pc.remove();
    if (n) pb.insertAdjacentHTML('beforeend', '<span class="pc" aria-hidden="true">' + n + '</span>');
    updateSaveBtn();
    var cc = $('#clockchip');
    if (J.clockPinned()) {
      var c = J.chi(J.now());
      cc.hidden = false;
      cc.innerHTML = I.clock + '<span><span class="sr">Demo clock set to </span>' + J.DOW3[c.dow] + ' ' + J.MON3[c.m - 1] + ' ' + c.d + ', <span data-clock>' + J.t12(c.hm) + '</span></span><button type="button" class="linkbtn" data-act="clockReal">Real time</button>';
    } else cc.hidden = true;
    /* on wide screens the same note sits in the sidebar, where it does not crowd the publishing buttons */
    var sc = $('#side-clock');
    if (J.clockPinned()) {
      var c2 = J.chi(J.now());
      sc.hidden = false;
      sc.innerHTML = '<p class="side-clock-k">' + I.clock + 'Demo clock</p><p class="side-clock-t">' + J.DOW3[c2.dow] + ' ' + J.MON3[c2.m - 1] + ' ' + c2.d + ', <span data-clock>' + J.t12(c2.hm) + '</span></p><button type="button" class="side-clock-b" data-act="clockReal">Back to real time</button>';
    } else sc.hidden = true;
    buildNav();
  }
  function updateSaveBtn() {
    var s = saverOf(ui.view), b = $('#b-save');
    b.classList.toggle('has-edits', !!(s && s.dirty));
    b.title = s && s.dirty ? 'Save your edits to ' + s.what + ' to the draft' : 'No unsaved edits on this page';
    var lnk = $('#nav a[aria-current="page"]');
    if (lnk) { var dot = lnk.querySelector('.nav-dot'); if (s && s.dirty && !dot) lnk.querySelector('span').insertAdjacentHTML('afterend', '<span class="nav-dot" title="Unsaved edits"></span>'); if (!(s && s.dirty) && dot) dot.remove(); }
    ['#ed-unsaved', '#pg-unsaved'].forEach(function (q) { var el = $(q); if (el) el.hidden = !(s && s.dirty); });
    ['#ed-revert', '#pg-revert'].forEach(function (q) { var el = $(q); if (el) el.disabled = !(s && s.dirty); });
  }

  function render() {
    pendingRender = false;
    var v = V[ui.view]; if (!v) return;
    var ae = document.activeElement, keep = ae && main.contains(ae) && ae.id ? ae.id : null, selS = null, selE = null;
    try { if (keep && ae.selectionStart != null) { selS = ae.selectionStart; selE = ae.selectionEnd; } } catch (e) {}
    main.innerHTML = v.render();
    if (v.after) v.after();
    bindDnd();
    if (keep) {
      var el = document.getElementById(keep);
      if (el && !el.disabled) { try { el.focus({ preventScroll: true }); if (selS != null && el.setSelectionRange) el.setSelectionRange(selS, selE); } catch (e) {} }
    }
    renderChrome();
  }
  function go(view, opts) {
    if (!V[view]) view = 'overview';
    var changed = view !== ui.view; ui.view = view;
    if (V[view].enter) V[view].enter(opts || {});
    render(); setDrawer(false);
    if (changed || (opts && opts.top)) { window.scrollTo(0, 0); var h = $('#page-title'); if (h && !(opts && opts.noFocus)) h.focus({ preventScroll: true }); }
    document.title = (view === 'overview' ? '' : TITLES[view] + ' · ') + 'Jinsei Management · Demo';
  }
  var pendingOpts = null;
  function route() { var v = (location.hash || '#overview').slice(1).split('?')[0], o = pendingOpts; pendingOpts = null; go(V[v] ? v : 'overview', o); }
  window.addEventListener('hashchange', route);
  /* go to a view from code; opts reach its enter() (e.g. { add: true } opens a new editor) */
  function nav(view, opts) { if (location.hash.slice(1) === view) go(view, opts); else { pendingOpts = opts || null; location.hash = view; } }

  /* commit helpers: mute the store listener, then render once */
  function draftEdit(label, fn, before) {
    muted = true; var ok;
    try { ok = J.edit(label, fn); } finally { muted = false; }
    if (!ok) toast('This browser’s storage is full. Remove an uploaded photo in Gallery and try again.', 'warn');
    if (before) before(); render(); return ok;
  }
  function liveQuick(label, fn, before) {
    muted = true; var ok;
    try { ok = J.quick(label, fn); } finally { muted = false; }
    if (before) before(); render(); return ok;
  }

  /* changes from this tab and from other tabs (BroadcastChannel / storage events) */
  function typing() {
    var a = document.activeElement;
    return !!(a && main.contains(a) && (a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || (a.tagName === 'INPUT' && !/^(checkbox|radio|file|button)$/.test(a.type))));
  }
  J.on(function (what) {
    if (muted || what === 'table') return;
    if (typing()) { pendingRender = true; renderChrome(); return; }
    render();
  });
  main.addEventListener('focusout', function () { setTimeout(function () { if (pendingRender && !typing()) render(); }, 0); });

  /* the one-second tick: countdowns, clocks, and a re-render when the live picture changes */
  var lastKey = '';
  function liveKey() {
    var Lv = J.live(), s = J.status(Lv);
    return [s.phase, s.label, s.hh && s.hh.name, s.hh && s.hh.active, J.activeSpecials(Lv).map(function (x) { return x.id; }).join(), J.activeAnnouncements(Lv).map(function (x) { return x.id; }).join(), unavailable(Lv).length].join('|');
  }
  setInterval(function () {
    var now = J.now(), fire = false;
    $$('[data-count-to]').forEach(function (el) {
      var ms = new Date(el.getAttribute('data-count-to')) - now;
      el.textContent = el.getAttribute('data-fmt') === 'clock' ? clockTxt(ms) : J.span(ms);
      if (ms <= 0 && !el.hasAttribute('data-done')) { el.setAttribute('data-done', ''); fire = true; }
    });
    var hm = J.t12(J.chi(now).hm); $$('[data-clock]').forEach(function (el) { if (el.textContent !== hm) el.textContent = hm; });
    if (now.getSeconds() % 15 === 0) { var k = liveKey(); if (k !== lastKey) { if (lastKey) fire = true; lastKey = k; } }
    if (fire && !typing() && !dlg.open) render();
  }, 1000);

  /* ---- delegated events ---- */
  function onField(e) {
    var el = e.target; if (!el || !el.getAttribute || !el.hasAttribute('data-f')) return;
    if (el.type === 'radio' && !el.checked) return;
    var st = ui[ui.view], path = el.getAttribute('data-f'); if (!st) return;
    setPath(st, path, cast(el)); clearErr(el);
    if (el.hasAttribute('data-re')) { if (e.type === 'change') render(); return; }
    var v = V[ui.view]; if (v.changed) v.changed(path, el, e.type);
    updateSaveBtn();
  }
  main.addEventListener('input', onField);
  main.addEventListener('change', onField);
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.matches && el.matches('input[type=file][data-upload]')) handleUpload(el);
    if (el.matches && el.matches('input[type=file][data-import]')) handleImport(el);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var fn = ACT[b.getAttribute('data-act')]; if (!fn) return;
    if (b.tagName === 'A' || b.tagName === 'BUTTON' || b.type === 'checkbox') e.preventDefault();
    fn(b, e);
  });
  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (el && el.hasAttribute && el.hasAttribute('data-chip') && (e.key === 'Enter' || e.key === ',')) { e.preventDefault(); addChip(el); return; }
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); ACT.save(); return; }
    if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) { setDrawer(false); $('#drawer-btn').focus(); }
  });

  /* ---- generic list editing inside forms ---- */
  var TPL = {
    addon: function () { return { name: '', price: null }; },
    slide: function () { return { photo: '', caption: '' }; },
    gallery: function () { return { photo: '', caption: '', group: 'Room' }; },
    insta: function () { return { photo: '', caption: '' }; },
    promo: function () { return { id: J.uid('pr'), name: '', date: today(), start: '17:00', end: '18:00', note: '', active: true, sample: false }; },
    exception: function () { return { id: J.uid('ex'), date: today(), type: 'hours', open: '16:00', close: '21:00', label: '', note: '', announce: true }; }
  };
  ACT.listAdd = function (b) {
    var st = ui[ui.view], p = b.dataset.path, arr = getPath(st, p) || [];
    arr.push(TPL[b.dataset.tpl] ? TPL[b.dataset.tpl]() : ''); setPath(st, p, arr); render();
    var first = $('[data-f^="' + p + '.' + (arr.length - 1) + '."]'); if (first) first.focus();
  };
  ACT.listDel = function (b) {
    var st = ui[ui.view], p = b.dataset.path, arr = getPath(st, p) || [], i = +b.dataset.i;
    arr.splice(i, 1); render(); announce('Removed');
  };
  ACT.listMove = function (b) {
    var st = ui[ui.view], p = b.dataset.path, arr = getPath(st, p) || [], i = +b.dataset.i, j = i + (+b.dataset.dir);
    if (j < 0 || j >= arr.length) return;
    arr.splice(j, 0, arr.splice(i, 1)[0]); render();
    var nb = document.getElementById('mv-' + fid(p) + '-' + j + '-' + (+b.dataset.dir < 0 ? 'u' : 'd')) || document.getElementById('mv-' + fid(p) + '-' + j + '-' + (+b.dataset.dir < 0 ? 'd' : 'u'));
    if (nb && !nb.disabled) nb.focus();
    announce('Moved to position ' + (j + 1));
  };
  function moveBtns(path, i, n, name) {
    return '<span class="mv">' + ibtn(I.up, 'listMove', 'Move ' + name + ' up', { path: path, i: i, dir: -1 }, i === 0, 'mv-' + fid(path) + '-' + i + '-u') +
      ibtn(I.down, 'listMove', 'Move ' + name + ' down', { path: path, i: i, dir: 1 }, i === n - 1, 'mv-' + fid(path) + '-' + i + '-d') + '</span>';
  }
  function addChip(el) {
    var v = el.value.trim().replace(/,+$/, ''); if (!v) return;
    var st = ui[ui.view], p = el.getAttribute('data-chip'), arr = getPath(st, p) || [];
    arr.push(v); setPath(st, p, arr); el.value = ''; render();
    var again = document.getElementById(el.id); if (again) again.focus();
  }
  ACT.chipAdd = function (b) { var el = document.getElementById(b.dataset.for); if (el) addChip(el); };

  /* ---- drag to reorder (desktop). Rows start dragging only from their grip ---- */
  function bindDnd() {
    $$('[data-dnd]').forEach(function (list) {
      var dragEl = null;
      list.addEventListener('mousedown', function (e) { var g = e.target.closest('.grip'); if (g) g.closest('[data-row]').setAttribute('draggable', 'true'); });
      list.addEventListener('dragstart', function (e) {
        var li = e.target.closest && e.target.closest('[data-row]'); if (!li) return;
        dragEl = li; li.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', li.getAttribute('data-row')); } catch (x) {}
      });
      list.addEventListener('dragover', function (e) {
        if (!dragEl) return; e.preventDefault();
        var li = e.target.closest && e.target.closest('[data-row]'); if (!li || li === dragEl || li.parentNode !== list) return;
        var r = li.getBoundingClientRect(); list.insertBefore(dragEl, e.clientY > r.top + r.height / 2 ? li.nextSibling : li);
      });
      list.addEventListener('drop', function (e) { if (dragEl) e.preventDefault(); });
      list.addEventListener('dragend', function () {
        if (!dragEl) return; dragEl.classList.remove('is-drag'); dragEl.removeAttribute('draggable');
        var order = $$('[data-row]', list).filter(function (x) { return x.parentNode === list; }).map(function (x) { return x.getAttribute('data-row'); });
        dragEl = null; onDrop(list.getAttribute('data-dnd'), order);
      });
    });
  }
  function onDrop(key, order) {
    if (key.indexOf('cat:') === 0) return reorderMenu('items', 'cat', key.slice(4), order);
    if (key.indexOf('sec:') === 0) return reorderMenu('drinks', 'sec', key.slice(4), order);
    var st = ui[ui.view], arr = getPath(st, key); if (!arr) return;
    var next = order.map(function (i) { return arr[+i]; });
    if (!same(next, arr)) { setPath(st, key, next); render(); announce('Order changed. Save to keep it.'); }
  }

  /* =====================================================================
     5. publishing workflow: save, publish, preview, undo, discard, demo clock
     ===================================================================== */
  function otherDirty() { return Object.keys(TITLES).filter(function (k) { if (k === ui.view) return false; var s = saverOf(k); return s && s.dirty; }); }
  /* before publishing or previewing, offer to save what is being typed on this page */
  function pendingSave() {
    var s = saverOf(ui.view); if (!s || !s.dirty) return Promise.resolve(true);
    return ask({ title: 'Save your edits first?', body: '<p>Your edits to ' + esc(s.what) + ' are not in the draft yet.</p>', ok: 'Save to draft', alt: 'Leave them out' }).then(function (r) {
      if (r === 'alt') return true; if (!r) return false; return !!s.save();
    });
  }
  ACT.save = function () {
    var s = saverOf(ui.view);
    if (s && s.dirty) s.save(); else toast('No unsaved edits on this page. Everything here is already in the draft.');
  };
  ACT.publish = function () {
    pendingSave().then(function (ok) {
      if (!ok) return;
      var df = J.diff();
      if (!df.length) { toast('Nothing to publish. The website already matches the draft.'); return; }
      var od = otherDirty();
      return ask({
        title: 'Publish to the website?', body: '<p>Guests will see these updates as soon as you publish:</p>',
        html: '<ul class="dlg-list">' + df.map(function (x) { return '<li>' + esc(x.name) + '</li>'; }).join('') + '</ul>' +
          (od.length ? '<p class="dlg-note">Unsaved edits in ' + esc(listText(od.map(function (k) { return TITLES[k]; }))) + ' are not included. Save them first to publish them too.</p>' : ''),
        ok: 'Publish changes'
      }).then(function (r) {
        if (!r) return;
        muted = true; try { J.publish(); } finally { muted = false; }
        render(); toast('Published. The website is updated.');
      });
    });
  };
  ACT.preview = function () {
    pendingSave().then(function (ok) { if (ok) { window.open('index.html?preview=1', '_blank', 'noopener'); setDrawer(false); } });
  };
  ACT.undo = function () {
    if (!J.canUndo()) return;
    muted = true; var lab; try { lab = J.undo(); } finally { muted = false; }
    render(); toast(lab ? 'Undid: ' + lab : 'Nothing to undo');
  };
  ACT.review = function () {
    var df = J.diff(), pub = J.live().meta && J.live().meta.published;
    if (!df.length) { ask({ title: 'All changes published', body: '<p>The website matches the draft. Saved edits wait in the draft until you publish them.</p>' + (pub ? '<p>Last published ' + esc(ago(pub).toLowerCase()) + '.</p>' : ''), ok: 'Done', cancel: false }); return; }
    ask({
      title: cap(plural(df.length, 'unpublished change')), body: '<p>Saved in the draft and not on the website yet:</p>',
      html: '<ul class="dlg-list">' + df.map(function (x) { return '<li>' + esc(x.name) + '</li>'; }).join('') + '</ul>' + (pub ? '<p class="dlg-note">Last published ' + esc(ago(pub).toLowerCase()) + '.</p>' : ''),
      ok: 'Publish changes', alt: 'Discard these changes', cancel: 'Keep editing'
    }).then(function (r) { if (r === 'alt') confirmDiscard(); else if (r) ACT.publish(); });
  };
  function confirmDiscard() {
    if (!J.diff().length) { toast('There are no unpublished changes to discard.'); return; }
    return ask({ title: 'Discard unpublished changes?', body: '<p>The draft goes back to exactly what the website shows now. Undo can bring the changes back.</p>', ok: 'Discard changes', danger: true }).then(function (r) {
      if (!r) return;
      muted = true; try { J.discard(); } finally { muted = false; }
      render(); toast('Unpublished changes discarded');
    });
  }
  ACT.discard = confirmDiscard;
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  ACT.clockReal = function () { J.setClock(null); toast('Back to real time'); };
  ACT.clockSet = function (b) {
    var ymd = b.dataset.day === 'tomorrow' ? J.addDays(realToday(), 1) : realToday();
    J.setClock(ymd, b.dataset.hm); toast('Demo clock set to ' + J.dShort(ymd) + ', ' + J.t12(b.dataset.hm));
  };
  function clockPresets() {
    return btn('Today 4:30 PM', 'clockSet', { cls: 'btn-sm', data: { hm: '16:30' } }) + btn('Today 9:15 PM', 'clockSet', { cls: 'btn-sm', data: { hm: '21:15' } }) +
      btn('Tomorrow 11 AM', 'clockSet', { cls: 'btn-sm', data: { hm: '11:00', day: 'tomorrow' } }) + btn('Tomorrow 5 PM', 'clockSet', { cls: 'btn-sm', data: { hm: '17:00', day: 'tomorrow' } });
  }

  /* ---- drawer (phones and tablets) ---- */
  var mq = window.matchMedia('(max-width: 959px)');
  function setDrawer(open) {
    var side = $('#side'); document.body.classList.toggle('drawer-open', !!open);
    $('#drawer-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
    side.inert = mq.matches ? !open : false;
    if (open) { var a = $('#nav a[aria-current]') || $('#nav a'); if (a) a.focus(); }
  }
  $('#drawer-btn').addEventListener('click', function () { setDrawer(!document.body.classList.contains('drawer-open')); });
  ACT.closeDrawer = function () { setDrawer(false); };
  if (mq.addEventListener) mq.addEventListener('change', function () { setDrawer(false); }); else if (mq.addListener) mq.addListener(function () { setDrawer(false); });
  $('#nav').addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); go(ui.view, { top: true }); } });

  /* =====================================================================
     6. photos: thumbnails, library picker, uploads (resized in the browser)
     ===================================================================== */
  var KIND = { jinsei: ['Jinsei photo', 'green'], stock: ['Stock stand-in', 'gold'], upload: ['Upload', 'ink'] };
  function kindTag(k) { var x = KIND[k] || KIND.stock; return tag(x[0], x[1]); }
  function img(key, w, alt, cls) {
    var p = key ? J.photo(key, w || 560) : null; if (!p) return '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(p.src) + '" alt="' + esc(alt == null ? p.alt : alt) + '" loading="lazy" decoding="async"' + (p.focal ? ' style="object-position:' + p.focal[0] + '% ' + p.focal[1] + '%"' : '') + '>';
  }
  function thumbBox(x) {
    var h = x.photo ? img(x.photo, 560, '') : '';
    if (!h && x.art && ART.PLATES.indexOf(x.art) >= 0) h = ART.plate(x.art).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"');
    if (!h && x.glass) h = '<span class="tglass" style="--liq:' + esc(x.color || '#c98a4b') + '">' + ART.glass(x.glass, { id: 't' + J.slug(x.id || 'new') }) + '</span>';
    if (!h) h = '<span class="tnone">' + ART.mark({ red: 'var(--stone)', weight: 6 }) + '</span>';
    return '<span class="thumb" aria-hidden="true">' + h + '</span>';
  }
  function photoUses(d, key) {
    var n = 0, c = d.content || {};
    [d.items, d.drinks, d.specials, (c.hero || {}).slides, c.gallery, c.instagram].forEach(function (l) { (l || []).forEach(function (x) { if (x && x.photo === key) n++; }); });
    return n;
  }
  function uploadBtn(target, label, cls, tpl) {
    var id = 'up-' + fid(target) + (tpl ? '-' + tpl : '');
    return '<span class="btn upl ' + (cls || 'btn-sm') + '">' + I.upload + '<span aria-hidden="true">' + esc(label || 'Upload') + '</span><input type="file" id="' + id + '" accept="image/*" data-upload="' + esc(target) + '"' + (tpl ? ' data-tpl="' + tpl + '"' : '') + ' aria-label="' + esc(label && label !== 'Upload' ? label : 'Upload a photo') + '"></span>';
  }
  function photoField(path, key, note) {
    var p = key ? J.photo(key, 560) : null;
    return '<div class="photof"><div class="photof-img">' + (p ? '<img src="' + esc(p.src) + '" alt="" style="object-position:' + p.focal[0] + '% ' + p.focal[1] + '%">' : '<span>No photo</span>') + '</div><div class="photof-side">' +
      (p ? '<p class="photof-cr">' + kindTag(p.kind) + '<span>' + esc(p.credit) + '</span></p>' : key ? '<p class="hint">That photo was removed from the library. Choose another.</p>' : (note ? '<p class="hint">' + esc(note) + '</p>' : '')) +
      '<div class="btns">' + btn(p ? 'Change photo' : 'Choose from library', 'pickPhoto', { cls: 'btn-sm', data: { path: path } }) + uploadBtn(path, 'Upload') +
      (key ? btn('Remove', 'clearPhoto', { cls: 'btn-sm btn-ghost', data: { path: path } }) : '') + '</div></div></div>';
  }
  function pickPhoto(current, title) {
    var keys = J.photoKeys(), groups = [['upload', 'Your uploads'], ['jinsei', 'Jinsei photos'], ['stock', 'Stock stand-ins']];
    var html = '<form method="dialog" class="dlg-in"><div class="dlg-top"><h2 class="dlg-t" id="dlg-t">' + esc(title || 'Choose a photo') + '</h2><button class="ib" value="" formnovalidate aria-label="Close">' + I.x + '</button></div>' +
      '<p class="dlg-b">Jinsei photos come from the restaurant. Stock stand-ins hold a place until Jinsei shoots its own.</p><div class="pick-up">' + uploadBtn('__pick', 'Upload a new photo', 'btn-sm') + '</div>' +
      groups.map(function (g) {
        var ks = keys.filter(function (k) { var p = J.photo(k, 560); return p && p.kind === g[0]; });
        if (!ks.length) return '';
        return '<h3 class="pick-h">' + g[1] + ' <span>' + ks.length + '</span></h3><div class="pick-grid">' + ks.map(function (k) {
          var p = J.photo(k, 560);
          return '<button class="pick' + (k === current ? ' is-on' : '') + '" value="' + esc(k) + '" aria-label="' + esc(p.alt) + (k === current ? ', current photo' : '') + '"><img src="' + esc(p.src) + '" alt="" loading="lazy" decoding="async"></button>';
        }).join('') + '</div>';
      }).join('') + '</form>';
    return openDialog(html, 'dlg-wide', function (d) { var on = $('.pick.is-on', d) || $('.pick', d); if (on) on.focus(); })
      .then(function (r) { return r.value && r.value !== 'cancel' ? r.value : null; });
  }
  ACT.pickPhoto = function (b) {
    var st = ui[ui.view], p = b.dataset.path, tpl = b.dataset.tpl, cur = tpl ? '' : getPath(st, p);
    pickPhoto(cur, b.dataset.title).then(function (key) {
      if (!key) { b.focus(); return; }
      if (tpl) { var arr = getPath(st, p) || []; var o = TPL[tpl](); o.photo = key; arr.push(o); setPath(st, p, arr); }
      else setPath(st, p, key);
      render();
      var again = $('[data-act="pickPhoto"][data-path="' + p + '"]'); if (again) again.focus();
    });
  };
  ACT.clearPhoto = function (b) { setPath(ui[ui.view], b.dataset.path, ''); render(); announce('Photo removed. Save to keep the change.'); };
  /* resize to 1600px max on a canvas, WebP at .82 (JPEG where WebP encoding is missing) */
  function shrink(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1600 / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
        var g = c.getContext('2d'); g.fillStyle = '#171817'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var out = c.toDataURL('image/webp', 0.82);
        if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', 0.82);
        res(out);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('decode')); };
      im.src = url;
    });
  }
  function altFrom(name) {
    var b = String(name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
    if (!b || /^(img|dsc|pxl|photo|image|screenshot)\s?\d*/i.test(b)) return 'Photo uploaded in Jinsei Management';
    return cap(b);
  }
  function handleUpload(el) {
    var f = el.files && el.files[0], target = el.getAttribute('data-upload'), tpl = el.getAttribute('data-tpl'), view = ui.view;
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast('Choose a photo file: JPEG, PNG or WebP.', 'warn'); el.value = ''; return; }
    announce('Preparing the photo');
    shrink(f).then(function (url) {
      el.value = '';
      muted = true; var key; try { key = J.addUpload(url, altFrom(f.name)); } finally { muted = false; }
      if (!key) { toast('This browser is out of room for photos. Remove an upload in Gallery, then try again.', 'warn'); return; }
      if (target === '__pick') { if (dlg.open) dlg.close(key); return; }
      if (target !== 'library' && ui.view === view) {
        var st = ui[view], cur = getPath(st, target);
        if (Array.isArray(cur)) { var o = TPL[tpl || 'gallery'](); o.photo = key; cur.push(o); }
        else setPath(st, target, key);
      }
      render(); toast(target === 'library' ? 'Photo added to the library' : 'Photo uploaded. Save to keep it.');
    }).catch(function () { el.value = ''; toast('That photo could not be read. Try a JPEG or PNG.', 'warn'); });
  }

  /* =====================================================================
     7. overview
     ===================================================================== */
  /* items and drinks guests cannot order right now (not counting ones hidden in Menu Management) */
  function unavailable(d, at) {
    at = at || J.now(); var out = [];
    d.items.forEach(function (it) { if (it.hidden) return; var s = J.itemStatus(it, at); if (s === 'soldout' || s === 'limited' || s === 'hidden') out.push({ kind: 'item', it: it, st: s, group: catOf(d, it.cat).name }); });
    d.drinks.forEach(function (it) { if (it.hidden) return; var s = J.itemStatus(it, at); if (s === 'soldout' || s === 'limited' || s === 'hidden') out.push({ kind: 'drink', it: it, st: s, group: secOf(d, it.sec).name }); });
    return out;
  }
  var AV = { available: ['Available', 'on the menu'], limited: ['Limited', 'running low'], soldout: ['Sold out', 'tonight'], hidden: ['Hidden', 'until further notice'] };
  function avNote(it, s) {
    if (s === 'soldout') return 'Sold out tonight' + (it.until ? '. Resets ' + shortWhen(it.until) : '');
    if (s === 'limited') return 'Marked limited on the website';
    if (s === 'hidden') return 'Hidden from the website until further notice';
    if (s === 'scheduled') return 'Out of season. Shows from ' + J.dShort(it.season.from);
    if (s === 'ended') return 'Season ended ' + J.dShort(it.season.to);
    return 'On the menu';
  }
  function exLabel(x) { return x.type === 'closed' ? 'Closed' + (x.label ? ': ' + x.label : '') : x.type === 'early' ? 'Closing early' + (x.label ? ': ' + x.label : '') : 'Special hours' + (x.label ? ': ' + x.label : ''); }
  function hhBlock(hh) {
    if (!hh) return '<p class="guest-k">Happy hour</p><p class="hh-name">Nothing scheduled</p><p class="hh-sub">No happy hour in the next ten days.</p>';
    return '<p class="guest-k">Happy hour</p><p class="hh-name">' + esc(hh.name) + (hh.active ? ' <span class="tag tag-shu">On now</span>' : '') + '</p>' +
      '<p class="hh-sub">' + (hh.active ? 'Until ' + (hh.end === 'close' ? 'close at ' + J.t12(J.chi(hh.endAt).hm) : J.t12(hh.end)) : cap(dayWord(hh.ymd)) + ', ' + esc(hh.label)) + '</p>' +
      '<p class="hh-count">' + countdown(hh.active ? hh.endAt : hh.startAt, 'clock') + '</p><p class="hh-cl">' + (hh.active ? 'until ' + esc(hh.name) + ' ends' : 'until ' + esc(hh.name) + ' begins') + '</p>';
  }
  function qa(title, sub, act) { return '<button type="button" class="qa" data-act="' + act + '"><span class="qa-t">' + esc(title) + '</span><span class="qa-s">' + esc(sub) + '</span></button>'; }
  var LOGK = { draft: ['Draft', ''], live: ['Live', 'shu'], publish: ['Published', 'green'], undo: ['Undo', 'gold'], reset: ['Reset', ''] };

  V.overview = {
    render: function () {
      var Lv = J.live(), now = J.now(), c = J.chi(now), s = J.status(Lv, now), info = s.today;
      var h = head('Overview', J.dLong(c.ymd) + '. It is <span data-clock>' + J.t12(c.hm) + '</span> in Homewood' + (J.clockPinned() ? ' on the demo clock' : '') + '.');
      h += '<section class="band guest" aria-labelledby="ov-st"><div class="band-art">' + ART.ginkgo({ w: 640, h: 230, seed: 11, n: 7, stroke: 'rgba(16,17,16,.55)' }) + '</div>' +
        '<div class="band-main"><p class="guest-k">On the website right now</p><h2 class="band-t" id="ov-st"><span class="pulse pulse-' + s.tone + '" aria-hidden="true"></span>' + esc(s.label) + '</h2>' +
        (s.sub ? '<p class="band-s">' + esc(s.sub) + '</p>' : '') +
        '<dl class="band-facts"><div><dt>Today’s hours</dt><dd>' + esc(s.todayLine) + (info.exception ? ' <span class="tag tag-dark">' + esc(exLabel(info.exception)) + '</span>' : '') + '</dd></div>' +
        (s.open ? '<div><dt>Closes in</dt><dd>' + countdown(s.closesAt) + '</dd></div>' : s.next ? '<div><dt>Opens in</dt><dd>' + countdown(s.next.openAt) + '</dd></div>' : '') + '</dl></div>' +
        '<div class="band-hh">' + hhBlock(s.hh) + '</div></section>';
      h += '<div class="clockbar" role="group" aria-labelledby="clk-l"><span class="clockbar-l" id="clk-l">' + I.clock + 'Demo clock</span><div class="clockbar-b">' + clockPresets() +
        (J.clockPinned() ? btn('Back to real time', 'clockReal', { cls: 'btn-sm btn-ink' }) : '<span class="clockbar-n">Showing real time</span>') + '</div></div>';
      if (J.dirty()) h += '<div class="notice"><p><strong>' + esc(cap(plural(J.diff().length, 'unpublished change'))) + '.</strong> This page shows what guests see now; your draft goes live when you publish.</p>' + btn('Review', 'review', { cls: 'btn-sm' }) + '</div>';
      h += '<div class="quick" role="group" aria-label="Quick actions">' + qa('86 an item', 'Mark a dish sold out tonight', 'go86') + qa('Add a special', 'Fish, hand roll, cocktail', 'goSpecial') +
        qa('Close early tonight', 'Goes live at once', 'closeEarly') + qa('Post an announcement', 'The bar across the website', 'goAnn') + qa('Preview website', 'See the draft as guests will', 'preview') + '</div>';

      var un = unavailable(Lv, now), sp = J.activeSpecials(Lv, now), ann = J.activeAnnouncements(Lv, now), log = J.log().slice(0, 8);
      var feat = Lv.items.filter(function (x) { return x.featured && J.shown(x, now); }).sort(byOrder);
      var unH = un.length ? '<ul class="ulist">' + un.map(function (u) {
        return '<li><div class="ulist-t"><strong>' + esc(u.it.name) + '</strong><span>' + esc(u.group) + '. ' + esc(avNote(u.it, u.st)) + '</span></div>' +
          '<span class="tag ' + (u.st === 'soldout' ? 'tag-shu' : u.st === 'limited' ? 'tag-amber' : '') + '">' + AV[u.st][0] + '</span>' +
          btn('Make available', 'restore', { cls: 'btn-sm', data: { kind: u.kind, id: u.it.id }, aria: 'Make ' + u.it.name + ' available again' }) + '</li>';
      }).join('') + '</ul>' : '<p class="empty">Everything on the menu and at the bar is available.</p>';
      var spH = sp.length ? '<ul class="splist">' + sp.map(function (x) {
        return '<li>' + thumbBox(x) + '<div><p class="splist-k">' + esc(x.kind) + ' ' + sampleTag(x.sample) + '</p><p class="splist-t">' + esc(x.title) + '</p><p class="splist-m">' + (x.price != null ? cash(x.price) : '') +
          (x.qty != null ? '<span>' + plural(x.qty, 'portion') + ' left</span>' : '') + '<span>' + (x.expires ? 'Ends ' + esc(whenTxt(x.expires)) : 'Until turned off') + '</span></p></div></li>';
      }).join('') + '</ul>' : '<p class="empty">No specials on the website tonight. ' + btn('Add a special', 'goSpecial', { cls: 'btn-sm btn-ghost' }) + '</p>';
      var featH = feat.length ? '<ul class="feat">' + feat.map(function (x) { return '<li>' + thumbBox(x) + '<span class="feat-n">' + esc(x.name) + '</span><span class="feat-p">' + cash(x.price) + '</span></li>'; }).join('') + '</ul>' : '<p class="empty">No dishes are featured. Mark some as Featured in Menu Management.</p>';
      var annH = ann.length ? '<div class="annlist">' + ann.map(function (a) { return annBar(a) + (a.auto ? '<p class="hint">Shown automatically from Hours & Location.</p>' : ''); }).join('') + '</div>' : '<p class="empty">No announcement on the website right now.</p>';
      var logH = log.length ? '<ol class="log">' + log.map(function (x) { var k = LOGK[x.kind] || ['Change', '']; return '<li>' + tag(k[0], k[1]) + '<span class="log-t">' + esc(x.label) + '</span><time datetime="' + esc(x.t) + '">' + esc(ago(x.t)) + '</time></li>'; }).join('') + '</ol>' : '<p class="empty">No changes yet.</p>';
      h += '<div class="cols"><div class="stack">' +
        panel('Unavailable right now', unH, { aside: '<a class="plink" href="#availability">Open availability</a>' }) +
        panel('Tonight’s specials', spH, { aside: '<a class="plink" href="#specials">Manage specials</a>' }) +
        panel('Featured dishes', featH, { aside: '<a class="plink" href="#menu">Menu Management</a>' }) +
        '</div><div class="stack">' +
        panel('Announcement bar', annH, { aside: '<a class="plink" href="#announcements">Manage</a>' }) +
        panel('Recent changes', logH) + '</div></div>';
      return h;
    }
  };
  ACT.go86 = function () { nav('availability'); };
  ACT.goSpecial = function () { nav('specials', { add: true }); };
  ACT.goAnn = function () { nav('announcements', { add: true }); };
  ACT.restore = function (b) {
    var kind = b.dataset.kind, id = b.dataset.id, Lv = J.live(), it = kind === 'drink' ? J.findDrink(Lv, id) : J.findItem(Lv, id); if (!it) return;
    liveQuick(it.name + ' available again', function (d) { var x = kind === 'drink' ? J.findDrink(d, id) : J.findItem(d, id); if (x) { x.status = 'available'; x.until = null; } });
    toast(it.name + ' is available again. The website shows it now.');
    var nb = $('[data-act="restore"]') || $('#page-title'); if (nb) nb.focus({ preventScroll: true });
  };
  /* close early tonight: a live change (JZ.quick) with an exception for today */
  ACT.closeEarly = function () {
    var Lv = J.live(), now = J.now(), c = J.chi(now), t = c.ymd, info = J.dayInfo(Lv, t);
    if (info.closed || now >= info.closeAt) {
      ask({ title: 'Jinsei is closed now', body: '<p>Close early changes tonight’s service, and tonight’s service is over. To change a future date, add it in Hours & Location.</p>', ok: 'Open Hours & Location' }).then(function (r) { if (r) nav('hours'); });
      return;
    }
    var start = Math.max(info.openM + 30, Math.ceil((c.mins + 1) / 15) * 15), end = info.closeM - 15, opts = [];
    for (var m = start; m <= end; m += 15) opts.push(m);
    if (!opts.length) { toast('Tonight’s service ends in less than 15 minutes.'); return; }
    var def = opts.indexOf(info.closeM - 60) >= 0 ? info.closeM - 60 : opts[opts.length - 1];
    var html = '<div class="fld"><label class="lbl" for="ce-time">Close at</label><div class="select"><select id="ce-time" name="time" autofocus>' +
      opts.map(function (m) { return '<option value="' + J.hmOf(m) + '"' + (m === def ? ' selected' : '') + '>' + J.t12(J.hmOf(m)) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="fld"><label class="lbl" for="ce-label">Reason <span class="opt">Optional, shown to guests</span></label><input type="text" id="ce-label" name="label" placeholder="Private event" maxlength="60"></div>' +
      '<label class="chk" for="ce-ann"><input type="checkbox" id="ce-ann" name="announce" checked><span class="chk-box" aria-hidden="true"></span><span class="chk-t">Show it in the announcement bar</span></label>';
    ask({ title: 'Close early tonight', body: '<p>Tonight’s hours are ' + esc(J.range(info.open, info.close)) + '. The website and its open or closed status change as soon as you confirm. No publishing needed.</p>', html: html, ok: 'Close early' }).then(function (r) {
      if (!r) return;
      var ex = { id: J.uid('ex'), date: t, type: 'early', open: '', close: r.time, label: String(r.label || '').trim(), note: '', announce: !!r.announce };
      liveQuick('Closing early tonight at ' + J.t12(r.time), function (d) {
        d.exceptions = (d.exceptions || []).filter(function (x) { return !(x.date === t && x.type === 'early'); });
        d.exceptions.push(ex); d.exceptions.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      });
      var hs = ui.hours; if (hs.form && isDirty(hs)) { hs.form.exceptions = hs.form.exceptions.filter(function (x) { return !(x.date === t && x.type === 'early'); }); hs.form.exceptions.push(clone(ex)); render(); }
      toast('Closing at ' + J.t12(r.time) + ' tonight. The website shows it now.');
    });
  };

  /* =====================================================================
     shared editor chrome (menu, cocktails, specials, announcements)
     ===================================================================== */
  function pickF(o, fields) { var r = {}; fields.forEach(function (k) { r[k] = o[k] == null ? null : o[k]; }); return r; }
  function edHead(title, sub, dirty, back) {
    return '<div class="ed-h"><button type="button" class="btn btn-ghost btn-sm ed-back" data-act="closeEd">' + I.back + '<span>' + esc(back || 'Back to the list') + '</span></button>' +
      '<div class="ed-ht"><h2 class="ed-t" id="ed-t" tabindex="-1">' + esc(title) + '</h2><p class="ed-s"><span>' + esc(sub) + '</span><span class="tag tag-amber" id="ed-unsaved"' + (dirty ? '' : ' hidden') + '>Unsaved edits</span></p></div>' +
      ibtn(I.x, 'closeEd', 'Close the editor', null, false, 'ed-x') + '</div>';
  }
  function edFoot(saveAct, isNew, dirty, removeAct, removeLabel) {
    return '<div class="ed-f">' + btn(isNew ? 'Add to draft' : 'Save to draft', saveAct, { cls: 'btn-ink', id: 'ed-save' }) +
      (isNew ? btn('Cancel', 'revertEd', { cls: 'btn-ghost', id: 'ed-cancel' }) : btn('Revert edits', 'revertEd', { cls: 'btn-ghost', id: 'ed-revert', disabled: !dirty })) +
      (removeAct ? btn(removeLabel, removeAct, { cls: 'btn-ghost btn-del', icon: I.trash }) : '') + '</div>';
  }
  function pubState(liveList, draftItem, fields) {
    var lv = findIn(liveList, draftItem.id);
    if (!lv) return 'New in the draft, not published yet';
    return same(pickF(lv, fields), pickF(draftItem, fields)) ? 'Published' : 'Saved in the draft, not published yet';
  }
  function pubTag(liveList, it, fields) {
    var lv = findIn(liveList, it.id);
    if (!lv) return tag('Not published', 'outline');
    return same(pickF(lv, fields), pickF(it, fields)) ? '' : tag('Unpublished edits', 'outline');
  }
  /* ask before an editor with unsaved edits is closed or swapped */
  function leaveEditor(view) {
    var st = ui[view], s = saverOf(view);
    if (!st.form || !s || !s.dirty) return Promise.resolve(true);
    return ask({ title: 'Save your edits to ' + s.what + '?', body: '<p>They are not in the draft yet.</p>', ok: 'Save to draft', alt: 'Discard edits', cancel: 'Keep editing' }).then(function (r) {
      if (r === 'alt') { st.form = null; if (st.id === '__new') st.id = null; return true; }
      if (!r) return false; return !!s.save();
    });
  }
  function openEditor(view, id) {
    var st = ui[view];
    if (st.id === id && id !== '__new' && st.form) { focusEditor(); return; }
    leaveEditor(view).then(function (ok) { if (!ok) return; st.id = id; st.form = null; render(); focusEditor(); });
  }
  function focusEditor() {
    var h = $('#ed-t'), pane = $('.split-ed'); if (!h) return;
    if (pane && pane.scrollTop) pane.scrollTop = 0;
    if (window.innerWidth < 1200) (h.closest('.ed') || h).scrollIntoView({ block: 'start' });
    h.focus({ preventScroll: true });
  }
  ACT.closeEd = function () {
    var view = ui.view, st = ui[view], id = st.id;
    leaveEditor(view).then(function (ok) {
      if (!ok) return; st.id = null; st.form = null; render();
      var r = document.getElementById('row-' + id); if (r) { r.focus({ preventScroll: true }); r.scrollIntoView({ block: 'center' }); }
    });
  };
  ACT.revertEd = function () { var st = ui[ui.view], wasNew = st.id === '__new'; if (wasNew) st.id = null; st.form = null; render(); announce(wasNew ? 'Cancelled' : 'Edits reverted'); };
  ACT.clearQ = function () { ui[ui.view].q = ''; render(); var q = $('#f-q'); if (q) q.focus(); };
  function searchBox(st, label) {
    return '<div class="search">' + I.search + '<label class="sr" for="f-q">' + esc(label) + '</label><input type="search" id="f-q" data-f="q" value="' + esc(st.q || '') + '" placeholder="' + esc(label) + '" autocomplete="off" enterkeyhint="search"></div>';
  }
  function statusTag(s) { return s === 'soldout' ? tag('Sold out', 'shu') : s === 'limited' ? tag('Limited', 'amber') : s === 'hidden' ? tag('Hidden') : s === 'scheduled' ? tag('Not in season yet') : s === 'ended' ? tag('Season over') : ''; }
  /* reorder a category or drink section to the given id order (keeps every other position) */
  function reorderMenu(listKey, field, group, ids, label) {
    var d = J.draft(), cur = d[listKey].filter(function (x) { return x[field] === group; }).sort(byOrder).map(function (x) { return x.id; });
    if (same(cur, ids)) return;
    var name = listKey === 'items' ? catOf(d, group).name : secOf(d, group).name;
    draftEdit(label || 'Reordered ' + name, function (doc) {
      var g = doc[listKey].filter(function (x) { return x[field] === group; }), slots = g.map(function (x) { return x.order; }).sort(function (a, b) { return a - b; });
      ids.forEach(function (id, k) { var x = findIn(doc[listKey], id); if (x) x.order = slots[k]; });
    });
    toast('New order saved to the draft');
  }
  function moveIn(listKey, field, b) {
    var id = b.dataset.id, dir = +b.dataset.dir, d = J.draft(), it = findIn(d[listKey], id); if (!it) return;
    var ids = d[listKey].filter(function (x) { return x[field] === it[field]; }).sort(byOrder).map(function (x) { return x.id; }), i = ids.indexOf(id), j = i + dir;
    if (j < 0 || j >= ids.length) return;
    ids.splice(j, 0, ids.splice(i, 1)[0]);
    reorderMenu(listKey, field, it[field], ids, it.name + (dir < 0 ? ' moved up' : ' moved down'));
    var nb = document.getElementById('mv-' + id + '-' + (dir < 0 ? 'u' : 'd')); if (!nb || nb.disabled) nb = document.getElementById('mv-' + id + '-' + (dir < 0 ? 'd' : 'u'));
    if (nb) nb.focus();
  }
  function rowMoves(it, i, n) {
    return '<span class="mv">' + ibtn(I.up, 'moveRow', 'Move ' + it.name + ' up', { id: it.id, dir: -1 }, i === 0, 'mv-' + it.id + '-u') +
      ibtn(I.down, 'moveRow', 'Move ' + it.name + ' down', { id: it.id, dir: 1 }, i === n - 1, 'mv-' + it.id + '-d') + '</span>';
  }
  ACT.moveRow = function (b) { if (ui.view === 'cocktails') moveIn('drinks', 'sec', b); else moveIn('items', 'cat', b); };

  /* =====================================================================
     8. menu management
     ===================================================================== */
  var ITEM_FIELDS = ['name', 'cat', 'desc', 'price', 'price2', 'raw', 'gf', 'v', 'addons', 'photo', 'featured', 'staffPick', 'classic', 'isNew', 'hidden', 'season', 'hh', 'hhPrice'];
  var FIELD_NAMES = { name: 'name', cat: 'category', desc: 'description', price: 'price', price2: 'sashimi price', raw: 'raw mark', gf: 'GF mark', v: 'V mark', addons: 'add-ons', photo: 'photo', featured: 'featured', staffPick: 'staff pick', classic: 'classic label', isNew: 'new label', hidden: 'visibility', season: 'season', hh: 'happy hour', hhPrice: 'happy hour price', prices: 'prices', ingredients: 'ingredients', note: 'note', glass: 'glass', color: 'color', seasonal: 'seasonal label', cotw: 'cocktail of the week', sec: 'section' };
  function changeLabel(name, a, b, fields) {
    var ch = fields.filter(function (k) { return !same(a[k] == null ? null : a[k], b[k] == null ? null : b[k]); });
    if (!ch.length) return 'Saved ' + name;
    if (ch.length === 1 && ch[0] === 'price') return name + ': price ' + (cash(a.price) || 'none') + ' → ' + (cash(b.price) || 'none');
    if (ch.length === 1 && ch[0] === 'hidden') return (b.hidden ? 'Hid ' : 'Showed ') + name;
    if (ch.length <= 2) return name + ': ' + ch.map(function (k) { return FIELD_NAMES[k] || k; }).join(' and ');
    return 'Edited ' + name;
  }
  function itemBlank(cat) {
    return { id: '', cat: cat || 'snacks', name: '', desc: '', price: null, price2: null, raw: false, gf: false, v: false, addons: [], photo: '', featured: false, staffPick: false, classic: false, isNew: false, status: 'available', until: null, hidden: false, season: null, hh: null, hhPrice: null, note: '' };
  }
  function itemLoad(cur) { var f = clone(cur); if (f.hhPrice === undefined) f.hhPrice = null; if (!f.addons) f.addons = []; return f; }
  function menuList(d, st) {
    var q = (st.q || '').trim().toLowerCase(), out = '', total = 0, Lv = J.live();
    d.categories.forEach(function (c) {
      if (st.cat !== 'all' && st.cat !== c.id && !q) return;
      var list = d.items.filter(function (x) { return x.cat === c.id && (!q || (x.name + ' ' + x.desc).toLowerCase().indexOf(q) >= 0); }).sort(byOrder);
      if (q && !list.length) return;
      total += list.length;
      out += '<section class="mcat" aria-labelledby="mc-' + c.id + '"><h2 class="mcat-h" id="mc-' + c.id + '"><span>' + esc(c.name) + '</span><span class="jp" lang="ja">' + esc(c.jp) + '</span><span class="mcat-n">' + plural(list.length, 'dish', 'dishes') + '</span></h2>' +
        (list.length ? '<ol class="mrows"' + (q ? '' : ' data-dnd="cat:' + c.id + '"') + '>' + list.map(function (it, i) { return menuRow(it, st, i, list.length, !!q, Lv); }).join('') + '</ol>' : '<p class="empty">No dishes in ' + esc(c.name) + ' yet.</p>') + '</section>';
    });
    if (q && !total) out = '<p class="empty">No dish matches “' + esc(st.q) + '”. ' + btn('Clear search', 'clearQ', { cls: 'btn-sm btn-ghost' }) + '</p>';
    return out;
  }
  function menuRow(it, st, i, n, searching, Lv) {
    var on = st.id === it.id, s = J.itemStatus(it);
    var tags = statusTag(s) + pubTag(Lv.items, it, ITEM_FIELDS.concat('order')) + (it.featured ? tag('Featured', 'gold') : '') + (it.staffPick ? tag('Staff pick') + sampleTag(it.staffPickSample) : '') +
      (it.classic ? tag('Classic') : '') + (it.isNew ? tag('New', 'shu') : '') + (it.season ? tag('Seasonal') : '');
    return '<li class="mrow' + (on ? ' is-on' : '') + (s === 'hidden' || s === 'ended' || s === 'scheduled' ? ' is-off' : '') + '" data-row="' + esc(it.id) + '">' +
      (searching ? '' : '<span class="grip" title="Drag to reorder" aria-hidden="true">' + I.grip + '</span>') +
      '<button type="button" class="mrow-b" data-act="editItem" data-id="' + esc(it.id) + '" id="row-' + esc(it.id) + '"' + (on ? ' aria-current="true"' : '') + '>' + thumbBox(it) +
      '<span class="mrow-t"><span class="mrow-n">' + esc(it.name) + '</span><span class="mrow-d">' + esc(it.desc) + '</span>' + (tags ? '<span class="mrow-tags">' + tags + '</span>' : '') + '</span>' +
      '<span class="mrow-p">' + (it.cat === 'nigiri' && it.price2 != null ? cash(it.price) + '<small> / ' + cash(it.price2) + '</small>' : cash(it.price)) + '</span></button>' +
      (searching ? '' : rowMoves(it, i, n)) + '</li>';
  }
  function dishCard(f, d) {
    var p = f.photo ? J.photo(f.photo, 960) : null, nig = f.cat === 'nigiri' && f.price2 != null;
    var media = p ? '<img src="' + esc(p.src) + '" alt="" style="object-position:' + p.focal[0] + '% ' + p.focal[1] + '%">' :
      (f.art && ART.PLATES.indexOf(f.art) >= 0 ? ART.plate(f.art).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"') : '');
    var s = J.itemStatus(f), hp = J.hhPrice(d, f), tags = [];
    if (f.classic) tags.push('<span class="dt dt-gold">Jinsei classic</span>');
    if (f.isNew) tags.push('<span class="dt dt-red">New</span>');
    if (f.staffPick) tags.push('<span class="dt">Staff pick</span>');
    if (f.season) tags.push('<span class="dt">Seasonal</span>');
    var diet = (f.gf ? '<span class="dd" title="Gluten free">GF</span>' : '') + (f.v ? '<span class="dd" title="Vegetarian">V</span>' : '') + (f.raw ? '<span class="dd dd-raw" title="Raw or undercooked">' + ART.icon.raw + 'Raw</span>' : '');
    var price = nig ? '<span class="dish-p"><small>Nigiri</small>' + num(f.price) + '</span><span class="dish-p"><small>Sashimi</small>' + num(f.price2) + '</span>' : '<span class="dish-p">' + num(f.price) + '</span>';
    var stx = s === 'soldout' ? 'Sold out tonight' : s === 'limited' ? 'Limited tonight' : '';
    var adds = (f.addons || []).filter(function (a) { return a.name; });
    return '<article class="dish' + (media ? '' : ' dish-text') + '">' + (media ? '<div class="dish-m">' + media + (stx ? '<span class="dish-st">' + stx + '</span>' : '') + '</div>' : '') +
      '<div class="dish-b">' + (!media && stx ? '<p class="dish-stx">' + stx + '</p>' : '') + '<div class="dish-top"><h3 class="dish-n' + (f.name ? '' : ' is-ph') + '">' + esc(f.name || 'Dish name') + '</h3><div class="dish-ps">' + price + '</div></div>' +
      (f.desc ? '<p class="dish-d">' + esc(f.desc) + '</p>' : '') +
      (adds.length ? '<p class="dish-a">' + adds.map(function (a) { return '+ ' + esc(a.name) + (a.price != null ? ' ' + num(a.price) : ''); }).join('<br>') + '</p>' : '') +
      (tags.length || diet ? '<div class="dish-tags">' + tags.join('') + diet + '</div>' : '') +
      (hp != null ? '<p class="dish-hh">Happy hour <strong>' + num(hp) + '</strong></p>' : '') + '</div></article>' +
      (f.hidden || s === 'hidden' ? '<p class="prev-note">Hidden. Guests will not see this dish.</p>' : s === 'scheduled' || s === 'ended' ? '<p class="prev-note">Out of season today. Guests will not see it.</p>' : '');
  }
  function seasonTxt(s) {
    if (!s) return '';
    var st = J.itemStatus({ season: s, status: 'available' });
    return st === 'scheduled' ? 'Not showing yet. It appears on ' + J.dLong(s.from) + '.' : st === 'ended' ? 'The season is over, so the dish is hidden.' : 'In season now' + (s.to ? ', until ' + J.dLong(s.to) : '') + '.';
  }
  function seasonField(f, path) {
    path = path || 'form.season'; var on = !!f.season;
    return chk('Only on the menu between two dates', path, on, { cast: 'season', re: true, sub: 'For seasonal dishes. Outside these dates the website hides it.' }) +
      (on ? '<div class="row2">' + inp('First day', path + '.from', f.season.from, { type: 'date', re: true }) + inp('Last day', path + '.to', f.season.to, { type: 'date', re: true }) + '</div><p class="hint">' + esc(seasonTxt(f.season)) + '</p>' : '');
  }
  function hhLineTxt(el, hp, d) { return el ? 'On happy hour at ' + cash(hp) + ' during ' + esc(d.happyHour.first.name) + ' and ' + esc(d.happyHour.last.name) + '.' : 'Not on happy hour.'; }
  function hhField(f, d) {
    var tri = f.hh === true ? 'yes' : f.hh === false ? 'no' : 'auto', el = J.hhEligible(d, f), hp = J.hhPrice(d, f);
    var auto = J.hhEligible(d, Object.assign({}, f, { hh: null }));
    var cats = d.happyHour.categories.map(function (id) { return catOf(d, id).name; });
    var base = Math.round((f.price || 0) * (100 - (d.happyHour.discount || 0))) / 100;
    return radios('On happy hour', 'form.hh', tri, [['auto', 'Automatic'], ['yes', 'Always'], ['no', 'Never']], { cast: 'tri', re: true, hint: esc('Automatic follows the Happy Hour page: ' + (cats.length ? listText(cats) + ' are included' : 'no kitchen categories are included') + ', caviar and lobster are not. For this dish, automatic means ' + (auto ? 'included' : 'not included') + '.') }) +
      (el ? inp('Happy hour price', 'form.hhPrice', f.hhPrice, { type: 'number', cast: 'num', prefix: '$', opt: true, ph: num(base), hint: 'Leave empty for ' + (d.happyHour.discount || 0) + '% off, which is ' + cash(base) + '.' }) : '') +
      '<p class="hhline" id="hh-line">' + hhLineTxt(el, hp, d) + '</p>';
  }
  function addonRows(f) {
    return (f.addons.length ? '<ul class="lrows">' + f.addons.map(function (a, i) {
      return '<li class="lrow">' + inp('Add-on', 'form.addons.' + i + '.name', a.name, { ph: 'Maine lobster', cls: 'grow', srLabel: i > 0 }) +
        inp('Price', 'form.addons.' + i + '.price', a.price, { type: 'number', cast: 'num', prefix: '$', cls: 'fld-price', srLabel: i > 0 }) +
        ibtn(I.trash, 'listDel', 'Remove add-on ' + (a.name || i + 1), { path: 'form.addons', i: i }) + '</li>';
    }).join('') + '</ul>' : '<p class="hint">Extras a guest can add, like blue crab or caviar.</p>') +
      btn('Add an add-on', 'listAdd', { cls: 'btn-sm', icon: I.plus, data: { path: 'form.addons', tpl: 'addon' } });
  }
  function itemEditor(d, st) {
    var f = st.form, isNew = st.id === '__new', nig = f.cat === 'nigiri', dirty = isDirty(st), cur = isNew ? null : J.findItem(d, st.id);
    var h = '<section class="ed" aria-labelledby="ed-t">' + edHead(isNew ? 'New dish' : (f.name || 'Untitled dish'), isNew ? 'Not in the draft until you add it' : pubState(J.live().items, cur, ITEM_FIELDS), dirty, 'Back to the menu');
    h += '<div class="ed-prev"><p class="guest-k">Preview on the website</p><div id="ed-prev">' + dishCard(f, d) + '</div></div><div class="ed-body">';
    h += grp('', inp('Name', 'form.name', f.name, { req: true, attrs: ' maxlength="80" autocomplete="off"' }) +
      '<div class="row2">' + sel('Category', 'form.cat', f.cat, d.categories.map(function (c) { return [c.id, c.name]; }), { re: true }) +
      (nig ? '' : inp('Price', 'form.price', f.price, { type: 'number', cast: 'num', prefix: '$', req: true })) + '</div>' +
      (nig ? '<div class="row2">' + inp('Nigiri, two pieces', 'form.price', f.price, { type: 'number', cast: 'num', prefix: '$', req: true }) + inp('Sashimi, three pieces', 'form.price2', f.price2, { type: 'number', cast: 'num', prefix: '$' }) + '</div>' : '') +
      inp('Description', 'form.desc', f.desc, { type: 'textarea', rows: 3, hint: 'Ingredients first, the way the printed menu reads.' }));
    h += grp('Photo', photoField('form.photo', f.photo, f.art ? 'Until a photo is chosen, the website shows Jinsei’s ink drawing of this dish.' : 'Without a photo the dish appears as text on the menu, and as an empty ink plate where the website shows pictures.'));
    h += grp('Dietary marks', '<div class="chk-grid">' + chk('Gluten free', 'form.gf', f.gf, { sub: 'Shows GF' }) + chk('Vegetarian', 'form.v', f.v, { sub: 'Shows V' }) + chk('Raw or undercooked', 'form.raw', f.raw, { sub: 'Shows the raw-food mark' }) + '</div>');
    h += grp('Add-ons', addonRows(f));
    h += grp('Labels', '<div class="chk-grid">' + chk('Featured', 'form.featured', f.featured, { sub: 'Listed with the featured dishes' }) + chk('Staff pick', 'form.staffPick', f.staffPick) +
      chk('Jinsei classic', 'form.classic', f.classic, { sub: 'A favorite from the original menu' }) + chk('New', 'form.isNew', f.isNew) + chk('Hidden from the website', 'form.hidden', f.hidden, { sub: 'Kept here for later' }) + '</div>' +
      (f.staffPick && f.staffPickSample ? '<p class="hint">' + sampleTag(true) + ' Jinsei has not published staff picks. This one is a demo example.</p>' : ''));
    h += grp('Season', seasonField(f));
    h += grp('Happy hour', hhField(f, d));
    return h + '</div>' + edFoot('saveItem', isNew, dirty, isNew ? '' : 'removeItem', 'Remove dish') + '</section>';
  }
  function menuEmpty(d) {
    return '<div class="ed-empty"><div class="ed-empty-art" aria-hidden="true">' + ART.leaf({ fill: 'none', stroke: 'currentColor' }) + '</div><p class="ed-empty-t">Choose a dish to edit it.</p><p>The preview shows it the way guests will see it, with your edits, before anything is published.</p>' +
      '<dl class="facts">' + d.categories.map(function (c) { return '<div><dt>' + esc(c.name) + '</dt><dd>' + d.items.filter(function (x) { return x.cat === c.id; }).length + '</dd></div>'; }).join('') + '</dl>' +
      btn('Add a dish', 'newItem', { cls: 'btn-sm', icon: I.plus }) + '</div>';
  }
  function saveItem() {
    var st = ui.menu; if (!st.form) return false;
    var f = clone(st.form), isNew = st.id === '__new', newId = null;
    f.name = String(f.name || '').trim(); f.desc = String(f.desc || '').trim();
    if (!f.name) return showErr('f-form-name', 'Give the dish a name.');
    if (f.price == null) return showErr('f-form-price', 'Add a price.');
    f.addons = (f.addons || []).filter(function (a) { return String(a.name || '').trim(); }).map(function (a) { return { name: a.name.trim(), price: a.price }; });
    if (f.cat !== 'nigiri') f.price2 = null;
    if (f.season && !f.season.from && !f.season.to) f.season = null;
    if (f.season && f.season.from && f.season.to && f.season.to < f.season.from) return showErr('f-form-season-to', 'The last day comes before the first day.');
    var label = isNew ? 'Added ' + f.name : changeLabel(f.name, JSON.parse(st.base), f, ITEM_FIELDS);
    draftEdit(label, function (d) {
      var it;
      if (isNew) { it = itemBlank(f.cat); it.id = newId = uniqueId(d.items, J.slug(f.cat + '-' + f.name)); it.order = maxOrder(d.items) + 1; d.items.push(it); }
      else { it = J.findItem(d, st.id); if (!it) return; if (it.cat !== f.cat) it.order = maxOrder(d.items) + 1; if (!!it.staffPick !== !!f.staffPick) it.staffPickSample = false; }
      ITEM_FIELDS.forEach(function (k) { it[k] = clone(f[k]); });
    }, function () { if (isNew) st.id = newId; st.form = null; });
    toast(isNew ? f.name + ' added to the draft' : 'Saved to draft');
    return true;
  }
  ACT.saveItem = saveItem;
  ACT.newItem = function () { openEditor('menu', '__new'); };
  ACT.editItem = function (b) { openEditor('menu', b.dataset.id); };
  ACT.menuCat = function (b) { ui.menu.cat = b.dataset.cat; render(); var t = $('[data-act="menuCat"][data-cat="' + b.dataset.cat + '"]'); if (t) t.focus(); };
  ACT.removeItem = function () {
    var st = ui.menu, f = st.form, id = st.id; if (!f || id === '__new') return;
    ask({ title: 'Remove ' + (f.name || 'this dish') + '?', body: '<p>It comes off the website when you next publish. Undo brings it back.</p>', ok: 'Remove dish', danger: true }).then(function (r) {
      if (!r) return;
      draftEdit('Removed ' + f.name, function (d) {
        d.items = d.items.filter(function (x) { return x.id !== id; });
        d.content.signature = (d.content.signature || []).filter(function (x) { return x !== id; });
        (d.specials || []).forEach(function (s) { if (s.itemId === id) s.itemId = null; });
      }, function () { st.id = null; st.form = null; });
      toast(f.name + ' removed from the draft');
    });
  };
  V.menu = {
    enter: function (o) { if (o.add) { ui.menu.id = '__new'; ui.menu.form = null; } },
    render: function () {
      var d = J.draft(), st = ui.menu; st.cat = st.cat || 'all'; st.q = st.q || '';
      syncEditor(st, d.items, function () { return itemBlank(st.cat !== 'all' ? st.cat : 'snacks'); }, itemLoad);
      var tools = '<div class="tools">' + searchBox(st, 'Search dishes') + '<div class="filters" role="group" aria-label="Show category">' +
        [['all', 'All']].concat(d.categories.map(function (c) { return [c.id, c.name]; })).map(function (c) {
          return '<button type="button" class="tog" data-act="menuCat" data-cat="' + c[0] + '" aria-pressed="' + (st.cat === c[0]) + '">' + esc(c[1]) + '</button>';
        }).join('') + '</div></div>';
      return head('Menu Management', 'Dishes, prices, photos and labels. Saved edits wait in the draft until you publish.', btn('Add a dish', 'newItem', { cls: 'btn-ink', icon: I.plus })) +
        '<div class="split' + (st.form ? ' has-ed' : '') + '"><div class="split-list">' + tools + '<div id="list">' + menuList(d, st) + '</div></div><div class="split-ed">' + (st.form ? itemEditor(d, st) : menuEmpty(d)) + '</div></div>';
    },
    changed: function (p) {
      var st = ui.menu, d = J.draft();
      if (p === 'q') { $('#list').innerHTML = menuList(d, st); bindDnd(); return; }
      if (!st.form) return;
      var pv = $('#ed-prev'); if (pv) pv.innerHTML = dishCard(st.form, d);
      var hl = $('#hh-line'); if (hl) hl.innerHTML = hhLineTxt(J.hhEligible(d, st.form), J.hhPrice(d, st.form), d);
      if (p === 'form.name') { var t = $('#ed-t'); if (t) t.textContent = st.form.name || (st.id === '__new' ? 'New dish' : 'Untitled dish'); }
    },
    saver: function () { var st = ui.menu; return st.form ? { dirty: isDirty(st), save: saveItem, what: st.form.name || 'the new dish' } : null; }
  };

  /* =====================================================================
     9. cocktails and the rest of the bar
     ===================================================================== */
  var DRINK_FIELDS = ['name', 'sec', 'prices', 'desc', 'ingredients', 'note', 'photo', 'glass', 'color', 'seasonal', 'cotw', 'hh', 'hidden', 'featured'];
  var GLASSES = [['coupe', 'Coupe'], ['martini', 'Martini'], ['rocks', 'Rocks'], ['highball', 'Highball']];
  function mixedSec(sec) { return sec === 'cocktails' || sec === 'zero'; }
  function drinkBlank(sec) { return { id: '', sec: sec || 'cocktails', name: '', prices: [null], desc: '', ingredients: [], photo: '', cotw: false, cotwSample: false, hh: null, seasonal: false, status: 'available', until: null, hidden: false, note: '', glass: 'coupe', color: '#c98a4b', featured: false }; }
  function normPrices(f, d) { var n = Math.max(1, secOf(d, f.sec).cols.length); f.prices = (f.prices || []).slice(0, n); while (f.prices.length < n) f.prices.push(null); return f; }
  function drinkPriceTxt(it, d) {
    var cols = secOf(d, it.sec).cols;
    if (!cols.length) return cash(it.prices[0]);
    return cols.map(function (c, i) { return it.prices[i] != null ? cash(it.prices[i]) : ''; }).filter(Boolean).join(' / ');
  }
  function drinkRow(it, d, st, i, n, searching, Lv) {
    var on = st.id === it.id, s = J.itemStatus(it), cols = secOf(d, it.sec).cols;
    var tags = statusTag(s) + pubTag(Lv.drinks, it, DRINK_FIELDS.concat('order')) + (it.cotw ? tag('Cocktail of the week', 'shu') + sampleTag(it.cotwSample) : '') + (it.seasonal ? tag('Seasonal', 'gold') : '') + (it.featured ? tag('Featured', 'gold') : '');
    return '<li class="mrow' + (on ? ' is-on' : '') + (s === 'hidden' ? ' is-off' : '') + '" data-row="' + esc(it.id) + '">' +
      (searching ? '' : '<span class="grip" title="Drag to reorder" aria-hidden="true">' + I.grip + '</span>') +
      '<button type="button" class="mrow-b" data-act="editDrink" data-id="' + esc(it.id) + '" id="row-' + esc(it.id) + '"' + (on ? ' aria-current="true"' : '') + '>' + thumbBox(mixedSec(it.sec) ? it : { photo: it.photo, id: it.id }) +
      '<span class="mrow-t"><span class="mrow-n">' + esc(it.name) + '</span>' + (it.desc ? '<span class="mrow-d">' + esc(it.desc) + '</span>' : '') + (tags ? '<span class="mrow-tags">' + tags + '</span>' : '') + '</span>' +
      '<span class="mrow-p">' + drinkPriceTxt(it, d) + (cols.length > 1 ? '<small class="mrow-cols">' + esc(cols.filter(function (c, k) { return it.prices[k] != null; }).join(' / ')) + '</small>' : '') + '</span></button>' +
      (searching ? '' : rowMoves(it, i, n)) + '</li>';
  }
  function drinkList(d, st) {
    var q = (st.q || '').trim().toLowerCase(), Lv = J.live(), out = '', total = 0;
    d.drinkSections.forEach(function (s) {
      if (!q && s.id !== st.sec) return;
      var list = d.drinks.filter(function (x) { return x.sec === s.id && (!q || (x.name + ' ' + x.desc + ' ' + (x.ingredients || []).join(' ')).toLowerCase().indexOf(q) >= 0); }).sort(byOrder);
      if (q && !list.length) return;
      total += list.length;
      out += '<section class="mcat" aria-labelledby="ds-' + s.id + '"><h2 class="mcat-h" id="ds-' + s.id + '"><span>' + esc(s.name) + '</span><span class="jp" lang="ja">' + esc(s.jp) + '</span><span class="mcat-n">' + plural(list.length, 'drink') + '</span></h2>' +
        (list.length ? '<ol class="mrows"' + (q ? '' : ' data-dnd="sec:' + s.id + '"') + '>' + list.map(function (it, i) { return drinkRow(it, d, st, i, list.length, !!q, Lv); }).join('') + '</ol>' : '<p class="empty">Nothing in ' + esc(s.name) + ' yet.</p>') + '</section>';
    });
    if (q && !total) out = '<p class="empty">No drink matches “' + esc(st.q) + '”. ' + btn('Clear search', 'clearQ', { cls: 'btn-sm btn-ghost' }) + '</p>';
    return out;
  }
  function drinkCard(f, d) {
    var sec = secOf(d, f.sec), cols = sec.cols, p = f.photo ? J.photo(f.photo, 960) : null;
    var media = p ? '<img src="' + esc(p.src) + '" alt="" style="object-position:' + p.focal[0] + '% ' + p.focal[1] + '%">' :
      (mixedSec(f.sec) && f.glass ? '<div class="drink-g" style="--liq:' + esc(f.color || '#c98a4b') + '">' + ART.glass(f.glass, { id: 'pv' }) + '</div>' : '');
    var prices = cols.length ? cols.map(function (c, i) { return f.prices[i] != null ? '<span class="dish-p"><small>' + esc(c) + '</small>' + num(f.prices[i]) + '</span>' : ''; }).join('') : '<span class="dish-p">' + num(f.prices[0]) + '</span>';
    var tags = [];
    if (f.cotw) tags.push('<span class="dt dt-red">Cocktail of the week</span>');
    if (f.seasonal) tags.push('<span class="dt dt-gold">Seasonal</span>');
    if (f.sec === 'zero') tags.push('<span class="dt">Zero-proof</span>');
    var s = J.itemStatus(f), stx = s === 'soldout' ? 'Sold out tonight' : s === 'limited' ? 'Limited tonight' : '';
    return '<article class="dish' + (media ? '' : ' dish-text') + '">' + (media ? '<div class="dish-m' + (p ? '' : ' dish-m-g') + '">' + media + (stx ? '<span class="dish-st">' + stx + '</span>' : '') + '</div>' : '') +
      '<div class="dish-b">' + (!media && stx ? '<p class="dish-stx">' + stx + '</p>' : '') + '<div class="dish-top"><h3 class="dish-n' + (f.name ? '' : ' is-ph') + '">' + esc(f.name || 'Drink name') + '</h3><div class="dish-ps">' + prices + '</div></div>' +
      (f.desc ? '<p class="dish-d">' + esc(f.desc) + '</p>' : '') + (f.note ? '<p class="dish-a"><em>' + esc(f.note) + '</em></p>' : '') +
      (f.ingredients && f.ingredients.length && mixedSec(f.sec) ? '<ul class="ing" aria-label="Ingredients">' + f.ingredients.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      (tags.length ? '<div class="dish-tags">' + tags.join('') + '</div>' : '') + (J.drinkHH(d, f) ? '<p class="dish-hh">On happy hour</p>' : '') + '</div></article>' +
      (f.hidden || s === 'hidden' ? '<p class="prev-note">Hidden. Guests will not see this drink.</p>' : '');
  }
  function drinkHHHint(d, f) {
    var hh = d.happyHour, parts = ['the cocktails of the week'];
    if (hh.drinkGlassWine) parts.push('wine by the glass');
    hh.drinkSections.forEach(function (s) { parts.push('all ' + secOf(d, s).name.toLowerCase()); });
    return 'Automatic follows the Happy Hour page: ' + listText(parts) + '. For this drink, automatic means ' + (J.drinkHH(d, Object.assign({}, f, { hh: null })) ? 'included' : 'not included') + '.';
  }
  function drinkEditor(d, st) {
    var f = normPrices(st.form, d), isNew = st.id === '__new', sec = secOf(d, f.sec), cols = sec.cols.length ? sec.cols : ['Price'], dirty = isDirty(st), cur = isNew ? null : J.findDrink(d, st.id);
    var tri = f.hh === true ? 'yes' : f.hh === false ? 'no' : 'auto', mixed = mixedSec(f.sec);
    var h = '<section class="ed" aria-labelledby="ed-t">' + edHead(isNew ? 'New drink' : (f.name || 'Untitled drink'), isNew ? 'Not in the draft until you add it' : pubState(J.live().drinks, cur, DRINK_FIELDS), dirty, 'Back to the bar list');
    h += '<div class="ed-prev"><p class="guest-k">Preview on the website</p><div id="ed-prev">' + drinkCard(f, d) + '</div></div><div class="ed-body">';
    h += grp('', inp('Name', 'form.name', f.name, { req: true, attrs: ' maxlength="90" autocomplete="off"' }) +
      sel('Section', 'form.sec', f.sec, d.drinkSections.map(function (s) { return [s.id, s.name]; }), { re: true }) +
      '<div class="row' + Math.min(3, cols.length) + '">' + cols.map(function (c, i) { return inp(c, 'form.prices.' + i, f.prices[i], { type: 'number', cast: 'num', prefix: '$' }); }).join('') + '</div>' +
      (cols.length > 1 ? '<p class="hint grp-hint">Leave a price empty when it is not sold that way.</p>' : '') +
      inp('Description', 'form.desc', f.desc, { type: 'textarea', rows: 2, opt: !mixed }) + inp('Note', 'form.note', f.note, { opt: true, hint: 'A short line under the description, like “The Jinsei original.”' }));
    if (mixed) h += grp('What’s in it', chips('Ingredients', 'form.ingredients', f.ingredients, 'Yuzu') +
      '<div class="row2">' + sel('Glass', 'form.glass', f.glass || 'coupe', GLASSES) +
      '<div class="fld"><label class="lbl" for="f-form-color">Drink color</label><input type="color" id="f-form-color" data-f="form.color" value="' + esc(f.color || '#c98a4b') + '"></div></div>' +
      '<p class="hint">The glass and color draw this drink in the cocktail explorer when there is no photo.</p>');
    h += grp('Photo', photoField('form.photo', f.photo, mixed ? 'Without a photo, the website draws the glass instead.' : ''));
    h += grp('Labels', '<div class="chk-grid">' + chk('Cocktail of the week', 'form.cotw', f.cotw, { sub: 'Goes on happy hour automatically' }) + chk('Seasonal', 'form.seasonal', f.seasonal) +
      chk('Featured', 'form.featured', f.featured) + chk('Hidden from the website', 'form.hidden', f.hidden) + '</div>' +
      (f.cotw && f.cotwSample ? '<p class="hint">' + sampleTag(true) + ' Jinsei does not publish which cocktails are of the week. This is a demo example.</p>' : ''));
    h += grp('Happy hour', radios('On happy hour', 'form.hh', tri, [['auto', 'Automatic'], ['yes', 'Always'], ['no', 'Never']], { cast: 'tri', re: true, hint: esc(drinkHHHint(d, f)) }));
    return h + '</div>' + edFoot('saveDrink', isNew, dirty, isNew ? '' : 'removeDrink', 'Remove drink') + '</section>';
  }
  function saveDrink() {
    var st = ui.cocktails; if (!st.form) return false;
    var d0 = J.draft(), f = normPrices(clone(st.form), d0), isNew = st.id === '__new', newId = null;
    f.name = String(f.name || '').trim();
    if (!f.name) return showErr('f-form-name', 'Give the drink a name.');
    if (!f.prices.some(function (p) { return p != null; })) return showErr('f-form-prices-0', 'Add at least one price.');
    f.ingredients = (f.ingredients || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
    var label = isNew ? 'Added ' + f.name : changeLabel(f.name, JSON.parse(st.base), f, DRINK_FIELDS);
    draftEdit(label, function (d) {
      var it;
      if (isNew) { it = drinkBlank(f.sec); it.id = newId = uniqueId(d.drinks, J.slug(f.sec + '-' + f.name)); it.order = maxOrder(d.drinks) + 1; d.drinks.push(it); }
      else { it = J.findDrink(d, st.id); if (!it) return; if (it.sec !== f.sec) it.order = maxOrder(d.drinks) + 1; if (!!it.cotw !== !!f.cotw) it.cotwSample = false; }
      DRINK_FIELDS.forEach(function (k) { it[k] = clone(f[k]); });
    }, function () { if (isNew) st.id = newId; st.form = null; });
    toast(isNew ? f.name + ' added to the draft' : 'Saved to draft');
    return true;
  }
  ACT.saveDrink = saveDrink;
  ACT.newDrink = function () { openEditor('cocktails', '__new'); };
  ACT.editDrink = function (b) { openEditor('cocktails', b.dataset.id); };
  ACT.drinkSec = function (b) { ui.cocktails.sec = b.dataset.sec; ui.cocktails.q = ''; render(); var t = $('[data-act="drinkSec"][data-sec="' + b.dataset.sec + '"]'); if (t) t.focus(); };
  ACT.removeDrink = function () {
    var st = ui.cocktails, f = st.form, id = st.id; if (!f || id === '__new') return;
    ask({ title: 'Remove ' + (f.name || 'this drink') + '?', body: '<p>It comes off the website when you next publish. Undo brings it back.</p>', ok: 'Remove drink', danger: true }).then(function (r) {
      if (!r) return;
      draftEdit('Removed ' + f.name, function (d) { d.drinks = d.drinks.filter(function (x) { return x.id !== id; }); (d.specials || []).forEach(function (s) { if (s.drinkId === id) s.drinkId = null; }); }, function () { st.id = null; st.form = null; });
      toast(f.name + ' removed from the draft');
    });
  };
  V.cocktails = {
    enter: function (o) { if (o.add) { ui.cocktails.id = '__new'; ui.cocktails.form = null; } },
    render: function () {
      var d = J.draft(), st = ui.cocktails; st.sec = st.sec || 'cocktails'; st.q = st.q || '';
      syncEditor(st, d.drinks, function () { return normPrices(drinkBlank(st.sec), d); }, function (cur) { return normPrices(clone(cur), d); });
      var tabs = '<div class="filters" role="group" aria-label="Show section">' + d.drinkSections.map(function (s) {
        var n = d.drinks.filter(function (x) { return x.sec === s.id; }).length;
        return '<button type="button" class="tog" data-act="drinkSec" data-sec="' + s.id + '" aria-pressed="' + (st.sec === s.id && !st.q) + '">' + esc(s.name) + ' <span class="tog-n">' + n + '</span></button>';
      }).join('') + '</div>';
      return head('Cocktails', 'Cocktails, zero-proof, sake, wine and beer. Prices follow each section’s columns, so sake has glass, carafe and bottle.', btn('Add a drink', 'newDrink', { cls: 'btn-ink', icon: I.plus })) +
        '<div class="split' + (st.form ? ' has-ed' : '') + '"><div class="split-list"><div class="tools">' + searchBox(st, 'Search drinks') + tabs + '</div><div id="list">' + drinkList(d, st) + '</div></div>' +
        '<div class="split-ed">' + (st.form ? drinkEditor(d, st) : '<div class="ed-empty"><div class="ed-empty-art" aria-hidden="true">' + ART.glass('coupe', { id: 'empty', ink: 'var(--ink)' }) + '</div><p class="ed-empty-t">Choose a drink to edit it.</p><p>Cocktails get a drawn glass in their own color on the website until a photo is added.</p>' + btn('Add a drink', 'newDrink', { cls: 'btn-sm', icon: I.plus }) + '</div>') + '</div></div>';
    },
    changed: function (p) {
      var st = ui.cocktails, d = J.draft();
      if (p === 'q') { $('#list').innerHTML = drinkList(d, st); bindDnd(); $$('[data-act="drinkSec"]').forEach(function (b) { b.setAttribute('aria-pressed', String(!st.q && b.dataset.sec === st.sec)); }); return; }
      if (!st.form) return;
      var pv = $('#ed-prev'); if (pv) pv.innerHTML = drinkCard(st.form, d);
      if (p === 'form.name') { var t = $('#ed-t'); if (t) t.textContent = st.form.name || (st.id === '__new' ? 'New drink' : 'Untitled drink'); }
    },
    saver: function () { var st = ui.cocktails; return st.form ? { dirty: isDirty(st), save: saveDrink, what: st.form.name || 'the new drink' } : null; }
  };

  /* page-level forms: a quiet "unsaved" tag and a Save button in the page header */
  function saveHead(dirty, act) { return '<span class="tag tag-amber" id="pg-unsaved"' + (dirty ? '' : ' hidden') + '>Unsaved edits</span>' + btn('Save to draft', act, { cls: 'btn-ink' }); }
  function saveFoot(act, note) { return '<div class="pg-f">' + btn('Save to draft', act, { cls: 'btn-ink' }) + btn('Revert edits', 'revertPage', { cls: 'btn-ghost', id: 'pg-revert' }) + '<p class="hint">' + (note || 'Saved edits wait in the draft until you publish.') + '</p></div>'; }
  ACT.revertPage = function () { var st = ui[ui.view]; if (!isDirty(st)) { announce('Nothing to revert'); return; } st.form = null; render(); toast('Edits reverted'); };

  /* =====================================================================
     10. happy hour
     ===================================================================== */
  function hhBuild(d) { var m = {}; d.items.forEach(function (it) { m[it.id] = it.hh === true ? 'yes' : it.hh === false ? 'no' : 'auto'; }); return { hh: clone(d.happyHour), items: m }; }
  /* the draft with this page's unsaved edits applied, for previews and countdowns */
  function hhDoc(st) {
    var d = J.draft(); d.happyHour = clone(st.form.hh);
    d.items.forEach(function (it) { var v = st.form.items[it.id]; if (v) it.hh = v === 'yes' ? true : v === 'no' ? false : null; });
    return d;
  }
  function hhOffer(hh) { return !hh.discount ? 'Happy hour pricing' : hh.discount === 50 ? 'Half price' : hh.discount + '% off'; }
  function hhPreview(st) {
    var d = hhDoc(st), hh = d.happyHour, n = J.nextHH(d), warn = [];
    if (hh.days.length < 7 && /seven days/i.test(hh.where)) warn.push('The “Where” line still says seven days a week.');
    var body = hh.enabled ?
      '<h3 class="hhp-t">Happy Hour</h3><div class="hhp-w"><div><p class="hhp-n">' + esc(hh.first.name) + '</p><p class="hhp-r">' + esc(J.range(hh.first.start, hh.first.end)) + '</p></div>' +
      '<div><p class="hhp-n">' + esc(hh.last.name) + '</p><p class="hhp-r">' + esc(J.range(hh.last.start, hh.last.end)) + '</p></div></div>' +
      '<p class="hhp-l">' + esc(daysTxt(hh.days)) + '. ' + esc(hh.where) + '</p><p class="hhp-o">' + esc(hhOffer(hh)) + '</p>' +
      '<dl class="hhp-d"><div><dt>At the bar</dt><dd>' + esc(hh.bar.join(', ') || 'Nothing listed') + '</dd></div><div><dt>From the kitchen</dt><dd>' + esc(hh.kitchen.join(', ') || 'Nothing listed') + '</dd></div></dl>' +
      ((hh.exclusions || hh.portions) ? '<p class="hhp-x">' + esc([hh.exclusions, hh.portions].filter(Boolean).join(' ')) + '</p>' : '')
      : '<h3 class="hhp-t">Happy hour is paused</h3><p class="hhp-l">No First Call or Last Call is scheduled while it is paused.</p>';
    var nx = n ? (n.active ? '<strong>' + esc(n.name) + ' is on now.</strong> Ends in ' + countdown(n.endAt) + '.' :
      '<strong>Next: ' + esc(n.name) + ', ' + esc(dayWord(n.ymd)) + ' at ' + esc(J.t12(n.start)) + '.</strong> Starts in ' + countdown(n.startAt) + '.') : 'No happy hour in the next ten days.';
    return '<div class="guest hhp"><p class="guest-k">Preview of the happy hour block</p>' + body + '<p class="hhp-next">' + nx + '</p>' + (warn.length ? '<p class="hhp-warn">' + esc(warn.join(' ')) + '</p>' : '') + '</div>';
  }
  function winRow(k, w) {
    var p = 'form.hh.' + k, last = k === 'last';
    return '<fieldset class="winrow"><legend>' + (last ? 'Late window' : 'Early window') + '</legend><div class="row3">' + inp('Name', p + '.name', w.name) + inp('Starts', p + '.start', w.start, { type: 'time' }) +
      (last && w.end === 'close' ? '<div class="fld"><span class="lbl">Ends</span><p class="fixed">At closing time</p></div>' : inp('Ends', p + '.end', w.end, { type: 'time' })) + '</div>' +
      (last ? chk('Runs until closing time', p + '.end', w.end === 'close', { cast: 'endclose', re: true, id: 'f-hh-last-close', sub: 'Follows each night’s hours, including early closes' }) : '') + '</fieldset>';
  }
  function saveHH() {
    var st = ui['happy-hour']; if (!st.form) return false;
    var f = clone(st.form), hh = f.hh;
    if (!String(hh.first.name).trim()) return showErr('f-form-hh-first-name', 'Name the early window.');
    if (!hh.first.start || !hh.first.end) return showErr('f-form-hh-first-start', 'Set both times for ' + hh.first.name + '.');
    if (hh.first.end <= hh.first.start) return showErr('f-form-hh-first-end', hh.first.name + ' ends before it starts.');
    if (!String(hh.last.name).trim()) return showErr('f-form-hh-last-name', 'Name the late window.');
    if (!hh.last.start) return showErr('f-form-hh-last-start', 'Set when ' + hh.last.name + ' starts.');
    if (hh.last.end !== 'close' && (!hh.last.end || hh.last.end <= hh.last.start)) return showErr('f-form-hh-last-end', hh.last.name + ' ends before it starts.');
    if (hh.discount == null || hh.discount > 100) return showErr('f-form-hh-discount', 'Enter a discount from 0 to 100.');
    for (var i = 0; i < hh.promos.length; i++) {
      var p = hh.promos[i]; p.name = String(p.name || '').trim();
      if (!p.name) return showErr('f-form-hh-promos-' + i + '-name', 'Name the promotion.');
      if (!p.date) return showErr('f-form-hh-promos-' + i + '-date', 'Choose a date for ' + p.name + '.');
      if (!p.start || !p.end || p.end <= p.start) return showErr('f-form-hh-promos-' + i + '-end', p.name + ' needs a start and a later end.');
    }
    hh.first.name = hh.first.name.trim(); hh.last.name = hh.last.name.trim();
    hh.off = hh.off.filter(function (x, k) { return x && hh.off.indexOf(x) === k; }).sort();
    draftEdit('Updated happy hour', function (d) {
      d.happyHour = hh;
      d.items.forEach(function (it) { var v = f.items[it.id]; if (v) it.hh = v === 'yes' ? true : v === 'no' ? false : null; });
    }, function () { st.form = null; });
    toast('Saved to draft'); return true;
  }
  ACT.saveHH = saveHH;
  ACT.hhDay = function (b) { var hh = ui['happy-hour'].form.hh, n = +b.dataset.d, i = hh.days.indexOf(n); if (i >= 0) hh.days.splice(i, 1); else { hh.days.push(n); hh.days.sort(); } render(); };
  ACT.hhCat = function (b) {
    var hh = ui['happy-hour'].form.hh, c = catOf(J.draft(), b.dataset.cat), line = 'All ' + c.name, i = hh.categories.indexOf(c.id);
    if (i >= 0) { hh.categories.splice(i, 1); hh.kitchen = hh.kitchen.filter(function (x) { return x.toLowerCase() !== line.toLowerCase(); }); }
    else { hh.categories.push(c.id); if (!hh.kitchen.some(function (x) { return x.toLowerCase().indexOf(c.name.toLowerCase()) >= 0; })) hh.kitchen.push(line); }
    render();
  };
  ACT.hhSec = function (b) {
    var hh = ui['happy-hour'].form.hh, s = secOf(J.draft(), b.dataset.sec), line = 'All ' + s.name, i = hh.drinkSections.indexOf(s.id);
    if (i >= 0) { hh.drinkSections.splice(i, 1); hh.bar = hh.bar.filter(function (x) { return x.toLowerCase() !== line.toLowerCase(); }); }
    else { hh.drinkSections.push(s.id); if (!hh.bar.some(function (x) { return x.toLowerCase() === line.toLowerCase(); })) hh.bar.push(line); }
    render();
  };
  ACT.hhWine = function () {
    var hh = ui['happy-hour'].form.hh; hh.drinkGlassWine = !hh.drinkGlassWine;
    if (hh.drinkGlassWine) { if (!hh.bar.some(function (x) { return /wine by the glass/i.test(x); })) hh.bar.push('Wine by the Glass'); }
    else hh.bar = hh.bar.filter(function (x) { return !/wine by the glass/i.test(x); });
    render();
  };
  ACT.hhAddOff = function () {
    var st = ui['happy-hour'], v = st.newOff;
    if (!v) return showErr('f-newOff', 'Choose a date first.');
    if (st.form.hh.off.indexOf(v) < 0) st.form.hh.off.push(v);
    st.form.hh.off.sort(); st.newOff = ''; render(); announce('Added ' + J.dLong(v) + '. Save to keep it.');
  };
  ACT.hhICat = function (b) { ui['happy-hour'].icat = b.dataset.cat; render(); var t = $('[data-act="hhICat"][data-cat="' + b.dataset.cat + '"]'); if (t) t.focus(); };
  V['happy-hour'] = {
    render: function () {
      var d = J.draft(), st = ui['happy-hour']; syncForm(st, function () { return hhBuild(d); });
      var f = st.form, hh = f.hh, dirty = isDirty(st), hd = hhDoc(st); st.icat = st.icat || 'all'; st.newOff = st.newOff || '';
      var h = head('Happy Hour', 'When First Call and Last Call run, what they include, and the days they don’t. The preview uses the edits on this page before you save them.', saveHead(dirty, 'saveHH'));
      var L = panel('When', chk('Happy hour is running', 'form.hh.enabled', hh.enabled, { re: true, sub: 'Turn off to pause First Call and Last Call' }) +
        '<div class="wins">' + winRow('first', hh.first) + winRow('last', hh.last) + '</div>' +
        '<div class="fld"><p class="lbl" id="hh-days-l">Days</p><div class="days" role="group" aria-labelledby="hh-days-l">' + [1, 2, 3, 4, 5, 6, 0].map(function (n) {
          return '<button type="button" class="tog day" data-act="hhDay" data-d="' + n + '" aria-pressed="' + (hh.days.indexOf(n) >= 0) + '" aria-label="' + J.DOW[n] + '">' + J.DOW3[n] + '</button>';
        }).join('') + '</div><p class="hint">' + esc(daysTxt(hh.days)) + '.</p></div>' + inp('Where', 'form.hh.where', hh.where, { hint: 'Shown under the times.' }));
      L += panel('Offer', '<div class="row2">' + inp('Discount', 'form.hh.discount', hh.discount, { type: 'number', cast: 'int', suffix: '%', max: 100, step: 1 }) + '</div>' +
        (hh.discountSource ? '<p class="src">' + tag('Confirm with Jinsei', 'amber') + '<span>' + esc(hh.discountSource) + '</span></p>' : ''));
      L += panel('What’s included',
        '<div class="fld"><p class="lbl" id="hh-k-l">From the kitchen</p><div class="togs" role="group" aria-labelledby="hh-k-l">' + d.categories.map(function (c) {
          return '<button type="button" class="tog" data-act="hhCat" data-cat="' + c.id + '" aria-pressed="' + (hh.categories.indexOf(c.id) >= 0) + '">' + esc(c.name) + '</button>';
        }).join('') + '</div><p class="hint">Every dish in these categories is included unless you set it otherwise below.</p></div>' +
        inp('Kitchen lines on the website', 'form.hh.kitchen', hh.kitchen.join('\n'), { type: 'textarea', rows: 3, cast: 'list', hint: 'One per line.' }) +
        '<div class="fld"><p class="lbl" id="hh-b-l">At the bar</p><div class="togs" role="group" aria-labelledby="hh-b-l"><button type="button" class="tog" aria-pressed="true" aria-disabled="true" disabled title="Always included">Cocktails of the week</button>' +
        '<button type="button" class="tog" data-act="hhWine" aria-pressed="' + !!hh.drinkGlassWine + '">Wine by the glass</button>' +
        d.drinkSections.filter(function (s) { return s.id !== 'cocktails'; }).map(function (s) {
          return '<button type="button" class="tog" data-act="hhSec" data-sec="' + s.id + '" aria-pressed="' + (hh.drinkSections.indexOf(s.id) >= 0) + '">All ' + esc(s.name.toLowerCase()) + '</button>';
        }).join('') + '</div><p class="hint">Cocktails of the week are always included. Choose them in Cocktails.</p></div>' +
        inp('Bar lines on the website', 'form.hh.bar', hh.bar.join('\n'), { type: 'textarea', rows: 3, cast: 'list', hint: 'One per line.' }) +
        inp('Exclusions', 'form.hh.exclusions', hh.exclusions) + inp('Portions', 'form.hh.portions', hh.portions));
      var items = d.items.filter(function (it) { return st.icat === 'all' || it.cat === st.icat; }).sort(function (a, b) {
        var ca = d.categories.indexOf(catOf(d, a.cat)), cb = d.categories.indexOf(catOf(d, b.cat)); return ca - cb || a.order - b.order;
      });
      L += panel('Specific dishes', '<div class="filters" role="group" aria-label="Show category">' + [['all', 'All']].concat(d.categories.map(function (c) { return [c.id, c.name]; })).map(function (c) {
        return '<button type="button" class="tog" data-act="hhICat" data-cat="' + c[0] + '" aria-pressed="' + (st.icat === c[0]) + '">' + esc(c[1]) + '</button>';
      }).join('') + '</div><ul class="hhitems">' + items.map(function (it) {
        var x = J.findItem(hd, it.id), el = J.hhEligible(hd, x), hp = J.hhPrice(hd, x), v = f.items[it.id] || 'auto';
        return '<li><div class="hhitems-t"><span class="hhitems-n">' + esc(it.name) + '</span><span class="hhitems-c">' + esc(catOf(d, it.cat).name) + ', ' + cash(it.price) + '</span></div>' +
          '<span class="hhitems-r' + (el ? ' is-on' : '') + '">' + (el ? 'Included at ' + cash(hp) : 'Not included') + '</span>' +
          '<div class="select select-sm"><label class="sr" for="hhi-' + esc(it.id) + '">Happy hour for ' + esc(it.name) + '</label><select id="hhi-' + esc(it.id) + '" data-f="form.items.' + esc(it.id) + '" data-re="1">' +
          [['auto', 'Automatic'], ['yes', 'Always include'], ['no', 'Never include']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></li>';
      }).join('') + '</ul>', { sub: 'Set one dish apart from its category. Caviar and lobster are left out automatically.' });
      L += panel('Days without happy hour', (hh.off.length ? '<ul class="offs">' + hh.off.map(function (x, i) {
        return '<li><span>' + esc(J.dLong(x)) + (x < today() ? ' ' + tag('Past') : '') + '</span>' + ibtn(I.x, 'listDel', 'Remove ' + J.dLong(x), { path: 'form.hh.off', i: i }) + '</li>';
      }).join('') + '</ul>' : '') + '<div class="addrow">' + inp('Add a date', 'newOff', st.newOff, { type: 'date', attrs: ' min="' + today() + '"' }) + btn('Add date', 'hhAddOff', { cls: 'btn-sm' }) + '</div>',
        { sub: 'Holidays or private events when First Call and Last Call do not run.' });
      L += panel('Special promotions', (hh.promos.length ? '<ul class="cards">' + hh.promos.map(function (p, i) {
        var b = 'form.hh.promos.' + i;
        return '<li class="card">' + '<div class="row2">' + inp('Name', b + '.name', p.name, { ph: 'Sake night' }) + inp('Date', b + '.date', p.date, { type: 'date' }) + '</div>' +
          '<div class="row2">' + inp('Starts', b + '.start', p.start, { type: 'time' }) + inp('Ends', b + '.end', p.end, { type: 'time' }) + '</div>' + inp('Note', b + '.note', p.note, { opt: true }) +
          '<div class="card-f">' + chk('Active', b + '.active', p.active !== false) + sampleTag(p.sample) + btn('Remove', 'listDel', { cls: 'btn-sm btn-ghost btn-del', icon: I.trash, data: { path: 'form.hh.promos', i: i } }) + '</div></li>';
      }).join('') + '</ul>' : '') + btn('Add a promotion', 'listAdd', { cls: 'btn-sm', icon: I.plus, data: { path: 'form.hh.promos', tpl: 'promo' } }),
        { sub: 'A one-off happy hour on a single date, inside that day’s opening hours.' });
      return h + '<div class="side2"><div class="stack">' + L + saveFoot('saveHH') + '</div><aside class="side2-r" aria-label="Preview"><div id="hh-prev">' + hhPreview(st) + '</div></aside></div>';
    },
    changed: function () { var pv = $('#hh-prev'); if (pv) pv.innerHTML = hhPreview(ui['happy-hour']); },
    saver: function () { var st = ui['happy-hour']; return st.form ? { dirty: isDirty(st), save: saveHH, what: 'happy hour' } : null; }
  };

  /* =====================================================================
     11. tonight's specials
     ===================================================================== */
  var SP_KINDS = ['Featured fish', 'Chef’s selection', 'Seasonal hand roll', 'Cocktail of the week', 'Limited quantity'];
  function spState(x, at) { at = at || J.now(); if (!x.active) return 'off'; if (x.qty === 0) return 'soldout'; if (x.expires && at >= new Date(x.expires)) return 'ended'; if (x.start && at < new Date(x.start)) return 'scheduled'; return 'live'; }
  function spLoad(x) {
    var f = clone(x);
    f.startMode = f.start ? 'time' : 'now'; f.startIn = isoToInput(f.start) || (today() + 'T16:00');
    f.endMode = f.expiresMode || (f.expires ? 'time' : 'none'); f.endIn = isoToInput(f.expires) || '';
    f.link = f.itemId ? 'item:' + f.itemId : f.drinkId ? 'drink:' + f.drinkId : '';
    return f;
  }
  function spBlank() { return spLoad({ id: '', kind: 'Featured fish', title: '', desc: '', price: null, photo: '', itemId: null, drinkId: null, qty: null, start: null, expires: null, expiresMode: 'tonight', active: true, sample: false }); }
  function spTiming(x, s) {
    if (s === 'off') return 'Turned off';
    if (s === 'soldout') return 'All portions gone';
    if (s === 'ended') return 'Ended ' + whenTxt(x.expires);
    if (s === 'scheduled') return 'Starts ' + whenTxt(x.start);
    return x.expires ? (x.expiresMode === 'tonight' ? 'Until close, ' + whenTxt(x.expires) : 'Until ' + whenTxt(x.expires)) : 'Until you turn it off';
  }
  function qtyCtl(x) {
    return '<div class="qty" role="group" aria-label="Portions left of ' + esc(x.title) + '">' + ibtn(I.minus, 'spQty', 'One fewer portion of ' + x.title, { id: x.id, d: -1 }, x.qty <= 0, 'q-' + x.id + '-m') +
      '<span class="qty-n"><strong>' + x.qty + '</strong><small>left</small></span>' + ibtn(I.plus, 'spQty', 'One more portion of ' + x.title, { id: x.id, d: 1 }, false, 'q-' + x.id + '-p') + '</div>';
  }
  function spCard(x, st, Lv) {
    var s = spState(x), on = st.id === x.id, lv = findIn(Lv.specials, x.id);
    var pub = !lv ? tag('Not published', 'outline') : !same(lv, x) ? tag('Unpublished edits', 'outline') : '';
    var stTag = { live: tag('On the website', 'green'), scheduled: tag('Scheduled', 'gold'), ended: tag('Ended'), off: tag('Off'), soldout: tag('Sold out', 'shu') }[s];
    return '<li class="sp' + (on ? ' is-on' : '') + '">' + thumbBox(x) + '<div class="sp-b"><p class="sp-k">' + esc(x.kind) + '</p>' +
      '<h3 class="sp-t"><button type="button" class="linkish" data-act="editSpecial" data-id="' + esc(x.id) + '" id="row-' + esc(x.id) + '">' + esc(x.title) + '</button></h3>' +
      '<p class="sp-m">' + (x.price != null ? '<span>' + cash(x.price) + '</span>' : '') + '<span>' + esc(spTiming(x, s)) + '</span></p><p class="sp-tags">' + stTag + sampleTag(x.sample) + pub + '</p></div>' +
      '<div class="sp-r">' + (x.qty != null ? qtyCtl(x) : '') + btn('Edit', 'editSpecial', { cls: 'btn-sm btn-ghost', data: { id: x.id }, aria: 'Edit ' + x.title }) + '</div></li>';
  }
  function spPreview(f) {
    var p = f.photo ? J.photo(f.photo, 960) : null;
    return '<article class="spc">' + (p ? '<div class="spc-m"><img src="' + esc(p.src) + '" alt="" style="object-position:' + p.focal[0] + '% ' + p.focal[1] + '%"></div>' : '') +
      '<div class="spc-b"><p class="spc-k">' + esc(f.kind) + '</p><h3 class="spc-t' + (f.title ? '' : ' is-ph') + '">' + esc(f.title || 'Special title') + '</h3>' + (f.desc ? '<p class="spc-d">' + esc(f.desc) + '</p>' : '') +
      '<p class="spc-f">' + (f.price != null ? '<span class="spc-p">' + num(f.price) + '</span>' : '') + (f.qty != null ? '<span class="spc-q">' + (f.qty ? f.qty + ' left tonight' : 'Sold out') + '</span>' : '') + '</p></div></article>' +
      (!f.active ? '<p class="prev-note">Turned off. Guests will not see it.</p>' : '');
  }
  function spEditor(d, st) {
    var f = st.form, isNew = st.id === '__new', dirty = isDirty(st), cur = isNew ? null : findIn(d.specials, st.id);
    var from = f.startMode === 'time' && inputToIso(f.startIn) ? new Date(inputToIso(f.startIn)) : J.now(), endT = serviceEnd(d, from);
    var endLbl = endT ? (J.chi(endT).ymd === today() ? 'End of tonight’s service (' + J.t12(J.chi(endT).hm) + ')' : 'End of the next service (' + shortWhen(endT) + ')') : 'End of service';
    var linkOpts = [['', 'Nothing, it stands alone']].concat(d.items.slice().sort(byOrder).map(function (it) { return ['item:' + it.id, 'Dish: ' + it.name]; }))
      .concat(d.drinks.filter(function (x) { return mixedSec(x.sec); }).sort(byOrder).map(function (x) { return ['drink:' + x.id, 'Drink: ' + x.name]; }));
    var h = '<section class="ed" aria-labelledby="ed-t">' + edHead(isNew ? 'New special' : (f.title || 'Untitled special'), isNew ? 'Not in the draft until you add it' : (findIn(J.live().specials, st.id) ? (same(findIn(J.live().specials, st.id), cur) ? 'Published' : 'Saved in the draft, not published yet') : 'New in the draft, not published yet'), dirty, 'Back to specials');
    h += '<div class="ed-prev"><p class="guest-k">Preview on the website</p><div id="ed-prev">' + spPreview(f) + '</div>' + (f.sample ? '<p class="hint">' + sampleTag(true) + ' Demo example. Jinsei has not published this special.</p>' : '') + '</div><div class="ed-body">';
    h += grp('', sel('Kind', 'form.kind', f.kind, SP_KINDS) + inp('Title', 'form.title', f.title, { req: true, ph: 'Kinmedai, in from Japan this week', attrs: ' maxlength="90"' }) + inp('Description', 'form.desc', f.desc, { type: 'textarea', rows: 3 }) +
      '<div class="row2">' + inp('Price', 'form.price', f.price, { type: 'number', cast: 'num', prefix: '$', opt: true }) + sel('Ties to', 'form.link', f.link, linkOpts, { opt: true }) + '</div>');
    h += grp('Photo', photoField('form.photo', f.photo, 'Optional. Without a photo the special shows as text.'));
    h += grp('Portions', chk('Count portions', 'form.qty', f.qty != null, { cast: 'qty', re: true, id: 'f-qty-on', sub: 'It comes off the website when the count reaches zero' }) +
      (f.qty != null ? '<div class="stepper">' + ibtn(I.minus, 'spStep', 'One fewer', { d: -1 }, f.qty <= 0) + '<label class="sr" for="f-form-qty">Portions left</label><input type="number" id="f-form-qty" data-f="form.qty" data-cast="int" min="0" step="1" inputmode="numeric" value="' + esc(f.qty) + '">' + ibtn(I.plus, 'spStep', 'One more', { d: 1 }) + '</div>' : ''));
    h += grp('Schedule', radios('Starts', 'form.startMode', f.startMode, [['now', 'Right away'], ['time', 'At a set time']], { re: true }) +
      (f.startMode === 'time' ? inp('Start time', 'form.startIn', f.startIn, { type: 'datetime-local', re: true, hint: 'Homewood time.' }) : '') +
      radios('Ends', 'form.endMode', f.endMode, [['tonight', endLbl], ['time', 'At a set time'], ['none', 'When I turn it off']], { re: true }) +
      (f.endMode === 'time' ? inp('End time', 'form.endIn', f.endIn, { type: 'datetime-local', re: true, hint: 'Homewood time.' }) : '') +
      chk('Show on the website', 'form.active', f.active, { sub: 'Turn off to keep it here without showing it' }));
    return h + '</div>' + edFoot('saveSpecial', isNew, dirty, isNew ? '' : 'removeSpecial', 'Remove special') + '</section>';
  }
  function saveSpecial() {
    var st = ui.specials; if (!st.form) return false;
    var f = clone(st.form), isNew = st.id === '__new', base = JSON.parse(st.base), d0 = J.draft(), newId = null;
    f.title = String(f.title || '').trim();
    if (!f.title) return showErr('f-form-title', 'Give the special a title.');
    var start = null, exp = null;
    if (f.startMode === 'time') { start = inputToIso(f.startIn); if (!start) return showErr('f-form-startIn', 'Choose when it starts.'); }
    if (f.endMode === 'tonight') { var e = serviceEnd(d0, start ? new Date(start) : J.now()); exp = e ? e.toISOString() : null; }
    else if (f.endMode === 'time') { exp = inputToIso(f.endIn); if (!exp) return showErr('f-form-endIn', 'Choose when it ends.'); }
    if (exp && new Date(exp) <= new Date(start || J.now())) return showErr(f.endMode === 'time' ? 'f-form-endIn' : 'f-form-title', 'That end time has already passed. Pick a later one.');
    var cur = isNew ? null : findIn(d0.specials, st.id), desc = String(f.desc || '').trim(), link = f.link || '';
    var out = { id: st.id, kind: f.kind, title: f.title, desc: desc, price: f.price, photo: f.photo || '', itemId: link.indexOf('item:') === 0 ? link.slice(5) : null, drinkId: link.indexOf('drink:') === 0 ? link.slice(6) : null,
      qty: f.qty, start: start, expires: exp, expiresMode: f.endMode, active: !!f.active, sample: !!(cur && cur.sample && cur.title === f.title && cur.desc === desc) };
    if (cur && cur.qty != null && f.qty != null && f.qty === base.qty) out.qty = cur.qty; /* keep counts changed at the pass meanwhile */
    draftEdit(isNew ? 'Added special: ' + f.title : 'Edited special: ' + f.title, function (d) {
      if (isNew) { out.id = newId = uniqueId(d.specials, 'sp-' + J.slug(f.title)); d.specials.push(out); }
      else { for (var i = 0; i < d.specials.length; i++) if (d.specials[i].id === st.id) d.specials[i] = out; }
    }, function () { if (isNew) st.id = newId; st.form = null; });
    toast(isNew ? 'Special added to the draft. Publish to put it on the website.' : 'Saved to draft');
    return true;
  }
  ACT.saveSpecial = saveSpecial;
  ACT.newSpecial = function () { openEditor('specials', '__new'); };
  ACT.editSpecial = function (b) { openEditor('specials', b.dataset.id); };
  ACT.spStep = function (b) { var f = ui.specials.form; if (!f || f.qty == null) return; f.qty = Math.max(0, f.qty + (+b.dataset.d)); render(); };
  ACT.spQty = function (b) {
    var id = b.dataset.id, dd = +b.dataset.d, x = findIn(J.draft().specials, id); if (!x || x.qty == null) return;
    var n = Math.max(0, x.qty + dd);
    liveQuick(x.title + ': ' + n + ' left', function (doc) { var s = findIn(doc.specials || [], id); if (s && s.qty != null) s.qty = n; });
    announce(n === 0 ? x.title + ' is sold out and comes off the website now.' : n + ' left');
    var again = document.getElementById(b.id); if (!again || again.disabled) again = document.getElementById('q-' + id + '-p'); if (again) again.focus();
  };
  ACT.removeSpecial = function () {
    var st = ui.specials, f = st.form, id = st.id; if (!f || id === '__new') return;
    ask({ title: 'Remove ' + (f.title || 'this special') + '?', body: '<p>It comes off the website when you next publish. Undo brings it back.</p>', ok: 'Remove special', danger: true }).then(function (r) {
      if (!r) return;
      draftEdit('Removed special: ' + f.title, function (d) { d.specials = d.specials.filter(function (x) { return x.id !== id; }); }, function () { st.id = null; st.form = null; });
      toast('Special removed from the draft');
    });
  };
  V.specials = {
    enter: function (o) { if (o.add) { ui.specials.id = '__new'; ui.specials.form = null; } },
    render: function () {
      var d = J.draft(), st = ui.specials, Lv = J.live(), g = { live: [], scheduled: [], done: [] };
      syncEditor(st, d.specials, spBlank, spLoad);
      d.specials.forEach(function (x) { var s = spState(x); (s === 'live' ? g.live : s === 'scheduled' ? g.scheduled : g.done).push(x); });
      var list = [['live', 'On the website now', 'No specials are showing right now.'], ['scheduled', 'Scheduled', 'Nothing scheduled.'], ['done', 'Ended or turned off', '']].map(function (x) {
        var arr = g[x[0]]; if (!arr.length && x[0] === 'done') return '';
        return '<section class="spg" aria-labelledby="spg-' + x[0] + '"><h2 class="mcat-h" id="spg-' + x[0] + '"><span>' + x[1] + '</span><span class="mcat-n">' + arr.length + '</span></h2>' +
          (arr.length ? '<ul class="sps">' + arr.map(function (s) { return spCard(s, st, Lv); }).join('') + '</ul>' : '<p class="empty">' + x[2] + '</p>') + '</section>';
      }).join('');
      return head('Tonight’s Specials', 'Featured fish, chef’s selections, limited dishes. The minus and plus on a special change its count on the website at once; everything else waits for Publish.', btn('Add a special', 'newSpecial', { cls: 'btn-ink', icon: I.plus })) +
        '<div class="split' + (st.form ? ' has-ed' : '') + '"><div class="split-list">' + list + '</div><div class="split-ed">' + (st.form ? spEditor(d, st) :
          '<div class="ed-empty"><div class="ed-empty-art" aria-hidden="true">' + ART.leaf({ fill: 'none', stroke: 'currentColor' }) + '</div><p class="ed-empty-t">Choose a special to edit it, or add tonight’s.</p><p>Set it to end with tonight’s service and it takes itself off the website at close.</p>' + btn('Add a special', 'newSpecial', { cls: 'btn-sm', icon: I.plus }) + '</div>') + '</div></div>';
    },
    changed: function (p) {
      var st = ui.specials; if (!st.form) return;
      var pv = $('#ed-prev'); if (pv) pv.innerHTML = spPreview(st.form);
      if (p === 'form.title') { var t = $('#ed-t'); if (t) t.textContent = st.form.title || (st.id === '__new' ? 'New special' : 'Untitled special'); }
    },
    saver: function () { var st = ui.specials; return st.form ? { dirty: isDirty(st), save: saveSpecial, what: st.form.title || 'the new special' } : null; }
  };

  /* =====================================================================
     12. availability (86): for an iPad at the pass. Every tap is live.
     ===================================================================== */
  function manualStatus(it) { return it.status === 'soldout' && it.until && J.now() >= new Date(it.until) ? 'available' : (it.status || 'available'); }
  function avCard(it, kind, Lv) {
    var s = J.itemStatus(it), eff = manualStatus(it), meta = kind === 'item' ? (it.cat === 'nigiri' && it.price2 != null ? cash(it.price) + ' / ' + cash(it.price2) : cash(it.price)) : drinkPriceTxt(it, Lv);
    return '<article class="av av--' + eff + '" aria-labelledby="av-' + esc(it.id) + '"><div class="av-h"><h3 class="av-n" id="av-' + esc(it.id) + '">' + esc(it.name) + '</h3><span class="av-p">' + meta + '</span></div>' +
      (eff !== 'available' || s === 'scheduled' || s === 'ended' ? '<p class="av-note">' + esc(avNote(it, s === 'scheduled' || s === 'ended' ? s : eff)) + '</p>' : '') +
      '<div class="av-seg" role="group" aria-labelledby="av-' + esc(it.id) + '">' + ['available', 'limited', 'soldout', 'hidden'].map(function (k) {
        return '<button type="button" class="avb avb-' + k + '" id="avb-' + esc(it.id) + '-' + k + '" data-act="setAvail" data-kind="' + kind + '" data-id="' + esc(it.id) + '" data-st="' + k + '" aria-pressed="' + (eff === k) + '"><span>' + AV[k][0] + '</span><small>' + AV[k][1] + '</small></button>';
      }).join('') + '</div></article>';
  }
  function avList(Lv, st) {
    var kitchen = st.tab === 'kitchen', list = kitchen ? Lv.items : Lv.drinks, key = kitchen ? 'cat' : 'sec', groups = kitchen ? Lv.categories : Lv.drinkSections;
    var q = (st.q || '').trim().toLowerCase(), hid = list.filter(function (x) { return x.hidden; }).length, out = '';
    groups.forEach(function (g) {
      if (st.cat !== 'all' && st.cat !== 'out' && st.cat !== g.id) return;
      var arr = list.filter(function (x) { return x[key] === g.id && !x.hidden && (!q || x.name.toLowerCase().indexOf(q) >= 0) && (st.cat !== 'out' || manualStatus(x) !== 'available'); }).sort(byOrder);
      if (!arr.length) return;
      out += '<section class="avg" aria-labelledby="avg-' + g.id + '"><h2 class="mcat-h" id="avg-' + g.id + '"><span>' + esc(g.name) + '</span>' + (g.jp ? '<span class="jp" lang="ja">' + esc(g.jp) + '</span>' : '') + '<span class="mcat-n">' + arr.length + '</span></h2>' +
        '<div class="av-grid">' + arr.map(function (it) { return avCard(it, kitchen ? 'item' : 'drink', Lv); }).join('') + '</div></section>';
    });
    if (!out) out = '<p class="empty">' + (q ? 'Nothing matches “' + esc(st.q) + '”. ' + btn('Clear search', 'clearQ', { cls: 'btn-sm btn-ghost' }) : 'Nothing to show.') + '</p>';
    if (hid) out += '<p class="fine">' + hid + (hid === 1 ? ' item is' : ' items are') + ' hidden in ' + (kitchen ? 'Menu Management' : 'Cocktails') + ' and not listed here. Dishes added since the last publish appear once they are published.</p>';
    return out;
  }
  V.availability = {
    render: function () {
      var st = ui.availability; st.tab = st.tab || 'kitchen'; st.cat = st.cat || 'all'; st.q = st.q || '';
      var Lv = J.live(), un = unavailable(Lv), kitchen = st.tab === 'kitchen', groups = kitchen ? Lv.categories : Lv.drinkSections;
      var names = un.slice(0, 4).map(function (u) { return u.it.name; });
      /* a filter for what is off right now on this side of the house; it falls back to All once everything is back */
      var unTab = un.filter(function (u) { return (u.kind === 'item') === kitchen; }).length;
      if (st.cat === 'out' && !unTab) st.cat = 'all';
      var h = head('Availability', 'For the pass. Every tap changes the website at once, no publishing needed. Sold out resets itself when the next service starts.', un.length ? btn('Reset all to available', 'avReset') : '');
      h += '<div class="avsum' + (un.length ? ' is-alert' : '') + '" role="status"><p>' + (un.length ? '<strong>' + plural(un.length, 'item') + ' unavailable.</strong> ' + esc(un.length > 4 ? names.join(', ') + ' and ' + (un.length - 4) + ' more' : listText(names)) + '.' : '<strong>Everything is available.</strong> Tap Sold out on anything that runs out tonight.') + '</p></div>';
      h += '<div class="tools avtools"><div class="seg2" role="group" aria-label="Kitchen or bar">' + [['kitchen', 'Kitchen'], ['bar', 'Bar']].map(function (t) {
        return '<button type="button" class="tog" data-act="avTab" data-tab="' + t[0] + '" aria-pressed="' + (st.tab === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div>' + searchBox(st, kitchen ? 'Search dishes' : 'Search drinks') + '<div class="filters" role="group" aria-label="Show">' +
        [['all', 'All']].concat(unTab ? [['out', 'Unavailable ' + unTab]] : [], groups.map(function (g) { return [g.id, g.name]; })).map(function (c) { return '<button type="button" class="tog" data-act="avCat" data-cat="' + c[0] + '" aria-pressed="' + (st.cat === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div></div>';
      return h + '<div id="av-list">' + avList(Lv, st) + '</div><p class="fine fine-toast">Online ordering runs on Toast. Item availability here does not change Toast; a real build would connect them.</p>';
    },
    changed: function (p) { if (p === 'q') $('#av-list').innerHTML = avList(J.live(), ui.availability); }
  };
  ACT.avTab = function (b) { var st = ui.availability; st.tab = b.dataset.tab; st.cat = 'all'; st.q = ''; render(); var t = $('[data-act="avTab"][data-tab="' + st.tab + '"]'); if (t) t.focus(); };
  ACT.avCat = function (b) { ui.availability.cat = b.dataset.cat; render(); var t = $('[data-act="avCat"][data-cat="' + b.dataset.cat + '"]'); if (t) t.focus(); };
  ACT.setAvail = function (b) {
    var kind = b.dataset.kind, id = b.dataset.id, stv = b.dataset.st, Lv = J.live(), it = kind === 'drink' ? J.findDrink(Lv, id) : J.findItem(Lv, id); if (!it) return;
    if (b.getAttribute('aria-pressed') === 'true') { announce(it.name + ': ' + AV[stv][0].toLowerCase() + ' already'); return; }
    var until = stv === 'soldout' ? J.nextServiceStart(Lv).toISOString() : null;
    var label = { available: it.name + ' available again', limited: it.name + ' marked limited', soldout: '86’d ' + it.name + ' for tonight', hidden: 'Hid ' + it.name + ' until further notice' }[stv];
    liveQuick(label, function (d) { var x = kind === 'drink' ? J.findDrink(d, id) : J.findItem(d, id); if (x) { x.status = stv; x.until = until; } });
    toast({ available: it.name + ' is available again.', limited: it.name + ' is marked limited.', soldout: it.name + ' is sold out tonight. Resets ' + (until ? shortWhen(until) : 'next service') + '.', hidden: it.name + ' is hidden from the website.' }[stv] + ' The website shows it now.');
  };
  ACT.avReset = function () {
    var un = unavailable(J.live()); if (!un.length) { toast('Everything is already available.'); return; }
    ask({ title: 'Make everything available?', body: '<p>' + esc(cap(plural(un.length, 'item'))) + ' go back on the website at once: ' + esc(listText(un.map(function (u) { return u.it.name; }))) + '.</p>', ok: 'Reset all to available' }).then(function (r) {
      if (!r) return;
      liveQuick('Reset all to available', function (d) { d.items.concat(d.drinks).forEach(function (x) { if (x.status && x.status !== 'available') { x.status = 'available'; x.until = null; } }); });
      toast('Everything is available again. The website shows it now.');
    });
  };

  /* =====================================================================
     13. hours & location
     ===================================================================== */
  var EX_TYPES = [['closed', 'Closed all day'], ['hours', 'Different hours'], ['early', 'Closing early']];
  function linkField(label, path, val, o) {
    o = o || {}; var id = fid(path);
    return '<div class="fld' + (o.cls ? ' ' + o.cls : '') + '"><label class="lbl" for="' + id + '">' + esc(label) + (o.opt ? ' <span class="opt">Optional</span>' : '') + '</label><div class="urlrow"><input type="url" id="' + id + '" data-f="' + path + '" value="' + esc(val || '') + '" inputmode="url" spellcheck="false" autocomplete="off" placeholder="https://"' +
      (o.hint ? ' aria-describedby="' + id + '-h"' : '') + '>' + btn('Test link', 'testLink', { cls: 'btn-sm', data: { path: path }, aria: 'Test the ' + label.toLowerCase(), icon: I.ext }) + '</div>' +
      (o.hint ? '<p class="hint" id="' + id + '-h">' + o.hint + '</p>' : '') + '<p class="err" id="' + id + '-e" hidden></p></div>';
  }
  function okUrl(v) { return /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(String(v || '').trim()); }
  ACT.testLink = function (b) {
    var v = String(getPath(ui[ui.view], b.dataset.path) || '').trim();
    if (!okUrl(v)) { showErr(fid(b.dataset.path), 'Enter a full web address starting with https://'); return; }
    window.open(v, '_blank', 'noopener');
  };
  function hoursBuild(d) {
    var r = d.restaurant;
    return { hours: clone(d.hours), exceptions: clone(d.exceptions || []), r: { address: clone(r.address), phone: r.phone, tel: r.tel, links: { maps: r.links.maps, apple: r.links.apple, facebook: r.links.facebook, review: r.links.review } } };
  }
  function hoursDoc(st) { var d = J.draft(); d.hours = clone(st.form.hours); d.exceptions = clone(st.form.exceptions); return d; }
  function exSummary(x) {
    if (!x.date) return 'Choose a date';
    var day = J.dLong(x.date);
    return x.type === 'closed' ? 'Closed all day, ' + day : x.type === 'early' ? 'Closing at ' + (x.close ? J.t12(x.close) : 'a set time') + ', ' + day : 'Open ' + (x.open && x.close ? J.range(x.open, x.close) : 'different hours') + ', ' + day;
  }
  function hoursCheck(st) {
    var d = hoursDoc(st), c = st.check, ymd = c.date || today(), hm = c.time || '18:00', s = J.status(d, J.chiDate(ymd, hm)), info = J.dayInfo(d, ymd);
    return '<div class="guest chkout"><p class="guest-k">What the website will say</p><p class="chkout-w">' + esc(J.dLong(ymd)) + ' at ' + esc(J.t12(hm)) + '</p>' +
      '<p class="chkout-t">' + esc(s.label) + '</p>' + (s.sub ? '<p class="chkout-s">' + esc(s.sub) + '</p>' : '') +
      '<p class="chkout-h">Hours that day: ' + esc(info.closed ? 'Closed' : J.range(info.open, info.close)) + (info.note ? '. ' + esc(info.note) : '') + '</p></div>';
  }
  function saveHours() {
    var st = ui.hours; if (!st.form) return false;
    var f = clone(st.form), i, x;
    for (i = 0; i < 7; i++) { x = f.hours[i]; if (x.closed) continue; if (!x.open || !x.close) return showErr(fid('form.hours.' + i + '.open'), 'Set opening and closing times for ' + J.DOW[x.dow] + '.'); if (x.open === x.close) return showErr(fid('form.hours.' + i + '.close'), J.DOW[x.dow] + ' opens and closes at the same time.'); }
    for (i = 0; i < f.exceptions.length; i++) {
      x = f.exceptions[i]; x.label = String(x.label || '').trim(); x.note = String(x.note || '').trim();
      if (!x.date) return showErr(fid('form.exceptions.' + i + '.date'), 'Choose a date for this change.');
      if (x.type === 'hours' && (!x.open || !x.close)) return showErr(fid('form.exceptions.' + i + '.open'), 'Set the hours for ' + J.dLong(x.date) + '.');
      if (x.type === 'early' && !x.close) return showErr(fid('form.exceptions.' + i + '.close'), 'Set the closing time for ' + J.dLong(x.date) + '.');
      if (x.type === 'closed') { x.open = ''; x.close = ''; } if (x.type === 'early') x.open = '';
    }
    ['maps', 'apple', 'facebook', 'review'].forEach(function (k) { f.r.links[k] = String(f.r.links[k] || '').trim(); });
    for (var k in f.r.links) if (f.r.links[k] && !okUrl(f.r.links[k])) return showErr(fid('form.r.links.' + k), 'Enter a full web address starting with https://');
    f.exceptions.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var d0 = J.draft(), what = !same(d0.exceptions || [], f.exceptions) && same(d0.hours, f.hours) ? 'Updated holiday and temporary hours' : !same(d0.hours, f.hours) ? 'Updated regular hours' : 'Updated address and links';
    draftEdit(what, function (d) {
      d.hours = f.hours; d.exceptions = f.exceptions;
      var r = d.restaurant; r.address = f.r.address; r.phone = f.r.phone; r.tel = f.r.tel; for (var k2 in f.r.links) r.links[k2] = f.r.links[k2];
    }, function () { st.form = null; });
    toast('Saved to draft'); return true;
  }
  ACT.saveHours = saveHours;
  function addException(x) {
    var st = ui.hours; st.form.exceptions.push(x); st.check = { date: x.date, time: x.type === 'early' ? '21:00' : '18:00' };
    render();
    var i = st.form.exceptions.length - 1, el = document.getElementById(fid('form.exceptions.' + i + '.date'));
    if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }
  }
  ACT.addHoliday = function () {
    var st = ui.hours, hd = nextHoliday(st.form.exceptions.map(function (x) { return x.date; }));
    addException({ id: J.uid('ex'), date: hd[0], type: 'closed', open: '', close: '', label: hd[1], note: '', announce: true });
    announce('Added a closure for ' + hd[1] + ', ' + J.dLong(hd[0]) + '. Save to keep it.');
  };
  ACT.addExHours = function () { var x = TPL.exception(); x.date = J.addDays(today(), 1); addException(x); };
  ACT.addExEarly = function () { var x = TPL.exception(); x.type = 'early'; x.open = ''; x.close = '21:00'; x.date = J.addDays(today(), 1); addException(x); };
  V.hours = {
    render: function () {
      var d = J.draft(), st = ui.hours; syncForm(st, function () { return hoursBuild(d); });
      var f = st.form, dirty = isDirty(st), r = f.r; st.check = st.check || { date: today(), time: '18:00' };
      var h = head('Hours & Location', 'Regular hours, holidays and one-off changes, the address and the map links. Check what the website will say on any date before you publish.', saveHead(dirty, 'saveHours'));
      var week = '<div class="week">' + f.hours.map(function (x, i) {
        var p = 'form.hours.' + i, day = J.DOW[x.dow];
        return '<div class="wk' + (x.closed ? ' is-closed' : '') + '"><span class="wk-d">' + day + '</span>' + chk('Open', p + '.closed', !x.closed, { cast: 'not', re: true, attrs: ' aria-label="Open on ' + day + '"' }) +
          (x.closed ? '<span class="wk-c">Closed all day</span>' : '<span class="wk-t">' + inp(day + ' opens', p + '.open', x.open, { type: 'time', srLabel: true, re: true }) + '<span class="wk-to" aria-hidden="true">to</span>' + inp(day + ' closes', p + '.close', x.close, { type: 'time', srLabel: true, re: true }) + '</span>') + '</div>';
      }).join('') + '</div>';
      var exs = f.exceptions.length ? '<ul class="cards">' + f.exceptions.map(function (x, i) {
        var p = 'form.exceptions.' + i, past = x.date && x.date < today();
        return '<li class="card ex' + (past ? ' is-past' : '') + '"><p class="ex-sum"><strong>' + esc(exSummary(x)) + '</strong>' + (past ? ' ' + tag('Past') : '') + '</p>' +
          '<div class="row2">' + inp('Date', p + '.date', x.date, { type: 'date', re: true }) + sel('Change', p + '.type', x.type, EX_TYPES, { re: true }) + '</div>' +
          (x.type === 'hours' ? '<div class="row2">' + inp('Opens', p + '.open', x.open, { type: 'time', re: true }) + inp('Closes', p + '.close', x.close, { type: 'time', re: true }) + '</div>' :
            x.type === 'early' ? '<div class="row2">' + inp('Closes at', p + '.close', x.close, { type: 'time', re: true }) + '</div>' : '') +
          '<div class="row2">' + inp('Label', p + '.label', x.label, { opt: true, ph: 'Christmas Day', hint: 'Shown to guests with the hours.' }) + inp('Note', p + '.note', x.note, { opt: true, ph: 'Back to regular hours the next day.' }) + '</div>' +
          '<div class="card-f">' + chk('Announce it on the website', p + '.announce', x.announce !== false, { sub: 'A line in the announcement bar from six days before' }) +
          btn('Remove', 'listDel', { cls: 'btn-sm btn-ghost btn-del', icon: I.trash, data: { path: 'form.exceptions', i: i } }) + '</div></li>';
      }).join('') + '</ul>' : '<p class="empty">No holidays or one-off changes. Regular hours apply every day.</p>';
      var L = panel('Regular hours', week, { sub: 'Times are Homewood time. A closing time after midnight carries into the next morning.' }) +
        panel('Holidays and one-off changes', '<div class="btns qbtns">' + btn('Close early tonight', 'closeEarly', { cls: 'btn-sm btn-ink', title: 'Goes live at once' }) + btn('Add holiday closure', 'addHoliday', { cls: 'btn-sm', icon: I.plus }) +
          btn('Add different hours', 'addExHours', { cls: 'btn-sm', icon: I.plus }) + btn('Add an early close', 'addExEarly', { cls: 'btn-sm', icon: I.plus }) + '</div><p class="hint">Close early tonight goes live at once. Everything else here waits for Save and Publish.</p>' + exs) +
        panel('Address and phone', inp('Street address', 'form.r.address.line1', r.address.line1) + '<div class="row3">' + inp('City', 'form.r.address.city', r.address.city) + inp('State', 'form.r.address.state', r.address.state) + inp('ZIP', 'form.r.address.zip', r.address.zip) + '</div>' +
          inp('Neighborhood', 'form.r.address.area', r.address.area, { opt: true }) + '<div class="row2">' + inp('Phone, as shown', 'form.r.phone', r.phone) + inp('Phone, for dialing', 'form.r.tel', r.tel, { type: 'tel', hint: 'With the country code, like +12058021440.' }) + '</div>') +
        panel('Map and social links', linkField('Google Maps', 'form.r.links.maps', r.links.maps) + linkField('Apple Maps', 'form.r.links.apple', r.links.apple) + linkField('Facebook', 'form.r.links.facebook', r.links.facebook) + linkField('Google reviews', 'form.r.links.review', r.links.review)) + saveFoot('saveHours');
      var R = panel('Check a date', '<div class="row2">' + inp('Date', 'check.date', st.check.date, { type: 'date' }) + inp('Time', 'check.time', st.check.time, { type: 'time' }) + '</div><div id="chk-out">' + hoursCheck(st) + '</div>', { sub: 'Uses the edits on this page, saved or not.' });
      return h + '<div class="side2"><div class="stack">' + L + '</div><aside class="side2-r" aria-label="Check a date">' + R + '</aside></div>';
    },
    changed: function () { var o = $('#chk-out'); if (o) o.innerHTML = hoursCheck(ui.hours); },
    saver: function () { var st = ui.hours; return st.form ? { dirty: isDirty(st), save: saveHours, what: 'hours and location' } : null; }
  };

  /* =====================================================================
     14. announcements
     ===================================================================== */
  var ANN_KINDS = [['holiday', 'Holiday hours'], ['weather', 'Weather closure'], ['dinner', 'Special dinner'], ['menu', 'New seasonal menu'], ['limited', 'Limited availability'], ['info', 'General']];
  var ANN_PH = { holiday: 'Closed Christmas Day', weather: 'Closed tonight for the weather', dinner: 'A sake dinner at the hand-roll bar', menu: 'The winter menu is here', limited: 'Bluefin is limited tonight', info: 'Reservations strongly recommended' };
  var PAGES = [['', 'No link'], ['reservations.html', 'Reservations'], ['menu.html', 'Menu'], ['drinks.html', 'Drinks'], ['happy-hour.html', 'Happy hour'], ['hand-roll-bar.html', 'Hand-roll bar'], ['experience.html', 'The experience'], ['story.html', 'Our story'], ['visit.html', 'Visit'], ['custom', 'Another web address']];
  function annState(x, at) { at = at || J.now(); if (!x.active) return 'off'; if (x.start && at < new Date(x.start)) return 'scheduled'; if (x.end && at >= new Date(x.end)) return 'ended'; return 'live'; }
  function annLoad(x) {
    var f = clone(x); f.link = f.link ? { label: f.link.label || '', href: f.link.href || '' } : { label: '', href: '' };
    var known = PAGES.some(function (p) { return p[0] && p[0] !== 'custom' && p[0] === f.link.href; });
    f.linkPick = !f.link.href ? '' : known ? f.link.href : 'custom'; f.linkUrl = known ? '' : f.link.href;
    f.startIn = isoToInput(f.start); f.endIn = isoToInput(f.end); return f;
  }
  function annBlank() { return annLoad({ id: '', kind: 'info', title: '', body: '', link: null, start: null, end: null, active: true, sample: false }); }
  function annFromForm(f) { var href = f.linkPick === 'custom' ? f.linkUrl : f.linkPick; return { title: f.title, body: f.body, link: href && f.link.label ? { label: f.link.label, href: href } : null }; }
  /* the public announcement bar: dark, a small vermilion mark, title, message, link */
  function annBar(x, narrow) {
    var l = x.link && x.link.label && x.link.href ? ' <span class="abar-l">' + esc(x.link.label) + '</span>' : '';
    return '<div class="abar' + (narrow ? ' abar-n' : '') + '"><span class="abar-m" aria-hidden="true"></span><p><strong>' + esc(x.title || 'Announcement title') + '</strong>' + (x.body ? ' <span>' + esc(x.body) + '</span>' : '') + l + '</p><span class="abar-x" aria-hidden="true">' + I.x + '</span></div>';
  }
  function annWhen(x, s) {
    if (s === 'off') return 'Turned off';
    if (s === 'scheduled') return 'Shows from ' + whenTxt(x.start) + (x.end ? ' until ' + whenTxt(x.end) : '');
    if (s === 'ended') return 'Ended ' + whenTxt(x.end);
    return x.end ? 'Showing until ' + whenTxt(x.end) : 'Showing until you turn it off';
  }
  var AN_TAG = { live: ['Live', 'green'], scheduled: ['Scheduled', 'gold'], ended: ['Ended', ''], off: ['Off', ''] };
  function annPrev(f) {
    var a = annFromForm(f), s = annState({ active: f.active, start: inputToIso(f.startIn), end: inputToIso(f.endIn) });
    return annBar(a) + '<p class="prev-l">On a phone</p><div class="phone">' + annBar(a, true) + '</div>' +
      '<p class="prev-note">' + (s === 'live' ? 'Shows as soon as you publish.' : s === 'scheduled' ? 'Scheduled. Shows from ' + esc(whenTxt(inputToIso(f.startIn))) + ' once published.' : s === 'ended' ? 'Its take-down time has passed, so guests will not see it.' : 'Turned off. Guests will not see it.') + '</p>';
  }
  function annEditor(d, st) {
    var f = st.form, isNew = st.id === '__new', dirty = isDirty(st), cur = isNew ? null : findIn(d.announcements, st.id), lv = isNew ? null : findIn(J.live().announcements, st.id);
    var h = '<section class="ed" aria-labelledby="ed-t">' + edHead(isNew ? 'New announcement' : (f.title || 'Untitled announcement'), isNew ? 'Not in the draft until you add it' : lv ? (same(lv, cur) ? 'Published' : 'Saved in the draft, not published yet') : 'New in the draft, not published yet', dirty, 'Back to announcements');
    h += '<div class="ed-prev"><p class="guest-k">Preview on the website</p><div id="ed-prev">' + annPrev(f) + '</div>' + (f.sample ? '<p class="hint">' + sampleTag(true) + ' Demo example.</p>' : '') + '</div><div class="ed-body">';
    h += grp('', sel('Kind', 'form.kind', f.kind, ANN_KINDS, { re: true, hint: 'For finding it later. Guests see the title and message.' }) +
      inp('Title', 'form.title', f.title, { req: true, ph: ANN_PH[f.kind] || '', attrs: ' maxlength="80"' }) + inp('Message', 'form.body', f.body, { type: 'textarea', rows: 2, opt: true, attrs: ' maxlength="180"', hint: 'One sentence reads best on a phone.' }));
    h += grp('Link', '<div class="row2">' + inp('Link text', 'form.link.label', f.link.label, { opt: true, ph: 'Reserve a table' }) + sel('Goes to', 'form.linkPick', f.linkPick, PAGES, { re: true }) + '</div>' +
      (f.linkPick === 'custom' ? inp('Web address', 'form.linkUrl', f.linkUrl, { type: 'url', ph: 'https://' }) : ''));
    h += grp('Schedule', '<div class="row2">' + inp('Show from', 'form.startIn', f.startIn, { type: 'datetime-local', opt: true, re: true, hint: 'Empty means as soon as it is published.' }) +
      inp('Take down at', 'form.endIn', f.endIn, { type: 'datetime-local', opt: true, re: true, hint: 'Empty means until you turn it off.' }) + '</div>' +
      chk('Active', 'form.active', f.active, { re: true, sub: 'Turn off to keep it here without showing it' }));
    return h + '</div>' + edFoot('saveAnn', isNew, dirty, isNew ? '' : 'removeAnn', 'Remove announcement') + '</section>';
  }
  function saveAnn() {
    var st = ui.announcements; if (!st.form) return false;
    var f = clone(st.form), isNew = st.id === '__new', newId = null;
    f.title = String(f.title || '').trim();
    if (!f.title) return showErr('f-form-title', 'Give the announcement a title.');
    var href = f.linkPick === 'custom' ? String(f.linkUrl || '').trim() : f.linkPick, label = String(f.link.label || '').trim();
    if (f.linkPick === 'custom' && !okUrl(href)) return showErr('f-form-linkUrl', 'Enter a full web address starting with https://');
    if (href && !label) return showErr('f-form-link-label', 'Add the link text guests will tap.');
    var start = inputToIso(f.startIn), end = inputToIso(f.endIn), body = String(f.body || '').trim();
    if (start && end && new Date(end) <= new Date(start)) return showErr('f-form-endIn', 'It would come down before it shows. Pick a later time.');
    var cur = isNew ? null : findIn(J.draft().announcements, st.id);
    var out = { id: st.id, kind: f.kind, title: f.title, body: body, link: href ? { label: label, href: href } : null, start: start, end: end, active: !!f.active, sample: !!(cur && cur.sample && cur.title === f.title && cur.body === body) };
    draftEdit(isNew ? 'Added announcement: ' + f.title : 'Edited announcement: ' + f.title, function (d) {
      if (isNew) { out.id = newId = uniqueId(d.announcements, 'an-' + J.slug(f.title)); d.announcements.push(out); }
      else for (var i = 0; i < d.announcements.length; i++) if (d.announcements[i].id === st.id) d.announcements[i] = out;
    }, function () { if (isNew) st.id = newId; st.form = null; });
    toast(isNew ? 'Announcement added to the draft. Publish to show it.' : 'Saved to draft');
    return true;
  }
  ACT.saveAnn = saveAnn;
  ACT.newAnn = function () { openEditor('announcements', '__new'); };
  ACT.editAnn = function (b) { openEditor('announcements', b.dataset.id); };
  ACT.removeAnn = function () {
    var st = ui.announcements, f = st.form, id = st.id; if (!f || id === '__new') return;
    ask({ title: 'Remove this announcement?', body: '<p>“' + esc(f.title) + '” comes off the website when you next publish. Undo brings it back.</p>', ok: 'Remove announcement', danger: true }).then(function (r) {
      if (!r) return;
      draftEdit('Removed announcement: ' + f.title, function (d) { d.announcements = d.announcements.filter(function (x) { return x.id !== id; }); }, function () { st.id = null; st.form = null; });
      toast('Announcement removed from the draft');
    });
  };
  V.announcements = {
    enter: function (o) { if (o.add) { ui.announcements.id = '__new'; ui.announcements.form = null; } },
    render: function () {
      var d = J.draft(), st = ui.announcements, Lv = J.live(), t = today();
      syncEditor(st, d.announcements, annBlank, annLoad);
      var rank = { live: 0, scheduled: 1, off: 2, ended: 3 };
      var anns = d.announcements.slice().sort(function (a, b) { return rank[annState(a)] - rank[annState(b)]; });
      var list = anns.length ? '<ul class="ans">' + anns.map(function (a) {
        var s = annState(a), lv = findIn(Lv.announcements, a.id), k = AN_TAG[s], kind = (ANN_KINDS.filter(function (x) { return x[0] === a.kind; })[0] || [0, 'General'])[1];
        return '<li class="an' + (st.id === a.id ? ' is-on' : '') + '"><div class="an-top">' + tag(k[0], k[1]) + '<span class="an-k">' + esc(kind) + '</span>' + sampleTag(a.sample) + (!lv ? tag('Not published', 'outline') : !same(lv, a) ? tag('Unpublished edits', 'outline') : '') + '</div>' +
          annBar(a) + '<div class="an-f"><span class="an-w">' + esc(annWhen(a, s)) + '</span>' + btn('Edit', 'editAnn', { cls: 'btn-sm', data: { id: a.id }, aria: 'Edit ' + a.title, id: 'row-' + a.id }) + '</div></li>';
      }).join('') + '</ul>' : '<p class="empty">No announcements yet.</p>';
      var autos = (d.exceptions || []).filter(function (x) { return x.announce !== false && x.date >= t; });
      var autoH = autos.length ? '<section class="spg"><h2 class="mcat-h"><span>From Hours & Location</span><span class="mcat-n">' + autos.length + '</span></h2><ul class="ans">' + autos.map(function (x) {
        var at = J.chiDate(x.date, '12:00'), a = J.activeAnnouncements(d, at).filter(function (y) { return y.id === 'ex-' + x.id; })[0] || { title: exSummary(x) };
        var from = J.addDays(x.date, -6);
        return '<li class="an an-auto"><div class="an-top">' + tag('Automatic', 'gold') + '<span class="an-k">' + esc(exSummary(x)) + '</span></div>' + annBar(a) +
          '<div class="an-f"><span class="an-w">Shows from ' + esc(from <= t ? 'now' : J.dShort(from)) + ' through ' + esc(J.dShort(x.date)) + '</span><a class="btn btn-sm" href="#hours">Edit in Hours & Location</a></div></li>';
      }).join('') + '</ul></section>' : '';
      return head('Announcements', 'The bar across the top of every page: holiday hours, weather, a special dinner. Preview it at full width and on a phone before you publish.', btn('Add an announcement', 'newAnn', { cls: 'btn-ink', icon: I.plus })) +
        '<div class="split' + (st.form ? ' has-ed' : '') + '"><div class="split-list"><section class="spg"><h2 class="mcat-h"><span>Announcements</span><span class="mcat-n">' + anns.length + '</span></h2>' + list + '</section>' + autoH + '</div>' +
        '<div class="split-ed">' + (st.form ? annEditor(d, st) : '<div class="ed-empty"><p class="ed-empty-t">Choose an announcement to edit it, or add one.</p><p>Holiday closures you add in Hours & Location announce themselves; they are listed here too.</p>' + btn('Add an announcement', 'newAnn', { cls: 'btn-sm', icon: I.plus }) + '</div>') + '</div></div>';
    },
    changed: function (p) {
      var st = ui.announcements; if (!st.form) return;
      var pv = $('#ed-prev'); if (pv) pv.innerHTML = annPrev(st.form);
      if (p === 'form.title') { var t = $('#ed-t'); if (t) t.textContent = st.form.title || (st.id === '__new' ? 'New announcement' : 'Untitled announcement'); }
    },
    saver: function () { var st = ui.announcements; return st.form ? { dirty: isDirty(st), save: saveAnn, what: st.form.title || 'the new announcement' } : null; }
  };

  /* =====================================================================
     15. reservations & ordering, gallery, website content
     ===================================================================== */
  function ridFrom(url) { var m = /[?&](?:restref|rid)=(\d+)/i.exec(url || ''); return m ? m[1] : ''; }
  function ridLine(f) {
    var r = ridFrom(f.reserve), id = String(f.openTableRid || '').trim();
    if (!r) return tag('Check', 'amber') + '<span>The link has no restaurant number in it. Test it before you publish.</span>';
    if (id !== r) return tag('Check', 'amber') + '<span>The link points to restaurant ' + esc(r) + ', but the ID field says ' + esc(id || 'nothing') + '.</span>';
    return tag('Matches', 'green') + '<span>The link and the ID both point to OpenTable restaurant ' + esc(r) + '.</span>';
  }
  function saveLinks() {
    var st = ui.reservations; if (!st.form) return false;
    var f = clone(st.form); f.reserve = String(f.reserve || '').trim(); f.order = String(f.order || '').trim(); f.openTableRid = String(f.openTableRid || '').trim();
    if (!okUrl(f.reserve)) return showErr('f-form-reserve', 'Enter the full OpenTable link, starting with https://');
    if (!okUrl(f.order)) return showErr('f-form-order', 'Enter the full Toast link, starting with https://');
    draftEdit('Updated reservation and ordering links', function (d) { var l = d.restaurant.links; l.reserve = f.reserve; l.openTableRid = f.openTableRid; l.order = f.order; }, function () { st.form = null; });
    toast('Saved to draft'); return true;
  }
  ACT.saveLinks = saveLinks;
  V.reservations = {
    render: function () {
      var d = J.draft(), st = ui.reservations;
      syncForm(st, function () { var l = d.restaurant.links; return { reserve: l.reserve, openTableRid: l.openTableRid, order: l.order }; });
      var f = st.form, dirty = isDirty(st);
      return head('Reservations & Ordering', 'Where the website sends guests to book a table or order food. Bookings and orders stay with OpenTable and Toast.', saveHead(dirty, 'saveLinks')) +
        '<div class="cols">' + panel('Reservations on OpenTable', '<p class="prose">Reservations are taken on OpenTable. This link sends guests there. The website’s Reservations page opens it with the guest’s date, time and party size; the website itself never sees or stores a booking.</p>' +
          linkField('OpenTable booking link', 'form.reserve', f.reserve) + inp('OpenTable restaurant ID', 'form.openTableRid', f.openTableRid, { hint: 'OpenTable’s number for Jinsei, the restRef in the link.', attrs: ' inputmode="numeric"' }) +
          '<p class="ridcheck" id="ridcheck">' + ridLine(f) + '</p><p class="fine">The website shows this policy beside it: “' + esc(d.restaurant.policies.reservations) + '” Edit it in Website Content.</p>') +
        panel('Online ordering on Toast', '<p class="prose">Every Order Online button on the website opens this link.</p>' +
          linkField('Toast ordering link', 'form.order', f.order) + '<p class="note">Online ordering runs on Toast. Item availability here does not change Toast; a real build would connect them. Until then, 86 a dish in Toast as well as here.</p>' +
          '<p class="fine">For orders by phone the website shows ' + esc(d.restaurant.phone) + '. Change the number in Hours & Location.</p>') + '</div>' + saveFoot('saveLinks');
    },
    changed: function () { var r = $('#ridcheck'); if (r) r.innerHTML = ridLine(ui.reservations.form); },
    saver: function () { var st = ui.reservations; return st.form ? { dirty: isDirty(st), save: saveLinks, what: 'the reservation and ordering links' } : null; }
  };

  /* ---- gallery ---- */
  function photoRows(path, arr, withGroup, what) {
    if (!arr.length) return '<p class="empty">No photos yet.</p>';
    return '<ol class="grows" data-dnd="' + path + '">' + arr.map(function (g, i) {
      var p = g.photo ? J.photo(g.photo, 560) : null, name = g.caption || (p ? p.alt : what + ' ' + (i + 1));
      return '<li class="grow" data-row="' + i + '"><span class="grip" title="Drag to reorder" aria-hidden="true">' + I.grip + '</span>' +
        '<button type="button" class="gthumb" data-act="pickPhoto" data-path="' + path + '.' + i + '.photo" aria-label="Change the photo for ' + esc(name) + '">' + (p ? '<img src="' + esc(p.src) + '" alt="" loading="lazy" decoding="async">' : '<span>Choose</span>') + '</button>' +
        '<div class="gfields">' + inp('Caption for ' + what + ' ' + (i + 1), path + '.' + i + '.caption', g.caption, { srLabel: true, ph: 'Caption' }) +
        (withGroup ? inp('Group for ' + what + ' ' + (i + 1), path + '.' + i + '.group', g.group, { srLabel: true, ph: 'Group', list: 'groups', cls: 'fld-group' }) : '') +
        (p ? '<p class="gcr">' + kindTag(p.kind) + '<span>' + esc(p.credit) + '</span></p>' : '') + '</div>' +
        '<div class="gact">' + moveBtns(path, i, arr.length, name) + ibtn(I.trash, 'listDel', 'Remove ' + name, { path: path, i: i }) + '</div></li>';
    }).join('') + '</ol>';
  }
  function saveGallery() {
    var st = ui.gallery; if (!st.form) return false;
    var f = clone(st.form);
    f.gallery = f.gallery.filter(function (g) { return g.photo; }).map(function (g) { return { photo: g.photo, caption: String(g.caption || '').trim(), group: String(g.group || '').trim() || 'Room' }; });
    f.instagram = f.instagram.filter(function (g) { return g.photo; }).map(function (g) { return { photo: g.photo, caption: String(g.caption || '').trim() }; });
    f.ig = String(f.ig || '').trim(); f.handle = String(f.handle || '').trim();
    if (f.ig && !okUrl(f.ig)) return showErr('f-form-ig', 'Enter the full Instagram link, starting with https://');
    if (f.handle && f.handle.charAt(0) !== '@') f.handle = '@' + f.handle;
    draftEdit('Updated the gallery and Instagram strip', function (d) { d.content.gallery = f.gallery; d.content.instagram = f.instagram; d.restaurant.links.instagram = f.ig; d.restaurant.links.instagramHandle = f.handle; }, function () { st.form = null; });
    toast('Saved to draft'); return true;
  }
  ACT.saveGallery = saveGallery;
  ACT.libKind = function (b) { ui.gallery.lib = b.dataset.kind; render(); var t = $('[data-act="libKind"][data-kind="' + b.dataset.kind + '"]'); if (t) t.focus(); };
  ACT.removeUpload = function (b) {
    var k = b.dataset.key, uses = photoUses(J.draft(), k), luses = photoUses(J.live(), k);
    ask({ title: 'Remove this photo?', body: '<p>' + (uses || luses ? 'It is used in ' + plural(Math.max(uses, luses), 'place') + ' on the website. Those spots will show no photo.' : 'It is not used anywhere on the website.') + ' Removing an upload cannot be undone.</p>', ok: 'Remove photo', danger: true }).then(function (r) {
      if (!r) return; muted = true; try { J.removeUpload(k); } finally { muted = false; } render(); toast('Photo removed from the library');
    });
  };
  V.gallery = {
    render: function () {
      var d = J.draft(), st = ui.gallery; st.lib = st.lib || 'all';
      syncForm(st, function () { var c = d.content, l = d.restaurant.links; return { gallery: clone(c.gallery), instagram: clone(c.instagram), handle: l.instagramHandle || '', ig: l.instagram || '' }; });
      var f = st.form, dirty = isDirty(st);
      var groups = []; f.gallery.map(function (g) { return g.group; }).concat(['Room', 'Kitchen', 'Bar', 'Hand rolls']).forEach(function (g) { if (g && groups.indexOf(g) < 0) groups.push(g); });
      var all = J.photoKeys().map(function (k) { return J.photo(k, 560); }).filter(Boolean), counts = { all: all.length, jinsei: 0, stock: 0, upload: 0 };
      all.forEach(function (p) { counts[p.kind] = (counts[p.kind] || 0) + 1; });
      var lib = all.filter(function (p) { return st.lib === 'all' || p.kind === st.lib; });
      var h = head('Gallery', 'The gallery page, the Instagram strip, and every photo the website can use.', saveHead(dirty, 'saveGallery'));
      h += '<datalist id="groups">' + groups.map(function (g) { return '<option value="' + esc(g) + '">'; }).join('') + '</datalist>';
      h += panel('Gallery page', photoRows('form.gallery', f.gallery, true, 'gallery photo') + '<div class="btns">' + btn('Add from the library', 'pickPhoto', { cls: 'btn-sm', icon: I.plus, data: { path: 'form.gallery', tpl: 'gallery', title: 'Add a photo to the gallery' } }) + uploadBtn('form.gallery', 'Upload a photo', 'btn-sm', 'gallery') + '</div>',
        { sub: plural(f.gallery.length, 'photo') + ', in this order. The group sorts each photo into a set such as Room or Bar.' });
      h += panel('Instagram strip', '<div class="row2">' + inp('Instagram handle', 'form.handle', f.handle, { ph: '@jinseibhm' }) + linkField('Instagram profile', 'form.ig', f.ig) + '</div>' +
        '<p class="note">These photos are picked here. The demo does not connect to Instagram; a real build could pull in the latest posts.</p>' + photoRows('form.instagram', f.instagram, false, 'Instagram photo') +
        '<div class="btns">' + btn('Add from the library', 'pickPhoto', { cls: 'btn-sm', icon: I.plus, data: { path: 'form.instagram', tpl: 'insta', title: 'Add a photo to the Instagram strip' } }) + uploadBtn('form.instagram', 'Upload a photo', 'btn-sm', 'insta') + '</div>');
      h += saveFoot('saveGallery');
      h += panel('Photo library', '<div class="libbar"><div class="filters" role="group" aria-label="Show">' + [['all', 'All'], ['jinsei', 'Jinsei photos'], ['stock', 'Stock stand-ins'], ['upload', 'Uploads']].map(function (k) {
        return '<button type="button" class="tog" data-act="libKind" data-kind="' + k[0] + '" aria-pressed="' + (st.lib === k[0]) + '">' + k[1] + ' <span class="tog-n">' + (counts[k[0]] || 0) + '</span></button>';
      }).join('') + '</div>' + uploadBtn('library', 'Upload a photo', 'btn-sm') + '</div>' +
        (lib.length ? '<ul class="lib">' + lib.map(function (p) {
          var uses = photoUses(d, p.key);
          return '<li class="lib-i"><div class="lib-m"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async"></div><div class="lib-b">' + kindTag(p.kind) +
            '<p class="lib-cr">' + esc(p.credit) + '</p><p class="lib-u">' + (uses ? 'Used in ' + plural(uses, 'place') : 'Not used yet') + '</p>' +
            (p.kind === 'upload' ? btn('Remove', 'removeUpload', { cls: 'btn-sm btn-ghost btn-del', data: { key: p.key }, aria: 'Remove the uploaded photo ' + p.alt }) : '') + '</div></li>';
        }).join('') + '</ul>' : '<p class="empty">' + (st.lib === 'upload' ? 'No uploads yet. Photos you upload anywhere in the dashboard land here.' : 'No photos here.') + '</p>'),
        { sub: 'Jinsei photos come from the restaurant. Stock stand-ins hold a place until Jinsei shoots its own; swap them out before launch.' });
      return h;
    },
    saver: function () { var st = ui.gallery; return st.form ? { dirty: isDirty(st), save: saveGallery, what: 'the gallery' } : null; }
  };

  /* ---- website content ---- */
  function heroPrev(f) {
    var s = f.hero.slides[0], p = s && s.photo ? J.photo(s.photo, 960) : null;
    return '<div class="guest herop"><p class="guest-k">Preview of the home page</p><div class="herop-m">' + (p ? '<img src="' + esc(p.src) + '" alt="" style="object-position:' + p.focal[0] + '% ' + p.focal[1] + '%">' : '') +
      '<div class="herop-t"><p class="herop-h">' + esc(f.hero.headline || 'Headline') + '</p><p class="herop-s">' + esc(f.hero.sub) + '</p></div>' + (s && s.caption ? '<p class="herop-c">' + esc(s.caption) + '</p>' : '') + '</div>' +
      '<div class="herop-r"><p class="herop-rt">' + esc(f.returnTitle[0] || '') + '<br>' + esc(f.returnTitle[1] || '') + '</p><p class="herop-rb">' + esc(f.returnBody) + '</p></div></div>';
  }
  function saveContent() {
    var st = ui.content; if (!st.form) return false;
    var f = clone(st.form);
    f.hero.headline = String(f.hero.headline || '').trim();
    if (!f.hero.headline) return showErr('f-form-hero-headline', 'The home page needs a headline.');
    f.hero.slides = f.hero.slides.filter(function (s) { return s.photo; });
    if (!f.hero.slides.length) return showErr('f-form-hero-headline', 'Add at least one slide.');
    draftEdit('Updated website content', function (d) {
      var c = d.content; c.hero = f.hero; c.signature = f.signature; c.returnTitle = f.returnTitle; c.returnBody = f.returnBody; c.storyIntro = f.storyIntro;
      d.restaurant.policies = f.policies;
    }, function () { st.form = null; });
    toast('Saved to draft'); return true;
  }
  ACT.saveContent = saveContent;
  ACT.sigAdd = function () {
    var st = ui.content, id = st.sigAdd;
    if (!id) return showErr('f-sigAdd', 'Choose a dish to add.');
    if (st.form.signature.indexOf(id) < 0) st.form.signature.push(id);
    st.sigAdd = ''; render(); announce('Added. Save to keep it.');
  };
  V.content = {
    render: function () {
      var d = J.draft(), st = ui.content;
      syncForm(st, function () { var c = d.content; return { hero: clone(c.hero), signature: clone(c.signature), returnTitle: clone(c.returnTitle), returnBody: c.returnBody, storyIntro: c.storyIntro, policies: clone(d.restaurant.policies) }; });
      var f = st.form, dirty = isDirty(st);
      var h = head('Website Content', 'The words and pictures outside the menu: the home page, the story and the house policies.', saveHead(dirty, 'saveContent'));
      var L = panel('Home page', inp('Headline', 'form.hero.headline', f.hero.headline, { req: true }) + inp('Subline', 'form.hero.sub', f.hero.sub) +
        '<h3 class="grp-h">Slides</h3>' + photoRows('form.hero.slides', f.hero.slides, false, 'slide') +
        '<div class="btns">' + btn('Add a slide', 'pickPhoto', { cls: 'btn-sm', icon: I.plus, data: { path: 'form.hero.slides', tpl: 'slide', title: 'Add a slide' } }) + uploadBtn('form.hero.slides', 'Upload a slide', 'btn-sm', 'slide') + '</div>');
      L += panel('Signature dishes', (f.signature.length ? '<ol class="grows sigs" data-dnd="form.signature">' + f.signature.map(function (id, i) {
        var it = J.findItem(d, id), name = it ? it.name : 'A removed dish';
        return '<li class="grow sig" data-row="' + i + '"><span class="grip" title="Drag to reorder" aria-hidden="true">' + I.grip + '</span>' + (it ? thumbBox(it) : '<span class="thumb"></span>') +
          '<span class="sig-t"><strong>' + esc(name) + '</strong><span>' + (it ? esc(catOf(d, it.cat).name) + ', ' + cash(it.price) : 'No longer on the menu. Remove it.') + '</span></span>' +
          '<span class="gact">' + moveBtns('form.signature', i, f.signature.length, name) + ibtn(I.x, 'listDel', 'Remove ' + name + ' from signature dishes', { path: 'form.signature', i: i }) + '</span></li>';
      }).join('') + '</ol>' : '<p class="empty">No signature dishes chosen.</p>') +
        '<div class="addrow">' + sel('Add a dish', 'sigAdd', st.sigAdd || '', [['', 'Choose a dish']].concat(d.items.filter(function (it) { return f.signature.indexOf(it.id) < 0; }).sort(byOrder).map(function (it) { return [it.id, it.name + ' (' + catOf(d, it.cat).name + ')']; }))) + btn('Add', 'sigAdd', { cls: 'btn-sm' }) + '</div>',
        { sub: 'The dishes the home page leads with, in this order.' });
      L += panel('Story', '<div class="row2">' + inp('Title, first line', 'form.returnTitle.0', f.returnTitle[0]) + inp('Title, second line', 'form.returnTitle.1', f.returnTitle[1]) + '</div>' +
        inp('The return', 'form.returnBody', f.returnBody, { type: 'textarea', rows: 5 }) + inp('Story page introduction', 'form.storyIntro', f.storyIntro, { type: 'textarea', rows: 3 }));
      L += panel('Policies', inp('Reservations', 'form.policies.reservations', f.policies.reservations, { type: 'textarea', rows: 2 }) + inp('Large parties', 'form.policies.gratuity', f.policies.gratuity, { type: 'textarea', rows: 2 }) +
        inp('Raw food advisory', 'form.policies.raw', f.policies.raw, { type: 'textarea', rows: 4 }) + inp('Short raw-food note on the menu', 'form.policies.rawShort', f.policies.rawShort, { type: 'textarea', rows: 2 }));
      return h + '<div class="side2"><div class="stack">' + L + saveFoot('saveContent') + '</div><aside class="side2-r" aria-label="Preview"><div id="hero-prev">' + heroPrev(f) + '</div></aside></div>';
    },
    changed: function () { var p = $('#hero-prev'); if (p) p.innerHTML = heroPrev(ui.content.form); },
    saver: function () { var st = ui.content; return st.form ? { dirty: isDirty(st), save: saveContent, what: 'the website content' } : null; }
  };

  /* =====================================================================
     16. settings, then boot
     ===================================================================== */
  function storageUsed() {
    var n = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('jinsei.') === 0) n += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) {}
    return n;
  }
  function fmtBytes(b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; }
  ACT.clockCustom = function () {
    var st = ui.settings;
    if (!st.cd) return showErr('f-cd', 'Choose a date.');
    if (!st.ct) return showErr('f-ct', 'Choose a time.');
    J.setClock(st.cd, st.ct); toast('Demo clock set to ' + J.dShort(st.cd) + ', ' + J.t12(st.ct));
  };
  ACT.exportJson = function () {
    var blob = new Blob([JSON.stringify(J.draft(), null, 2)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'jinsei-draft-' + today() + '.json'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    toast('Draft downloaded as a JSON file');
  };
  function handleImport(el) {
    var file = el.files && el.files[0]; if (!file) return;
    var rd = new FileReader();
    rd.onload = function () {
      el.value = '';
      var doc; try { doc = JSON.parse(rd.result); } catch (e) { toast('That file is not valid JSON.', 'warn'); return; }
      if (!doc || doc.v !== 1 || !Array.isArray(doc.items) || !Array.isArray(doc.hours) || doc.hours.length !== 7 || !doc.restaurant || !doc.happyHour) { toast('That file is not a Jinsei Management export.', 'warn'); return; }
      var seed = window.JINSEI_SEED.seed(); Object.keys(seed).forEach(function (k) { if (doc[k] == null) doc[k] = seed[k]; });
      ask({ title: 'Replace the draft with this file?', body: '<p>' + esc(file.name) + ' holds ' + plural(doc.items.length, 'dish', 'dishes') + ' and ' + plural(doc.drinks.length, 'drink') + '. Nothing goes live until you publish, and Undo brings the old draft back.</p>', ok: 'Replace the draft' }).then(function (r) {
        if (!r) return;
        Object.keys(TITLES).forEach(function (k) { ui[k].form = null; ui[k].id = null; });
        draftEdit('Imported ' + file.name, function () { return doc; });
        toast('Draft replaced from ' + file.name);
      });
    };
    rd.onerror = function () { el.value = ''; toast('That file could not be read.', 'warn'); };
    rd.readAsText(file);
  }
  ACT.resetDemo = function () {
    ask({ title: 'Reset the demo data?', body: '<p>Every change, upload and history entry in this browser is cleared, and the website goes back to the starting menu. This cannot be undone.</p>', ok: 'Reset demo data', danger: true }).then(function (r) {
      if (!r) return;
      Object.keys(TITLES).forEach(function (k) { ui[k] = {}; });
      muted = true; try { J.reset(); } finally { muted = false; }
      render(); toast('Demo data reset');
    });
  };
  V.settings = {
    render: function () {
      var st = ui.settings, c = J.chi(J.now()), df = J.diff(), used = storageUsed(), pct = Math.min(100, used / (5 * 1048576) * 100);
      st.cd = st.cd || c.ymd; st.ct = st.ct || c.hm;
      var how = '<div class="prose"><p>Everything you do here is saved in this browser only. Nothing is sent to Jinsei’s systems, to Toast, to OpenTable or to Instagram, and nobody else sees your edits.</p>' +
        '<h3>Draft and live</h3><p>The draft is what you edit. The live copy is what guests see. Save puts your edits into the draft; Publish copies the draft to the website. Preview opens the website showing the draft, with a ribbon so you know.</p>' +
        '<h3>What goes live at once</h3><p>The availability screen, the portion counts on specials and Close early tonight skip the draft, because they matter during service.</p>' +
        '<h3>What a real build adds</h3><ul><li>A database, so every phone, tablet and computer sees the same menu and the website updates for every guest.</li><li>Secure sign-in for each person on the team, with owner, manager and pass roles.</li>' +
        '<li>A Toast connection, so an 86 here also stops online orders and prices stay in step.</li><li>OpenTable stays as it is; the website keeps linking to it.</li><li>Photo storage on a server, with resizing for every screen.</li><li>A full history of who changed what, and when.</li></ul></div>';
      return head('Settings', 'The demo clock, your data, and how this demo works.') + '<div class="cols"><div class="stack">' +
        panel('Demo clock', '<p class="prose">Move the clock to see the dashboard and the website at any moment: First Call, Last Call, closing time, tomorrow. It applies to this browser tab only.</p>' +
          '<p class="clocknow">' + (J.clockPinned() ? tag('Demo clock', 'gold') : tag('Real time', 'green')) + '<span>' + esc(J.dLong(c.ymd)) + ', <span data-clock>' + J.t12(c.hm) + '</span> in Homewood</span></p>' +
          '<div class="row2">' + inp('Date', 'cd', st.cd, { type: 'date' }) + inp('Time', 'ct', st.ct, { type: 'time' }) + '</div><div class="btns">' + btn('Set the clock', 'clockCustom', { cls: 'btn-sm btn-ink' }) +
          (J.clockPinned() ? btn('Back to real time', 'clockReal', { cls: 'btn-sm' }) : '') + '</div><div class="btns">' + clockPresets() + '</div>') +
        panel('Publishing', '<p class="prose">' + (df.length ? esc(cap(plural(df.length, 'part'))) + ' of the draft differ from the website: ' + esc(listText(df.map(function (x) { return x.name; }))) + '.' : 'The draft matches the website.') + '</p>' +
          '<div class="btns">' + btn('Publish changes', 'publish', { cls: 'btn-sm btn-primary', disabled: !df.length }) + btn('Discard unpublished changes', 'discard', { cls: 'btn-sm', disabled: !df.length }) + '</div>') +
        panel('Your data', '<p class="prose">Download the draft as a file to keep a copy, or load one back in. Loading replaces the draft only; nothing goes live until you publish.</p>' +
          '<div class="btns">' + btn('Export JSON', 'exportJson', { cls: 'btn-sm' }) + '<span class="btn btn-sm upl">' + I.upload + '<span aria-hidden="true">Import JSON</span><input type="file" id="imp" accept="application/json,.json" data-import="1" aria-label="Import JSON"></span></div>' +
          '<div class="meter"><p class="lbl" id="meter-l">Storage used in this browser</p><div class="meter-b" role="meter" aria-labelledby="meter-l" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '" aria-valuetext="' + fmtBytes(used) + ' of about 5 MB"><span style="width:' + Math.max(1, pct).toFixed(1) + '%"></span></div>' +
          '<p class="hint">' + fmtBytes(used) + ' of about 5 MB. Uploaded photos take the most room.</p></div>') +
        panel('Reset demo data', '<p class="prose">Puts every dish, price, hour and photo back the way the demo started, and clears uploads and history in this browser.</p>' + btn('Reset demo data', 'resetDemo', { cls: 'btn-sm btn-danger' })) +
        '</div><div class="stack">' + panel('How this demo works', how) + '</div></div>';
    }
  };

  /* ---- boot ---- */
  $('#side-logo').innerHTML = ART.logo({ ink: 'var(--washi)', label: false });
  $('#mbar-logo').innerHTML = ART.logo({ ink: 'var(--washi)', label: false });
  setDrawer(false);
  /* sticky editors and previews sit just under the top bar, whose height changes as it wraps */
  (function () {
    var top = $('#top'), root = document.documentElement, wide = window.matchMedia('(min-width: 700px)');
    function fit() { if (wide.matches) root.style.setProperty('--top-h', Math.round(top.getBoundingClientRect().height) + 'px'); else root.style.removeProperty('--top-h'); }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(top); else window.addEventListener('resize', fit);
    fit();
  })();
  lastKey = liveKey();
  route();
})();
