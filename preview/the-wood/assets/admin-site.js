/* THE WOOD concept — website sections of the owner dashboard.
   Loaded by BOTH dashboards (Essential and Commerce). Every read and write goes through
   ctx, so each dashboard only touches its own copy of the site.

   Sections (group "Website"):
     overview (Essential only), homepage, featured (Essential only), gallery, events,
     business, inquiries, social

   Deep links used by the Overview shortcuts (the kit ignores everything after "?"):
     #/homepage?focus=headline   #/featured?add=1        #/events?new=announcement
     #/gallery?focus=upload      #/business?focus=hours  #/inquiries?open=<id>
*/
(function () {
  'use strict';
  var W = window.Wood, A = window.WoodAdmin;
  if (!W || !A) return;
  var ui = A.ui, E = W.esc;
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var STATUS = [['new', 'New'], ['contacted', 'Contacted'], ['resolved', 'Resolved']];
  var TYPE_SHORT = { 'General question': 'General', 'Merchandise availability': 'Merchandise', 'Selling or trading vintage clothing': 'Sell or trade', 'Collaboration opportunity': 'Collaboration', 'Event inquiry': 'Events', 'Other': 'Other' };
  var STREET_PLACEHOLDER = 'street address goes here';

  /* ------------------------------------------------------------------ */
  /* Styles for this file only (prefix as-)                              */
  /* ------------------------------------------------------------------ */
  var CSS = [
    '.as-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}',
    '.as-form{display:grid;gap:14px;min-width:0;position:relative}',
    /* keeps visually hidden labels inside the scrolling table instead of widening the page */
    '.as-page .tbl-wrap{position:relative}',
    '.as-up{position:relative;cursor:pointer}',
    '.as-up:focus-within{outline:3px solid var(--red);outline-offset:3px}',
    '.as-up.is-busy{opacity:.6;pointer-events:none}',
    '.as-muted{color:var(--smoke)}',
    '.as-page .chip,.as-form .chip,.as-page .ib,.as-form .ib{min-height:44px}',
    '.as-page .ib{min-width:44px}',
    '.as-hintline{font-size:.9rem;color:var(--smoke)}',
    '.as-tools{display:flex;justify-content:space-between;align-items:center;gap:12px 20px;flex-wrap:wrap;margin-bottom:16px}',
    '.as-count{font-weight:700;font-size:.92rem}',
    '.as-frow{display:grid;gap:10px;margin-bottom:16px}',
    '.as-frow>div{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap}',
    '.as-frow .tag{min-width:52px}',
    '.as-page .chip i{font-style:normal;font-weight:700;opacity:.7;margin-left:.35em}',
    '.as-inline{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:700;font-size:.92rem}',
    '.as-sel{min-height:44px;border:2px solid var(--ink);border-radius:0;background:var(--paper) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'9\'%3E%3Cpath d=\'M1 1l6 6 6-6\' fill=\'none\' stroke=\'%23000\' stroke-width=\'2.4\'/%3E%3C/svg%3E") no-repeat right .7em center;padding:0 2.1em 0 .7em;font-weight:700;font-size:.92rem;appearance:none;-webkit-appearance:none;max-width:100%}',

    /* overview */
    '.as-stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;margin-bottom:22px}',
    '.as-stats a.stat{display:block;text-decoration:none;transition:transform .15s var(--ease),box-shadow .15s var(--ease)}',
    '.as-stats a.stat:hover{transform:translate(-2px,-2px);box-shadow:4px 4px 0 var(--ink)}',
    '.as-rows{display:grid}',
    '.as-row{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:11px 16px;border-bottom:1px solid #0002;text-decoration:none;min-height:60px}',
    '.as-row:last-child{border-bottom:0}',
    'a.as-row:hover{background:#FFF7C2}',
    '.as-row__m{min-width:0;flex:1}',
    '.as-row__m b{display:block;overflow-wrap:anywhere;line-height:1.25}',
    '.as-row__m small{display:block;color:var(--smoke);overflow-wrap:anywhere}',
    '.as-date{flex:none;width:54px;border:2px solid var(--ink);text-align:center;line-height:1;background:var(--paper)}',
    '.as-date i{display:block;background:var(--red);color:#fff;font-style:normal;font-stretch:75%;font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;padding:3px 0}',
    '.as-date b{display:block;font-family:var(--slab);font-weight:400;font-size:1.35rem;padding:5px 0 6px}',
    '.as-more{display:block;padding:12px 16px;border-top:2px solid var(--ink);font-weight:800;text-decoration:underline;text-underline-offset:3px;min-height:44px}',
    '.as-more:hover{background:var(--ink);color:var(--paper)}',
    '.as-strip{display:flex;gap:12px;overflow-x:auto;padding:16px;-webkit-overflow-scrolling:touch}',
    '.as-strip a{flex:none;width:136px;text-decoration:none;display:grid;gap:5px;align-content:start}',
    '.as-strip img{width:136px;height:136px;object-fit:cover;border:2px solid var(--ink);background:var(--concrete)}',
    '.as-strip b{font-size:.9rem;line-height:1.2;overflow-wrap:anywhere}',
    '.as-strip small{color:var(--smoke);font-size:.82rem}',
    '.as-strip a:hover img{outline:4px solid var(--red);outline-offset:-4px}',
    '.as-banner{display:grid;gap:12px}',
    '.as-banner q{quotes:none;font-weight:700;font-size:1.05rem;overflow-wrap:anywhere}',
    '.as-hoursnow{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap}',
    '.as-hoursnow b{font-family:var(--slab);font-weight:400;font-size:1.6rem;line-height:1.05;text-transform:uppercase}',

    /* homepage */
    '.as-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,400px);gap:22px;align-items:start}',
    '.as-split__p{position:sticky;top:84px;display:grid;gap:8px}',
    '.as-prev{border:2px solid var(--ink);background:var(--ink);color:#fff;overflow:hidden;box-shadow:5px 5px 0 var(--red)}',
    '.as-prev__bar{background:var(--yellow);color:var(--ink);border-bottom:2px solid var(--ink);font-family:var(--slab);text-transform:uppercase;font-size:.7rem;line-height:1.2;padding:6px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.as-prev__stage{position:relative;min-height:270px;display:flex;flex-direction:column;justify-content:flex-end;padding:18px}',
    '.as-prev__stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
    '.as-prev__stage::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.52)}',
    '.as-prev__t{position:relative;z-index:1;min-width:0}',
    '.as-prev h3{font-family:var(--slab);font-weight:400;text-transform:uppercase;font-size:clamp(1.5rem,6vw,2.1rem);line-height:.95;overflow-wrap:anywhere}',
    '.as-prev p{font-size:.84rem;line-height:1.4;margin-top:8px;max-width:38ch;overflow-wrap:anywhere}',
    '.as-prev__cta{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '.as-prev__cta span{border:2px solid #fff;padding:6px 10px;font-stretch:75%;font-weight:800;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;overflow-wrap:anywhere}',
    '.as-prev__cta span:first-child{background:var(--red);border-color:var(--red)}',
    '.as-prev__cta span:empty{display:none}',
    '.as-savemsg{font-weight:700;font-size:.92rem}',
    '.as-savemsg.is-dirty{color:var(--yellow)}',
    '.savebar .as-actions{margin-left:auto}',

    /* cards (featured, gallery, social) */
    '.as-imgw{position:relative}',
    '.as-pos{position:absolute;left:0;top:0;min-width:30px;height:30px;padding:0 6px;display:grid;place-items:center;background:var(--ink);color:var(--paper);font-weight:800;font-size:.84rem;font-variant-numeric:tabular-nums}',
    '.as-flag{position:absolute;right:0;bottom:2px;background:var(--ink);color:var(--paper);font-family:var(--slab);text-transform:uppercase;font-size:.95rem;padding:4px 10px}',
    '.as-card.is-sold .card__img{filter:grayscale(1);opacity:.75}',
    '.as-card .card__b{align-content:start;grid-template-columns:minmax(0,1fr)}',
    '.as-meta .tag,.as-meta .hangtag,.as-meta .pill{min-width:0;max-width:100%;overflow-wrap:anywhere;white-space:normal}',
    '.as-card .card__b b{overflow-wrap:anywhere}',
    '.as-desc{font-size:.88rem;color:var(--smoke);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.as-meta{display:flex;gap:6px 8px;flex-wrap:wrap;align-items:center}',
    '.as-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:0 10px 10px}',
    '.as-acts .ib{min-height:44px;min-width:0;width:100%;padding:0 4px;font-stretch:75%;letter-spacing:.02em}',
    '.as-acts .as-wide{grid-column:1/-1}',
    '.as-acts .as-main{background:var(--ink);color:var(--paper)}',
    '.as-acts .as-main:hover{background:var(--red);border-color:var(--red)}',
    '.as-lib button{position:relative}',
    '.as-lib button[aria-pressed=true]{outline:5px solid var(--red);outline-offset:-5px}',
    '.as-lib button[aria-pressed=true]::after{content:"Picked";position:absolute;left:0;bottom:0;background:var(--red);color:#fff;font-stretch:75%;font-size:.72rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:2px 7px}',
    '.as-bigimg{width:100%;max-height:260px;object-fit:contain;background:var(--concrete);border:2px solid var(--ink)}',

    /* tables */
    '.as-tbl .ib{min-height:44px;min-width:44px}',
    '.as-nowrap{white-space:nowrap}',
    '.as-panelhint{padding:10px 16px;border-bottom:1px solid #0002}',
    '.as-tbl .cellmain small{display:block;overflow-wrap:anywhere}',
    '.as-tbl .cellmain b{overflow-wrap:anywhere}',
    '.as-tbl tr.is-new td:first-child{box-shadow:inset 6px 0 0 var(--red)}',
    '.as-link{display:inline-flex;align-items:center;min-height:44px;padding:10px 0;border:0;background:none;font-weight:800;line-height:1.3;text-align:left;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere;margin:-8px 0}',
    '.as-link:hover{color:var(--red-press)}',
    '.as-inq .as-who small{display:block;color:var(--smoke);overflow-wrap:anywhere}',
    '.as-inq .as-who .sample{margin-left:8px}',
    /* modals opened from this file: never wider than the screen, even with one very long word */
    '.as-modal{grid-template-columns:minmax(0,1fr)}',
    '.as-modal .modal__box{min-width:0}',
    '.as-modal .modal__h h2,.as-modal .modal__b>p{min-width:0;overflow-wrap:anywhere}',
    '.as-inqmeta{display:grid;gap:2px;overflow-wrap:anywhere}',
    '.as-inqmeta span{color:var(--smoke);font-size:.92rem}',
    '.as-modal .kv dt{margin-top:0}',
    '.as-modal .kv dd a{display:inline-block;padding:4px 0}',
    '.as-msg{border:2px solid var(--ink);background:var(--concrete);padding:14px;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:6px}',
    '.as-send{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:end}',
    '.as-send .btn{min-height:50px}',

    /* business info */
    '.as-hr{display:grid;grid-template-columns:118px 132px minmax(0,1fr) minmax(0,1fr);gap:8px 16px;align-items:center;padding:8px 16px;border-bottom:1px solid #0002}',
    '.as-hr:last-child{border-bottom:0}',
    '.as-hr__d{font-weight:800}',
    '.as-hr .field{grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px}',
    '.as-hr .field .err{grid-column:1/-1}',
    '.as-hr input[type=time],.as-hol input[type=date]{min-width:0;max-width:100%}',
    '.as-hr input:disabled{opacity:.4;background:var(--concrete)}',
    '.as-closed input:checked+i{background:var(--ink)}',
    '.as-closed input:checked+i::after{background:var(--yellow)}',
    '.as-hol{display:grid;grid-template-columns:180px minmax(0,1fr) minmax(0,1fr) auto;gap:10px 14px;align-items:end;padding:12px 16px;border-bottom:1px solid #0002}',
    '.as-hol .ib{min-height:50px}',
    '.as-hol .err{grid-column:1/-1}',
    '.as-holadd{padding:14px 16px}',
    '.as-note{margin-bottom:22px}',
    '.as-pics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}',
    '.as-page .pick__btns .btn,.as-form .pick__btns .btn{white-space:normal;text-align:center}',
    '.as-page .adm-h1{overflow-wrap:anywhere}',
    '.as-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:12px;align-items:start}',

    '@media (max-width:1100px){.as-stats{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '@media (max-width:1180px){.as-pics{grid-template-columns:minmax(0,1fr)}}',
    '@media (max-width:1000px){.as-split{grid-template-columns:minmax(0,1fr)}.as-split__p{position:static;order:-1}}',
    '@media (max-width:860px){',
    '.as-modal .kv{gap:0 14px}.as-modal .kv dd{margin-bottom:8px}',
    '.as-tbl.tbl--stack,.as-tbl.tbl--stack tbody{display:block;width:100%}',
    '.as-tbl.tbl--stack td{align-items:center;min-width:0;overflow-wrap:anywhere}',
    '.as-tbl.tbl--stack td>*{min-width:0}',
    '.as-tbl.tbl--stack td.as-nowrap{white-space:normal}',
    '.as-tbl.tbl--stack .cellmain{min-width:0}',
    '.as-tbl.tbl--stack td.cell-actions{padding-top:8px}',
    '.as-tbl.tbl--stack tr.is-new{box-shadow:inset 6px 0 0 var(--red)}',
    '.as-tbl.tbl--stack tr.is-new td:first-child{box-shadow:none}',
    '}',
    '@media (max-width:700px){',
    '.as-hr{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:10px 16px 12px}',
    '.as-hr .tog{justify-self:end}',
    '.as-hr .field{grid-template-columns:minmax(0,1fr);gap:4px}',
    '.as-hr.is-closed .field{display:none}',
    '.as-hol{grid-template-columns:minmax(0,1fr) auto}',
    '.as-hol .field{grid-column:1/-1}',
    '.as-hol .field:nth-child(3){grid-column:1}',
    '.as-send{grid-template-columns:minmax(0,1fr)}',
    '}',
    '@media (max-width:520px){',
    '.as-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
    '.as-actions--fill>*{flex:1 1 auto}',
    '.savebar .as-actions{margin-left:0;width:100%}.savebar .as-actions>*{flex:1 1 0}',
    '.as-savemsg{width:100%}',
    '}',
    '@media (max-width:360px){.as-page .adm-h1{font-size:1.5rem}.as-acts{padding:0 8px 8px}.as-acts .ib{font-size:.78rem}.as-card .card__b{padding:8px}.as-prev__stage{min-height:230px}}'
  ].join('\n');
  (function () {
    if (document.getElementById('as-style')) return;
    var s = document.createElement('style'); s.id = 'as-style'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  })();

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  var seq = 0;
  function fid() { seq += 1; return 'asf' + seq; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function byId(arr, id) { arr = arr || []; for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function later(fn) { setTimeout(fn, 40); }
  function hintHtml(o) { return o && o.hint ? '<span class="hint">' + E(o.hint) + '</span>' : ''; }

  /* Form fields with a label that is really tied to its control. */
  function fText(label, name, value, o) {
    o = o || {}; var id = fid();
    return '<div class="field ' + (o.cls || '') + '" data-f="' + name + '"><label for="' + id + '">' + E(label) + '</label><input id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '" value="' + E(value == null ? '' : value) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + hintHtml(o) + '</div>';
  }
  function fArea(label, name, value, o) {
    o = o || {}; var id = fid();
    return '<div class="field ' + (o.cls || '') + '" data-f="' + name + '"><label for="' + id + '">' + E(label) + '</label><textarea id="' + id + '" name="' + name + '" rows="' + (o.rows || 4) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + E(value == null ? '' : value) + '</textarea>' + hintHtml(o) + '</div>';
  }
  function fSelect(label, name, value, opts, o) {
    o = o || {}; var id = fid();
    return '<div class="field ' + (o.cls || '') + '" data-f="' + name + '"><label for="' + id + '">' + E(label) + '</label><select id="' + id + '" name="' + name + '">' + opts.map(function (p) { return '<option value="' + E(p[0]) + '"' + (p[0] === value ? ' selected' : '') + '>' + E(p[1]) + '</option>'; }).join('') + '</select>' + hintHtml(o) + '</div>';
  }
  var HIDDEN_SUBMIT = '<button type="submit" class="sr" tabindex="-1" aria-hidden="true">Save</button>';

  function clearErrs(root) {
    [].forEach.call(root.querySelectorAll('.bad'), function (f) { f.classList.remove('bad'); });
    [].forEach.call(root.querySelectorAll('.err'), function (e) { e.remove(); });
  }
  function errOn(fieldEl, msg) {
    if (!fieldEl) return;
    fieldEl.classList.add('bad');
    var s = document.createElement('span'); s.className = 'err'; s.setAttribute('role', 'alert'); s.textContent = msg;
    fieldEl.appendChild(s);
  }
  function err(root, name, msg) { errOn(root.querySelector('[data-f="' + name + '"]'), msg); }
  function showFirstErr(root) {
    var f = root.querySelector('.bad'); if (!f) return false;
    var c = f.querySelector('input:not([type=file]):not([disabled]),select,textarea');
    if (c) { try { c.focus({ preventScroll: true }); } catch (e) { c.focus(); } }
    if (f.scrollIntoView) f.scrollIntoView({ block: 'center' });
    return true;
  }
  function looksLikeEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }

  /* Dates */
  function startOfToday() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function isPast(iso) { return new Date(iso).getTime() < startOfToday(); }
  function niceDate(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    var o = { weekday: 'short', month: 'short', day: 'numeric' };
    if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return W.fmtDate(iso, o);
  }
  function fullDate(iso) { try { return new Date(iso).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  /* A day picked in a date box becomes noon local time, so it never slips to the day before. */
  function dayToIso(ymd, oldIso) {
    if (oldIso && ui.dateInput(oldIso) === ymd) return oldIso;
    var p = String(ymd).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2], 12, 0, 0, 0).toISOString();
  }

  /* Deep-link parameters after "?" in the hash. */
  function takeParam(name, id) {
    var q = (location.hash.split('?')[1] || ''), m = new RegExp('(?:^|&)' + name + '=([^&]*)').exec(q);
    if (!m) return null;
    try { history.replaceState(null, '', location.pathname + location.search + '#/' + id); } catch (e) {}
    try { return decodeURIComponent(m[1]); } catch (e2) { return m[1]; }
  }

  /* One toast per message at a time, so tapping Earlier five times does not stack five toasts.
     The fresh one replaces the old one, which restarts its timer. warn() is the same for problems. */
  function say(msg, bad) {
    var t = [].slice.call(document.querySelectorAll('.toasts .toast'));
    t = t.filter(function (x) { if (x.textContent === msg) { x.remove(); return false; } return true; });
    while (t.length > 1) t.shift().remove();   /* never more than two on screen: they sit over the save bar on a phone */
    W.toast(msg, !bad);
  }
  function warn(msg) { say(msg, true); }

  /* Save through the dashboard. If the browser runs out of demo storage (large uploads),
     put everything back the way it was so the screen never shows something that was not kept. */
  var selfSave = false;
  function save(ctx, fn, msg) {
    var snap = JSON.stringify(ctx.state()), ok = false;
    selfSave = true;
    try {
      ok = ctx.save(fn, false);
      if (!ok) {
        var old = JSON.parse(snap);
        ctx.save(function (s) {
          Object.keys(s).forEach(function (k) { delete s[k]; });
          Object.keys(old).forEach(function (k) { s[k] = old[k]; });
        }, false);
      }
    } finally { selfSave = false; }
    if (ok && msg) say(msg);
    return ok;
  }

  /* Reorder only the items on screen (a filtered list), leaving the rest where they are. */
  function reorderSubset(arr, ids) {
    var inSet = {}, by = {}, i = 0;
    ids.forEach(function (id) { inSet[id] = true; });
    arr.forEach(function (x) { by[x.id] = x; });
    return arr.map(function (x) { return inSet[x.id] ? (by[ids[i++]] || x) : x; });
  }

  function tagModal(m) { if (m && m.el) m.el.classList.add('as-modal'); return m; }
  function short(s, n) { s = String(s == null ? '' : s); n = n || 60; return s.length > n ? s.slice(0, n - 3) + '...' : s; }
  function confirmBox(msg, okLabel) {
    var p = ui.confirm(msg, okLabel), all = document.querySelectorAll('.modal');
    if (all.length) all[all.length - 1].classList.add('as-modal');
    return p;
  }

  /* A modal whose body is a form: Enter saves, Cancel closes, a failed check keeps it open. */
  function formModal(o) {
    var m = tagModal(ui.modal({
      title: o.title, body: o.form, wide: o.wide, onClose: o.onClose,
      actions: [{ label: 'Cancel' }, { label: o.saveLabel || 'Save changes', kind: 'primary', onClick: function () { return o.onSave() !== false; } }]
    }));
    o.form.addEventListener('submit', function (e) { e.preventDefault(); if (o.onSave() !== false) m.close(); });
    m.saveBtn = m.el.querySelector('.modal__f .btn--red');
    return m;
  }

  /* Upload button that takes several photos at once. */
  function uploadLabel(text, primary) {
    return '<label class="btn btn--sm ' + (primary ? 'btn--red' : 'btn--paper') + ' as-up" data-up><span>' + E(text) + '</span><input type="file" accept="image/*" multiple class="sr"></label>';
  }
  function wireUpload(label, max, onDone) {
    var input = label.querySelector('input'), text = label.querySelector('span'), orig = text.textContent;
    input.addEventListener('change', function () {
      var files = [].slice.call(input.files || []); if (!files.length) return;
      var refs = [], failed = 0, i = 0;
      label.classList.add('is-busy');
      function next() {
        if (i >= files.length) {
          input.value = ''; label.classList.remove('is-busy'); text.textContent = orig;
          onDone(refs, failed); return;
        }
        text.textContent = 'Adding photo ' + (i + 1) + ' of ' + files.length;
        W.readImage(files[i++], max).then(function (r) { refs.push(r); }, function () { failed += 1; }).then(next);
      }
      next();
    });
  }

  /* Shop photo library where several photos can be picked in one go. */
  function slugWords(slug) { return slug.replace(/^[lp]-/, '').replace(/-/g, ' '); }
  function pickFromLibrary(onDone) {
    var picked = [];
    var wrap = ui.h('<div class="as-form"><p class="as-hintline">Tap every photo you want, then add them all at once.</p><div class="lib as-lib"></div></div>');
    var grid = wrap.querySelector('.lib');
    var m = tagModal(ui.modal({
      title: 'Shop photos', wide: true, body: wrap,
      actions: [{ label: 'Cancel' }, {
        label: 'Add photos', kind: 'primary', onClick: function () {
          if (!picked.length) { warn('Pick at least one photo first.'); return false; }
          onDone(picked.slice());
        }
      }]
    }));
    var go = m.el.querySelector('.modal__f .btn--red');
    ui.LIBRARY.forEach(function (slug) {
      var b = ui.h('<button type="button" aria-pressed="false" aria-label="Photo: ' + E(slugWords(slug)) + '"><img loading="lazy" alt="" src="' + E(W.src(slug, true)) + '"></button>');
      b.addEventListener('click', function () {
        var at = picked.indexOf(slug);
        if (at >= 0) picked.splice(at, 1); else picked.push(slug);
        b.setAttribute('aria-pressed', at >= 0 ? 'false' : 'true');
        go.textContent = picked.length ? 'Add ' + plural(picked.length, 'photo', 'photos') : 'Add photos';
      });
      grid.appendChild(b);
    });
  }

  function head(title, subHtml, actionsHtml) {
    return '<div class="adm-head"><div><h1 class="adm-h1">' + E(title) + '</h1><p class="adm-sub">' + subHtml + '</p></div>' + (actionsHtml ? '<div class="as-actions as-actions--fill">' + actionsHtml + '</div>' : '') + '</div>';
  }
  function chip(label, count, pressed, attr) {
    return '<button type="button" class="chip" aria-pressed="' + (pressed ? 'true' : 'false') + '" ' + attr + '>' + E(label) + (count == null ? '' : '<i>' + count + '</i>') + '</button>';
  }

  /* ------------------------------------------------------------------ */
  /* Section registry: remembers what is on screen so the page can refresh
     itself when the website (another tab) adds something, for example a
     new inquiry sent from the contact form.                              */
  /* ------------------------------------------------------------------ */
  var shown = null, hooked = {}, refocus = null;
  function hook(ctx) {
    if (hooked[ctx.concept]) return; hooked[ctx.concept] = true;
    W.on(ctx.concept, function () {
      if (selfSave || !shown || !shown.root || !shown.root.isConnected || shown.dirty()) return;
      if (document.querySelector('.modal')) return;
      var a = document.activeElement;
      /* do not wipe something the owner is in the middle of typing */
      if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'file' && a.value !== a.defaultValue) return;
      shown.ctx.rerender();
    });
  }
  function section(def) {
    var render = def.render;
    def.group = 'Website';
    def.render = function (el, state, ctx) {
      hook(ctx);
      var me = shown = { id: def.id, ctx: ctx, root: null, dirty: function () { return false; } };
      render(el, state, ctx, me);
      me.root = el.firstElementChild;
      if (refocus) {
        var sel = refocus; refocus = null;
        var t = el.querySelector(sel);
        if (t && t.disabled) { var alt = t.parentNode.querySelector('[data-move]:not([disabled])'); t = alt || t; }
        if (t) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
      }
    };
    A.section(def);
  }

  /* ================================================================== */
  /* 1. Overview (Essential only)                                        */
  /* ================================================================== */
  section({
    id: 'overview', label: 'Overview', order: 10, concepts: ['essential'],
    render: function (el, st, ctx) {
      var f = st.featured || [], ev = st.events || [], inq = st.inquiries || [], gal = st.gallery || [], biz = st.business || {}, site = st.site || {};
      var ann = site.announce || { on: false, text: '' };
      var avail = f.filter(function (x) { return x.status !== 'sold'; }).length, sold = f.length - avail;
      var pubEv = ev.filter(function (x) { return x.published && x.type === 'event'; }).length;
      var pubAn = ev.filter(function (x) { return x.published && x.type !== 'event'; }).length;
      var newInq = inq.filter(function (x) { return x.status === 'new'; }).length;

      var recent = inq.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); }).slice(0, 4);
      var coming = ev.filter(function (x) { return x.type === 'event' && x.published && !isPast(x.date); }).sort(function (a, b) { return new Date(a.date) - new Date(b.date); }).slice(0, 3);

      var now = new Date(), dayName = DAYS[now.getDay()];
      var todayH = (biz.hours || []).filter(function (h) { return h.d === dayName; })[0];
      var ymd = ui.dateInput(now);
      var hol = (biz.holiday || []).filter(function (h) { return h.date === ymd; })[0];
      var hoursText = hol ? hol.hours : todayH ? W.hoursLine(todayH) : 'Not set';
      var openChip = hol ? '<span class="st st--contacted">Holiday hours</span>' : (W.openNow(biz) ? '<span class="st st--on">Open now</span>' : '<span class="st st--off">Closed now</span>');

      function stat(href, n, label, small, mod) {
        return '<a class="stat' + (mod ? ' stat--' + mod : '') + '" href="' + href + '"><b>' + n + '</b><span>' + E(label) + '</span><small>' + E(small) + '</small></a>';
      }

      var html = '<div class="as-page">' +
        head('Overview', 'Your website at a glance. Everything here can be changed from the menu.') +
        '<div class="as-stats">' +
        stat('#/inquiries', newInq, newInq === 1 ? 'New inquiry' : 'New inquiries', inq.length + ' in total', newInq ? 'red' : '') +
        stat('#/featured', avail, 'Finds available', 'on the homepage', 'yellow') +
        stat('#/featured', sold, 'Finds sold', 'marked sold') +
        stat('#/events', pubEv, pubEv === 1 ? 'Event' : 'Events', 'published') +
        stat('#/events', pubAn, pubAn === 1 ? 'Announcement' : 'Announcements', 'published') +
        stat('#/gallery', gal.length, gal.length === 1 ? 'Gallery photo' : 'Gallery photos', 'in the gallery') +
        '</div>' +

        '<div class="panel"><div class="panel__h"><h2>Quick edits</h2></div><div class="panel__b"><div class="quick">' +
        '<a href="#/homepage?focus=headline">Change the headline<small>The big words at the top of the site</small></a>' +
        '<a href="#/featured?add=1">Add a featured find<small>Photo, size and price</small></a>' +
        '<a href="#/events?new=announcement">Post an announcement<small>News, drops and sales</small></a>' +
        '<a href="#/gallery?focus=upload">Upload gallery photos<small>Several at once, right from your phone</small></a>' +
        '<a href="#/business?focus=hours">Update hours<small>Weekly and holiday hours</small></a>' +
        '<a href="#/inquiries">Read inquiries<small>' + (newInq ? newInq + ' new' : 'Nothing new right now') + '</small></a>' +
        '</div></div></div>' +

        '<div class="grid2">' +
        '<div class="panel"><div class="panel__h"><h2>Recent inquiries</h2><span class="sample">Sample data</span></div><div class="panel__b panel__b--flush">' +
        (recent.length ? '<div class="as-rows">' + recent.map(function (q) {
          var lab = (STATUS.filter(function (s) { return s[0] === q.status; })[0] || ['', q.status])[1];
          return '<a class="as-row" href="#/inquiries?open=' + encodeURIComponent(q.id) + '"><span class="as-row__m"><b>' + E(q.name) + '</b><small>' + E(q.type) + ', ' + E(ui.ago(q.at)) + '</small></span>' + ui.statusChip(lab) + '</a>';
        }).join('') + '</div>' : '<div class="panel__b"><p class="as-muted">No inquiries yet. Messages from the contact form on your website show up here.</p></div>') +
        '<a class="as-more" href="#/inquiries">See all inquiries</a></div></div>' +

        '<div class="panel"><div class="panel__h"><h2>Coming up</h2></div><div class="panel__b panel__b--flush">' +
        (coming.length ? '<div class="as-rows">' + coming.map(function (x) {
          var d = new Date(x.date);
          return '<a class="as-row" href="#/events"><span class="as-date" aria-hidden="true"><i>' + E(W.fmtDate(x.date, { month: 'short' })) + '</i><b>' + d.getDate() + '</b></span><span class="as-row__m"><b>' + E(x.title) + '</b><small>' + E([niceDate(x.date), x.time, x.place].filter(Boolean).join(', ')) + '</small></span></a>';
        }).join('') + '</div>' : '<div class="panel__b"><p class="as-muted">No upcoming events are published right now.</p></div>') +
        '<a class="as-more" href="#/events">All events and announcements</a></div></div>' +
        '</div>' +

        '<div class="grid2">' +
        '<div class="panel"><div class="panel__h"><h2>Announcement banner</h2>' + (ann.on ? '<span class="st st--on">On</span>' : '<span class="st st--off">Off</span>') + '</div><div class="panel__b"><div class="as-banner">' +
        (ann.text ? '<q>' + E(ann.text) + '</q>' : '<p class="as-muted">No banner text yet.</p>') +
        '<p class="as-hintline">' + (ann.on ? 'Showing in the strip at the top of your website.' : 'Hidden. Visitors do not see it right now.') + '</p>' +
        '<div class="as-actions"><button type="button" class="btn btn--sm btn--paper" data-banner>' + (ann.on ? 'Turn off' : 'Turn on') + '</button><a class="btn btn--sm btn--paper" href="#/homepage?focus=announce">Edit the banner</a></div>' +
        '</div></div></div>' +

        '<div class="panel"><div class="panel__h"><h2>Today&#39;s hours</h2>' + (biz.sampleInfo ? '<span class="sample">Sample hours</span>' : '') + '</div><div class="panel__b"><div class="as-banner">' +
        '<div class="as-hoursnow"><b>' + E(hoursText) + '</b>' + openChip + '</div>' +
        '<p class="as-hintline">' + E(dayName) + (hol && hol.label ? ', ' + E(hol.label) : '') + '</p>' +
        '<div class="as-actions"><a class="btn btn--sm btn--paper" href="#/business?focus=hours">Update hours</a></div>' +
        '</div></div></div>' +
        '</div>' +

        '<div class="panel"><div class="panel__h"><h2>Featured finds</h2><a class="ib" href="#/featured">Manage finds</a></div><div class="panel__b panel__b--flush">' +
        (f.length ? '<div class="as-strip" tabindex="0" role="group" aria-label="Featured finds, in website order">' + f.map(function (x) {
          return '<a href="#/featured"><img alt="" src="' + E(W.src(x.img, true)) + '"><b>' + E(x.name) + '</b><small>' + (x.price == null || x.price === '' ? 'No price shown' : E(W.money(x.price))) + '</small><span>' + ui.statusChip(x.status === 'sold' ? 'Sold' : 'Available') + '</span></a>';
        }).join('') + '</div>' : '<div class="panel__b"><p class="as-muted">No featured finds yet.</p></div>') +
        '</div></div>' +
        '</div>';

      var root = ui.h(html);
      el.appendChild(root);
      root.querySelector('[data-banner]').addEventListener('click', function () {
        var on = !!(ctx.state().site.announce || {}).on;
        save(ctx, function (s) { s.site.announce = s.site.announce || { text: '' }; s.site.announce.on = !on; }, on ? 'Banner turned off.' : 'Banner turned on.');
        refocus = '[data-banner]';
        ctx.rerender();
      });
    }
  });

  /* ================================================================== */
  /* 2. Homepage                                                         */
  /* ================================================================== */
  section({
    id: 'homepage', label: 'Homepage', order: 20,
    render: function (el, st, ctx, me) {
      var site = st.site || {}, hero = site.hero || {}, about = site.about || {}, ann = site.announce || {};
      var d = { img: hero.img || '', aimg: about.img || '', aimg2: about.img2 || '' };
      /* The store's About page shows one photo, so the second picker would change nothing there. */
      var twoPics = ctx.concept !== 'commerce';
      var dirty = false;
      me.dirty = function () { return dirty; };

      var root = ui.h('<div class="as-page">' +
        head('Homepage', 'The words and photos at the top of your website, the banner, and the About section.') +
        '<form novalidate>' +

        '<div class="panel" id="as-hero"><div class="panel__h"><h2>Top of the page</h2></div><div class="panel__b"><div class="as-split">' +
        '<div class="as-form">' +
        fText('Headline', 'headline', hero.headline, { attrs: 'maxlength="80" autocomplete="off"', hint: 'Short works best. Around 2 to 6 words.' }) +
        fArea('Supporting text', 'sub', hero.sub, { rows: 3, attrs: 'maxlength="260"', hint: 'One or two sentences under the headline.' }) +
        '<div class="field" data-f="img"><span class="lbl">Photo behind the headline</span><div data-pick="img"></div></div>' +
        '<div class="formgrid">' +
        fText('First button', 'cta1', hero.cta1, { attrs: 'maxlength="32" autocomplete="off"' }) +
        fText('Second button', 'cta2', hero.cta2, { attrs: 'maxlength="32" autocomplete="off"' }) +
        '</div></div>' +
        '<div class="as-split__p"><span class="tag">Preview</span>' +
        '<div class="as-prev" role="img" aria-label="Preview of the top of the homepage">' +
        '<div class="as-prev__bar" data-p="bar"></div>' +
        '<div class="as-prev__stage"><img alt="" data-p="img"><div class="as-prev__t"><h3 data-p="headline"></h3><p data-p="sub"></p><div class="as-prev__cta"><span data-p="cta1"></span><span data-p="cta2"></span></div></div></div>' +
        '</div><p class="as-hintline">A small preview that updates as you type. The real page is bigger.</p></div>' +
        '</div></div></div>' +

        '<div class="panel" id="as-announce"><div class="panel__h"><h2>Announcement banner</h2></div><div class="panel__b"><div class="as-form">' +
        '<div>' + ui.toggle('announceOn', !!ann.on, 'Show the banner on the website') + '</div>' +
        fText('Banner text', 'announceText', ann.text, { attrs: 'maxlength="140" autocomplete="off"', hint: 'One short line in the strip at the very top of the site.' }) +
        '</div></div></div>' +

        '<div class="panel" id="as-about"><div class="panel__h"><h2>About the shop</h2></div><div class="panel__b"><div class="as-form">' +
        fText('Title', 'aboutTitle', about.title, { attrs: 'maxlength="80" autocomplete="off"' }) +
        fArea('Your story', 'aboutBody', (about.body || []).join('\n\n'), { rows: 11, hint: 'Leave a blank line between paragraphs.' }) +
        fArea('Pull quote', 'aboutQuote', about.quote, { rows: 3, hint: 'One line that gets shown large. Leave it empty to skip the quote.' }) +
        '<div class="as-pics">' +
        '<div class="field" data-f="aimg"><span class="lbl">' + (twoPics ? 'First About photo' : 'About photo') + '</span><div data-pick="aimg"></div></div>' +
        (twoPics ? '<div class="field" data-f="aimg2"><span class="lbl">Second About photo</span><div data-pick="aimg2"></div></div>' : '') +
        '</div></div></div></div>' +

        '<div class="savebar"><span class="as-savemsg" data-msg role="status">No changes yet.</span><div class="as-actions"><a class="btn btn--sm btn--paper" href="' + E(ctx.siteUrl) + '" target="_blank" rel="noopener">View website</a><button type="submit" class="btn btn--sm btn--red">Save changes</button></div></div>' +
        '</form></div>');
      el.appendChild(root);

      var form = root.querySelector('form'), msg = root.querySelector('[data-msg]');
      function P(k) { return root.querySelector('[data-p="' + k + '"]'); }
      function paint() {
        var v = ui.formData(form);
        P('headline').textContent = v.headline || 'Your headline';
        P('sub').textContent = v.sub;
        P('cta1').textContent = v.cta1; P('cta2').textContent = v.cta2;
        P('bar').textContent = v.announceText; P('bar').hidden = !(v.announceOn && v.announceText.trim());
        var im = P('img');
        if (d.img) { im.src = W.src(d.img); im.hidden = false; } else { im.removeAttribute('src'); im.hidden = true; }
      }
      function touch() { dirty = true; msg.textContent = 'You have changes that are not saved yet.'; msg.classList.add('is-dirty'); }
      ['img', 'aimg', 'aimg2'].forEach(function (k) {
        var slot = root.querySelector('[data-pick="' + k + '"]'); if (!slot) return;
        slot.appendChild(ui.imagePicker({ value: d[k], onChange: function (ref) { d[k] = ref; touch(); paint(); } }));
      });
      form.addEventListener('input', function () { touch(); paint(); });
      form.addEventListener('change', function (e) { if (e.target.type === 'file') return; touch(); paint(); });
      paint();

      form.addEventListener('submit', function (e) {
        e.preventDefault(); clearErrs(form);
        var v = ui.formData(form);
        if (!v.headline.trim()) err(form, 'headline', 'Write a headline. It is the first thing people read.');
        if (!d.img) err(form, 'img', 'Choose a photo for the top of the page.');
        if (!v.cta1.trim()) err(form, 'cta1', 'Give this button a label.');
        if (!v.cta2.trim()) err(form, 'cta2', 'Give this button a label.');
        if (v.announceOn && !v.announceText.trim()) err(form, 'announceText', 'Write the banner text, or turn the banner off.');
        if (!v.aboutTitle.trim()) err(form, 'aboutTitle', 'Give the About section a title.');
        if (showFirstErr(form)) { warn('Not saved yet. Check the highlighted boxes.'); return; }
        var ok = save(ctx, function (s) {
          s.site = s.site || {};
          var h = s.site.hero = s.site.hero || {};
          h.headline = v.headline.trim(); h.sub = v.sub.trim(); h.img = d.img; h.cta1 = v.cta1.trim(); h.cta2 = v.cta2.trim();
          var a = s.site.announce = s.site.announce || {};
          a.on = !!v.announceOn; a.text = v.announceText.trim();
          var ab = s.site.about = s.site.about || {};
          ab.title = v.aboutTitle.trim();
          ab.body = v.aboutBody.split(/\n\s*\n/).map(function (p) { return p.replace(/\s*\n\s*/g, ' ').trim(); }).filter(Boolean);
          ab.quote = v.aboutQuote.replace(/\s*\n\s*/g, ' ').trim();
          ab.img = d.aimg; ab.img2 = d.aimg2;
        }, 'Changes saved. The demo website is updated.');
        if (ok) { dirty = false; msg.textContent = 'All changes saved.'; msg.classList.remove('is-dirty'); }
      });

      var focus = takeParam('focus', 'homepage');
      if (focus) later(function () {
        if (focus === 'headline') { var i = form.elements.headline; i.focus(); i.select(); }
        else { var p = root.querySelector('#as-' + focus); if (p) p.scrollIntoView(); }
      });
    }
  });

  /* ================================================================== */
  /* 3. Featured finds (Essential only)                                  */
  /* ================================================================== */
  function findModal(ctx, item) {
    var isNew = !item, img = item ? item.img : '';
    var form = ui.h('<form class="as-form" novalidate>' +
      '<div class="field" data-f="img"><span class="lbl">Photo</span><div data-pick></div></div>' +
      fText('Name', 'name', item ? item.name : '', { attrs: 'maxlength="70" autocomplete="off"' }) +
      fArea('Description', 'desc', item ? item.desc : '', { rows: 3, attrs: 'maxlength="220"', hint: 'A line or two. Condition, colors, what makes it special.' }) +
      '<div class="formgrid">' +
      fText('Size', 'size', item ? item.size : '', { attrs: 'maxlength="24" autocomplete="off"', hint: 'For example L, 10.5 or One size.' }) +
      fText('Price in dollars', 'price', item && item.price != null ? item.price : '', { attrs: 'inputmode="decimal" autocomplete="off" maxlength="10"', hint: 'Leave it blank to show no price. The website says "Ask for price" instead.' }) +
      fSelect('Availability', 'status', item ? item.status : 'available', [['available', 'Available'], ['sold', 'Sold']], { cls: 'full' }) +
      '</div>' + HIDDEN_SUBMIT + '</form>');
    form.querySelector('[data-pick]').appendChild(ui.imagePicker({ value: img, onChange: function (ref) { img = ref; } }));
    formModal({
      title: isNew ? 'Add a featured find' : 'Edit this find', form: form, saveLabel: isNew ? 'Add find' : 'Save changes',
      onSave: function () {
        clearErrs(form);
        var v = ui.formData(form), price = null, raw = v.price.replace(/[$,\s]/g, '');
        if (!img) err(form, 'img', 'Add a photo first.');
        if (!v.name.trim()) err(form, 'name', 'Give it a name.');
        if (raw !== '') { price = Number(raw); if (!isFinite(price) || price < 0) err(form, 'price', 'Type a number like 45, or leave it blank.'); else price = Math.round(price * 100) / 100; }
        if (showFirstErr(form)) return false;
        var id = isNew ? W.uid() : item.id;
        var ok = save(ctx, function (s) {
          s.featured = s.featured || [];
          var t = isNew ? null : byId(s.featured, id);
          if (!t) { t = { id: id }; s.featured.push(t); }
          t.name = v.name.trim(); t.desc = v.desc.trim(); t.size = v.size.trim(); t.price = price; t.status = v.status === 'sold' ? 'sold' : 'available'; t.img = img;
        }, isNew ? 'Find added.' : 'Changes saved.');
        if (!ok) return false;
        ctx.rerender();
      }
    });
  }

  section({
    id: 'featured', label: 'Featured finds', order: 30, concepts: ['essential'],
    render: function (el, st, ctx) {
      var list = st.featured || [];
      var avail = list.filter(function (x) { return x.status !== 'sold'; }).length;
      var root = ui.h('<div class="as-page">' +
        head('Featured finds', 'The pieces you show off on the homepage. The order here is the order on the website.', '<button type="button" class="btn btn--sm btn--red" data-add>Add a find</button>') +
        (list.length ? '<div class="as-tools"><span class="as-count">' + plural(list.length, 'find', 'finds') + ': ' + avail + ' available, ' + (list.length - avail) + ' sold</span><span class="as-hintline">Drag a card to move it, or use Earlier and Later.</span></div>' +
          '<div class="cards as-cards">' + list.map(function (x, i) {
            var sold = x.status === 'sold', nm = E(x.name);
            return '<div class="card as-card grab' + (sold ? ' is-sold' : '') + '" data-id="' + E(x.id) + '">' +
              '<div class="as-imgw"><img class="card__img" draggable="false" alt="' + nm + '" src="' + E(W.src(x.img, true)) + '"><span class="as-pos" aria-label="Position ' + (i + 1) + '">' + (i + 1) + '</span>' + (sold ? '<span class="as-flag" aria-hidden="true">Sold</span>' : '') + '</div>' +
              '<div class="card__b"><b>' + nm + '</b>' + (x.desc ? '<span class="as-desc">' + E(x.desc) + '</span>' : '') +
              '<div class="as-meta">' + (x.price == null || x.price === '' ? '<span class="tag as-muted">No price shown</span>' : '<span class="hangtag">' + E(W.money(x.price)) + '</span>') + (x.size ? '<span class="tag">Size ' + E(x.size) + '</span>' : '') + '</div>' +
              '<div>' + ui.statusChip(sold ? 'Sold' : 'Available') + '</div></div>' +
              '<div class="as-acts">' +
              '<button type="button" class="ib as-wide as-main" data-toggle>' + (sold ? 'Mark available' : 'Mark sold') + '</button>' +
              '<button type="button" class="ib" data-edit aria-label="Edit ' + nm + '">Edit</button>' +
              '<button type="button" class="ib ib--danger" data-del aria-label="Remove ' + nm + '">Remove</button>' +
              '<button type="button" class="ib" data-move="-1" aria-label="Move ' + nm + ' earlier"' + (i === 0 ? ' disabled' : '') + '>Earlier</button>' +
              '<button type="button" class="ib" data-move="1" aria-label="Move ' + nm + ' later"' + (i === list.length - 1 ? ' disabled' : '') + '>Later</button>' +
              '</div></div>';
          }).join('') + '</div>'
          : '<div class="empty"><b>No featured finds yet</b>Add the first piece you want people to see on the homepage.</div>') +
        '</div>');
      el.appendChild(root);

      root.querySelector('[data-add]').addEventListener('click', function () { findModal(ctx, null); });
      var cards = root.querySelector('.cards');
      if (cards) {
        cards.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var card = b.closest('[data-id]'), id = card.dataset.id, item = byId(ctx.state().featured, id);
          if (!item) return;
          if (b.hasAttribute('data-move')) { refocus = '[data-id="' + id + '"] [data-move="' + b.dataset.move + '"]'; return; }
          if (b.hasAttribute('data-toggle')) {
            var toSold = item.status !== 'sold';
            save(ctx, function (s) { byId(s.featured, id).status = toSold ? 'sold' : 'available'; }, toSold ? 'Marked sold.' : 'Marked available.');
            refocus = '[data-id="' + id + '"] [data-toggle]';
            ctx.rerender();
          } else if (b.hasAttribute('data-edit')) {
            findModal(ctx, item);
          } else if (b.hasAttribute('data-del')) {
            confirmBox('Remove "' + short(item.name) + '" from the website?', 'Remove').then(function (ok) {
              if (!ok) return;
              save(ctx, function (s) { s.featured = s.featured.filter(function (x) { return x.id !== id; }); }, 'Removed.');
              ctx.rerender();
            });
          }
        }, true);
        ui.sortable(cards, function (ids) {
          save(ctx, function (s) { s.featured = reorderSubset(s.featured, ids); }, 'Order saved.');
          ctx.rerender();
        });
      }
      if (takeParam('add', 'featured')) findModal(ctx, null);
    }
  });

  /* ================================================================== */
  /* 4 + 8. Photo grids: Gallery and Social gallery                      */
  /* ================================================================== */
  var photoView = { gallery: { cat: 'All', addCat: '' }, socialGallery: { cat: 'All', addCat: '' } };

  function photoModal(ctx, o, item) {
    var form = ui.h('<form class="as-form" novalidate>' +
      '<img class="as-bigimg" alt="" src="' + E(W.src(item.img, true)) + '">' +
      fText('Caption', 'caption', item.caption, { attrs: 'maxlength="' + o.capMax + '" autocomplete="off"', hint: o.capHint }) +
      (o.cats ? fSelect('Category', 'cat', item.cat, o.cats.map(function (c) { return [c, c]; })) : '') +
      HIDDEN_SUBMIT + '</form>');
    formModal({
      title: o.cats ? 'Edit this photo' : 'Edit the caption', form: form,
      onSave: function () {
        var v = ui.formData(form);
        var ok = save(ctx, function (s) {
          var t = byId(s[o.key], item.id); if (!t) return;
          t.caption = v.caption.trim(); if (o.cats) t.cat = v.cat;
        }, 'Changes saved.');
        if (!ok) return false;
        refocus = '[data-id="' + item.id + '"] [data-edit]';
        ctx.rerender();
      }
    });
  }

  function photoSection(o) {
    return function (el, st, ctx) {
      var view = photoView[o.key], all = st[o.key] || [];
      if (o.cats && view.cat !== 'All' && o.cats.indexOf(view.cat) < 0) view.cat = 'All';
      if (o.cats && o.cats.indexOf(view.addCat) < 0) view.addCat = o.cats[0];
      var list = o.cats && view.cat !== 'All' ? all.filter(function (x) { return x.cat === view.cat; }) : all;
      function addCatNow() { return o.cats ? (view.cat !== 'All' ? view.cat : view.addCat) : ''; }
      var addCat = addCatNow();

      var filters = '';
      if (o.cats) {
        filters = '<div class="as-tools"><div class="filters" role="group" aria-label="Show a category">' +
          chip('All', all.length, view.cat === 'All', 'data-cat="All"') +
          o.cats.map(function (c) { return chip(c, all.filter(function (x) { return x.cat === c; }).length, view.cat === c, 'data-cat="' + E(c) + '"'); }).join('') +
          '</div>' +
          (view.cat === 'All'
            ? '<label class="as-inline">New photos go in <select class="as-sel" data-addcat>' + o.cats.map(function (c) { return '<option' + (c === addCat ? ' selected' : '') + '>' + E(c) + '</option>'; }).join('') + '</select></label>'
            : '<span class="as-inline">New photos go in ' + E(addCat) + '.</span>') +
          '</div>';
      }

      var root = ui.h('<div class="as-page">' +
        head(o.title, o.sub, uploadLabel('Upload photos', true) + '<button type="button" class="btn btn--sm btn--paper" data-lib>Choose from shop photos</button>') +
        (o.note ? o.note.replace('{extra}', o.extraNote ? E(o.extraNote(ctx, all.length)) : '') : '') + filters +
        (list.length ? '<div class="as-tools"><span class="as-count">' + (o.cats && view.cat !== 'All' ? plural(list.length, 'photo', 'photos') + ' in ' + E(view.cat) : plural(list.length, 'photo', 'photos')) + '</span><span class="as-hintline">Drag a photo to move it, or use Earlier and Later.</span></div>' +
          '<div class="cards as-cards">' + list.map(function (x, i) {
            var what = x.caption ? E(x.caption) : 'photo ' + (i + 1);
            return '<div class="card as-card grab" data-id="' + E(x.id) + '">' +
              '<div class="as-imgw"><img class="card__img" draggable="false" alt="' + (x.caption ? E(x.caption) : o.title + ' photo ' + (i + 1)) + '" src="' + E(W.src(x.img, true)) + '">' + (view.cat === 'All' ? '<span class="as-pos" aria-label="Position ' + (i + 1) + '">' + (i + 1) + '</span>' : '') + '</div>' +
              '<div class="card__b">' + (x.caption ? '<b>' + E(x.caption) + '</b>' : '<span class="as-muted">No caption yet</span>') +
              (o.cats ? '<div class="as-meta"><span class="pill">' + E(x.cat || 'No category') + '</span></div>' : '') + '</div>' +
              '<div class="as-acts">' +
              '<button type="button" class="ib" data-move="-1" aria-label="Move ' + what + ' earlier"' + (i === 0 ? ' disabled' : '') + '>Earlier</button>' +
              '<button type="button" class="ib" data-move="1" aria-label="Move ' + what + ' later"' + (i === list.length - 1 ? ' disabled' : '') + '>Later</button>' +
              '<button type="button" class="ib" data-edit aria-label="Edit ' + what + '">Edit</button>' +
              '<button type="button" class="ib ib--danger" data-del aria-label="' + o.delWord + ' ' + what + '">' + o.delWord + '</button>' +
              '</div></div>';
          }).join('') + '</div>'
          : '<div class="empty"><b>' + (all.length ? 'No photos in ' + E(view.cat) + ' yet' : 'No photos yet') + '</b>Upload a few from your phone, or choose from the shop photos.</div>') +
        '</div>');
      el.appendChild(root);

      function add(refs, failed) {
        if (!refs.length) { warn(failed > 1 ? 'Those files could not be opened as photos.' : 'That file could not be opened as a photo.'); return; }
        var cat = addCatNow();
        var ok = save(ctx, function (s) {
          s[o.key] = s[o.key] || [];
          refs.forEach(function (r) {
            var it = { id: W.uid(), img: r, caption: '' };
            if (o.cats) it.cat = cat;
            s[o.key].push(it);
          });
        }, (refs.length === 1 ? 'Photo added.' : refs.length + ' photos added.') + (failed ? ' ' + plural(failed, 'file', 'files') + ' could not be opened.' : ''));
        if (ok) ctx.rerender();
      }
      wireUpload(root.querySelector('[data-up]'), o.max, add);
      root.querySelector('[data-lib]').addEventListener('click', function () { pickFromLibrary(function (slugs) { add(slugs, 0); }); });

      [].forEach.call(root.querySelectorAll('[data-cat]'), function (b) {
        b.addEventListener('click', function () { view.cat = b.dataset.cat; refocus = '[data-cat="' + b.dataset.cat + '"]'; ctx.rerender(); });
      });
      var sel = root.querySelector('[data-addcat]');
      if (sel) sel.addEventListener('change', function () { view.addCat = sel.value; });

      var cards = root.querySelector('.cards');
      if (cards) {
        cards.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var id = b.closest('[data-id]').dataset.id, item = byId(ctx.state()[o.key], id);
          if (!item) return;
          if (b.hasAttribute('data-move')) { refocus = '[data-id="' + id + '"] [data-move="' + b.dataset.move + '"]'; return; }
          if (b.hasAttribute('data-edit')) photoModal(ctx, o, item);
          else if (b.hasAttribute('data-del')) {
            confirmBox(o.delAsk, o.delWord).then(function (ok) {
              if (!ok) return;
              save(ctx, function (s) { s[o.key] = s[o.key].filter(function (x) { return x.id !== id; }); }, o.delDone);
              ctx.rerender();
            });
          }
        }, true);
        ui.sortable(cards, function (ids) {
          save(ctx, function (s) { s[o.key] = reorderSubset(s[o.key], ids); }, 'Order saved.');
          ctx.rerender();
        });
      }
      if (takeParam('focus', o.id) === 'upload') later(function () { var i = root.querySelector('[data-up] input'); if (i) i.focus(); });
    };
  }

  section({
    id: 'gallery', label: 'Gallery', order: 40,
    render: photoSection({
      id: 'gallery', key: 'gallery', title: 'Gallery', cats: W.GALLERY_CATS, max: 1000, capMax: 120,
      sub: 'Photos of the shop, the pieces and the people. You can upload several at once.',
      capHint: 'A few words about the photo. It also helps people who use a screen reader.',
      delWord: 'Delete', delAsk: 'Delete this photo from the gallery?', delDone: 'Deleted.'
    })
  });

  /* ================================================================== */
  /* 5. Events and announcements                                         */
  /* ================================================================== */
  var evView = { type: 'all' };

  function eventModal(ctx, item, presetType) {
    var isNew = !item, noon = new Date(); noon.setHours(12, 0, 0, 0);
    var d = item || { type: presetType === 'announcement' ? 'announcement' : 'event', title: '', date: noon.toISOString(), time: '', place: '', body: '', img: '', published: true };
    var img = d.img || '';
    var form = ui.h('<form class="as-form" novalidate><div class="formgrid">' +
      fSelect('Type', 'type', d.type === 'announcement' ? 'announcement' : 'event', [['event', 'Event'], ['announcement', 'Announcement']]) +
      fText('Date', 'date', ui.dateInput(d.date), { type: 'date' }) +
      fText('Title', 'title', d.title, { cls: 'full', attrs: 'maxlength="90" autocomplete="off"' }) +
      fText('Time', 'time', d.time, { cls: 'as-evonly', attrs: 'maxlength="60" autocomplete="off"', hint: 'Write it the way you would say it, like 10am to noon.' }) +
      fText('Place', 'place', d.place, { cls: 'as-evonly', attrs: 'maxlength="90" autocomplete="off"' }) +
      fArea('Details', 'body', d.body, { cls: 'full', rows: 4, attrs: 'maxlength="600"' }) +
      '</div>' +
      '<div class="field" data-f="img"><span class="lbl">Promotional graphic (optional)</span><div data-pick></div></div>' +
      '<div class="field"><span class="lbl">Published</span>' + ui.toggle('published', d.published !== false, 'Show this on the website') + '<span class="hint">Turn it off to keep a draft only you can see.</span></div>' +
      HIDDEN_SUBMIT + '</form>');
    form.querySelector('[data-pick]').appendChild(ui.imagePicker({ value: img, allowNone: true, onChange: function (ref) { img = ref; }, hint: 'A flyer or photo. Optional. JPG or PNG from your phone works.' }));
    var m = formModal({
      title: isNew ? (d.type === 'announcement' ? 'Post an announcement' : 'Add an event') : 'Edit ' + (d.type === 'announcement' ? 'announcement' : 'event'),
      form: form, saveLabel: 'Save changes',
      onSave: function () {
        clearErrs(form);
        var v = ui.formData(form), isEv = v.type !== 'announcement';
        if (!v.title.trim()) err(form, 'title', 'Give it a title.');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) err(form, 'date', 'Pick a date.');
        if (showFirstErr(form)) return false;
        var id = isNew ? W.uid() : item.id, pub = !!v.published;
        var done = !isNew ? 'Changes saved.' : !pub ? 'Draft saved.' : isEv ? 'Event added.' : 'Announcement posted.';
        var ok = save(ctx, function (s) {
          s.events = s.events || [];
          var t = isNew ? null : byId(s.events, id);
          if (!t) { t = { id: id }; s.events.push(t); }
          t.type = isEv ? 'event' : 'announcement';
          t.title = v.title.trim(); t.date = dayToIso(v.date, isNew ? null : item.date);
          t.time = isEv ? v.time.trim() : ''; t.place = isEv ? v.place.trim() : '';
          t.body = v.body.trim(); t.img = img; t.published = pub;
          delete t.sample;
        }, done);
        if (!ok) return false;
        if (evView.type !== 'all' && evView.type !== (isEv ? 'event' : 'announcement')) evView.type = 'all';
        ctx.rerender();
      }
    });
    function sync() {
      var isEv = form.elements.type.value !== 'announcement', pub = form.elements.published.checked;
      [].forEach.call(form.querySelectorAll('.as-evonly'), function (f) { f.hidden = !isEv; });
      if (isNew && m && m.saveBtn) m.saveBtn.textContent = !pub ? 'Save draft' : isEv ? 'Add event' : 'Post announcement';
    }
    form.elements.type.addEventListener('change', sync);
    form.elements.published.addEventListener('change', sync);
    sync();
  }

  section({
    id: 'events', label: 'Events and announcements', order: 50,
    render: function (el, st, ctx) {
      var all = st.events || [];
      var nEv = all.filter(function (x) { return x.type === 'event'; }).length, nAn = all.length - nEv;
      var list = all.filter(function (x) { return evView.type === 'all' || (evView.type === 'event') === (x.type === 'event'); });
      var up = list.filter(function (x) { return !isPast(x.date); }).sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
      var past = list.filter(function (x) { return isPast(x.date); }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

      function row(x) {
        var isEv = x.type === 'event', t = E(x.title);
        var sub = isEv ? [x.time, x.place].filter(Boolean).join(', ') : '';
        if (!sub && x.body) sub = x.body.length > 80 ? x.body.slice(0, 78).replace(/\s+\S*$/, '') + '...' : x.body;
        return '<tr data-id="' + E(x.id) + '">' +
          '<td class="cell-main"><div class="cellmain">' + (x.img ? '<img class="thumb" alt="" src="' + E(W.src(x.img, true)) + '">' : '') + '<div><b>' + t + '</b>' + (sub ? '<small>' + E(sub) + '</small>' : '') + (x.sample ? '<span class="sample">Sample</span>' : '') + '</div></div></td>' +
          '<td data-l="Type"><span class="pill' + (isEv ? ' pill--solid' : '') + '">' + (isEv ? 'Event' : 'Announcement') + '</span></td>' +
          '<td data-l="Date" class="as-nowrap">' + E(niceDate(x.date)) + '</td>' +
          '<td data-l="Status">' + (x.published ? '<span class="st st--on">Published</span>' : '<span class="st st--draft">Draft</span>') + '</td>' +
          '<td class="cell-actions"><div class="rowbtns">' +
          '<button type="button" class="ib" data-pub aria-label="' + (x.published ? 'Unpublish ' : 'Publish ') + t + '">' + (x.published ? 'Unpublish' : 'Publish') + '</button>' +
          '<button type="button" class="ib" data-edit aria-label="Edit ' + t + '">Edit</button>' +
          '<button type="button" class="ib ib--danger" data-del aria-label="Delete ' + t + '">Delete</button>' +
          '</div></td></tr>';
      }
      function table(title, rows, emptyMsg, hint) {
        return '<div class="panel"><div class="panel__h"><h2>' + title + '</h2><span class="tag">' + plural(rows.length, 'item', 'items') + '</span></div><div class="panel__b panel__b--flush">' +
          (hint && rows.length ? '<p class="as-hintline as-panelhint">' + hint + '</p>' : '') +
          (rows.length ? '<div class="tbl-wrap"><table class="tbl tbl--stack as-tbl"><thead><tr><th>Title</th><th>Type</th><th>Date</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + rows.map(row).join('') + '</tbody></table></div>'
            : '<div class="panel__b"><p class="as-muted">' + emptyMsg + '</p></div>') +
          '</div></div>';
      }
      var word = evView.type === 'event' ? 'events' : evView.type === 'announcement' ? 'announcements' : 'events or announcements';
      var root = ui.h('<div class="as-page">' +
        head('Events and announcements', 'Shows, pop-ups, drops and news. Drafts stay hidden until you publish them.',
          '<button type="button" class="btn btn--sm btn--red" data-new="event">Add an event</button><button type="button" class="btn btn--sm btn--paper" data-new="announcement">Post an announcement</button>') +
        '<div class="as-tools"><div class="filters" role="group" aria-label="Show">' +
        chip('All', all.length, evView.type === 'all', 'data-type="all"') +
        chip('Events', nEv, evView.type === 'event', 'data-type="event"') +
        chip('Announcements', nAn, evView.type === 'announcement', 'data-type="announcement"') +
        '</div><span class="sample">Items marked Sample are examples</span></div>' +
        (all.length ? table('Upcoming', up, 'No upcoming ' + word + '. Add one with the buttons above.') + table('Past', past, 'No past ' + word + '.', 'Past events come off the website on their own. Announcements stay up until you unpublish or delete them.')
          : '<div class="empty"><b>Nothing posted yet</b>Add your first event, or post an announcement.</div>') +
        '</div>');
      el.appendChild(root);

      [].forEach.call(root.querySelectorAll('[data-new]'), function (b) { b.addEventListener('click', function () { eventModal(ctx, null, b.dataset['new']); }); });
      [].forEach.call(root.querySelectorAll('[data-type]'), function (b) {
        b.addEventListener('click', function () { evView.type = b.dataset.type; refocus = '[data-type="' + b.dataset.type + '"]'; ctx.rerender(); });
      });
      root.addEventListener('click', function (e) {
        var b = e.target.closest('tr[data-id] button'); if (!b) return;
        var id = b.closest('tr').dataset.id, item = byId(ctx.state().events, id);
        if (!item) return;
        if (b.hasAttribute('data-pub')) {
          var to = !item.published;
          save(ctx, function (s) { byId(s.events, id).published = to; }, to ? 'Published.' : 'Unpublished.');
          refocus = 'tr[data-id="' + id + '"] [data-pub]';
          ctx.rerender();
        } else if (b.hasAttribute('data-edit')) {
          eventModal(ctx, item);
        } else if (b.hasAttribute('data-del')) {
          confirmBox('Delete "' + short(item.title) + '"? This cannot be undone.', 'Delete').then(function (ok) {
            if (!ok) return;
            save(ctx, function (s) { s.events = s.events.filter(function (x) { return x.id !== id; }); }, 'Deleted.');
            ctx.rerender();
          });
        }
      });
      var preset = takeParam('new', 'events');
      if (preset) eventModal(ctx, null, preset);
    }
  });

  /* ================================================================== */
  /* 6. Business info                                                    */
  /* ================================================================== */
  function socialUrl(net, raw) {
    var v = String(raw || '').trim(); if (!v) return '';
    if (/^https?:\/\/\S+\.\S+/i.test(v)) return v;
    if (/^https?:/i.test(v)) return null;
    if (/^(www\.)?[\w-]+\.(com|net|org|co|be|gg|me|tv|io)(\/\S*)?$/i.test(v)) return 'https://' + v;
    var hnd = v.replace(/^@/, '');
    if (!/^[\w.-]+$/.test(hnd)) return null;
    return { instagram: 'https://www.instagram.com/' + hnd + '/', youtube: 'https://www.youtube.com/@' + hnd, tiktok: 'https://www.tiktok.com/@' + hnd, facebook: 'https://www.facebook.com/' + hnd }[net];
  }
  function nicePhone(raw) {
    var v = String(raw || '').trim(), dg = v.replace(/\D/g, '');
    if (dg.length === 11 && dg.charAt(0) === '1') dg = dg.slice(1);
    return dg.length === 10 ? '(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6) : v;
  }

  section({
    id: 'business', label: 'Business info', order: 60,
    render: function (el, st, ctx, me) {
      var b = st.business || {}, soc = b.social || {};
      var hours = (b.hours && b.hours.length === 7) ? b.hours : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(function (d) { return { d: d, closed: false, open: '11:00', close: '19:00' }; });
      var hol = (b.holiday || []).map(function (h) { return { id: h.id || W.uid(), date: h.date || '', label: h.label || '', hours: h.hours || '' }; });
      var street = String(b.address1 || ''), isPlaceholder = street.trim().toLowerCase() === STREET_PLACEHOLDER;
      var dirty = false;
      me.dirty = function () { return dirty; };

      var root = ui.h('<div class="as-page">' +
        head('Business info', 'Hours, address, phone and links. Change them here and every place they appear on your website changes too.') +
        (b.sampleInfo ? '<p class="note as-note"><b>These are sample details.</b> The address and hours on the website are examples until you save your real street address here.</p>' : '') +
        '<form novalidate>' +

        '<div class="panel" id="as-hours"><div class="panel__h"><h2>Opening hours</h2>' + (b.sampleInfo ? '<span class="sample">Sample hours</span>' : '') + '</div><div class="panel__b panel__b--flush">' +
        hours.map(function (h, i) {
          var a = fid(), c = fid();
          return '<div class="as-hr' + (h.closed ? ' is-closed' : '') + '" data-hr="' + i + '" role="group" aria-label="' + E(h.d) + '">' +
            '<span class="as-hr__d">' + E(h.d) + '</span>' +
            '<label class="tog as-closed"><input type="checkbox" name="h' + i + 'closed"' + (h.closed ? ' checked' : '') + '><i></i><span>Closed<span class="sr"> on ' + E(h.d) + '</span></span></label>' +
            '<div class="field"><label for="' + a + '">Opens</label><input id="' + a + '" type="time" name="h' + i + 'open" value="' + E(h.open || '') + '"' + (h.closed ? ' disabled' : '') + '></div>' +
            '<div class="field"><label for="' + c + '">Closes</label><input id="' + c + '" type="time" name="h' + i + 'close" value="' + E(h.close || '') + '"' + (h.closed ? ' disabled' : '') + '></div>' +
            '</div>';
        }).join('') +
        '</div></div>' +

        '<div class="panel" id="as-holiday"><div class="panel__h"><h2>Holiday hours</h2></div><div class="panel__b panel__b--flush"><div data-hols></div>' +
        '<div class="as-holadd"><button type="button" class="btn btn--sm btn--paper" data-addhol>Add a holiday</button></div></div></div>' +

        '<div class="panel" id="as-address"><div class="panel__h"><h2>Address and contact</h2></div><div class="panel__b"><div class="formgrid">' +
        fText('Street address', 'address1', isPlaceholder ? '' : street, { cls: 'full', attrs: 'maxlength="90" autocomplete="off" placeholder="Number and street"', hint: b.sampleInfo ? 'Not set yet. The website shows a placeholder until you add it.' : '' }) +
        fText('City', 'city', b.city, { attrs: 'maxlength="50" autocomplete="off"' }) +
        '<div class="as-two">' +
        fText('State', 'state', b.state, { attrs: 'maxlength="2" autocomplete="off" autocapitalize="characters"' }) +
        fText('ZIP', 'zip', b.zip, { attrs: 'maxlength="10" inputmode="numeric" autocomplete="off"' }) +
        '</div>' +
        fText('Phone', 'phone', b.phone, { type: 'tel', attrs: 'maxlength="24" autocomplete="off"', hint: 'Shown on the website so people can tap to call.' }) +
        fText('Public email', 'email', b.email, { type: 'email', attrs: 'maxlength="90" autocomplete="off" autocapitalize="none"', hint: 'Shown on the website. Leave it empty to hide it.' }) +
        '</div></div></div>' +

        '<div class="panel" id="as-social"><div class="panel__h"><h2>Social links</h2></div><div class="panel__b"><div class="formgrid">' +
        fText('Instagram', 'instagram', soc.instagram, { attrs: 'maxlength="160" autocomplete="off" autocapitalize="none" spellcheck="false"' }) +
        fText('YouTube', 'youtube', soc.youtube, { attrs: 'maxlength="160" autocomplete="off" autocapitalize="none" spellcheck="false"' }) +
        fText('TikTok', 'tiktok', soc.tiktok, { attrs: 'maxlength="160" autocomplete="off" autocapitalize="none" spellcheck="false"' }) +
        fText('Facebook', 'facebook', soc.facebook, { attrs: 'maxlength="160" autocomplete="off" autocapitalize="none" spellcheck="false"' }) +
        '<p class="as-hintline full">Paste the full link, or just type the username. Leave one empty and its icon stays off the website.</p>' +
        '</div></div></div>' +

        '<div class="savebar"><span class="as-savemsg" data-msg role="status">No changes yet.</span><div class="as-actions"><a class="btn btn--sm btn--paper" href="' + E(ctx.siteUrl) + '" target="_blank" rel="noopener">View website</a><button type="submit" class="btn btn--sm btn--red">Save changes</button></div></div>' +
        '</form></div>');
      el.appendChild(root);

      var form = root.querySelector('form'), msg = root.querySelector('[data-msg]'), holBox = root.querySelector('[data-hols]');
      function touch() { dirty = true; msg.textContent = 'You have changes that are not saved yet.'; msg.classList.add('is-dirty'); }

      function readHols() {
        [].forEach.call(holBox.querySelectorAll('[data-hol]'), function (r) {
          var h = byId(hol, r.dataset.hol); if (!h) return;
          [].forEach.call(r.querySelectorAll('[data-k]'), function (i) { h[i.dataset.k] = i.value; });
        });
      }
      function paintHols() {
        holBox.innerHTML = hol.length ? hol.map(function (h) {
          var a = fid(), c = fid(), d = fid();
          return '<div class="as-hol" data-hol="' + E(h.id) + '">' +
            '<div class="field"><label for="' + a + '">Date</label><input id="' + a + '" type="date" data-k="date" value="' + E(h.date) + '"></div>' +
            '<div class="field"><label for="' + c + '">Holiday</label><input id="' + c + '" type="text" data-k="label" maxlength="50" autocomplete="off" value="' + E(h.label) + '"></div>' +
            '<div class="field"><label for="' + d + '">Hours that day</label><input id="' + d + '" type="text" data-k="hours" maxlength="40" autocomplete="off" placeholder="Closed, or 11 to 3" value="' + E(h.hours) + '"></div>' +
            '<button type="button" class="ib ib--danger" data-rmhol aria-label="Remove ' + E(h.label || 'this holiday') + '">Remove</button>' +
            '</div>';
        }).join('') : '<p class="as-muted" style="padding:14px 16px 0">No holiday hours listed.</p>';
      }
      paintHols();
      root.querySelector('[data-addhol]').addEventListener('click', function () {
        readHols(); var n = { id: W.uid(), date: '', label: '', hours: '' }; hol.push(n); paintHols(); touch();
        var i = holBox.querySelector('[data-hol="' + n.id + '"] input'); if (i) i.focus();
      });
      holBox.addEventListener('click', function (e) {
        var bt = e.target.closest('[data-rmhol]'); if (!bt) return;
        readHols(); var id = bt.closest('[data-hol]').dataset.hol;
        hol = hol.filter(function (h) { return h.id !== id; }); paintHols(); touch();
        root.querySelector('[data-addhol]').focus();
      });

      [].forEach.call(root.querySelectorAll('[data-hr]'), function (r) {
        var cb = r.querySelector('input[type=checkbox]');
        cb.addEventListener('change', function () {
          r.classList.toggle('is-closed', cb.checked);
          [].forEach.call(r.querySelectorAll('input[type=time]'), function (t) { t.disabled = cb.checked; });
        });
      });
      form.addEventListener('input', touch);
      form.addEventListener('change', touch);

      form.addEventListener('submit', function (e) {
        e.preventDefault(); clearErrs(form); readHols();
        var v = ui.formData(form);
        var newHours = hours.map(function (h, i) {
          var o = { d: h.d, closed: !!v['h' + i + 'closed'], open: v['h' + i + 'open'], close: v['h' + i + 'close'] };
          var r = root.querySelector('[data-hr="' + i + '"]');
          if (!o.closed) {
            if (!o.open || !o.close) errOn(r.querySelectorAll('.field')[o.open ? 1 : 0], 'Set a time, or mark the day closed.');
            else if (o.close <= o.open) errOn(r.querySelectorAll('.field')[1], 'Closing time needs to be after opening time.');
          } else { o.open = o.open || h.open || '11:00'; o.close = o.close || h.close || '19:00'; }
          return o;
        });
        var newHol = [];
        hol.forEach(function (h) {
          var date = h.date, label = h.label.trim(), hrs = h.hours.trim(), r = holBox.querySelector('[data-hol="' + h.id + '"]');
          if (!date && !label && !hrs) return;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errOn(r.querySelectorAll('.field')[0], 'Pick a date.');
          else if (!hrs) errOn(r.querySelectorAll('.field')[2], 'Say Closed, or the hours for that day.');
          newHol.push({ id: h.id, date: date, label: label, hours: hrs });
        });
        var email = v.email.trim(), zip = v.zip.trim(), phone = v.phone.trim();
        if (!v.city.trim()) err(form, 'city', 'Add the city.');
        if (zip && !/^\d{5}(-\d{4})?$/.test(zip)) err(form, 'zip', 'ZIP codes have 5 digits.');
        if (phone && phone.replace(/\D/g, '').length < 10) err(form, 'phone', 'Include the area code, like (205) 555-0100.');
        if (email && !looksLikeEmail(email)) err(form, 'email', 'That does not look like an email address.');
        var links = {};
        ['instagram', 'youtube', 'tiktok', 'facebook'].forEach(function (n) {
          var u = socialUrl(n, v[n]);
          if (u === null) err(form, n, 'That does not look like a link or a username.'); else links[n] = u;
        });
        if (showFirstErr(form)) { warn('Not saved yet. Check the highlighted boxes.'); return; }

        var st1 = v.address1.trim(), real = !!st1 && st1.toLowerCase() !== STREET_PLACEHOLDER;
        newHol.sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : 0; });
        var ok = save(ctx, function (s) {
          var t = s.business = s.business || {};
          t.hours = newHours; t.holiday = newHol;
          t.city = v.city.trim(); t.state = v.state.trim().toUpperCase(); t.zip = zip;
          t.phone = nicePhone(phone); t.email = email;
          t.social = t.social || {};
          Object.keys(links).forEach(function (n) { t.social[n] = links[n]; });
          if (real) { t.address1 = st1; t.sampleInfo = false; t.mapQuery = W.addressLine(t); }
          else if (!t.sampleInfo) { t.address1 = ''; t.mapQuery = W.addressLine(t) || t.mapQuery; }
        }, 'Changes saved. The demo website is updated.');
        if (ok) { dirty = false; ctx.rerender(); }
      });

      var focus = takeParam('focus', 'business');
      if (focus) later(function () { var p = root.querySelector('#as-' + focus); if (p) p.scrollIntoView(); });
    }
  });

  /* ================================================================== */
  /* 7. Inquiries                                                        */
  /* ================================================================== */
  var inqView = { status: 'all', type: 'all' };
  function statusLabel(k) { var s = STATUS.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : String(k || ''); }
  function setStatus(ctx, id, to) {
    return save(ctx, function (s) { var q = byId(s.inquiries, id); if (q) q.status = to; }, 'Marked ' + statusLabel(to).toLowerCase() + '.');
  }
  function deleteInquiry(ctx, q) {
    confirmBox('Delete the inquiry from ' + short(q.name) + '? This cannot be undone.', 'Delete').then(function (ok) {
      if (!ok) return;
      save(ctx, function (s) { s.inquiries = s.inquiries.filter(function (x) { return x.id !== q.id; }); }, 'Deleted.');
      ctx.rerender();
    });
  }
  function openInquiry(ctx, id) {
    var q = byId(ctx.state().inquiries, id); if (!q) return;
    var none = '<span class="as-muted">Not given</span>', tel = String(q.phone || '').replace(/[^\d+]/g, '');
    var shop = (ctx.state().business || {}).name || 'The Wood';
    var body = ui.h('<div class="as-form">' +
      '<p class="as-inqmeta"><b>' + E(q.type) + '</b><span>Received ' + E(fullDate(q.at)) + ' (' + E(ui.ago(q.at)) + ')</span>' + (q.test ? '<span class="sample">Test inquiry</span>' : '') + '</p>' +
      '<div><span class="tag">Message</span><div class="as-msg">' + E(q.message) + '</div></div>' +
      '<dl class="kv">' +
      '<dt>Item of interest</dt><dd>' + (q.item ? E(q.item) : none) + '</dd>' +
      '<dt>Email</dt><dd>' + (q.email ? '<a href="mailto:' + E(q.email) + '">' + E(q.email) + '</a>' : none) + '</dd>' +
      '<dt>Phone</dt><dd>' + (q.phone ? '<a href="tel:' + E(tel) + '">' + E(q.phone) + '</a>' : none) + '</dd>' +
      '</dl>' +
      ((q.email || q.phone) ? '<div class="as-actions">' +
        (q.email ? '<a class="btn btn--sm btn--paper" href="mailto:' + E(q.email) + '?subject=' + encodeURIComponent('Your message to ' + shop) + '">Reply by email</a>' : '') +
        (q.phone ? '<a class="btn btn--sm btn--paper" href="tel:' + E(tel) + '">Call</a>' : '') + '</div>' : '') +
      '<div><span class="tag">Status</span><div class="filters" role="group" aria-label="Status" style="margin-top:6px">' +
      STATUS.map(function (s) { return chip(s[1], null, q.status === s[0], 'data-set="' + s[0] + '"'); }).join('') + '</div></div>' +
      '</div>');
    var m = ui.modal({
      title: q.name || 'Inquiry', body: body,
      onClose: function () { var t = document.querySelector('[data-open="' + id + '"]'); if (t) { try { t.focus({ preventScroll: true }); } catch (e) {} } },
      actions: [{ label: 'Delete', onClick: function () { setTimeout(function () { deleteInquiry(ctx, q); }, 0); } }, { label: 'Done', kind: 'primary' }]
    });
    tagModal(m);
    [].forEach.call(body.querySelectorAll('[data-set]'), function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-pressed') === 'true') return;
        if (!setStatus(ctx, id, b.dataset.set)) return;
        [].forEach.call(body.querySelectorAll('[data-set]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        ctx.rerender();
      });
    });
  }

  section({
    id: 'inquiries', label: 'Inquiries', order: 70,
    badge: function (st) { return (st.inquiries || []).filter(function (q) { return q.status === 'new'; }).length; },
    render: function (el, st, ctx) {
      var all = (st.inquiries || []).slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
      var b = st.business || {}, types = W.INQUIRY_TYPES || [];
      if (inqView.type !== 'all' && types.indexOf(inqView.type) < 0) inqView.type = 'all';
      function okType(q) { return inqView.type === 'all' || q.type === inqView.type; }
      function okStatus(q) { return inqView.status === 'all' || q.status === inqView.status; }
      var list = all.filter(function (q) { return okType(q) && okStatus(q); });
      var byType = all.filter(okType), byStatus = all.filter(okStatus);

      function row(q) {
        var nm = E(q.name), snippet = String(q.message || '');
        if (snippet.length > 74) snippet = snippet.slice(0, 72).replace(/\s+\S*$/, '') + '...';
        return '<tr data-id="' + E(q.id) + '"' + (q.status === 'new' ? ' class="is-new"' : '') + '>' +
          '<td class="cell-main as-who"><button type="button" class="as-link" data-open="' + E(q.id) + '">' + nm + '</button>' + (q.test ? '<span class="sample">Test</span>' : '') + '<small>' + E(q.type) + '</small><small>' + E(snippet) + '</small></td>' +
          '<td data-l="Item of interest">' + (q.item ? E(q.item) : '<span class="as-muted">None</span>') + '</td>' +
          '<td data-l="Received" class="as-nowrap"><span title="' + E(fullDate(q.at)) + '">' + E(ui.ago(q.at)) + '</span></td>' +
          '<td data-l="Status">' + ui.statusChip(statusLabel(q.status)) + '</td>' +
          '<td class="cell-actions"><div class="rowbtns">' +
          '<select class="as-sel" data-status aria-label="Change status for ' + nm + '">' + STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (q.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select>' +
          '<button type="button" class="ib" data-view aria-label="Open the inquiry from ' + nm + '">Open</button>' +
          '<button type="button" class="ib ib--danger" data-del aria-label="Delete the inquiry from ' + nm + '">Delete</button>' +
          '</div></td></tr>';
      }

      var root = ui.h('<div class="as-page">' +
        head('Inquiries', 'Messages sent through the contact form on your website. <span class="sample">Sample data</span>') +

        '<div class="panel"><div class="panel__h"><h2>Where inquiries are sent</h2></div><div class="panel__b"><form class="as-form" novalidate data-emailform>' +
        '<div class="as-send">' + fText('Send inquiries to this email', 'inquiryEmail', b.inquiryEmail, { type: 'email', attrs: 'maxlength="90" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="you@yourshop.com"' }) +
        '<button type="submit" class="btn btn--sm btn--red">Save email</button></div>' +
        '<p class="as-hintline">On the live site, each form submission is emailed to this address and also saved here. In this demo nothing is emailed.</p>' +
        '<div class="as-actions"><button type="button" class="btn btn--sm btn--paper" data-test>Send a test inquiry</button></div>' +
        '</form></div></div>' +

        '<div class="as-frow">' +
        '<div><span class="tag">Status</span><div class="filters" role="group" aria-label="Filter by status">' +
        chip('All', byType.length, inqView.status === 'all', 'data-fs="all"') +
        STATUS.map(function (s) { return chip(s[1], byType.filter(function (q) { return q.status === s[0]; }).length, inqView.status === s[0], 'data-fs="' + s[0] + '"'); }).join('') + '</div></div>' +
        '<div><span class="tag">Type</span><div class="filters" role="group" aria-label="Filter by inquiry type">' +
        chip('All', byStatus.length, inqView.type === 'all', 'data-ft="all"') +
        types.map(function (t) { return chip(TYPE_SHORT[t] || t, byStatus.filter(function (q) { return q.type === t; }).length, inqView.type === t, 'data-ft="' + E(t) + '" title="' + E(t) + '"'); }).join('') + '</div></div>' +
        '</div>' +

        (list.length ? '<div class="panel"><div class="panel__b panel__b--flush"><div class="tbl-wrap"><table class="tbl tbl--stack as-tbl as-inq"><thead><tr><th>From</th><th>Item of interest</th><th>Received</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' + list.map(row).join('') + '</tbody></table></div></div></div>'
          : all.length ? '<div class="empty"><b>Nothing matches these filters</b>Try a different status or type.<div style="margin-top:14px"><button type="button" class="btn btn--sm btn--paper" data-clear>Show all inquiries</button></div></div>'
            : '<div class="empty"><b>No inquiries yet</b>When someone fills in the contact form on your website, their message lands here.</div>') +
        '</div>');
      el.appendChild(root);

      var ef = root.querySelector('[data-emailform]');
      ef.addEventListener('submit', function (e) {
        e.preventDefault(); clearErrs(ef);
        var v = ef.elements.inquiryEmail.value.trim();
        if (!v) err(ef, 'inquiryEmail', 'Type the email address inquiries should go to.');
        else if (!looksLikeEmail(v)) err(ef, 'inquiryEmail', 'That does not look like an email address. Check for a typo.');
        if (showFirstErr(ef)) return;
        ef.elements.inquiryEmail.value = v; ef.elements.inquiryEmail.defaultValue = v;
        save(ctx, function (s) { s.business = s.business || {}; s.business.inquiryEmail = v; }, 'Email saved.');
      });
      root.querySelector('[data-test]').addEventListener('click', function () {
        var ok = save(ctx, function (s) {
          s.inquiries = s.inquiries || [];
          s.inquiries.push({ id: W.uid(), at: new Date().toISOString(), name: 'Test inquiry (sample)', email: 'test.customer@example.com', phone: '(205) 555-0100', type: 'General question', item: '', message: 'This is a test inquiry sent from the dashboard, so you can see what a new message looks like. It is safe to delete.', status: 'new', test: true });
        }, 'Test inquiry sent. In this demo nothing is emailed.');
        if (!ok) return;
        inqView.status = 'all'; inqView.type = 'all'; refocus = '[data-test]';
        ctx.rerender();
      });
      [].forEach.call(root.querySelectorAll('[data-fs]'), function (bt) { bt.addEventListener('click', function () { inqView.status = bt.dataset.fs; refocus = '[data-fs="' + bt.dataset.fs + '"]'; ctx.rerender(); }); });
      [].forEach.call(root.querySelectorAll('[data-ft]'), function (bt) { bt.addEventListener('click', function () { inqView.type = bt.dataset.ft; refocus = '[data-ft="' + bt.dataset.ft + '"]'; ctx.rerender(); }); });
      var clr = root.querySelector('[data-clear]');
      if (clr) clr.addEventListener('click', function () { inqView.status = 'all'; inqView.type = 'all'; ctx.rerender(); });

      root.addEventListener('click', function (e) {
        var bt = e.target.closest('tr[data-id] button'); if (!bt) return;
        var id = bt.closest('tr').dataset.id, q = byId(ctx.state().inquiries, id);
        if (!q) return;
        if (bt.hasAttribute('data-del')) deleteInquiry(ctx, q); else openInquiry(ctx, id);
      });
      root.addEventListener('change', function (e) {
        var s = e.target.closest('select[data-status]'); if (!s) return;
        var id = s.closest('tr').dataset.id;
        if (setStatus(ctx, id, s.value)) { refocus = 'tr[data-id="' + id + '"] select[data-status]'; ctx.rerender(); }
      });

      var open = takeParam('open', 'inquiries');
      if (open) openInquiry(ctx, open);
    }
  });

  /* ================================================================== */
  /* 8. Social gallery                                                   */
  /* ================================================================== */
  section({
    id: 'social', label: 'Social gallery', order: 80,
    render: photoSection({
      id: 'social', key: 'socialGallery', title: 'Social gallery', cats: null, max: 900, capMax: 60,
      sub: 'The square photos in the Instagram section of your website.',
      extraNote: function (ctx, n) { return ctx.concept === 'commerce' ? ' The store homepage shows the first 6, so put your favorites first.' : ''; },
      note: '<p class="note as-note">These are photos the shop picks by hand, not a live Instagram feed. Add the ones you like and they stay until you change them.{extra} Your Instagram and other links are set in <a href="#/business?focus=social"><b>Business info</b></a>.</p>',
      capHint: 'Keep it short. A few words is plenty.',
      delWord: 'Remove', delAsk: 'Remove this photo from the social gallery?', delDone: 'Removed.'
    })
  });
})();
