/* Contractor dashboard engine. One product, six industry configs (see data.js).
   Layout of this file:
     1. setup, helpers, formatting
     2. store (sessionStorage per slug, subscribe/save)
     3. UI kit: icons, chips, forms, sheet, confirm, toast
     4. shell: sidebar, top bar, tabs, router
     5. sections: overview, leads, estimates, projects, schedule, tracker, website, customers
     6. events (delegated)
   Nothing here talks to a server. State lives in sessionStorage for this browser session. */
(function () {
  'use strict';

  /* ───────────── 1. setup ───────────── */
  const params = new URLSearchParams(location.search);
  const C = window.WD_CONCEPT(params.get('c') || 'halden-rowe');
  const slug = C.slug;
  const CFG = window.WD_DASH.config(slug);
  const L = CFG.labels;
  const KEY = 'wdc:' + slug + ':dash';
  const CONTENT_KEY = 'wdc:' + slug + ':content';
  let framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }

  const SHORT = {
    'halden-rowe': ['Inquiries', 'Proposals', 'Projects'], anvilcrest: ['Leads', 'Estimates', 'Jobs'], clearwell: ['Requests', 'Quotes', 'Tickets'],
    fernhollow: ['Inquiries', 'Proposals', 'Projects'], corevolt: ['Leads', 'Estimates', 'Jobs'], bulwark: ['Requests', 'Bids', 'Jobs']
  }[slug];

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lc = s => String(s).toLowerCase();
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || (/[^aeiou]y$/.test(one) ? one.slice(0, -1) + 'ies' : one + 's')));

  const fmt0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const fmt2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtC = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
  const money = n => fmt0.format(Math.round(n || 0));
  const money2 = n => fmt2.format(n || 0);
  const moneyC = n => fmtC.format(n || 0);
  const round2 = n => Math.round(n * 100) / 100;

  /* dates: ISO strings in LOCAL time, never UTC */
  const pad = n => (n < 10 ? '0' : '') + n;
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
  const todayISO = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const dayDiff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
  const dFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const dFmtLong = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const dFmtShort = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const dFmtFull = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const mFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
  const fmtDay = s => s ? dFmt.format(parse(s)) : 'Not set';
  const fmtShort = s => s ? dFmtShort.format(parse(s)) : 'Not set';
  const fmtFull = s => s ? dFmtFull.format(parse(s)) : 'Not set';
  function relDay(s) {
    if (!s) return '';
    const n = dayDiff(s, todayISO());
    if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
    return n > 0 ? 'in ' + n + ' days' : -n + ' days ago';
  }
  function ago(t) {
    const m = Math.max(1, Math.round((Date.now() - t) / 6e4));
    if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60); if (h < 24) return h + ' hr ago';
    const d = Math.round(h / 24); return d === 1 ? 'Yesterday' : d + ' days ago';
  }
  function fmtTime(t) {
    if (!t) return '';
    const p = t.split(':'), h = +p[0];
    return ((h + 11) % 12 + 1) + ':' + p[1] + (h < 12 ? ' AM' : ' PM');
  }
  const fmtDur = m => m >= 60 ? (m % 60 ? (m / 60).toFixed(1) : m / 60) + ' hr' : m + ' min';

  /* colour helpers: derive readable accent variants from each brand colour */
  const hex2rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const rgb2hex = a => '#' + a.map(v => pad16(Math.round(v))).join('');
  const pad16 = v => (v < 16 ? '0' : '') + v.toString(16);
  const lum = h => { const a = hex2rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
  function readable(color, on, toward) { let c = color, t = 0; while (contrast(c, on) < 4.6 && t < 1) { t += 0.05; c = mix(color, toward, t); } return c; }

  /* ───────────── 2. store ───────────── */
  const store = {
    state: null, subs: [],
    load() {
      let s = null;
      try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
      if (!s || s.v !== 3) { s = window.WD_DASH.seed(slug, C); }
      this.state = s; this.save();
    },
    save() {
      try { sessionStorage.setItem(KEY, JSON.stringify(this.state)); return true; }
      catch (e) { return false; }
    },
    commit() { const ok = this.save(); this.subs.forEach(fn => fn(this.state)); return ok; },
    subscribe(fn) { this.subs.push(fn); },
    reset() { try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(CONTENT_KEY); } catch (e) { /* storage unavailable */ } this.load(); this.subs.forEach(fn => fn(this.state)); }
  };
  const S = () => store.state;
  const nid = p => p + (++S().seq);
  const byId = (list, id) => list.find(x => x.id === id);
  const cust = id => byId(S().customers, id);
  const proj = id => byId(S().projects, id);
  const crew = id => byId(S().crews, id);
  const custName = id => (cust(id) || {}).name || 'No ' + lc(L.customer) + ' linked';
  const crewIdx = id => Math.max(0, S().crews.findIndex(c => c.id === id));
  function log(icon, text, link) { S().activity.unshift({ icon, text, at: Date.now(), link }); S().activity.length = Math.min(S().activity.length, 30); }

  const estStatus = k => CFG.estStatus.find(s => s.k === k) || CFG.estStatus[0];
  function totals(e) {
    const sub = { M: 0, L: 0, O: 0 };
    e.items.forEach(i => { sub[i.type] = round2(sub[i.type] + (Number(i.qty) || 0) * (Number(i.price) || 0)); });
    const subtotal = round2(sub.M + sub.L + sub.O);
    const tax = round2(sub.M * (Number(e.taxRate) || 0) / 100);
    return { M: sub.M, L: sub.L, O: sub.O, subtotal, tax, total: round2(subtotal + tax) };
  }
  const lastStage = () => CFG.projectStages.length - 1;
  const progress = p => p.checklist.length ? Math.round(p.checklist.filter(c => c.done).length / p.checklist.length * 100) : 0;

  /* in-memory view state (filters, tabs). Resets on reload by design. */
  const ui = {
    leadView: 'board', leadQ: '', leadSource: '', leadStage: '',
    estQ: '', estStatus: '', projFilter: 'active',
    calView: '', calDate: todayISO(), calCrew: '', calDay: todayISO(),
    trkStatus: '', siteTab: 'home', custQ: '', custType: '', logKind: ''
  };

  /* ───────────── 3. UI kit ───────────── */
  const P = {
    home: '<path d="M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z"/>',
    lead: '<path d="M4 6h16v9h-5l-1.5 3h-3L9 15H4z"/><path d="M4 15h5m6 0h5"/>',
    estimate: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    project: '<path d="m12 3 8 4.5-8 4.5-8-4.5z"/><path d="m4 12 8 4.5 8-4.5M4 16.5 12 21l8-4.5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4m8-4v4"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17m0-17c-3 3-3 14 0 17"/>',
    users: '<circle cx="9" cy="9" r="3.5"/><path d="M3 20c.5-3.5 2.8-5.5 6-5.5s5.500 2 6 5.500M16 5.800a3.500 3.500 0 0 1 0 6.400M18 14.800c1.800.7 2.800 2.400 3 5.200"/>',
    swatch: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><path d="m14 16.500 2 2 3.500-4"/>',
    shield: '<path d="M12 3 5 6v6c0 4.200 2.800 7.500 7 9 4.200-1.500 7-4.800 7-9V6z"/><path d="m9 12 2.200 2.200L15 10.500"/>',
    badge: '<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7.500 5-2.500 5 2.500-1.500-7.500"/>',
    route: '<circle cx="6" cy="6" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="M8.500 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.500"/>',
    stamp: '<path d="M9 13V9.500a3 3 0 1 1 6 0V13M5 17v-2.500A1.500 1.500 0 0 1 6.500 13h11a1.500 1.500 0 0 1 1.500 1.500V17zM5 20.500h14"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3.500V16h-7z"/><circle cx="7" cy="17.500" r="2"/><circle cx="17" cy="17.500" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
    chevR: '<path d="m9 5 7 7-7 7"/>', chevL: '<path d="m15 5-7 7 7 7"/>', chevD: '<path d="m5 9 7 7 7-7"/>', up: '<path d="m5 15 7-7 7 7"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', more: '<circle cx="5" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="19" cy="12" r="1.500"/>',
    phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/>',
    call: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/>',
    email: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    text: '<path d="M4 5h16v11H10l-4 3.500V16H4z"/>', web: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17"/>',
    note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>',
    edit: '<path d="m4 20 1-4L16 5l3 3L8 19z"/>', print: '<path d="M7 9V4h10v5M7 17H4.500v-7.500h15V17H17"/><rect x="7" y="14" width="10" height="6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.600 5.600 7 7m10 10 1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>',
    moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
    reset: '<path d="M4.500 12a7.500 7.500 0 1 0 2.500-5.600M4.500 4.500v4h4"/>',
    image: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.700"/><path d="m4 17 5-4.500 3.500 3 3-2.500 5 4"/>',
    external: '<path d="M14 5h5v5M19 5l-8 8M11 6H5v13h13v-6"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    alert: '<path d="M12 4 3 19.500h18z"/><path d="M12 10v4.500m0 2.500v.100"/>', grip: '<circle cx="9" cy="7" r="1.200"/><circle cx="15" cy="7" r="1.200"/><circle cx="9" cy="12" r="1.200"/><circle cx="15" cy="12" r="1.200"/><circle cx="9" cy="17" r="1.200"/><circle cx="15" cy="17" r="1.200"/>',
    board: '<rect x="4" y="4" width="4.500" height="16" rx="1"/><rect x="10" y="4" width="4.500" height="10" rx="1"/><rect x="16" y="4" width="4.500" height="13" rx="1"/>',
    list: '<path d="M8 7h12M8 12h12M8 17h12M4 7h.100M4 12h.100M4 17h.100"/>', star: '<path d="m12 4 2.500 5.200 5.500.800-4 4 1 5.500-5-2.700-5 2.700 1-5.500-4-4 5.500-.800z"/>',
    down: '<path d="m5 9 7 7 7-7"/>', pin: '<path d="M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>'
  };
  const icon = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (P[n] || P.note) + '</svg>';
  const chip = (label, tone) => '<span class="chip t-' + (tone || 'neutral') + '">' + esc(label) + '</span>';
  const btn = (label, act, o) => { o = o || {}; return '<button type="' + (o.type || 'button') + '" class="btn ' + (o.cls || '') + '"' + (act ? ' data-act="' + act + '"' : '') + (o.attrs ? ' ' + o.attrs : '') + '>' + (o.icon ? icon(o.icon) : '') + '<span>' + esc(label) + '</span></button>'; };
  const empty = (title, text, action) => '<div class="empty"><div class="empty-mark">' + icon('note') + '</div><p class="empty-t">' + esc(title) + '</p><p class="empty-s">' + esc(text) + '</p>' + (action || '') + '</div>';
  const initials = n => n.replace(/^(The|Dr\.) /, '').split(/\s+/).filter(w => /^[A-Za-z]/.test(w) && w !== 'and').slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const avatar = (name, i) => '<span class="av crew-' + (i % 5) + '" title="' + esc(name) + '">' + esc(initials(name)) + '</span>';
  const ph = (i, cap, src) => '<figure class="photo">' + (src
    ? '<img src="' + esc(src) + '" alt="' + esc(cap || 'Uploaded photo') + '" width="320" height="240" loading="lazy" onerror="this.hidden=true">'
    : '') + '<div class="ph ph-' + ((i || 0) % 4) + '" aria-hidden="true">' + icon('image') + '<span>Sample photo</span></div>' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';

  /* toasts */
  function toast(msg, sub) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icon('check') + '<div><b>' + esc(msg) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>';
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, sub ? 5200 : 3000);
  }

  /* focus trap shared by sheet, confirm dialog and proposal preview */
  const focusables = el => $$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]', el).filter(n => n.offsetParent !== null);
  function trapKey(e, el) {
    if (e.key !== 'Tab') return;
    const f = focusables(el); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* schema-driven forms */
  function fieldHTML(f, v) {
    const id = 'f-' + f.k, req = f.req ? ' required aria-required="true"' : '';
    const val = v == null ? '' : v;
    let ctl;
    const opt = (value, label, sel) => '<option value="' + esc(value) + '"' + (String(sel) === String(value) ? ' selected' : '') + '>' + esc(label) + '</option>';
    if (f.type === 'textarea') ctl = '<textarea id="' + id + '" name="' + f.k + '" rows="' + (f.rows || 3) + '"' + req + ' placeholder="' + esc(f.placeholder || '') + '">' + esc(val) + '</textarea>';
    else if (f.type === 'select') ctl = '<div class="sel"><select id="' + id + '" name="' + f.k + '"' + req + '>' + (f.req ? '' : opt('', f.none || 'Not set', val)) + f.options.map(o => typeof o === 'string' ? opt(o, o, val) : opt(o[0], o[1], val)).join('') + '</select></div>';
    else if (f.type === 'customer') ctl = '<div class="sel"><select id="' + id + '" name="' + f.k + '"' + req + '>' + opt('', 'No ' + lc(L.customer) + ' linked', val) + S().customers.map(c => opt(c.id, c.name, val)).join('') + '</select></div>';
    else if (f.type === 'project') ctl = '<div class="sel"><select id="' + id + '" name="' + f.k + '"' + req + '>' + opt('', 'No ' + lc(L.project) + ' linked', val) + S().projects.map(p => opt(p.id, p.name, val)).join('') + '</select></div>';
    else if (f.type === 'crew') ctl = '<div class="sel"><select id="' + id + '" name="' + f.k + '"' + req + '>' + opt('', 'Unassigned', val) + S().crews.map(c => opt(c.id, c.name, val)).join('') + '</select></div>';
    else if (f.type === 'crews') ctl = '<div class="checks" role="group" aria-label="' + esc(f.label) + '">' + S().crews.map(c => '<label class="check"><input type="checkbox" name="' + f.k + '" value="' + c.id + '"' + ((val || []).indexOf(c.id) > -1 ? ' checked' : '') + '><span>' + esc(c.name) + '</span></label>').join('') + '</div>';
    else if (f.type === 'money') ctl = '<div class="affix"><span>$</span><input id="' + id + '" name="' + f.k + '" type="number" inputmode="decimal" min="0" step="any" value="' + esc(val) + '"' + req + '></div>';
    else ctl = '<input id="' + id + '" name="' + f.k + '" type="' + (f.type || 'text') + '" value="' + esc(val) + '"' + req + (f.type === 'number' ? ' inputmode="decimal" step="any" min="0"' : '') + ' placeholder="' + esc(f.placeholder || '') + '">';
    return '<div class="field' + (f.full ? ' full' : '') + '" data-field="' + f.k + '"><label for="' + id + '">' + esc(f.label) + (f.req ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>' + ctl + (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '') + '<p class="err" hidden></p></div>';
  }
  const formHTML = (fields, vals) => '<div class="fields">' + fields.map(f => fieldHTML(f, (vals || {})[f.k])).join('') + '</div>';
  function readForm(form, fields) {
    const out = {}; let bad = null;
    fields.forEach(f => {
      const wrap = $('[data-field="' + f.k + '"]', form), err = $('.err', wrap);
      let v, msg = '';
      if (f.type === 'crews') v = $$('input:checked', wrap).map(i => i.value);
      else {
        const el = $('[name="' + f.k + '"]', wrap); v = el.value.trim();
        if (f.req && !v) msg = f.label + ' is required.';
        else if (f.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'Enter an email like name@example.com.';
        else if ((f.type === 'money' || f.type === 'number') && v && (isNaN(+v) || +v < 0)) msg = 'Enter a number, zero or more.';
        if (f.type === 'money' || f.type === 'number' || f.num) v = v === '' ? 0 : +v;
        el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      }
      err.textContent = msg; err.hidden = !msg;
      if (msg && !bad) bad = wrap;
      out[f.k] = v;
    });
    if (bad) { const el = $('input,select,textarea', bad); if (el) el.focus(); return null; }
    return out;
  }

  /* sheet: right-hand drawer on desktop, full-screen sheet on phones */
  let sheet = null, lastFocus = null;
  function openSheet(o) {
    lastFocus = sheet ? lastFocus : document.activeElement;
    sheet = o;
    const root = $('#sheet-root');
    const inner = '<header class="sheet-head"><div><h2 id="sheet-title">' + esc(o.title) + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div><button type="button" class="icon-btn" data-act="sheet-close" aria-label="Close">' + icon('x') + '</button></header>' +
      '<div class="sheet-body">' + o.body + '</div>' + (o.foot ? '<footer class="sheet-foot">' + o.foot + '</footer>' : '');
    root.innerHTML = '<div class="sheet-wrap"><div class="sheet-scrim" data-act="sheet-close"></div>' +
      (o.fields ? '<form class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" id="sheet-form" novalidate>' + inner + '</form>'
        : '<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">' + inner + '</section>') + '</div>';
    document.body.classList.add('locked');
    const el = $('.sheet', root);
    const first = o.fields ? $('input,select,textarea', $('.sheet-body', el)) : el;
    if (first) first.focus({ preventScroll: true });
  }
  function closeSheet(silent) {
    if (!sheet) return;
    const was = sheet; sheet = null;
    $('#sheet-root').innerHTML = '';
    document.body.classList.remove('locked');
    ui.logKind = '';
    if (was.routed && !silent && location.hash.slice(1) === was.routed) location.hash = was.routed.split('/')[0];
    else if (!was.routed && !silent) { const r = routeNow(); if (r.sec === 'leads' && r.id && byId(S().leads, r.id)) { openLead(r.id); return; } }
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  /* open a form sheet. onSave(values) returns a success message (or nothing). */
  function formSheet(o) {
    openSheet({
      title: o.title, sub: o.sub, fields: o.fields, onSave: o.onSave, after: o.after,
      body: (o.intro ? '<p class="sheet-intro">' + esc(o.intro) + '</p>' : '') + formHTML(o.fields, o.vals) + '<p class="fine">Demo form. Nothing is sent, and changes last for this browser session.</p>',
      foot: (o.onDelete ? '<button type="button" class="btn danger-ghost" data-act="sheet-delete">' + icon('trash') + '<span>Delete</span></button>' : '') + '<span class="grow"></span>' + btn('Cancel', 'sheet-close', { cls: 'ghost' }) + btn(o.saveLabel || 'Save', '', { cls: 'primary', type: 'submit' }),
      onDelete: o.onDelete
    });
  }

  /* confirm dialog */
  let modal = null;
  function confirmDialog(o) {
    return new Promise(resolve => {
      const prev = document.activeElement;
      $('#modal-root').innerHTML = '<div class="modal-wrap"><div class="modal-scrim" data-act="modal-no"></div><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-t" aria-describedby="modal-d"><h2 id="modal-t">' + esc(o.title) + '</h2><p id="modal-d">' + esc(o.text) + '</p><div class="modal-foot">' + btn(o.cancel || 'Cancel', 'modal-no', { cls: 'ghost' }) + btn(o.ok || 'Confirm', 'modal-yes', { cls: o.danger ? 'danger' : 'primary' }) + '</div></div></div>';
      modal = { done(v) { $('#modal-root').innerHTML = ''; modal = null; if (prev && document.contains(prev)) prev.focus(); resolve(v); } };
      $('#modal-root [data-act="modal-no"].btn').focus();
    });
  }

  /* ───────────── 4. shell ───────────── */
  const trk = CFG.tracker;
  const NAV = [
    { k: 'overview', label: 'Overview', icon: 'home' },
    { k: 'leads', label: L.leads, icon: 'lead', count: () => S().leads.filter(l => l.stage === 0).length },
    { k: 'estimates', label: L.estimates, icon: 'estimate', count: () => S().estimates.filter(e => e.status === 'sent' || e.status === 'viewed').length },
    { k: 'projects', label: L.projects, icon: 'project' },
    { k: 'schedule', label: L.schedule, icon: 'calendar' },
    { k: trk.key, label: trk.label, icon: trk.icon, count: () => S().tracker.filter(r => r.status === trk.attention).length },
    { k: 'website', label: 'Website', icon: 'globe' },
    { k: 'customers', label: L.customers, icon: 'users' }
  ];
  const routeNow = () => { const p = (location.hash.slice(1) || 'overview').split('/'); return { sec: NAV.some(n => n.k === p[0]) ? p[0] : 'overview', id: p[1] || '', sub: p[2] || '' }; };
  const go = h => { if (location.hash.slice(1) === h) onRoute(); else location.hash = h; };

  function applyBrand() {
    const r = document.documentElement.style, a = C.colors.accent;
    r.setProperty('--brand', C.colors.bg);
    r.setProperty('--accent', a);
    r.setProperty('--on-accent', contrast(a, '#14171C') >= contrast(a, '#FFFFFF') ? '#14171C' : '#FFFFFF');
    r.setProperty('--accent-ink-l', readable(a, '#FFFFFF', '#000000'));
    r.setProperty('--accent-ink-d', readable(a, '#1B1E25', '#FFFFFF'));
    r.setProperty('--brand-accent', readable(a, C.colors.bg, '#FFFFFF'));
    r.setProperty('--display', C.fonts.display);
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = 'https://fonts.googleapis.com/css2?family=' + C.fonts.google + '&display=swap';
    document.head.appendChild(link);
    document.title = C.name + ' dashboard (demo) | Williams Digital';
    document.documentElement.dataset.slug = slug;
  }
  function applyTheme() { document.documentElement.dataset.theme = S().theme === 'dark' ? 'dark' : 'light'; }

  function renderShell() {
    const r = routeNow();
    $('#side').innerHTML =
      '<div class="side-head"><a class="wordmark" href="#overview" aria-label="' + esc(C.full) + ', overview"><span class="wm-full">' + esc(C.name) + '</span><span class="wm-mono" aria-hidden="true">' + esc(C.name[0]) + '</span></a>' +
      '<button type="button" class="icon-btn side-toggle" data-act="side-toggle" aria-label="Expand or collapse menu" aria-expanded="false">' + icon('menu') + '</button></div>' +
      '<p class="side-kicker">' + esc(C.industry) + '</p>' +
      '<nav class="nav" aria-label="Sections">' + NAV.map(n => {
        const c = n.count ? n.count() : 0;
        return '<a href="#' + n.k + '" class="nav-a' + (r.sec === n.k ? ' on' : '') + '"' + (r.sec === n.k ? ' aria-current="page"' : '') + ' title="' + esc(n.label) + '">' + icon(n.icon) + '<span class="nav-l">' + esc(n.label) + '</span>' + (c ? '<span class="nav-c" aria-label="' + c + ' need attention">' + c + '</span>' : '') + '</a>';
      }).join('') + '</nav>' +
      '<div class="side-foot">' +
      '<label class="switch-l" for="concept-switch">Industry demo</label>' +
      '<div class="sel dark"><select id="concept-switch" data-chg="switch-concept">' + window.WD_CONCEPTS.map(c => '<option value="' + c.slug + '"' + (c.slug === slug ? ' selected' : '') + '>' + esc(c.short + ': ' + c.name) + '</option>').join('') + '</select></div>' +
      '<div class="side-user"><span class="av me">' + esc(initials(CFG.user.name)) + '</span><div><b>' + esc(CFG.user.name) + '</b><span>' + esc(CFG.user.role) + ' (sample)</span></div></div>' +
      '<div class="side-actions"><button type="button" class="side-btn" data-act="theme">' + icon(S().theme === 'dark' ? 'sun' : 'moon') + '<span>' + (S().theme === 'dark' ? 'Light theme' : 'Dark theme') + '</span></button>' +
      '<button type="button" class="side-btn" data-act="reset">' + icon('reset') + '<span>Reset demo data</span></button></div></div>';

    const title = (NAV.find(n => n.k === r.sec) || NAV[0]).label;
    $('#top').innerHTML =
      '<div class="top-row"><button type="button" class="icon-btn top-menu" data-act="side-toggle" aria-label="Open menu">' + icon('menu') + '</button>' +
      '<span class="top-brand">' + esc(C.name) + '</span><span class="top-sec">' + esc(title) + '</span><span class="grow"></span>' +
      '<p class="demo-pill"><i aria-hidden="true"></i><span><b>Demo workspace</b><span class="dp-long"> · sample data · changes last for this browser session</span><span class="dp-short"> · sample data, this session only</span></span></p>' +
      '<button type="button" class="btn ghost sm top-reset" data-act="reset">' + icon('reset') + '<span>Reset demo data</span></button></div>';

    const tabs = [['overview', 'Home', 'home'], ['leads', SHORT[0], 'lead'], ['estimates', SHORT[1], 'estimate'], ['projects', SHORT[2], 'project']];
    $('#tabs').innerHTML = tabs.map(t => '<a href="#' + t[0] + '" class="tab' + (r.sec === t[0] ? ' on' : '') + '"' + (r.sec === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[2]) + '<span>' + esc(t[1]) + '</span></a>').join('') +
      '<button type="button" class="tab' + (tabs.every(t => t[0] !== r.sec) ? ' on' : '') + '" data-act="side-toggle">' + icon('more') + '<span>More</span></button>';

    $('#foot').innerHTML = '<p>' + esc(C.full) + ' is a fictional company created by Williams Digital to demonstrate a website concept. Every name, number and record here is sample data. Nothing is saved to a server, sent or charged.</p>';
  }
  function setSide(open) {
    $('#side').classList.toggle('open', open);
    $('#side-scrim').hidden = !open;
    $$('[data-act="side-toggle"]').forEach(b => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    const st = $('.side .side-toggle'); if (st) st.innerHTML = icon(open ? 'x' : 'menu');
  }

  const head = (title, sub, actions) => '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="page-actions">' + actions + '</div>' : '') + '</div>';
  const backLink = (href, label) => '<a class="back" href="#' + href + '">' + icon('chevL') + '<span>' + esc(label) + '</span></a>';
  const seg = (name, opts, cur) => '<div class="seg" role="group" aria-label="' + esc(name) + '">' + opts.map(o => '<button type="button" data-act="seg" data-name="' + name + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '"' + (cur === o[0] ? ' class="on"' : '') + '>' + (o[2] ? icon(o[2]) : '') + '<span>' + esc(o[1]) + '</span></button>').join('') + '</div>';
  const searchBox = (name, val, ph) => '<label class="search">' + icon('search') + '<span class="sr">' + esc(ph) + '</span><input type="search" data-inp="q" data-name="' + name + '" value="' + esc(val) + '" placeholder="' + esc(ph) + '" autocomplete="off"></label>';
  const selBox = (name, val, label, opts) => '<div class="sel"><select data-chg="filter" data-name="' + name + '" aria-label="' + esc(label) + '">' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></div>';

  let lastSec = '';
  function onRoute() {
    const r = routeNow();
    if (sheet && !(sheet.routed && sheet.routed === location.hash.slice(1))) closeSheet(true);
    setSide(false);
    renderShell();
    render();
    if (r.sec !== lastSec) { window.scrollTo(0, 0); lastSec = r.sec; }
    if (r.sec === 'leads' && r.id && byId(S().leads, r.id)) openLead(r.id);
    $('#proposal-root').innerHTML = '';
    document.body.classList.remove('proposal-open');
    if (r.sec === 'estimates' && r.sub === 'proposal' && byId(S().estimates, r.id)) openProposal(r.id);
  }
  function render() {
    const r = routeNow(), m = $('#main');
    const map = { overview: vOverview, leads: vLeads, estimates: r.id ? vEstimate : vEstimates, projects: r.id ? vProject : vProjects, schedule: vSchedule, website: vWebsite, customers: r.id ? vCustomer : vCustomers };
    map[trk.key] = vTracker;
    m.innerHTML = '<div class="page page-' + r.sec + '">' + map[r.sec](r) + '</div>';
    if (r.sec === 'website') syncMock();
  }

  /* ───────────── 5a. overview ───────────── */
  function attention() {
    const s = S(), t = todayISO(), out = [];
    const cold = s.leads.filter(l => l.stage === 0 && l.history.length <= 1 && Date.now() - l.created > 20 * 36e5);
    if (cold.length) out.push({ tone: 'warn', text: plural(cold.length, 'new ' + lc(L.lead)) + ' waiting on a first call', sub: cold.map(l => l.name).slice(0, 2).join(', '), link: 'leads' });
    s.estimates.filter(e => (e.status === 'sent' || e.status === 'viewed') && dayDiff(t, e.updated) >= 4).forEach(e => out.push({ tone: 'info', text: L.estimate + ' #' + e.number + ' has had no answer for ' + dayDiff(t, e.updated) + ' days', sub: custName(e.customerId), link: 'estimates/' + e.id }));
    s.projects.filter(p => p.stage < lastStage() && p.due < t).forEach(p => out.push({ tone: 'bad', text: p.name + ' is ' + plural(dayDiff(t, p.due), 'day') + ' past its target date', sub: CFG.projectStages[p.stage], link: 'projects/' + p.id }));
    const un = s.projects.filter(p => p.stage < lastStage() && !p.crewIds.length);
    if (un.length) out.push({ tone: 'warn', text: plural(un.length, lc(L.project)) + ' with no ' + lc(L.crew) + ' assigned', sub: un.map(p => p.name).slice(0, 2).join(', '), link: 'projects' });
    const noCrew = s.appts.filter(a => a.date === t && !a.crewId);
    if (noCrew.length) out.push({ tone: 'warn', text: plural(noCrew.length, lc(L.appt)) + ' today with nobody assigned', sub: noCrew[0].title, link: 'schedule' });
    const att = s.tracker.filter(r => r.status === trk.attention);
    if (att.length) out.push({ tone: 'warn', text: trk.label + ': ' + att.length + ' ' + lc(trk.statuses.find(x => x.k === trk.attention).label), sub: att.slice(0, 2).map(r => trkTitle(r, true)).join(', '), link: trk.key });
    return out;
  }
  function vOverview() {
    const s = S(), t = todayISO(), hr = new Date().getHours();
    const newLeads = s.leads.filter(l => l.stage === 0);
    const week = s.leads.filter(l => Date.now() - l.created < 7 * 864e5).length;
    const pend = s.estimates.filter(e => e.status === 'sent' || e.status === 'viewed');
    const pendTotal = pend.reduce((a, e) => a + totals(e).total, 0);
    const active = s.projects.filter(p => p.stage < lastStage());
    const avg = active.length ? Math.round(active.reduce((a, p) => a + progress(p), 0) / active.length) : 0;
    const upcoming = s.appts.filter(a => a.date >= t && a.date <= addDays(t, 7));
    const today = s.appts.filter(a => a.date === t).sort((a, b) => a.time.localeCompare(b.time));
    const done = s.completedBase + s.projects.filter(p => p.stage === lastStage()).length;
    const rev30 = s.estimates.filter(e => e.status === 'approved' && dayDiff(t, e.updated) <= 30 && dayDiff(t, e.updated) >= 0).reduce((a, e) => a + totals(e).total, s.revBase || 0);
    const prev = s.revenue[s.revenue.length - 1], delta = prev ? Math.round((rev30 - prev) / prev * 100) : 0;

    const k = (label, value, sub, link) => '<a class="kpi" href="#' + link + '"><span class="kpi-l">' + esc(label) + '</span><span class="kpi-v">' + esc(value) + '</span><span class="kpi-s">' + esc(sub) + '</span></a>';
    const kpis = '<section class="kpis" aria-label="Key numbers">' +
      k('New ' + lc(L.leads), newLeads.length, week + ' received in the last 7 days', 'leads') +
      k('Pending ' + lc(L.estimates), pend.length, money(pendTotal) + ' awaiting an answer', 'estimates') +
      k(L.kpiProjects, active.length, active.length ? 'Average ' + avg + '% complete' : 'Nothing in progress', 'projects') +
      k('Scheduled, next 7 days', upcoming.length, plural(today.length, lc(L.appt)) + ' today', 'schedule') +
      k('Completed this year', done, 'Sample count', 'projects') +
      k('Approved, last 30 days', moneyC(rev30), (delta >= 0 ? 'Up ' : 'Down ') + Math.abs(delta) + '% on the month before', 'estimates') + '</section>';

    /* revenue bars: inline SVG for the marks, HTML for labels so text never scales */
    const months = [];
    for (let i = 5; i >= 1; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(d.toLocaleString('en-US', { month: 'short' })); }
    const vals = s.revenue.concat([rev30]), max = Math.max.apply(null, vals) * 1.12 || 1;
    const bw = 100 / vals.length;
    const bars = '<div class="bars"><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Approved work by month. ' + vals.map((v, i) => (months[i] || 'Last 30 days') + ' ' + money(v)).join(', ') + '">' +
      [25, 50, 75].map(y => '<line x1="0" x2="100" y1="' + y + '" y2="' + y + '" class="grid"/>').join('') +
      vals.map((v, i) => { const hgt = v / max * 100; return '<rect class="' + (i === vals.length - 1 ? 'bar now' : 'bar') + '" x="' + (i * bw + bw * 0.2) + '" y="' + (100 - hgt) + '" width="' + bw * 0.6 + '" height="' + hgt + '" rx="1.2"/>'; }).join('') + '</svg>' +
      '<div class="bar-vals" aria-hidden="true">' + vals.map(v => '<span style="bottom:' + (v / max * 100) + '%">' + moneyC(v) + '</span>').join('') + '</div></div>' +
      '<div class="bar-labels" aria-hidden="true">' + vals.map((v, i) => '<span' + (i === vals.length - 1 ? ' class="now"' : '') + '>' + (months[i] || 'Last 30 days') + '</span>').join('') + '</div>';

    /* lead sources: donut */
    const counts = CFG.sources.map(src => ({ src, n: s.leads.filter(l => l.source === src).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    const totalLeads = counts.reduce((a, x) => a + x.n, 0);
    let off = 0; const R = 15.9155;
    const donut = totalLeads ? '<div class="donut-wrap"><svg class="donut" viewBox="0 0 42 42" role="img" aria-label="Lead sources: ' + counts.map(x => x.src + ' ' + x.n).join(', ') + '"><circle cx="21" cy="21" r="' + R + '" class="donut-bg"/>' +
      counts.map((x, i) => { const pct = x.n / totalLeads * 100; const seg = '<circle cx="21" cy="21" r="' + R + '" class="seg-' + (i % 6) + '" stroke-dasharray="' + Math.max(pct - 0.8, 0.5) + ' ' + (100 - Math.max(pct - 0.8, 0.5)) + '" stroke-dashoffset="' + (25 - off) + '"/>'; off += pct; return seg; }).join('') +
      '</svg><div class="donut-mid"><b>' + totalLeads + '</b><span>' + esc(lc(L.leads)) + '</span></div></div>' +
      '<ul class="legend">' + counts.map((x, i) => '<li><i class="dot seg-' + (i % 6) + '"></i><span>' + esc(x.src) + '</span><b>' + x.n + '</b></li>').join('') + '</ul>'
      : empty('No ' + lc(L.leads) + ' yet', 'Sources appear here as ' + lc(L.leads) + ' come in.');

    const att = attention();
    const sched = today.length ? '<ul class="rows">' + today.map(a => '<li><button type="button" class="row-btn" data-act="appt-edit" data-id="' + a.id + '"><span class="when">' + fmtTime(a.time) + '</span><span class="row-main"><b>' + esc(a.title) + '</b><span>' + esc(a.type) + ' · ' + esc(a.crewId ? crew(a.crewId).name : 'Unassigned') + '</span></span><i class="bar-c crew-' + (a.crewId ? crewIdx(a.crewId) % 5 : 'x') + '"></i></button></li>').join('') + '</ul>'
      : empty('Nothing scheduled today', 'Add a ' + lc(L.appt) + ' to see it here.', btn('Add ' + lc(L.appt), 'appt-add', { cls: 'sm' }));

    return head((hr < 12 ? 'Good morning, ' : hr < 17 ? 'Good afternoon, ' : 'Good evening, ') + CFG.user.name.split(' ')[0], esc(dFmtLong.format(new Date())) + '. Here is where ' + esc(C.name) + ' stands today.',
      btn('Add ' + lc(L.lead), 'lead-add', { cls: 'primary', icon: 'plus' })) + kpis +
      '<div class="grid g-2-1">' +
      '<section class="card"><header class="card-h"><h2>Approved work</h2><span class="tag">Sample figures</span></header><p class="card-sub">Earlier months are sample history. The last bar includes every ' + esc(lc(L.estimate)) + ' approved in the past 30 days, so it moves when you approve one.</p>' + bars + '</section>' +
      '<section class="card"><header class="card-h"><h2>Where ' + esc(lc(L.leads)) + ' come from</h2></header>' + donut + '</section></div>' +
      '<div class="grid g-3">' +
      '<section class="card"><header class="card-h"><h2>Today</h2><a href="#schedule" class="link">Open ' + esc(lc(L.schedule)) + '</a></header>' + sched + '</section>' +
      '<section class="card"><header class="card-h"><h2>Needs attention</h2>' + (att.length ? '<span class="count">' + att.length + '</span>' : '') + '</header>' +
      (att.length ? '<ul class="rows">' + att.map(a => '<li><a class="row-btn" href="#' + a.link + '"><i class="pip t-' + a.tone + '"></i><span class="row-main"><b>' + esc(a.text) + '</b><span>' + esc(a.sub) + '</span></span>' + icon('chevR', 'dim') + '</a></li>').join('') + '</ul>' : empty('All clear', 'Nothing is overdue or waiting on you.')) + '</section>' +
      '<section class="card"><header class="card-h"><h2>Recent activity</h2></header><ul class="feed">' + s.activity.slice(0, 8).map(a => '<li><span class="feed-i">' + icon(a.icon) + '</span><a href="#' + esc(a.link || 'overview') + '">' + esc(a.text) + '</a><time>' + ago(a.at) + '</time></li>').join('') + '</ul></section></div>';
  }

  /* ───────────── 5b. leads ───────────── */
  const stageTone = i => i === CFG.wonStage ? 'good' : i === CFG.lostStage ? 'bad' : i === 0 ? 'accent' : 'neutral';
  function leadFields() {
    return [
      { k: 'name', label: 'Name', req: true }, { k: 'phone', label: 'Phone', type: 'tel', placeholder: C.phone.slice(0, 6) + '555-01' },
      { k: 'email', label: 'Email', type: 'email', placeholder: 'name@mail.example' }, { k: 'town', label: 'Town' },
      { k: 'address', label: 'Address', full: true },
      { k: 'service', label: 'Requested service', type: 'select', options: CFG.services, req: true },
      { k: 'source', label: 'Lead source', type: 'select', options: CFG.sources, req: true },
      { k: 'stage', label: 'Pipeline stage', type: 'select', options: CFG.leadStages.map((s, i) => [i, s]), req: true, num: true },
      { k: 'value', label: 'Estimated value', type: 'money' }
    ].concat(CFG.leadFields).concat([{ k: 'message', label: 'What they asked for', type: 'textarea', full: true }]);
  }
  function filteredLeads() {
    const q = lc(ui.leadQ);
    return S().leads.filter(l => (!q || lc(l.name + ' ' + l.town + ' ' + l.service + ' ' + l.email).indexOf(q) > -1) && (!ui.leadSource || l.source === ui.leadSource) && (ui.leadStage === '' || l.stage === +ui.leadStage))
      .sort((a, b) => b.created - a.created);
  }
  const moveSel = l => '<div class="sel sm"><select data-chg="lead-move" data-id="' + l.id + '" aria-label="Move ' + esc(l.name) + ' to stage">' + CFG.leadStages.map((s, i) => '<option value="' + i + '"' + (i === l.stage ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></div>';
  function leadResults() {
    const list = filteredLeads();
    if (!S().leads.length) return empty('No ' + lc(L.leads) + ' yet', 'New ' + lc(L.leads) + ' from the website and phone show up here.', btn('Add ' + lc(L.lead), 'lead-add', { cls: 'primary sm' }));
    if (!list.length) return empty('No matches', 'Nothing matches that search or filter.', btn('Clear filters', 'lead-clear', { cls: 'sm' }));
    if (ui.leadView === 'list') {
      return '<div class="table-wrap"><table class="table cards"><thead><tr><th>' + esc(L.lead) + '</th><th>Source</th><th>Stage</th><th class="num">Value</th><th>Received</th></tr></thead><tbody>' +
        list.map(l => '<tr><td data-l="' + esc(L.lead) + '"><a class="cell-main" href="#leads/' + l.id + '"><b>' + esc(l.name) + '</b><span>' + esc(l.service) + ' · ' + esc(l.town) + '</span></a></td><td data-l="Source">' + esc(l.source) + '</td><td data-l="Stage">' + moveSel(l) + '</td><td class="num" data-l="Value">' + (l.value ? money(l.value) : 'Not set') + '</td><td data-l="Received">' + ago(l.created) + '</td></tr>').join('') + '</tbody></table></div>';
    }
    const stages = CFG.leadStages.map((s, i) => ({ s, i })).filter(x => ui.leadStage === '' || x.i === +ui.leadStage);
    return '<div class="stage-jump" role="group" aria-label="Jump to stage">' + stages.map(x => '<button type="button" data-act="stage-jump" data-i="' + x.i + '">' + esc(x.s) + ' <b>' + list.filter(l => l.stage === x.i).length + '</b></button>').join('') + '</div>' +
      '<div class="kanban" id="kanban">' + stages.map(x => {
        const col = list.filter(l => l.stage === x.i), sum = col.reduce((a, l) => a + (l.value || 0), 0);
        return '<section class="kcol" data-drop="lead" data-stage="' + x.i + '" id="kcol-' + x.i + '" aria-label="' + esc(x.s) + '"><header><i class="pip t-' + stageTone(x.i) + '"></i><h3>' + esc(x.s) + '</h3><span class="count">' + col.length + '</span><span class="ksum">' + (sum ? moneyC(sum) : '') + '</span></header><div class="kcards">' +
          (col.length ? col.map(l => '<article class="kcard" draggable="true" data-drag="lead" data-id="' + l.id + '"><a class="kcard-a" href="#leads/' + l.id + '"><b>' + esc(l.name) + '</b><span>' + esc(l.service) + '</span></a><div class="kmeta"><span>' + icon('pin') + esc(l.town) + '</span><span class="kval">' + (l.value ? money(l.value) : '') + '</span></div><div class="kfoot"><span class="ksrc">' + esc(l.source.replace(/ \(website\)/, '')) + ' · ' + ago(l.created) + '</span>' + moveSel(l) + '</div></article>').join('') : '<p class="kempty">Drop a card here</p>') + '</div></section>';
      }).join('') + '</div>';
  }
  function vLeads() {
    return head(L.leads, plural(S().leads.length, lc(L.lead)) + ' in the pipeline. Drag a card to a new stage, or use the stage menu on each card.',
      btn('Add ' + lc(L.lead), 'lead-add', { cls: 'primary', icon: 'plus' })) +
      '<div class="toolbar">' + searchBox('lead', ui.leadQ, 'Search ' + lc(L.leads)) +
      selBox('leadSource', ui.leadSource, 'Filter by source', [['', 'All sources']].concat(CFG.sources.map(s => [s, s]))) +
      selBox('leadStage', ui.leadStage, 'Filter by stage', [['', 'All stages']].concat(CFG.leadStages.map((s, i) => [i, s]))) +
      '<span class="grow"></span>' + seg('leadView', [['board', 'Board', 'board'], ['list', 'List', 'list']], ui.leadView) + '</div>' +
      '<div id="results">' + leadResults() + '</div>';
  }
  function leadExtraRows(l) {
    return CFG.leadFields.map(f => { const v = l.extra[f.k]; return v ? '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.type === 'date' ? fmtDay(v) + ' (' + relDay(v) + ')' : v) + '</dd></div>' : ''; }).join('');
  }
  function openLead(id) {
    const l = byId(S().leads, id); if (!l) return;
    const est = l.estimateId && byId(S().estimates, l.estimateId);
    const kinds = { call: 'Call', email: 'Email', text: 'Text' };
    const logForm = ui.logKind ? '<div class="inline-form"><label for="log-text">' + (ui.logKind === 'note' ? 'Follow-up note' : kinds[ui.logKind] + ' summary') + '</label><textarea id="log-text" rows="3" placeholder="' + (ui.logKind === 'note' ? 'What should the team know?' : 'What was said and what happens next?') + '"></textarea><p class="err" hidden></p><div class="inline-actions">' + btn('Cancel', 'log-cancel', { cls: 'ghost sm' }) + btn(ui.logKind === 'note' ? 'Add note' : 'Log ' + lc(kinds[ui.logKind]), 'log-save', { cls: 'primary sm', attrs: 'data-id="' + l.id + '"' }) + '</div></div>' : '';
    const body =
      '<div class="lead-top"><div class="sel"><select data-chg="lead-move" data-id="' + l.id + '" aria-label="Pipeline stage">' + CFG.leadStages.map((s, i) => '<option value="' + i + '"' + (i === l.stage ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></div>' + (l.value ? '<span class="lead-val">' + money(l.value) + ' <small>estimated</small></span>' : '') + '</div>' +
      '<section class="block"><h3>Contact</h3><dl class="dl">' +
      '<div><dt>Phone</dt><dd>' + (l.phone ? '<a href="tel:' + esc(l.phone.replace(/[^\d+]/g, '')) + '">' + esc(l.phone) + '</a>' : 'Not given') + '</dd></div>' +
      '<div><dt>Email</dt><dd>' + (l.email ? '<a href="mailto:' + esc(l.email) + '">' + esc(l.email) + '</a>' : 'Not given') + '</dd></div>' +
      '<div><dt>Location</dt><dd>' + esc([l.address, l.town].filter(Boolean).join(', ') || 'Not given') + '</dd></div>' +
      (l.customerId ? '<div><dt>' + esc(L.customer) + ' record</dt><dd><a href="#customers/' + l.customerId + '">' + esc(custName(l.customerId)) + '</a></dd></div>' : '') + '</dl></section>' +
      '<section class="block"><h3>Request</h3><dl class="dl"><div><dt>Service</dt><dd>' + esc(l.service) + '</dd></div><div><dt>Source</dt><dd>' + esc(l.source) + '</dd></div><div><dt>Received</dt><dd>' + ago(l.created) + '</dd></div>' + leadExtraRows(l) + '</dl>' + (l.message ? '<blockquote class="msg">' + esc(l.message) + '</blockquote>' : '') + '</section>' +
      '<section class="block"><h3>Follow-up</h3><div class="log-btns">' + ['call', 'email', 'text'].map(k => '<button type="button" class="btn sm" data-act="log-open" data-kind="' + k + '">' + icon(k) + '<span>Log ' + lc(kinds[k]) + '</span></button>').join('') + '<button type="button" class="btn sm" data-act="log-open" data-kind="note">' + icon('note') + '<span>Add note</span></button></div>' + logForm +
      (l.notes.length ? '<ul class="notes">' + l.notes.map(n => '<li><p>' + esc(n.text) + '</p><span>' + esc(n.by) + ' · ' + ago(n.at) + '</span></li>').join('') + '</ul>' : '<p class="muted">No follow-up notes yet.</p>') + '</section>' +
      '<section class="block"><h3>Contact history</h3>' + (l.history.length ? '<ol class="timeline">' + l.history.map(x => '<li><span class="tl-i">' + icon(x.kind) + '</span><p>' + esc(x.text) + '</p><time>' + ago(x.at) + '</time></li>').join('') + '</ol>' : '<p class="muted">No contact logged yet.</p>') + '</section>';
    openSheet({
      title: l.name, sub: esc(l.service) + ' · ' + esc(l.town), routed: 'leads/' + l.id, body,
      foot: '<button type="button" class="icon-btn danger-ghost" data-act="lead-delete" data-id="' + l.id + '" aria-label="Delete ' + esc(lc(L.lead)) + '">' + icon('trash') + '</button>' + btn('Edit', 'lead-edit', { cls: 'ghost', attrs: 'data-id="' + l.id + '"' }) + '<span class="grow"></span>' +
        (est ? '<a class="btn primary" href="#estimates/' + est.id + '"><span>Open ' + esc(lc(L.estimate)) + ' #' + est.number + '</span></a>' : btn('Convert to ' + lc(L.estimate), 'lead-convert', { cls: 'primary', attrs: 'data-id="' + l.id + '"' }))
    });
  }
  function leadForm(l) {
    const vals = l ? Object.assign({}, l, l.extra) : { stage: 0, source: CFG.sources[0], service: CFG.services[0] };
    formSheet({
      title: l ? 'Edit ' + lc(L.lead) : 'Add ' + lc(L.lead), fields: leadFields(), vals, saveLabel: l ? 'Save changes' : 'Add ' + lc(L.lead),
      onSave(v) {
        const extra = {}; CFG.leadFields.forEach(f => { extra[f.k] = v[f.k]; delete v[f.k]; });
        if (l) { Object.assign(l, v, { extra }); return { msg: L.lead + ' updated', then: () => go('leads/' + l.id) }; }
        const n = Object.assign({ id: nid('L'), created: Date.now(), notes: [], history: [{ kind: 'web', text: 'Added by hand by ' + CFG.user.name + '.', at: Date.now() }], customerId: null, estimateId: null, extra }, v);
        S().leads.unshift(n); log('lead', 'New ' + lc(L.lead) + ' from ' + n.name, 'leads/' + n.id);
        return { msg: L.lead + ' added', sub: n.name + ' is in ' + CFG.leadStages[n.stage] + '.' };
      }
    });
  }
  function moveLead(id, stage) {
    const l = byId(S().leads, id); if (!l || l.stage === stage) return;
    l.stage = stage;
    l.history.unshift({ kind: 'note', text: 'Moved to ' + CFG.leadStages[stage] + '.', at: Date.now() });
    log(stage === CFG.wonStage ? 'check' : 'lead', l.name + ' moved to ' + CFG.leadStages[stage], 'leads/' + l.id);
    store.commit(); renderShell(); toast(l.name + ' moved to ' + CFG.leadStages[stage]);
    if (sheet && sheet.routed === 'leads/' + id) openLead(id);
    const again = $((sheet ? '#sheet-root ' : '#results ') + '[data-chg="lead-move"][data-id="' + id + '"]'); if (again) again.focus({ preventScroll: true });
  }
  function ensureCustomer(l) {
    if (l.customerId && cust(l.customerId)) return l.customerId;
    let c = S().customers.find(x => lc(x.name) === lc(l.name));
    if (!c) { c = { id: nid('C'), name: l.name, town: l.town, address: l.address || '', type: 'Residential', phone: l.phone, email: l.email, since: todayISO(), notes: '' }; S().customers.unshift(c); }
    l.customerId = c.id; return c.id;
  }
  function newEstimate(o) {
    const nums = S().estimates.map(e => e.number);
    const e = Object.assign({ id: nid('E'), number: (nums.length ? Math.max.apply(null, nums) : 1040) + 1, customerId: '', title: 'New ' + lc(L.estimate), status: 'draft', created: todayISO(), updated: todayISO(), items: [{ type: 'M', desc: '', qty: 1, unit: 'ea', price: 0 }, { type: 'L', desc: '', qty: 1, unit: 'hr', price: 0 }], taxRate: CFG.taxRate, notes: '', extra: {} }, o || {});
    S().estimates.unshift(e); return e;
  }

  /* ───────────── 5c. estimates ───────────── */
  function estResults() {
    const q = lc(ui.estQ);
    const list = S().estimates.filter(e => (!ui.estStatus || e.status === ui.estStatus) && (!q || lc(e.title + ' ' + custName(e.customerId) + ' ' + e.number).indexOf(q) > -1));
    if (!S().estimates.length) return empty('No ' + lc(L.estimates) + ' yet', 'Create one from scratch or convert a ' + lc(L.lead) + '.', btn('New ' + lc(L.estimate), 'est-new', { cls: 'primary sm' }));
    if (!list.length) return empty('No matches', 'Nothing matches that search or status.');
    const bid = CFG.estFields.length;
    return '<div class="table-wrap"><table class="table cards"><thead><tr><th>#</th><th>' + esc(L.estimate) + '</th>' + (bid ? '<th>Bid due</th>' : '') + '<th>Status</th><th class="num">Total</th><th>Updated</th></tr></thead><tbody>' +
      list.map(e => '<tr><td data-l="Number" class="mono">' + e.number + '</td><td data-l="' + esc(L.estimate) + '"><a class="cell-main" href="#estimates/' + e.id + '"><b>' + esc(e.title) + '</b><span>' + esc(custName(e.customerId)) + (e.extra.gc ? ' · GC: ' + esc(e.extra.gc) : '') + '</span></a></td>' +
        (bid ? '<td data-l="Bid due">' + (e.extra.bidDue ? esc(fmtShort(e.extra.bidDue)) + ' <span class="muted">' + relDay(e.extra.bidDue) + '</span>' : 'Not set') + '</td>' : '') +
        '<td data-l="Status">' + chip(estStatus(e.status).label, estStatus(e.status).tone) + '</td><td class="num" data-l="Total"><b>' + money(totals(e).total) + '</b></td><td data-l="Updated">' + esc(fmtShort(e.updated)) + '</td></tr>').join('') + '</tbody></table></div>';
  }
  function vEstimates() {
    const all = S().estimates;
    return head(L.estimates, 'Build a ' + lc(L.estimate) + ' with line items, then preview the printable version.', btn('New ' + lc(L.estimate), 'est-new', { cls: 'primary', icon: 'plus' })) +
      '<div class="toolbar">' + searchBox('est', ui.estQ, 'Search ' + lc(L.estimates)) + '<div class="pills" role="group" aria-label="Filter by status">' +
      [{ k: '', label: 'All' }].concat(CFG.estStatus).map(s => '<button type="button" data-act="est-filter" data-v="' + s.k + '" aria-pressed="' + (ui.estStatus === s.k) + '"' + (ui.estStatus === s.k ? ' class="on"' : '') + '>' + esc(s.label) + ' <b>' + (s.k ? all.filter(e => e.status === s.k).length : all.length) + '</b></button>').join('') + '</div></div>' +
      '<div id="results">' + estResults() + '</div>';
  }
  const TYPES = { M: 'Materials', L: 'Labor', O: 'Other' };
  function totalsHTML(e) {
    const t = totals(e);
    return '<div><dt>Materials</dt><dd data-t="M">' + money2(t.M) + '</dd></div><div><dt>Labor</dt><dd data-t="L">' + money2(t.L) + '</dd></div><div><dt>Other</dt><dd data-t="O">' + money2(t.O) + '</dd></div>' +
      '<div class="rule"><dt>Subtotal</dt><dd data-t="subtotal">' + money2(t.subtotal) + '</dd></div><div><dt>Tax on materials</dt><dd data-t="tax">' + money2(t.tax) + '</dd></div><div class="grand"><dt>Total</dt><dd data-t="total">' + money2(t.total) + '</dd></div>';
  }
  function vEstimate(r) {
    const e = byId(S().estimates, r.id);
    if (!e) return backLink('estimates', 'All ' + lc(L.estimates)) + empty('That ' + lc(L.estimate) + ' is gone', 'It may have been deleted, or the demo data was reset.');
    const st = estStatus(e.status), c = cust(e.customerId);
    const opt = (v, l, cur) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(l) + '</option>';
    const rows = e.items.map((it, i) => '<div class="li" data-i="' + i + '">' +
      '<div class="li-type"><label class="sr" for="li-t' + i + '">Type</label><div class="sel sm"><select id="li-t' + i + '" data-chg="est-item" data-i="' + i + '" data-k="type">' + Object.keys(TYPES).map(k => opt(k, TYPES[k], it.type)).join('') + '</select></div></div>' +
      '<div class="li-desc"><label class="sr" for="li-d' + i + '">Description</label><input id="li-d' + i + '" data-inp="est-item" data-i="' + i + '" data-k="desc" value="' + esc(it.desc) + '" placeholder="Description"></div>' +
      '<div class="li-qty"><label class="mini" for="li-q' + i + '">Qty</label><input id="li-q' + i + '" type="number" inputmode="decimal" min="0" step="any" data-inp="est-item" data-i="' + i + '" data-k="qty" value="' + esc(it.qty) + '"></div>' +
      '<div class="li-unit"><label class="mini" for="li-u' + i + '">Unit</label><input id="li-u' + i + '" data-inp="est-item" data-i="' + i + '" data-k="unit" value="' + esc(it.unit) + '"></div>' +
      '<div class="li-price"><label class="mini" for="li-p' + i + '">Unit price</label><input id="li-p' + i + '" type="number" inputmode="decimal" min="0" step="any" data-inp="est-item" data-i="' + i + '" data-k="price" value="' + esc(it.price) + '"></div>' +
      '<div class="li-total"><span class="mini">Line total</span><b data-line="' + i + '">' + money2((+it.qty || 0) * (+it.price || 0)) + '</b></div>' +
      '<button type="button" class="icon-btn li-x" data-act="est-item-del" data-i="' + i + '" aria-label="Remove line ' + (i + 1) + '">' + icon('x') + '</button></div>').join('');
    const extra = CFG.estFields.map(f => '<div class="field"><label for="ex-' + f.k + '">' + esc(f.label) + '</label><input id="ex-' + f.k + '" type="' + (f.type === 'date' ? 'date' : 'text') + '" data-inp="est-extra" data-k="' + f.k + '" value="' + esc(e.extra[f.k] || '') + '"></div>').join('');
    return backLink('estimates', 'All ' + lc(L.estimates)) +
      '<div class="page-head"><div><h1>' + esc(L.estimate) + ' #' + e.number + ' ' + chip(st.label, st.tone) + '</h1><p>Created ' + esc(fmtFull(e.created)) + '. <span id="est-saved" class="saved">Edits are kept for this session.</span></p></div><div class="page-actions">' +
      '<a class="btn" href="#estimates/' + e.id + '/proposal">' + icon('print') + '<span>Preview and print</span></a>' +
      (e.status === 'draft' ? btn('Mark as ' + lc(estStatus('sent').label), 'est-send', { cls: 'primary', attrs: 'data-id="' + e.id + '"' }) : '') + '</div></div>' +
      '<div class="est-grid"><div class="est-main">' +
      '<section class="card"><div class="fields">' +
      '<div class="field full"><label for="est-title">Title</label><input id="est-title" data-inp="est-field" data-k="title" value="' + esc(e.title) + '"></div>' +
      '<div class="field"><label for="est-cust">' + esc(L.customer) + '</label><div class="sel"><select id="est-cust" data-chg="est-field" data-k="customerId">' + opt('', 'Choose a ' + lc(L.customer), e.customerId) + S().customers.map(x => opt(x.id, x.name, e.customerId)).join('') + '</select></div></div>' +
      '<div class="field"><label for="est-status">Status</label><div class="sel"><select id="est-status" data-chg="est-status" data-id="' + e.id + '">' + CFG.estStatus.map(s => opt(s.k, s.label, e.status)).join('') + '</select></div></div>' + extra + '</div></section>' +
      '<section class="card"><header class="card-h"><h2>Line items</h2><span class="muted">' + plural(e.items.length, 'line') + '</span></header>' +
      (e.items.length ? '<div class="li-head" aria-hidden="true"><span>Type</span><span>Description</span><span>Qty</span><span>Unit</span><span>Unit price</span><span>Line total</span><span></span></div><div class="lis">' + rows + '</div>' : empty('No line items', 'Add materials, labor or other costs.')) +
      '<div class="li-add">' + Object.keys(TYPES).map(k => '<button type="button" class="btn sm" data-act="est-item-add" data-type="' + k + '">' + icon('plus') + '<span>' + TYPES[k] + '</span></button>').join('') + '</div></section>' +
      '<section class="card"><div class="field full"><label for="est-notes">Notes shown on the ' + esc(lc(L.estimate)) + '</label><textarea id="est-notes" rows="3" data-inp="est-field" data-k="notes" placeholder="Scope notes, exclusions, schedule">' + esc(e.notes) + '</textarea></div></section></div>' +
      '<aside class="est-side"><section class="card sticky"><header class="card-h"><h2>Totals</h2></header><dl class="totals" id="est-totals">' + totalsHTML(e) + '</dl>' +
      '<div class="field tax"><label for="est-tax">Tax rate on materials (sample)</label><div class="affix end"><input id="est-tax" type="number" inputmode="decimal" min="0" max="30" step="0.1" data-inp="est-field" data-k="taxRate" value="' + esc(e.taxRate) + '"><span>%</span></div></div>' +
      (c ? '<div class="est-cust"><span class="mini">Prepared for</span><a href="#customers/' + c.id + '">' + esc(c.name) + '</a><span>' + esc(c.address + ', ' + c.town) + '</span></div>' : '<p class="muted">Choose a ' + esc(lc(L.customer)) + ' to address the ' + esc(lc(L.estimate)) + '.</p>') +
      '<button type="button" class="btn danger-ghost block" data-act="est-delete" data-id="' + e.id + '">' + icon('trash') + '<span>Delete ' + esc(lc(L.estimate)) + '</span></button></section></aside></div>';
  }
  function setEstStatus(e, k) {
    e.status = k; e.updated = todayISO();
    log(k === 'approved' ? 'check' : 'estimate', L.estimate + ' #' + e.number + ' marked ' + lc(estStatus(k).label), 'estimates/' + e.id);
    if (e.leadId && k === 'approved') { const l = byId(S().leads, e.leadId); if (l) l.stage = CFG.wonStage; }
    store.commit(); render();
    toast(L.estimate + ' #' + e.number + ' marked ' + lc(estStatus(k).label), k === 'sent' ? 'In production this would send the ' + lc(L.estimate) + ' to the ' + lc(L.customer) + ' by email. Nothing was sent.' : '');
  }
  function openProposal(id) {
    const e = byId(S().estimates, id), c = cust(e.customerId) || { name: 'Customer name', address: '', town: '' }, t = totals(e);
    const group = k => { const its = e.items.filter(i => i.type === k); if (!its.length) return ''; return '<tr class="grp"><th colspan="4" scope="colgroup">' + TYPES[k] + '</th></tr>' + its.map(i => '<tr><td>' + esc(i.desc || 'Untitled line') + '</td><td class="num">' + esc(i.qty) + ' ' + esc(i.unit) + '</td><td class="num">' + money2(+i.price || 0) + '</td><td class="num">' + money2((+i.qty || 0) * (+i.price || 0)) + '</td></tr>').join(''); };
    $('#proposal-root').innerHTML = '<div class="prop-wrap" role="dialog" aria-modal="true" aria-label="' + esc(L.estimate) + ' preview"><div class="prop-bar"><a class="btn ghost" href="#estimates/' + e.id + '">' + icon('chevL') + '<span>Back to editing</span></a><span class="grow"></span><span class="tag">Sample document</span>' + btn('Print or save as PDF', 'print', { cls: 'primary', icon: 'print' }) + '</div>' +
      '<div class="prop-scroll"><article class="prop" id="proposal"><header class="prop-head"><div><p class="prop-wm">' + esc(C.name) + '</p><p class="prop-ind">' + esc(C.industry) + '</p></div><div class="prop-co"><span>' + esc(C.city) + '</span><span>' + esc(C.phone) + '</span><span>' + esc(C.email) + '</span></div></header><div class="prop-rule"></div>' +
      '<div class="prop-body"><div class="prop-meta"><div><h1>' + esc(L.estimate) + '</h1><p class="prop-title">' + esc(e.title) + '</p></div><dl><div><dt>Number</dt><dd>' + e.number + '</dd></div><div><dt>Date</dt><dd>' + esc(fmtFull(todayISO())) + '</dd></div><div><dt>Valid until</dt><dd>' + esc(fmtFull(addDays(todayISO(), 30))) + '</dd></div></dl></div>' +
      '<div class="prop-for"><span>Prepared for</span><b>' + esc(c.name) + '</b><span>' + esc([c.address, c.town].filter(Boolean).join(', ')) + '</span>' + (e.extra.gc ? '<span>General contractor: ' + esc(e.extra.gc) + '</span>' : '') + '</div>' +
      '<table class="prop-table"><thead><tr><th scope="col">Description</th><th scope="col" class="num">Quantity</th><th scope="col" class="num">Unit price</th><th scope="col" class="num">Amount</th></tr></thead><tbody>' + (group('M') + group('L') + group('O') || '<tr><td colspan="4">No line items yet.</td></tr>') + '</tbody></table>' +
      '<div class="prop-totals"><dl><div><dt>Materials</dt><dd>' + money2(t.M) + '</dd></div><div><dt>Labor</dt><dd>' + money2(t.L) + '</dd></div><div><dt>Other</dt><dd>' + money2(t.O) + '</dd></div><div><dt>Subtotal</dt><dd>' + money2(t.subtotal) + '</dd></div><div><dt>Tax on materials (' + esc(e.taxRate) + '%)</dt><dd>' + money2(t.tax) + '</dd></div><div class="grand"><dt>Total</dt><dd>' + money2(t.total) + '</dd></div></dl></div>' +
      (e.notes ? '<div class="prop-notes"><h2>Notes</h2><p>' + esc(e.notes) + '</p></div>' : '') +
      '<div class="prop-sign"><div><span></span><p>Accepted by</p></div><div><span></span><p>Date</p></div></div>' +
      '<p class="prop-fine">Sample ' + esc(lc(L.estimate)) + ' with demo figures. ' + esc(C.full) + ' is a fictional company created by Williams Digital to demonstrate a website concept.</p></div></article></div></div>';
    document.body.classList.add('proposal-open');
    $('#proposal-root .btn').focus();
  }

  /* ───────────── 5d. projects ───────────── */
  const stepper = (p, big) => '<ol class="steps' + (big ? ' big' : '') + '" aria-label="' + esc(L.stage) + ': ' + esc(CFG.projectStages[p.stage]) + '">' + CFG.projectStages.map((s, i) => '<li class="' + (i < p.stage ? 'done' : i === p.stage ? 'now' : '') + '"' + (i === p.stage ? ' aria-current="step"' : '') + '><i></i>' + (big ? '<span>' + esc(s) + '</span>' : '') + '</li>').join('') + '</ol>';
  function vProjects() {
    const all = S().projects, t = todayISO();
    const list = all.filter(p => ui.projFilter === 'all' || (ui.projFilter === 'done') === (p.stage === lastStage()));
    const body = !all.length ? empty('No ' + lc(L.projects) + ' yet', 'Approve a ' + lc(L.estimate) + ' or add one by hand.', btn('Add ' + lc(L.project), 'proj-add', { cls: 'primary sm' }))
      : !list.length ? empty('Nothing here', ui.projFilter === 'done' ? 'Nothing has reached ' + CFG.projectStages[lastStage()] + ' yet.' : 'Everything is complete.')
        : '<div class="proj-list">' + list.map(p => {
          const late = p.stage < lastStage() && p.due < t, pr = progress(p);
          return '<a class="proj" href="#projects/' + p.id + '"><div class="proj-a"><b>' + esc(p.name) + '</b><span>' + esc(custName(p.customerId)) + (p.tag ? ' · ' + esc(p.tag) : '') + '</span></div>' +
            '<div class="proj-b"><span class="proj-stage">' + esc(CFG.projectStages[p.stage]) + '</span>' + stepper(p) + '</div>' +
            '<div class="proj-c"><div class="meter" role="img" aria-label="' + pr + '% of checklist complete"><i style="width:' + pr + '%"></i></div><span>' + pr + '%</span></div>' +
            '<div class="proj-d"><span class="avs">' + (p.crewIds.length ? p.crewIds.map(id => avatar(crew(id).name, crewIdx(id))).join('') : '<span class="muted">Unassigned</span>') + '</span></div>' +
            '<div class="proj-e"><span class="' + (late ? 'late' : '') + '">' + (p.stage === lastStage() ? 'Completed' : 'Due ' + esc(fmtShort(p.due))) + '</span><span>' + (p.value ? money(p.value) : 'No charge') + '</span></div></a>';
        }).join('') + '</div>';
    return head(L.projects, plural(all.filter(p => p.stage < lastStage()).length, 'active ' + lc(L.project)) + '. Open one to advance its ' + lc(L.stage) + ', tick the checklist or add photos.', btn('Add ' + lc(L.project), 'proj-add', { cls: 'primary', icon: 'plus' })) +
      '<div class="toolbar">' + seg('projFilter', [['active', 'Active'], ['done', 'Completed'], ['all', 'All']], ui.projFilter) + '</div>' + body;
  }
  function projFields() {
    return [{ k: 'name', label: L.project + ' name', req: true, full: true }, { k: 'customerId', label: L.customer, type: 'customer', req: true },
      { k: 'value', label: 'Contract value', type: 'money' }, { k: 'start', label: 'Start date', type: 'date', req: true }, { k: 'due', label: 'Target completion', type: 'date', req: true },
      { k: 'crewIds', label: 'Assigned ' + lc(L.crews), type: 'crews', full: true }];
  }
  function projForm(p) {
    formSheet({
      title: p ? 'Edit ' + lc(L.project) : 'Add ' + lc(L.project), fields: projFields(), vals: p || { start: todayISO(), due: addDays(todayISO(), 14), crewIds: [] }, saveLabel: p ? 'Save changes' : 'Add ' + lc(L.project),
      onSave(v) {
        if (p) { Object.assign(p, v); return { msg: L.project + ' updated' }; }
        const n = Object.assign({ id: nid('P'), stage: 0, checklist: CFG.checklist.map(t => ({ text: t, done: false })), notes: [], photos: [], timeline: [{ text: 'Started: ' + CFG.projectStages[0], at: Date.now() }], tag: '' }, v);
        S().projects.unshift(n); log('project', 'New ' + lc(L.project) + ': ' + n.name, 'projects/' + n.id);
        return { msg: L.project + ' added', then: () => go('projects/' + n.id) };
      }
    });
  }
  function vProject(r) {
    const p = proj(r.id);
    if (!p) return backLink('projects', 'All ' + lc(L.projects)) + empty('That ' + lc(L.project) + ' is gone', 'It may have been deleted, or the demo data was reset.');
    const c = cust(p.customerId), pr = progress(p), last = p.stage === lastStage(), t = todayISO();
    const linked = trk.fields.some(f => f.type === 'project') ? S().tracker.filter(x => trk.fields.some(f => f.type === 'project' && x[f.k] === p.id)) : [];
    const appts = S().appts.filter(a => a.projectId === p.id && a.date >= t).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return backLink('projects', 'All ' + lc(L.projects)) +
      '<div class="page-head"><div><h1>' + esc(p.name) + '</h1><p>' + (c ? '<a href="#customers/' + c.id + '">' + esc(c.name) + '</a> · ' + esc(c.address + ', ' + c.town) : 'No ' + esc(lc(L.customer)) + ' linked') + '</p></div><div class="page-actions">' +
      btn('Edit', 'proj-edit', { attrs: 'data-id="' + p.id + '"' }) + (p.stage > 0 ? btn('Back one ' + lc(L.stage), 'proj-back', { attrs: 'data-id="' + p.id + '"' }) : '') +
      (last ? '<span class="chip t-good">Complete</span>' : btn('Move to ' + CFG.projectStages[p.stage + 1], 'proj-advance', { cls: 'primary', attrs: 'data-id="' + p.id + '"' })) + '</div></div>' +
      '<section class="card stage-card"><div class="stage-now"><span class="mini">Current ' + esc(lc(L.stage)) + '</span><b>' + esc(CFG.projectStages[p.stage]) + '</b><span class="muted">' + (p.stage + 1) + ' of ' + CFG.projectStages.length + '</span></div>' + stepper(p, true) + '</section>' +
      '<div class="grid g-2-1"><div class="stack">' +
      '<section class="card"><header class="card-h"><h2>' + esc(L.checklist) + '</h2><span class="pct" id="proj-pct">' + pr + '%</span></header><div class="meter lg" role="img" aria-label="' + pr + '% complete"><i id="proj-meter" style="width:' + pr + '%"></i></div>' +
      '<ul class="checklist">' + p.checklist.map((x, i) => '<li><label class="check"><input type="checkbox" data-chg="proj-check" data-id="' + p.id + '" data-i="' + i + '"' + (x.done ? ' checked' : '') + '><span>' + esc(x.text) + '</span></label></li>').join('') + '</ul></section>' +
      '<section class="card"><header class="card-h"><h2>Progress photos</h2><label class="btn sm file-btn">' + icon('plus') + '<span>Add photo</span><input type="file" accept="image/*" class="sr" data-chg="proj-photo" data-id="' + p.id + '"></label></header>' +
      (p.photos.length ? '<div class="photos">' + p.photos.map((x, i) => '<div class="photo-cell">' + ph(x.ph != null ? x.ph : i, x.cap, x.src) + '<button type="button" class="icon-btn photo-x" data-act="proj-photo-del" data-id="' + p.id + '" data-i="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + icon('x') + '</button></div>').join('') + '</div>' : empty('No photos yet', 'Add a photo from your device. It stays in this browser session only.')) +
      '<p class="fine">Tiles marked "Sample photo" are placeholders. Photos you add are shown from your device and are not uploaded anywhere.</p></section>' +
      '<section class="card"><header class="card-h"><h2>Internal notes</h2></header><div class="note-add"><label class="sr" for="proj-note">New note</label><textarea id="proj-note" rows="2" placeholder="Add a note for the team"></textarea>' + btn('Add note', 'proj-note', { cls: 'sm', attrs: 'data-id="' + p.id + '"' }) + '</div>' +
      (p.notes.length ? '<ul class="notes">' + p.notes.map(n => '<li><p>' + esc(n.text) + '</p><span>' + esc(n.by) + ' · ' + ago(n.at) + '</span></li>').join('') + '</ul>' : '<p class="muted">No notes yet.</p>') + '</section></div>' +
      '<div class="stack">' +
      '<section class="card"><header class="card-h"><h2>Details</h2></header><dl class="dl one"><div><dt>Contract value</dt><dd>' + (p.value ? money(p.value) : 'No charge') + '</dd></div><div><dt>Started</dt><dd>' + esc(fmtDay(p.start)) + '</dd></div><div><dt>Target completion</dt><dd>' + esc(fmtDay(p.due)) + ' <span class="muted">' + (last ? '' : relDay(p.due)) + '</span></dd></div>' + (p.tag ? '<div><dt>Type</dt><dd>' + esc(p.tag) + '</dd></div>' : '') + '</dl>' +
      '<h3 class="sub-h">Assigned ' + esc(lc(L.crews)) + '</h3>' + (p.crewIds.length ? '<ul class="crew-list">' + p.crewIds.map(id => '<li>' + avatar(crew(id).name, crewIdx(id)) + '<div><b>' + esc(crew(id).name) + '</b><span>' + esc(crew(id).role) + '</span></div></li>').join('') + '</ul>' : '<p class="muted">Nobody assigned. Use Edit to assign a ' + esc(lc(L.crew)) + '.</p>') + '</section>' +
      (p.draws ? '<section class="card"><header class="card-h"><h2>' + esc(CFG.payments.label) + '</h2></header><ul class="draws">' + p.draws.map((d, i) => '<li><div><b>' + esc(d.label) + '</b><span>' + money(d.amount) + '</span></div><div class="sel sm"><select data-chg="proj-draw" data-id="' + p.id + '" data-i="' + i + '" aria-label="Status of draw: ' + esc(d.label) + '">' + CFG.payments.states.map((s, k) => '<option value="' + k + '"' + (k === d.state ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></div></li>').join('') + '</ul><p class="fine">' + esc(CFG.payments.note) + '</p></section>' : '') +
      (linked.length ? '<section class="card"><header class="card-h"><h2>' + esc(trk.label) + '</h2><a class="link" href="#' + trk.key + '">Open all</a></header><ul class="rows">' + linked.map(x => { const st = trk.statuses.find(s => s.k === x.status) || trk.statuses[0]; return '<li><button type="button" class="row-btn" data-act="trk-edit" data-id="' + x.id + '"><span class="row-main"><b>' + esc(trkTitle(x, true)) + '</b><span>' + esc(trk.dateLabel) + ': ' + esc(fmtShort(x[trk.date])) + '</span></span>' + chip(st.label, st.tone) + '</button></li>'; }).join('') + '</ul></section>' : '') +
      '<section class="card"><header class="card-h"><h2>Coming up</h2>' + btn('Add', 'appt-add', { cls: 'sm', attrs: 'data-project="' + p.id + '"' }) + '</header>' + (appts.length ? '<ul class="rows">' + appts.slice(0, 4).map(a => '<li><button type="button" class="row-btn" data-act="appt-edit" data-id="' + a.id + '"><span class="when">' + esc(fmtShort(a.date)) + '</span><span class="row-main"><b>' + esc(a.title) + '</b><span>' + fmtTime(a.time) + ' · ' + esc(a.crewId ? crew(a.crewId).name : 'Unassigned') + '</span></span></button></li>').join('') + '</ul>' : '<p class="muted">Nothing scheduled for this ' + esc(lc(L.project)) + '.</p>') + '</section>' +
      '<section class="card"><header class="card-h"><h2>Timeline</h2></header><ol class="timeline">' + p.timeline.map(x => '<li><span class="tl-i">' + icon('check') + '</span><p>' + esc(x.text) + '</p><time>' + ago(x.at) + '</time></li>').join('') + '</ol>' +
      '<button type="button" class="btn danger-ghost block" data-act="proj-delete" data-id="' + p.id + '">' + icon('trash') + '<span>Delete ' + esc(lc(L.project)) + '</span></button></section></div></div>';
  }

  /* ───────────── 5e. schedule ───────────── */
  const isPhone = () => window.matchMedia('(max-width: 719px)').matches;
  const calView = () => ui.calView || (isPhone() ? 'agenda' : (CFG.defaultCalView || 'month'));
  const apptsOn = d => S().appts.filter(a => a.date === d && (!ui.calCrew || a.crewId === ui.calCrew || (ui.calCrew === 'none' && !a.crewId))).sort((a, b) => a.time.localeCompare(b.time));
  const apptChip = a => '<button type="button" class="ev crew-' + (a.crewId ? crewIdx(a.crewId) % 5 : 'x') + '" data-act="appt-edit" data-id="' + a.id + '" title="' + esc(a.title) + '"><time>' + fmtTime(a.time).replace(':00', '').replace(' ', '').toLowerCase() + '</time><span>' + esc(a.title) + '</span></button>';
  const apptRow = a => '<li><button type="button" class="row-btn" data-act="appt-edit" data-id="' + a.id + '"><span class="when">' + fmtTime(a.time) + '<small>' + fmtDur(a.mins) + '</small></span><span class="row-main"><b>' + esc(a.title) + '</b><span>' + esc(a.type) + ' · ' + esc(a.crewId ? crew(a.crewId).name : 'Unassigned') + (a.customerId ? ' · ' + esc(custName(a.customerId)) : '') + '</span></span><i class="bar-c crew-' + (a.crewId ? crewIdx(a.crewId) % 5 : 'x') + '"></i></button></li>';
  function apptFields() {
    return [{ k: 'title', label: 'Title', req: true, full: true }, { k: 'type', label: 'Type', type: 'select', options: CFG.apptTypes, req: true }, { k: 'crewId', label: L.crew, type: 'crew' },
      { k: 'date', label: 'Date', type: 'date', req: true }, { k: 'time', label: 'Start time', type: 'time', req: true },
      { k: 'mins', label: 'Length', type: 'select', options: [[30, '30 min'], [45, '45 min'], [60, '1 hr'], [90, '1.5 hr'], [120, '2 hr'], [240, 'Half day'], [300, '5 hr'], [360, '6 hr'], [480, 'Full day'], [540, '9 hr'], [600, '10 hr']], req: true, num: true },
      { k: 'customerId', label: L.customer, type: 'customer' }, { k: 'projectId', label: L.project, type: 'project' }, { k: 'notes', label: 'Notes', type: 'textarea', full: true }];
  }
  function apptForm(a, preset) {
    formSheet({
      title: a ? 'Edit ' + lc(L.appt) : 'Add ' + lc(L.appt), fields: apptFields(), saveLabel: a ? 'Save changes' : 'Add ' + lc(L.appt),
      vals: a || Object.assign({ date: ui.calDay || todayISO(), time: '09:00', mins: 60, type: CFG.apptTypes[0] }, preset || {}),
      onSave(v) {
        if (a) { Object.assign(a, v); return { msg: L.appt + ' updated', sub: fmtDay(a.date) + ' at ' + fmtTime(a.time) }; }
        const n = Object.assign({ id: nid('A') }, v); S().appts.push(n);
        log('calendar', n.title + ' scheduled for ' + fmtShort(n.date), 'schedule');
        return { msg: L.appt + ' added', sub: 'In production this would send a confirmation to the ' + lc(L.customer) + ' and notify the ' + lc(L.crew) + '. Nothing was sent.' };
      },
      onDelete: a ? () => confirmDialog({ title: 'Delete this ' + lc(L.appt) + '?', text: a.title + ' on ' + fmtDay(a.date) + ' will be removed from the schedule.', ok: 'Delete', danger: true }).then(ok => { if (!ok) return false; S().appts = S().appts.filter(x => x.id !== a.id); store.commit(); toast(L.appt + ' deleted'); return true; }) : null
    });
  }
  function calBody() {
    const v = calView(), t = todayISO(), anchor = ui.calDate;
    if (v === 'month') {
      const d0 = parse(anchor); d0.setDate(1);
      const start = addDays(iso(d0), -d0.getDay()), month = d0.getMonth();
      let cells = '';
      for (let i = 0; i < 42; i++) {
        const d = addDays(start, i), dd = parse(d), list = apptsOn(d);
        if (i >= 35 && parse(addDays(start, 35)).getMonth() !== month) break;
        cells += '<div class="cal-cell' + (dd.getMonth() !== month ? ' out' : '') + (d === t ? ' today' : '') + (d === ui.calDay ? ' picked' : '') + '"><button type="button" class="cal-day" data-act="cal-day" data-d="' + d + '" aria-label="' + esc(dFmtLong.format(dd)) + ', ' + plural(list.length, lc(L.appt)) + '" aria-pressed="' + (d === ui.calDay) + '"><span>' + dd.getDate() + '</span>' + (list.length ? '<i class="cal-n">' + list.length + '</i>' : '') + '</button><div class="cal-evs">' + list.slice(0, 3).map(apptChip).join('') + (list.length > 3 ? '<button type="button" class="ev-more" data-act="cal-day" data-d="' + d + '">' + (list.length - 3) + ' more</button>' : '') + '</div></div>';
      }
      const sel = apptsOn(ui.calDay);
      return '<div class="cal"><div class="cal-dow" aria-hidden="true">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => '<span>' + d + '</span>').join('') + '</div><div class="cal-grid">' + cells + '</div></div>' +
        '<section class="card day-card"><header class="card-h"><h2>' + esc(dFmtLong.format(parse(ui.calDay))) + '</h2>' + btn('Add', 'appt-add', { cls: 'sm', icon: 'plus' }) + '</header>' + (sel.length ? '<ul class="rows">' + sel.map(apptRow).join('') + '</ul>' : '<p class="muted">Nothing scheduled on this day.</p>') + '</section>';
    }
    if (v === 'week') {
      const start = addDays(anchor, -parse(anchor).getDay());
      return '<div class="week">' + [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(start, i), list = apptsOn(d); return '<section class="week-col' + (d === t ? ' today' : '') + '"><header><span>' + parse(d).toLocaleString('en-US', { weekday: 'short' }) + '</span><b>' + parse(d).getDate() + '</b></header><div class="week-evs">' + (list.length ? list.map(apptChip).join('') : '<p class="muted">Open</p>') + '</div></section>'; }).join('') + '</div>';
    }
    if (v === 'board') {
      const list = apptsOn(anchor), cols = S().crews.filter(c => !ui.calCrew || c.id === ui.calCrew).map(c => ({ id: c.id, name: c.name, role: c.role }));
      if (!ui.calCrew || ui.calCrew === 'none') cols.push({ id: '', name: 'Unassigned', role: 'Needs a ' + lc(L.crew) });
      const assign = a => '<div class="sel sm"><select data-chg="appt-assign" data-id="' + a.id + '" aria-label="Assign ' + esc(a.title) + '"><option value="">Unassigned</option>' + S().crews.map(c => '<option value="' + c.id + '"' + (c.id === a.crewId ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></div>';
      return '<div class="kanban dispatch">' + cols.filter(c => ui.calCrew !== 'none' || !c.id).map(c => { const mine = list.filter(a => (a.crewId || '') === c.id), mins = mine.reduce((x, a) => x + a.mins, 0); return '<section class="kcol" data-drop="appt" data-crew="' + c.id + '" aria-label="' + esc(c.name) + '"><header>' + (c.id ? avatar(c.name, crewIdx(c.id)) : '<i class="pip t-warn"></i>') + '<div class="dcol-h"><h3>' + esc(c.name) + '</h3><span>' + esc(c.role) + '</span></div><span class="count">' + mine.length + '</span></header><div class="kcards">' +
        (mine.length ? mine.map(a => '<article class="kcard" draggable="true" data-drag="appt" data-id="' + a.id + '"><button type="button" class="kcard-a" data-act="appt-edit" data-id="' + a.id + '"><b>' + esc(a.title) + '</b><span>' + fmtTime(a.time) + ' · ' + fmtDur(a.mins) + ' · ' + esc(a.type) + '</span></button><div class="kfoot">' + assign(a) + '</div></article>').join('') : '<p class="kempty">' + (c.id ? 'Open all day' : 'Everything is assigned') + '</p>') + '</div>' + (mins ? '<footer>' + fmtDur(mins) + ' booked</footer>' : '') + '</section>'; }).join('') + '</div>';
    }
    let out = '', any = false;
    for (let i = 0; i < 14; i++) { const d = addDays(anchor, i), list = apptsOn(d); if (!list.length) continue; any = true; out += '<section class="agenda-day"><header><h2>' + esc(dFmt.format(parse(d))) + '</h2><span class="' + (d === t ? 'chip t-accent' : 'muted') + '">' + relDay(d) + '</span></header><ul class="rows">' + list.map(apptRow).join('') + '</ul></section>'; }
    return any ? '<div class="agenda">' + out + '</div>' : empty('Nothing scheduled', 'No ' + lc(L.appt) + 's in these two weeks' + (ui.calCrew ? ' for this ' + lc(L.crew) : '') + '.', btn('Add ' + lc(L.appt), 'appt-add', { cls: 'primary sm' }));
  }
  function vSchedule() {
    const v = calView(), a = ui.calDate;
    let label = mFmt.format(parse(a));
    if (v === 'week') { const s = addDays(a, -parse(a).getDay()); label = fmtShort(s) + ' to ' + fmtShort(addDays(s, 6)); }
    if (v === 'board') label = dFmtLong.format(parse(a)) + (a === todayISO() ? ' (today)' : '');
    if (v === 'agenda') label = fmtShort(a) + ' to ' + fmtShort(addDays(a, 13));
    return head(L.schedule, 'Assign each ' + lc(L.appt) + ' to a ' + lc(L.crew) + '. Dates are generated from today.', btn('Add ' + lc(L.appt), 'appt-add', { cls: 'primary', icon: 'plus' })) +
      '<div class="toolbar cal-bar"><div class="cal-nav"><button type="button" class="icon-btn" data-act="cal-step" data-n="-1" aria-label="Previous">' + icon('chevL') + '</button><button type="button" class="btn sm" data-act="cal-today">Today</button><button type="button" class="icon-btn" data-act="cal-step" data-n="1" aria-label="Next">' + icon('chevR') + '</button><b class="cal-label" aria-live="polite">' + esc(label) + '</b></div><span class="grow"></span>' +
      selBox('calCrew', ui.calCrew, 'Filter by ' + lc(L.crew), [['', 'All ' + lc(L.crews)]].concat(S().crews.map(c => [c.id, c.name])).concat([['none', 'Unassigned']])) +
      seg('calView', [['month', 'Month'], ['week', 'Week'], ['agenda', 'Agenda'], ['board', slug === 'clearwell' ? 'Dispatch' : 'By ' + lc(L.crew)]], v) + '</div>' +
      '<div id="results">' + calBody() + '</div>' +
      '<ul class="crew-key" aria-label="' + esc(L.crews) + '">' + S().crews.map((c, i) => '<li><i class="dot crew-' + (i % 5) + '"></i>' + esc(c.name) + '</li>').join('') + '</ul>';
  }

  /* ───────────── 5f. tracker (industry module) ───────────── */
  function trkVal(f, row) {
    const v = row[f.k];
    if (f.type === 'customer') return v ? custName(v) : 'Not linked';
    if (f.type === 'project') return v ? (proj(v) || {}).name || 'Removed' : 'Not booked';
    if (f.type === 'crew') return v ? (crew(v) || {}).name || 'Unassigned' : 'Unassigned';
    if (f.type === 'date') return v ? fmtShort(v) : 'Not set';
    if (f.type === 'money') return v ? money(v) : 'Not set';
    return v || 'Not set';
  }
  const trkField = k => trk.fields.find(f => f.k === k);
  const trkTitle = (row, withSub) => trkVal(trkField(withSub && trkField(trk.title).type === 'project' ? trk.fields.find(f => f.type === 'text').k : trk.title), row);
  function vTracker() {
    const all = S().tracker, list = all.filter(r => !ui.trkStatus || r.status === ui.trkStatus);
    const cols = trk.fields;
    const rowHTML = r => {
      return '<tr>' + cols.map((f, i) => '<td data-l="' + esc(f.label) + '"' + (f.type === 'money' ? ' class="num"' : '') + '>' + (i === 0 ? '<button type="button" class="cell-main as-btn" data-act="trk-edit" data-id="' + r.id + '"><b>' + esc(trkVal(f, r)) + '</b></button>' : '<span class="v">' + esc(trkVal(f, r)) + (f.type === 'date' && r[f.k] ? ' <span class="muted">' + relDay(r[f.k]) + '</span>' : '') + '</span>') + '</td>').join('') +
        '<td data-l="Status"><div class="sel sm"><select data-chg="trk-status" data-id="' + r.id + '" aria-label="Status of ' + esc(trkTitle(r)) + '">' + trk.statuses.map(s => '<option value="' + s.k + '"' + (s.k === r.status ? ' selected' : '') + '>' + esc(s.label) + '</option>').join('') + '</select></div></td>' +
        '<td class="act" data-l="Actions">' + (trk.complete ? '<button type="button" class="btn sm act-btn" title="' + esc(trk.complete.label) + '" data-act="trk-complete" data-id="' + r.id + '">' + icon('check') + '<span>' + esc(trk.complete.label) + '</span></button>' : '') + (trk.appt ? '<button type="button" class="btn sm act-btn" title="' + esc(trk.appt.label) + '" data-act="trk-appt" data-id="' + r.id + '">' + icon('calendar') + '<span>' + esc(trk.appt.label) + '</span></button>' : '') + '</td></tr>';
    };
    let body;
    if (!all.length) body = empty('Nothing tracked yet', 'Add the first ' + trk.singular + '.', btn('Add ' + trk.singular, 'trk-add', { cls: 'primary sm' }));
    else if (!list.length) body = empty('No matches', 'Nothing has that status right now.');
    else {
      const thead = '<thead><tr>' + cols.map(f => '<th' + (f.type === 'money' ? ' class="num"' : '') + '>' + esc(f.label) + '</th>').join('') + '<th>Status</th><th><span class="sr">Actions</span></th></tr></thead>';
      if (trk.groupBy) {
        const g = trkField(trk.groupBy);
        body = g.options.filter(o => list.some(r => r[g.k] === o)).map(o => { const rows = list.filter(r => r[g.k] === o); return '<section class="group"><header><h2>' + esc(o) + '</h2><span class="muted">' + plural(rows.length, 'stop') + '</span></header><div class="table-wrap"><table class="table cards">' + thead + '<tbody>' + rows.map(rowHTML).join('') + '</tbody></table></div></section>'; }).join('');
      } else body = '<div class="table-wrap"><table class="table cards">' + thead + '<tbody>' + list.map(rowHTML).join('') + '</tbody></table></div>';
    }
    return head(trk.label, esc(trk.intro), btn('Add ' + trk.singular, 'trk-add', { cls: 'primary', icon: 'plus' })) +
      '<div class="toolbar"><div class="pills" role="group" aria-label="Filter by status">' + [{ k: '', label: 'All' }].concat(trk.statuses).map(s => '<button type="button" data-act="trk-filter" data-v="' + s.k + '" aria-pressed="' + (ui.trkStatus === s.k) + '"' + (ui.trkStatus === s.k ? ' class="on"' : '') + '>' + (s.tone ? '<i class="pip t-' + s.tone + '"></i>' : '') + esc(s.label) + ' <b>' + (s.k ? all.filter(r => r.status === s.k).length : all.length) + '</b></button>').join('') + '</div></div>' + body;
  }
  function trkForm(r) {
    const fields = trk.fields.concat([{ k: 'status', label: 'Status', type: 'select', options: trk.statuses.map(s => [s.k, s.label]), req: true }]);
    formSheet({
      title: (r ? 'Edit ' : 'Add ') + trk.singular, fields, vals: r || { status: trk.statuses[0].k }, saveLabel: r ? 'Save changes' : 'Add ' + trk.singular,
      onSave(v) {
        if (r) { Object.assign(r, v); return { msg: 'Saved' }; }
        const n = Object.assign({ id: nid('T') }, v); S().tracker.unshift(n); log(trk.icon, 'Added to ' + lc(trk.label) + ': ' + trkTitle(n, true), trk.key);
        return { msg: 'Added to ' + lc(trk.label) };
      },
      onDelete: r ? () => confirmDialog({ title: 'Delete this ' + trk.singular + '?', text: trkTitle(r, true) + ' will be removed from ' + lc(trk.label) + '.', ok: 'Delete', danger: true }).then(ok => { if (!ok) return false; S().tracker = S().tracker.filter(x => x.id !== r.id); store.commit(); toast('Deleted'); return true; }) : null
    });
  }

  /* ───────────── 5g. website ───────────── */
  function readContent() { try { return JSON.parse(sessionStorage.getItem(CONTENT_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function syncMock() {
    const h = $('#web-headline'); if (!h) return;
    $('#mock-h').textContent = h.value.trim() || C.headline;
    $('#mock-s').textContent = $('#web-subhead').value.trim() || CFG.site.subhead;
    $('#mock-c').textContent = $('#web-cta').value.trim() || CFG.site.cta;
  }
  const demoNote = '<p class="note">' + icon('alert') + '<span>These lists are demo data. In production they would drive the matching sections of the live website. Here they are kept inside the dashboard for this browser session.</span></p>';
  function vWebsite() {
    const s = S().site, saved = readContent(), has = Object.keys(saved).length > 0;
    const tabs = [['home', 'Homepage'], ['services', 'Services'], ['portfolio', 'Portfolio'], ['faqs', 'FAQs'], ['testimonials', 'Testimonials'], ['areas', 'Service areas']];
    const siteLink = '<a class="btn" href="../viewer.html?c=' + slug + '&amp;v=site" target="_top">' + icon('external') + '<span>View on website</span></a>';
    const rowActs = (kind, x, i, n) => '<div class="item-acts"><button type="button" class="icon-btn" data-act="site-up" data-kind="' + kind + '" data-i="' + i + '" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + icon('up') + '</button><button type="button" class="icon-btn" data-act="site-down" data-kind="' + kind + '" data-i="' + i + '" aria-label="Move down"' + (i === n - 1 ? ' disabled' : '') + '>' + icon('down') + '</button><button type="button" class="icon-btn" data-act="site-edit" data-kind="' + kind + '" data-id="' + x.id + '" aria-label="Edit">' + icon('edit') + '</button></div>';
    let pane;
    if (ui.siteTab === 'home') {
      pane = '<div class="grid g-1-1"><section class="card"><header class="card-h"><h2>Homepage hero</h2>' + (has ? '<span class="chip t-good">Edited this session</span>' : '<span class="chip t-neutral">Original</span>') + '</header>' +
        '<form id="web-form" data-form="web" novalidate><div class="fields"><div class="field full"><label for="web-headline">Headline</label><textarea id="web-headline" rows="2" data-inp="web" maxlength="90">' + esc(saved.headline || C.headline) + '</textarea></div>' +
        '<div class="field full"><label for="web-subhead">Supporting sentence</label><textarea id="web-subhead" rows="3" data-inp="web" maxlength="220" placeholder="Leave empty to keep the sentence already on the site">' + esc(saved.subhead || '') + '</textarea><p class="hint">Empty fields keep what the site already says.</p></div>' +
        '<div class="field full"><label for="web-cta">Button label</label><input id="web-cta" data-inp="web" maxlength="32" value="' + esc(saved.cta || '') + '" placeholder="Leave empty to keep the current button"></div></div>' +
        '<div class="form-actions">' + btn('Save to website', '', { cls: 'primary', type: 'submit' }) + siteLink + btn('Reset to original', 'web-reset', { cls: 'ghost' }) + '</div></form>' +
        '<p class="fine">Saving writes these three fields to this browser session. Open the website tab in the same session and the hero shows your edit. Nothing is published.</p></section>' +
        '<section class="card mock-card"><header class="card-h"><h2>Live preview</h2><span class="tag">Simplified mock</span></header><div class="mock"><div class="mock-nav"><span>' + esc(C.name) + '</span><i></i><i></i><i></i></div><div class="mock-hero"><p class="mock-h" id="mock-h"></p><p class="mock-s" id="mock-s"></p><span class="mock-c" id="mock-c"></span></div></div><p class="fine">The preview shows your wording in the brand colours. The real page layout is richer.</p></section></div>';
    } else if (ui.siteTab === 'services') {
      pane = demoNote + '<section class="card"><header class="card-h"><h2>Service descriptions</h2>' + btn('Add service', 'site-add', { cls: 'sm', icon: 'plus', attrs: 'data-kind="services"' }) + '</header>' + (s.services.length ? '<ul class="items">' + s.services.map((x, i) => '<li><div class="item-main"><b>' + esc(x.name) + '</b><p>' + esc(x.desc) + '</p></div>' + rowActs('services', x, i, s.services.length) + '</li>').join('') + '</ul>' : empty('No services listed', 'Add the first service the site should describe.')) + '</section>';
    } else if (ui.siteTab === 'portfolio') {
      pane = demoNote + '<section class="card"><header class="card-h"><h2>Portfolio and featured work</h2>' + btn('Add project', 'site-add', { cls: 'sm', icon: 'plus', attrs: 'data-kind="portfolio"' }) + '</header><p class="card-sub">Featured projects appear first on the homepage, in this order. ' + s.portfolio.filter(x => x.featured).length + ' featured.</p>' +
        (s.portfolio.length ? '<ul class="items port">' + s.portfolio.map((x, i) => '<li>' + ph(x.ph, '', x.photo) + '<div class="item-main"><b>' + esc(x.title) + '</b><p>' + esc(x.kind) + ' · ' + esc(x.town) + '</p><div class="port-ctl"><label class="toggle"><input type="checkbox" data-chg="site-feature" data-id="' + x.id + '"' + (x.featured ? ' checked' : '') + '><i></i><span>Featured</span></label><label class="btn sm file-btn">' + icon('image') + '<span>' + (x.photo ? 'Replace photo' : 'Upload photo') + '</span><input type="file" accept="image/*" class="sr" data-chg="site-photo" data-id="' + x.id + '"></label></div></div>' + rowActs('portfolio', x, i, s.portfolio.length) + '</li>').join('') + '</ul>' : empty('No portfolio projects', 'Add a finished project to show on the site.')) +
        '<p class="fine">Uploaded photos are read from your device for this session only. Nothing is uploaded.</p></section>';
    } else if (ui.siteTab === 'faqs') {
      pane = demoNote + '<section class="card"><header class="card-h"><h2>Frequently asked questions</h2>' + btn('Add question', 'site-add', { cls: 'sm', icon: 'plus', attrs: 'data-kind="faqs"' }) + '</header>' + (s.faqs.length ? '<ul class="items">' + s.faqs.map((x, i) => '<li><div class="item-main"><b>' + esc(x.q) + '</b><p>' + esc(x.a) + '</p></div>' + rowActs('faqs', x, i, s.faqs.length) + '</li>').join('') + '</ul>' : empty('No questions yet', 'Add a question customers ask often.')) + '</section>';
    } else if (ui.siteTab === 'testimonials') {
      pane = demoNote + '<section class="card"><header class="card-h"><h2>Testimonials</h2>' + btn('Add testimonial', 'site-add', { cls: 'sm', icon: 'plus', attrs: 'data-kind="testimonials"' }) + '</header>' + (s.testimonials.length ? '<ul class="items">' + s.testimonials.map((x, i) => '<li><div class="item-main"><span class="tag">Sample review</span><p class="quote">"' + esc(x.quote) + '"</p><b>' + esc(x.name) + '</b> <span class="muted">' + esc(x.town) + '</span><div class="port-ctl"><label class="toggle"><input type="checkbox" data-chg="site-show" data-id="' + x.id + '"' + (x.show ? ' checked' : '') + '><i></i><span>Show on site</span></label></div></div>' + rowActs('testimonials', x, i, s.testimonials.length) + '</li>').join('') + '</ul>' : empty('No testimonials', 'Add a review once a customer has given permission to share it.')) + '</section>';
    } else {
      pane = demoNote + '<section class="card"><header class="card-h"><h2>Service areas</h2><span class="muted">' + plural(s.areas.length, 'town') + '</span></header>' + (s.areas.length ? '<ul class="area-chips">' + s.areas.map((a, i) => '<li><span>' + esc(a) + '</span><button type="button" data-act="area-del" data-i="' + i + '" aria-label="Remove ' + esc(a) + '">' + icon('x') + '</button></li>').join('') + '</ul>' : '<p class="muted">No towns listed.</p>') +
        '<form class="area-add" data-form="area" novalidate><label class="sr" for="area-new">Add a town</label><input id="area-new" placeholder="Add a town" maxlength="40">' + btn('Add town', '', { cls: 'sm', type: 'submit' }) + '</form></section>';
    }
    return head('Website', 'Change what the public ' + esc(C.name) + ' site says without calling a developer.', ui.siteTab === 'home' ? '' : siteLink) +
      '<div class="tabbar" role="tablist" aria-label="Website content">' + tabs.map(t => '<button type="button" role="tab" aria-selected="' + (ui.siteTab === t[0]) + '" data-act="seg" data-name="siteTab" data-v="' + t[0] + '"' + (ui.siteTab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div>' + pane;
  }
  const SITE_FORMS = {
    services: { noun: 'service', fields: [{ k: 'name', label: 'Service name', req: true, full: true }, { k: 'desc', label: 'Description', type: 'textarea', req: true, full: true }] },
    faqs: { noun: 'question', fields: [{ k: 'q', label: 'Question', req: true, full: true }, { k: 'a', label: 'Answer', type: 'textarea', req: true, full: true }] },
    testimonials: { noun: 'testimonial', fields: [{ k: 'name', label: 'Customer name', req: true, hint: 'First name and last initial.' }, { k: 'town', label: 'Town' }, { k: 'quote', label: 'What they said', type: 'textarea', req: true, full: true }] },
    portfolio: { noun: 'portfolio project', fields: [{ k: 'title', label: 'Project title', req: true, full: true }, { k: 'town', label: 'Town' }, { k: 'kind', label: 'Project type' }] }
  };
  function siteForm(kind, x) {
    const f = SITE_FORMS[kind], list = S().site[kind];
    formSheet({
      title: (x ? 'Edit ' : 'Add ') + f.noun, fields: f.fields, vals: x || {}, saveLabel: x ? 'Save changes' : 'Add ' + f.noun,
      intro: 'Demo data. In production this would update the live site.',
      onSave(v) {
        if (x) Object.assign(x, v); else list.push(Object.assign({ id: nid('s'), show: true, featured: false, photo: '', ph: list.length }, v));
        log('globe', 'Website ' + f.noun + (x ? ' updated' : ' added'), 'website');
        return { msg: x ? 'Saved' : 'Added', sub: 'In production this would publish to the live site.' };
      },
      onDelete: x ? () => confirmDialog({ title: 'Delete this ' + f.noun + '?', text: 'It will be removed from the demo list.', ok: 'Delete', danger: true }).then(ok => { if (!ok) return false; S().site[kind] = list.filter(i => i.id !== x.id); store.commit(); toast('Deleted'); return true; }) : null
    });
  }
  /* read a local image, downscale it, hand back a data URL. Nothing leaves the device. */
  function readImage(file, cb) {
    if (!file || !/^image\//.test(file.type)) { toast('Choose an image file'); return; }
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 720 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => toast('That image could not be read');
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ───────────── 5h. customers ───────────── */
  const custTypes = () => Array.from(new Set(['Residential', 'Commercial'].concat(S().customers.map(c => c.type)))).filter(Boolean);
  const custFields = () => [{ k: 'name', label: 'Name', req: true, full: true }, { k: 'type', label: 'Type', type: 'select', options: custTypes(), req: true }, { k: 'phone', label: 'Phone', type: 'tel' }, { k: 'email', label: 'Email', type: 'email' }, { k: 'town', label: 'Town' }, { k: 'address', label: 'Address', full: true }, { k: 'notes', label: 'Notes', type: 'textarea', full: true }];
  const custValue = id => S().estimates.filter(e => e.customerId === id && e.status === 'approved').reduce((a, e) => a + totals(e).total, 0);
  function custResults() {
    const q = lc(ui.custQ);
    const list = S().customers.filter(c => (!ui.custType || c.type === ui.custType) && (!q || lc(c.name + ' ' + c.town + ' ' + c.email + ' ' + c.phone + ' ' + c.address).indexOf(q) > -1));
    if (!S().customers.length) return empty('No ' + lc(L.customers) + ' yet', 'Add one, or convert a ' + lc(L.lead) + '.', btn('Add ' + lc(L.customer), 'cust-add', { cls: 'primary sm' }));
    if (!list.length) return empty('No matches', 'Nobody matches that search.');
    return '<div class="table-wrap"><table class="table cards"><thead><tr><th>' + esc(L.customer) + '</th><th>Contact</th><th>Type</th><th class="num">' + esc(L.projects) + '</th><th class="num">Approved work</th></tr></thead><tbody>' +
      list.map(c => { const np = S().projects.filter(p => p.customerId === c.id).length; return '<tr><td data-l="' + esc(L.customer) + '"><a class="cell-main" href="#customers/' + c.id + '"><b>' + esc(c.name) + '</b><span>' + esc(c.town) + '</span></a></td><td data-l="Contact"><span class="stack-s"><a href="tel:' + esc(c.phone.replace(/[^\d+]/g, '')) + '">' + esc(c.phone) + '</a><span class="muted">' + esc(c.email) + '</span></span></td><td data-l="Type">' + esc(c.type) + '</td><td class="num" data-l="' + esc(L.projects) + '">' + np + '</td><td class="num" data-l="Approved work">' + money(custValue(c.id)) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function vCustomers() {
    return head(L.customers, plural(S().customers.length, lc(L.customer)) + ', each linked to their ' + lc(L.projects) + ', ' + lc(L.estimates) + ' and ' + lc(L.leads) + '.', btn('Add ' + lc(L.customer), 'cust-add', { cls: 'primary', icon: 'plus' })) +
      '<div class="toolbar">' + searchBox('cust', ui.custQ, 'Search by name, town, phone or email') + selBox('custType', ui.custType, 'Filter by type', [['', 'All types']].concat(custTypes().map(t => [t, t]))) + '</div><div id="results">' + custResults() + '</div>';
  }
  function custForm(c) {
    formSheet({
      title: c ? 'Edit ' + lc(L.customer) : 'Add ' + lc(L.customer), fields: custFields(), vals: c || { type: 'Residential' }, saveLabel: c ? 'Save changes' : 'Add ' + lc(L.customer),
      onSave(v) {
        if (c) { Object.assign(c, v); return { msg: L.customer + ' updated' }; }
        const n = Object.assign({ id: nid('C'), since: todayISO() }, v); S().customers.unshift(n); log('users', 'New ' + lc(L.customer) + ': ' + n.name, 'customers/' + n.id);
        return { msg: L.customer + ' added', then: () => go('customers/' + n.id) };
      }
    });
  }
  function vCustomer(r) {
    const c = cust(r.id);
    if (!c) return backLink('customers', 'All ' + lc(L.customers)) + empty('That ' + lc(L.customer) + ' is gone', 'The record may have been deleted, or the demo data was reset.');
    const s = S(), ps = s.projects.filter(p => p.customerId === c.id), es = s.estimates.filter(e => e.customerId === c.id), ls = s.leads.filter(l => l.customerId === c.id), t = todayISO();
    const as = s.appts.filter(a => a.customerId === c.id && a.date >= t).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const tr = trk.fields.some(f => f.type === 'customer') ? s.tracker.filter(x => trk.fields.some(f => f.type === 'customer' && x[f.k] === c.id)) : [];
    const list = (items, fn, none) => items.length ? '<ul class="rows">' + items.map(fn).join('') + '</ul>' : '<p class="muted">' + esc(none) + '</p>';
    return backLink('customers', 'All ' + lc(L.customers)) +
      '<div class="page-head"><div class="cust-id"><span class="av lg">' + esc(initials(c.name)) + '</span><div><h1>' + esc(c.name) + '</h1><p>' + esc(c.type) + ' · ' + esc(L.customer) + ' since ' + esc(fmtFull(c.since)) + '</p></div></div><div class="page-actions">' + btn('Edit', 'cust-edit', { attrs: 'data-id="' + c.id + '"' }) + btn('New ' + lc(L.estimate), 'est-new', { cls: 'primary', attrs: 'data-customer="' + c.id + '"' }) + '</div></div>' +
      '<div class="grid g-1-2"><div class="stack"><section class="card"><header class="card-h"><h2>Contact details</h2></header><dl class="dl one"><div><dt>Phone</dt><dd>' + (c.phone ? '<a href="tel:' + esc(c.phone.replace(/[^\d+]/g, '')) + '">' + esc(c.phone) + '</a>' : 'Not given') + '</dd></div><div><dt>Email</dt><dd>' + (c.email ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>' : 'Not given') + '</dd></div><div><dt>Address</dt><dd>' + esc([c.address, c.town].filter(Boolean).join(', ') || 'Not given') + '</dd></div></dl>' + (c.notes ? '<blockquote class="msg">' + esc(c.notes) + '</blockquote>' : '') + '</section>' +
      '<section class="card"><dl class="stat-row"><div><dt>Approved work</dt><dd>' + money(custValue(c.id)) + '</dd></div><div><dt>' + esc(L.projects) + '</dt><dd>' + ps.length + '</dd></div><div><dt>' + esc(L.estimates) + '</dt><dd>' + es.length + '</dd></div></dl></section>' +
      (tr.length ? '<section class="card"><header class="card-h"><h2>' + esc(trk.label) + '</h2><a class="link" href="#' + trk.key + '">Open all</a></header>' + list(tr, x => { const st = trk.statuses.find(k => k.k === x.status) || trk.statuses[0]; return '<li><button type="button" class="row-btn" data-act="trk-edit" data-id="' + x.id + '"><span class="row-main"><b>' + esc(trkVal(trkField(trk.sub), x)) + '</b><span>' + esc(trk.dateLabel) + ': ' + esc(fmtShort(x[trk.date])) + '</span></span>' + chip(st.label, st.tone) + '</button></li>'; }, '') + '</section>' : '') +
      '<button type="button" class="btn danger-ghost block" data-act="cust-delete" data-id="' + c.id + '">' + icon('trash') + '<span>Delete ' + esc(lc(L.customer)) + '</span></button></div>' +
      '<div class="stack"><section class="card"><header class="card-h"><h2>' + esc(L.project) + ' history</h2></header>' + list(ps, p => '<li><a class="row-btn" href="#projects/' + p.id + '"><span class="row-main"><b>' + esc(p.name) + '</b><span>' + esc(CFG.projectStages[p.stage]) + ' · ' + progress(p) + '% complete</span></span><span class="num-s">' + (p.value ? money(p.value) : '') + '</span>' + icon('chevR', 'dim') + '</a></li>', 'No ' + lc(L.projects) + ' yet.') + '</section>' +
      '<section class="card"><header class="card-h"><h2>' + esc(L.estimate) + ' history</h2></header>' + list(es, e => '<li><a class="row-btn" href="#estimates/' + e.id + '"><span class="row-main"><b>#' + e.number + ' ' + esc(e.title) + '</b><span>Updated ' + esc(fmtShort(e.updated)) + '</span></span>' + chip(estStatus(e.status).label, estStatus(e.status).tone) + '<span class="num-s">' + money(totals(e).total) + '</span></a></li>', 'No ' + lc(L.estimates) + ' yet.') + '</section>' +
      '<section class="card"><header class="card-h"><h2>' + esc(L.leads) + '</h2></header>' + list(ls, l => '<li><a class="row-btn" href="#leads/' + l.id + '"><span class="row-main"><b>' + esc(l.service) + '</b><span>' + esc(l.source) + ' · ' + ago(l.created) + '</span></span>' + chip(CFG.leadStages[l.stage], stageTone(l.stage)) + '</a></li>', 'No ' + lc(L.leads) + ' on file.') + '</section>' +
      '<section class="card"><header class="card-h"><h2>Upcoming</h2>' + btn('Add', 'appt-add', { cls: 'sm', attrs: 'data-customer="' + c.id + '"' }) + '</header>' + list(as, a => '<li><button type="button" class="row-btn" data-act="appt-edit" data-id="' + a.id + '"><span class="when">' + esc(fmtShort(a.date)) + '</span><span class="row-main"><b>' + esc(a.title) + '</b><span>' + fmtTime(a.time) + ' · ' + esc(a.crewId ? crew(a.crewId).name : 'Unassigned') + '</span></span></button></li>', 'Nothing scheduled.') + '</section></div></div>';
  }

  /* ───────────── 6. events ───────────── */
  const refreshResults = () => { const r = routeNow(), el = $('#results'); if (!el) return; el.innerHTML = r.sec === 'leads' ? leadResults() : r.sec === 'estimates' ? estResults() : r.sec === 'customers' ? custResults() : r.sec === 'schedule' ? calBody() : el.innerHTML; };
  let saveTimer = null;
  function softSave() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { store.save(); const el = $('#est-saved'); if (el) { el.textContent = 'Saved for this session.'; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 900); } }, 250); }
  const curEst = () => byId(S().estimates, routeNow().id);
  const removeWithConfirm = (o) => confirmDialog({ title: o.title, text: o.text, ok: 'Delete', danger: true }).then(ok => { if (!ok) return; o.run(); store.commit(); toast(o.done); if (o.to) go(o.to); else render(); });

  const acts = {
    'side-toggle': () => setSide(!$('#side').classList.contains('open')),
    'sheet-close': () => closeSheet(),
    'sheet-delete': () => { const s = sheet; if (s && s.onDelete) Promise.resolve(s.onDelete()).then(ok => { if (ok !== false) { closeSheet(); render(); renderShell(); } }); },
    'modal-yes': () => modal && modal.done(true), 'modal-no': () => modal && modal.done(false),
    theme: () => { S().theme = S().theme === 'dark' ? 'light' : 'dark'; store.save(); applyTheme(); renderShell(); },
    reset: () => confirmDialog({ title: 'Reset demo data?', text: 'Every change made in this session, including website edits, goes back to the original sample data.', ok: 'Reset demo data', danger: true }).then(ok => { if (!ok) return; closeSheet(true); store.reset(); applyTheme(); go('overview'); toast('Demo data reset', 'The workspace is back to its original sample records.'); }),
    seg: t => { ui[t.dataset.name] = t.dataset.v; if (t.dataset.name === 'leadView' || t.dataset.name === 'calView') { $$('button', t.parentNode).forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); if (t.dataset.name === 'calView') render(); else refreshResults(); } else render(); },
    print: () => window.print(),

    'lead-add': () => leadForm(), 'lead-edit': t => leadForm(byId(S().leads, t.dataset.id)),
    'lead-clear': () => { ui.leadQ = ''; ui.leadSource = ''; ui.leadStage = ''; render(); },
    'lead-delete': t => { const l = byId(S().leads, t.dataset.id); confirmDialog({ title: 'Delete this ' + lc(L.lead) + '?', text: l.name + ' and its notes and contact history will be removed.', ok: 'Delete', danger: true }).then(ok => { if (!ok) return; S().leads = S().leads.filter(x => x.id !== l.id); closeSheet(true); store.commit(); go('leads'); toast(L.lead + ' deleted'); }); },
    'lead-convert': t => { const l = byId(S().leads, t.dataset.id); const cid = ensureCustomer(l); const e = newEstimate({ customerId: cid, leadId: l.id, title: l.service + ' for ' + l.name, items: [{ type: 'M', desc: l.service + ' materials', qty: 1, unit: 'lot', price: Math.round((l.value || 0) * 0.45) }, { type: 'L', desc: l.service + ' labor', qty: 1, unit: 'lot', price: Math.round((l.value || 0) * 0.4) }] }); l.estimateId = e.id; l.history.unshift({ kind: 'note', text: L.estimate + ' #' + e.number + ' started.', at: Date.now() }); log('estimate', L.estimate + ' #' + e.number + ' started for ' + l.name, 'estimates/' + e.id); closeSheet(true); store.commit(); go('estimates/' + e.id); toast(L.estimate + ' #' + e.number + ' created', 'Starter line items came from the ' + lc(L.lead) + '. Adjust them before sending.'); },
    'stage-jump': t => { const el = $('#kcol-' + t.dataset.i); if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', inline: 'start', block: 'nearest' }); },
    'log-open': t => { ui.logKind = t.dataset.kind; openLead(routeNow().id); const ta = $('#log-text'); if (ta) ta.focus(); },
    'log-cancel': () => { ui.logKind = ''; openLead(routeNow().id); },
    'log-save': t => {
      const ta = $('#log-text'), txt = ta.value.trim(), l = byId(S().leads, t.dataset.id), kind = ui.logKind;
      if (!txt) { const e = $('.inline-form .err'); e.textContent = 'Write a short summary first.'; e.hidden = false; ta.focus(); return; }
      if (kind === 'note') l.notes.unshift({ text: txt, at: Date.now(), by: CFG.user.name }); else l.history.unshift({ kind, text: txt, at: Date.now() });
      ui.logKind = ''; store.commit(); openLead(l.id);
      toast(kind === 'note' ? 'Note added' : { call: 'Call', email: 'Email', text: 'Text' }[kind] + ' logged', kind === 'email' || kind === 'text' ? 'This records the contact. In production this would send the ' + kind + ' from your business ' + (kind === 'email' ? 'address' : 'number') + '.' : '');
    },

    'est-new': t => { const e = newEstimate({ customerId: t.dataset.customer || '' }); log('estimate', L.estimate + ' #' + e.number + ' started', 'estimates/' + e.id); store.commit(); go('estimates/' + e.id); toast(L.estimate + ' #' + e.number + ' created'); },
    'est-filter': t => { ui.estStatus = t.dataset.v; render(); },
    'est-item-add': t => { const e = curEst(); e.items.push({ type: t.dataset.type, desc: '', qty: 1, unit: t.dataset.type === 'L' ? 'hr' : 'ea', price: 0 }); e.updated = todayISO(); store.save(); render(); const el = $('#li-d' + (e.items.length - 1)); if (el) el.focus(); },
    'est-item-del': t => { const e = curEst(); e.items.splice(+t.dataset.i, 1); e.updated = todayISO(); store.save(); render(); },
    'est-send': t => { const e = byId(S().estimates, t.dataset.id), c = cust(e.customerId); confirmDialog({ title: 'Mark as ' + lc(estStatus('sent').label) + '?', text: 'In production this would send ' + lc(L.estimate) + ' #' + e.number + ' to ' + (c ? c.email : 'the ' + lc(L.customer)) + ' with a link to view and approve it online. Nothing is sent in this demo.', ok: 'Mark as ' + lc(estStatus('sent').label) }).then(ok => { if (ok) setEstStatus(e, 'sent'); }); },
    'est-delete': t => { const e = byId(S().estimates, t.dataset.id); removeWithConfirm({ title: 'Delete ' + lc(L.estimate) + ' #' + e.number + '?', text: e.title + ' and its line items will be removed.', done: L.estimate + ' deleted', to: 'estimates', run: () => { S().estimates = S().estimates.filter(x => x.id !== e.id); S().leads.forEach(l => { if (l.estimateId === e.id) l.estimateId = null; }); } }); },

    'proj-add': () => projForm(), 'proj-edit': t => projForm(proj(t.dataset.id)),
    'proj-advance': t => { const p = proj(t.dataset.id); if (p.stage >= lastStage()) return; p.stage++; p.timeline.unshift({ text: 'Moved to ' + CFG.projectStages[p.stage], at: Date.now() }); log(p.stage === lastStage() ? 'check' : 'project', p.name + ' moved to ' + CFG.projectStages[p.stage], 'projects/' + p.id); store.commit(); render(); toast('Moved to ' + CFG.projectStages[p.stage], 'In production this would notify the ' + lc(L.customer) + ' through their portal. Nothing was sent.'); },
    'proj-back': t => { const p = proj(t.dataset.id); if (p.stage <= 0) return; p.stage--; p.timeline.unshift({ text: 'Moved back to ' + CFG.projectStages[p.stage], at: Date.now() }); store.commit(); render(); toast('Moved back to ' + CFG.projectStages[p.stage]); },
    'proj-note': t => { const ta = $('#proj-note'), txt = ta.value.trim(); if (!txt) { ta.focus(); return; } proj(t.dataset.id).notes.unshift({ text: txt, at: Date.now(), by: CFG.user.name }); store.commit(); render(); toast('Note added'); },
    'proj-photo-del': t => { proj(t.dataset.id).photos.splice(+t.dataset.i, 1); store.commit(); render(); toast('Photo removed'); },
    'proj-delete': t => { const p = proj(t.dataset.id); removeWithConfirm({ title: 'Delete this ' + lc(L.project) + '?', text: p.name + ', its checklist, notes and photos will be removed.', done: L.project + ' deleted', to: 'projects', run: () => { S().projects = S().projects.filter(x => x.id !== p.id); S().appts.forEach(a => { if (a.projectId === p.id) a.projectId = ''; }); } }); },

    'appt-add': t => apptForm(null, { projectId: t.dataset.project || '', customerId: t.dataset.customer || '', date: routeNow().sec === 'schedule' ? (calView() === 'month' ? ui.calDay : ui.calDate) : todayISO() }),
    'appt-edit': t => apptForm(byId(S().appts, t.dataset.id)),
    'cal-day': t => { ui.calDay = t.dataset.d; refreshResults(); },
    'cal-today': () => { ui.calDate = todayISO(); ui.calDay = todayISO(); render(); },
    'cal-step': t => { const n = +t.dataset.n, v = calView(); if (v === 'month') { const d = parse(ui.calDate); d.setDate(1); d.setMonth(d.getMonth() + n); ui.calDate = iso(d); } else ui.calDate = addDays(ui.calDate, n * (v === 'week' ? 7 : v === 'agenda' ? 14 : 1)); render(); },

    'trk-add': () => trkForm(), 'trk-edit': t => trkForm(byId(S().tracker, t.dataset.id)),
    'trk-filter': t => { ui.trkStatus = t.dataset.v; render(); },
    'trk-appt': t => { const r = byId(S().tracker, t.dataset.id), cf = trk.fields.find(f => f.type === 'customer'), pf = trk.fields.find(f => f.type === 'project'), crf = trk.fields.find(f => f.type === 'crew'); const d = r[trk.date]; apptForm(null, { title: CFG.apptTypes[trk.appt.type] + ', ' + trkTitle(r, true), type: CFG.apptTypes[trk.appt.type], date: d && d >= todayISO() ? d : todayISO(), customerId: cf ? r[cf.k] : (pf && proj(r[pf.k]) ? proj(r[pf.k]).customerId : ''), projectId: pf ? r[pf.k] : '', crewId: crf ? r[crf.k] : '' }); },
    'trk-complete': t => { const r = byId(S().tracker, t.dataset.id); const base = r[trk.date] && r[trk.date] > todayISO() ? r[trk.date] : todayISO(); r[trk.date] = addDays(base, trk.complete.days); r.status = trk.statuses[0].k; log('check', 'Visit completed: ' + trkTitle(r), trk.key); store.commit(); render(); toast('Visit marked complete', 'Next visit moved to ' + fmtDay(r[trk.date]) + '.'); },

    'web-reset': () => { try { sessionStorage.removeItem(CONTENT_KEY); } catch (e) { /* storage unavailable */ } render(); toast('Website text reset', 'The site shows its original headline again.'); },
    'site-add': t => siteForm(t.dataset.kind), 'site-edit': t => siteForm(t.dataset.kind, byId(S().site[t.dataset.kind], t.dataset.id)),
    'site-up': t => { const a = S().site[t.dataset.kind], i = +t.dataset.i; if (i > 0) { a.splice(i - 1, 0, a.splice(i, 1)[0]); store.commit(); render(); const b = $('[data-act="site-up"][data-i="' + Math.max(i - 1, 0) + '"]'); if (b) b.focus(); } },
    'site-down': t => { const a = S().site[t.dataset.kind], i = +t.dataset.i; if (i < a.length - 1) { a.splice(i + 1, 0, a.splice(i, 1)[0]); store.commit(); render(); const b = $('[data-act="site-down"][data-i="' + Math.min(i + 1, a.length - 1) + '"]'); if (b) b.focus(); } },
    'area-del': t => { const a = S().site.areas.splice(+t.dataset.i, 1)[0]; store.commit(); render(); toast(a + ' removed'); },

    'cust-add': () => custForm(), 'cust-edit': t => custForm(cust(t.dataset.id)),
    'cust-delete': t => { const c = cust(t.dataset.id); removeWithConfirm({ title: 'Delete this ' + lc(L.customer) + '?', text: c.name + ' will be removed. Their ' + lc(L.projects) + ' and ' + lc(L.estimates) + ' stay, without a linked ' + lc(L.customer) + '.', done: L.customer + ' deleted', to: 'customers', run: () => { S().customers = S().customers.filter(x => x.id !== c.id); S().leads.forEach(l => { if (l.customerId === c.id) l.customerId = null; }); } }); }
  };

  const chg = {
    'switch-concept': t => { if (framed) { try { window.parent.postMessage({ wd: 'concept', slug: t.value }, '*'); } catch (e) { /* parent unavailable */ } } const h = ['overview', 'leads', 'estimates', 'projects', 'schedule', 'website', 'customers'].indexOf(routeNow().sec) > -1 ? '#' + routeNow().sec : ''; location.href = location.pathname + '?c=' + t.value + h; },
    filter: t => { ui[t.dataset.name] = t.value; if (t.dataset.name === 'calCrew') refreshResults(); else if (routeNow().sec === 'leads' || routeNow().sec === 'customers') refreshResults(); else render(); },
    'lead-move': t => moveLead(t.dataset.id, +t.value),
    'est-field': t => inp['est-field'](t), 'est-item': t => inp['est-item'](t),
    'est-status': t => setEstStatus(byId(S().estimates, t.dataset.id), t.value),
    'proj-check': t => { const p = proj(t.dataset.id); p.checklist[+t.dataset.i].done = t.checked; store.save(); const pr = progress(p); $('#proj-pct').textContent = pr + '%'; $('#proj-meter').style.width = pr + '%'; if (pr === 100) toast('Checklist complete', p.stage < lastStage() ? 'Ready to move to ' + CFG.projectStages[p.stage + 1] + '.' : ''); },
    'proj-photo': t => { const p = proj(t.dataset.id); readImage(t.files[0], src => { p.photos.unshift({ src, cap: 'Added ' + fmtShort(todayISO()) }); const ok = store.commit(); render(); toast('Photo added', ok ? 'Shown for this session only. Nothing was uploaded.' : 'Shown now, but too large to keep after a reload.'); }); },
    'proj-draw': t => { const p = proj(t.dataset.id); p.draws[+t.dataset.i].state = +t.value; store.commit(); toast('Draw marked ' + lc(CFG.payments.states[+t.value]), 'A record only. No payment is requested or processed.'); },
    'appt-assign': t => assignAppt(t.dataset.id, t.value),
    'trk-status': t => { const r = byId(S().tracker, t.dataset.id); r.status = t.value; const st = trk.statuses.find(s => s.k === t.value); log(trk.icon, trkTitle(r, true) + ' marked ' + lc(st.label), trk.key); store.commit(); render(); renderShell(); toast('Marked ' + lc(st.label)); },
    'site-feature': t => { byId(S().site.portfolio, t.dataset.id).featured = t.checked; store.commit(); render(); toast(t.checked ? 'Added to featured work' : 'Removed from featured work'); },
    'site-show': t => { byId(S().site.testimonials, t.dataset.id).show = t.checked; store.commit(); toast(t.checked ? 'Testimonial shown' : 'Testimonial hidden'); },
    'site-photo': t => { const x = byId(S().site.portfolio, t.dataset.id); readImage(t.files[0], src => { x.photo = src; const ok = store.commit(); render(); toast('Photo added', ok ? 'Shown for this session only. Nothing was uploaded.' : 'Shown now, but too large to keep after a reload.'); }); }
  };
  function assignAppt(id, crewId) { const a = byId(S().appts, id); if (!a || a.crewId === crewId) return; a.crewId = crewId; store.commit(); refreshResults(); toast(crewId ? 'Assigned to ' + crew(crewId).name : 'Unassigned', crewId ? 'In production this would notify the ' + lc(L.crew) + '. Nothing was sent.' : ''); }

  const inp = {
    q: t => { ui[{ lead: 'leadQ', est: 'estQ', cust: 'custQ' }[t.dataset.name]] = t.value; refreshResults(); },
    web: () => syncMock(),
    'est-field': t => { const e = curEst(), k = t.dataset.k; e[k] = k === 'taxRate' ? (t.value === '' ? 0 : Math.max(0, +t.value || 0)) : t.value; e.updated = todayISO(); if (k === 'taxRate') $('#est-totals').innerHTML = totalsHTML(e); softSave(); if (k === 'customerId') { store.save(); render(); } },
    'est-extra': t => { const e = curEst(); e.extra[t.dataset.k] = t.value; softSave(); },
    'est-item': t => { const e = curEst(), i = +t.dataset.i, k = t.dataset.k, it = e.items[i]; it[k] = (k === 'qty' || k === 'price') ? (t.value === '' ? 0 : +t.value || 0) : t.value; e.updated = todayISO(); $('[data-line="' + i + '"]').textContent = money2((+it.qty || 0) * (+it.price || 0)); $('#est-totals').innerHTML = totalsHTML(e); softSave(); }
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
    const fn = acts[t.dataset.act]; if (!fn) throw new Error('No action: ' + t.dataset.act);
    fn(t, e);
  });
  document.addEventListener('change', e => { const t = e.target.closest('[data-chg]'); if (t) chg[t.dataset.chg](t, e); });
  document.addEventListener('input', e => { const t = e.target.closest('[data-inp]'); if (t) inp[t.dataset.inp](t, e); });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'sheet-form' && sheet) {
      const v = readForm(f, sheet.fields); if (!v) return;
      const b = $('button[type="submit"]', f), s = sheet;
      b.disabled = true; b.classList.add('busy'); $('span', b).textContent = 'Saving';
      setTimeout(() => {
        const res = s.onSave(v) || {};
        closeSheet(true); store.commit(); render(); renderShell();
        toast(res.msg || 'Saved', res.sub);
        if (res.then) res.then();
      }, 420);
    } else if (f.dataset.form === 'web') {
      const out = {}, h = $('#web-headline').value.trim(), s2 = $('#web-subhead').value.trim(), c = $('#web-cta').value.trim();
      if (h) out.headline = h; if (s2) out.subhead = s2; if (c) out.cta = c;
      let ok = true;
      try { sessionStorage.setItem(CONTENT_KEY, JSON.stringify(out)); } catch (err) { ok = false; }
      if (ok) { log('globe', 'Homepage hero text updated', 'website'); store.commit(); render(); toast('Saved to website', 'Open "View on website" to see it on the homepage. It lasts for this browser session.'); }
      else toast('Could not save', 'This browser is blocking session storage.');
    } else if (f.dataset.form === 'area') {
      const el = $('#area-new'), v = el.value.trim(); if (!v) { el.focus(); return; }
      S().site.areas.push(v); store.commit(); render(); toast(v + ' added'); const n = $('#area-new'); if (n) n.focus();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (modal) modal.done(false);
      else if (document.body.classList.contains('proposal-open')) go('estimates/' + routeNow().id);
      else if (sheet) closeSheet();
      else if ($('#side').classList.contains('open')) setSide(false);
      return;
    }
    if (modal) trapKey(e, $('#modal-root .modal'));
    else if (document.body.classList.contains('proposal-open')) trapKey(e, $('#proposal-root .prop-wrap'));
    else if (sheet) trapKey(e, $('#sheet-root .sheet'));
  });
  $('#side-scrim').addEventListener('click', () => setSide(false));

  /* drag and drop: lead cards between stages, visits between technicians */
  let drag = null;
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (!c) return; drag = { kind: c.dataset.drag, id: c.dataset.id }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.dataset.id); c.classList.add('dragging'); });
  document.addEventListener('dragend', () => { drag = null; $$('.dragging,.over').forEach(n => n.classList.remove('dragging', 'over')); });
  document.addEventListener('dragover', e => { const col = e.target.closest && e.target.closest('[data-drop]'); if (!col || !drag || col.dataset.drop !== drag.kind) return; e.preventDefault(); $$('.kcol.over').forEach(n => n !== col && n.classList.remove('over')); col.classList.add('over'); });
  document.addEventListener('drop', e => { const col = e.target.closest && e.target.closest('[data-drop]'); if (!col || !drag || col.dataset.drop !== drag.kind) return; e.preventDefault(); const d = drag; drag = null; if (d.kind === 'lead') moveLead(d.id, +col.dataset.stage); else assignAppt(d.id, col.dataset.crew); });

  /* boot */
  applyBrand();
  store.load();
  applyTheme();
  store.subscribe(() => { const r = routeNow(); if (r.sec === 'leads' && !r.id && $('#results')) refreshResults(); else if (r.sec === 'overview' || (r.sec === 'leads' && r.id)) render(); });
  window.addEventListener('hashchange', onRoute);
  let wasPhone = isPhone();
  window.addEventListener('resize', () => { if (isPhone() !== wasPhone) { wasPhone = isPhone(); if (routeNow().sec === 'schedule' && !ui.calView) render(); } });
  onRoute();
})();
