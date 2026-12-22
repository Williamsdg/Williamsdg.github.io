/* Jerusalem Dateline concept: Newsroom dashboard */
(function () {
'use strict';
/* ---- 00-core.js ---- */
/* ---------- shared helpers for the Newsroom dashboard ---------- */
const V = window.JDV, U = V.U, esc = V.esc, D = document;
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const st = () => JD.state();
const clone = o => JSON.parse(JSON.stringify(o));
const ZJ = 'Asia/Jerusalem', ZN = 'America/New_York';
const ic = (n, c) => V.i(n, c);
const R = {}; // section renderers
const nowIso = () => new Date().toISOString();
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- roles and permissions ---------- */
const PERMS = [
  ['content.edit', 'Write and edit episodes and reports'], ['content.approve', 'Approve reports in review'], ['content.publish', 'Publish, schedule and unpublish'],
  ['breaking', 'Breaking news banner'], ['homepage', 'Homepage editor'], ['schedule', 'Broadcast schedule'], ['media.upload', 'Upload and edit media'], ['media.delete', 'Delete media'],
  ['biblical', 'Biblical locations, Scripture and devotionals'], ['prayer', 'Prayer content and requests'], ['newsletter', 'Newsletter'], ['giving', 'Support and giving page'],
  ['team', 'Team profiles'], ['resources', 'Resources'], ['analytics', 'Analytics'], ['users', 'Users and roles'], ['settings', 'Website settings and demo reset'],
];
const ROLE_NOTE = {
  Administrator: 'Everything, including users, roles and site settings.',
  'Executive Producer': 'All editorial work and publishing, the homepage, giving and analytics.',
  Editor: 'Edits, approves and publishes reports and episodes; runs the homepage and breaking news.',
  Reporter: 'Writes and edits drafts, uploads media and plans the schedule. Submits work for review.',
  'Media Manager': 'Runs the media library, team photos and resources.',
  Contributor: 'Writes drafts and submits them for review.',
};
const me = () => st().session;
const can = p => { const s = me(); return !!s && (st().roles[s.role] || []).includes(p); };

/* ---------- sections ---------- */
const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: 'grid', group: 'Newsroom' },
  { id: 'episodes', label: 'Episodes', icon: 'video', group: 'Newsroom', perm: 'content.edit' },
  { id: 'articles', label: 'Articles', icon: 'file', group: 'Newsroom', perm: 'content.edit' },
  { id: 'breaking', label: 'Breaking News', icon: 'alert', group: 'Newsroom', perm: 'breaking' },
  { id: 'schedule', label: 'Broadcast Schedule', icon: 'calendar', group: 'Newsroom', perm: 'schedule' },
  { id: 'homepage', label: 'Homepage Editor', icon: 'layout', group: 'Website', perm: 'homepage' },
  { id: 'locations', label: 'Biblical Locations', icon: 'map', group: 'Website', perm: 'biblical' },
  { id: 'scripture', label: 'Scripture & Devotionals', icon: 'book', group: 'Website', perm: 'biblical' },
  { id: 'prayer', label: 'Prayer Management', icon: 'candle', group: 'Website', perm: 'prayer' },
  { id: 'media', label: 'Media Library', icon: 'image', group: 'Website', perm: 'media.upload' },
  { id: 'team', label: 'Team Members', icon: 'users', group: 'Website', perm: 'team' },
  { id: 'newsletter', label: 'Newsletter', icon: 'mail', group: 'Outreach', perm: 'newsletter' },
  { id: 'resources', label: 'Resources', icon: 'layers', group: 'Outreach', perm: 'resources' },
  { id: 'giving', label: 'Support & Giving', icon: 'heart', group: 'Outreach', perm: 'giving' },
  { id: 'analytics', label: 'Analytics', icon: 'chart', group: 'Outreach', perm: 'analytics' },
  { id: 'users', label: 'User Management', icon: 'user', group: 'Administration', perm: 'users' },
  { id: 'settings', label: 'Website Settings', icon: 'gear', group: 'Administration', perm: 'settings' },
];

/* ---------- saving + activity log ---------- */
function save(fn, log) { JD.update(fn, log); }
const STATUS = { draft: 'Draft', review: 'In review', approved: 'Approved', scheduled: 'Scheduled', published: 'Published', archived: 'Archived', live: 'Live', sent: 'Sent', new: 'New', prayed: 'Prayed for', planned: 'Planned', confirmed: 'Confirmed', 'in edit': 'In edit', aired: 'Aired', inactive: 'Off', ended: 'Ended', active: 'Active' };
const chip = (s, label) => `<span class="chip chip--${esc(String(s).toLowerCase().replace(/\s+/g, '-'))}">${esc(label || STATUS[String(s).toLowerCase()] || s)}</span>`;
const isLive = x => V.live(x);
const itemStatus = x => (x.status === 'scheduled' && isLive(x)) ? 'published' : x.status || 'draft';

/* ---------- time ---------- */
const fJ = (iso, o) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : JD.tz(d, ZJ, o || { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); };
const fN = (iso, o) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? '' : JD.tz(d, ZN, o || { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
const fDay = iso => fJ(iso, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const off = (d, z) => { const m = JD.zoneOffset(d, z); return `UTC${m < 0 ? '−' : '+'}${Math.abs(m / 60)}${m % 60 ? ':' + String(Math.abs(m % 60)).padStart(2, '0') : ''}`; };
const zoneIn = v => { if (!v) return ''; const d = JD.fromZone(v, ZJ); return d ? d.toISOString() : ''; };
const ago = iso => {
  const s = (Date.now() - new Date(iso)) / 1000; if (isNaN(s)) return '';
  if (s < 0) { const f = -s; return f < 3600 ? `in ${Math.round(f / 60)} min` : f < 86400 ? `in ${Math.round(f / 3600)} h` : Math.round(f / 86400) === 1 ? 'tomorrow' : `in ${Math.round(f / 86400)} days`; }
  return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : s < 86400 * 30 ? (Math.round(s / 86400) === 1 ? 'yesterday' : `${Math.round(s / 86400)} days ago`) : fDay(iso);
};
const hms = s => V.dur(s);
const parseT = v => { v = String(v || '').trim(); if (!v) return 0; if (/^\d+$/.test(v)) return +v; return v.split(':').map(Number).reduce((a, b) => a * 60 + (b || 0), 0); };
const jDate = (d = new Date()) => JD.toZoneInput(d, ZJ).slice(0, 10);

/* ---------- small UI kit ---------- */
const btn = (label, o = {}) => `<button type="${o.type || 'button'}" class="b ${o.cls || ''}"${o.attrs ? ' ' + o.attrs : ''}${o.disabled ? ' disabled' : ''}${o.title ? ` title="${esc(o.title)}"` : ''}>${o.icon ? ic(o.icon) : ''}${label ? `<span>${label}</span>` : ''}</button>`;
const head = (title, sub, actions) => `<header class="vh"><div class="vh__t"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="vh__a">${actions}</div>` : ''}</header>`;
const note = (html, cls) => `<p class="note ${cls || ''}">${ic(cls === 'note--warn' ? 'alert' : 'info')}<span>${html}</span></p>`;
const demoTag = (t = 'Demo data') => `<span class="demo-tag">${esc(t)}</span>`;
const F = {
  wrap: (label, inner, o = {}) => `<label class="f${o.cls ? ' ' + o.cls : ''}"><span class="f__l">${label}${o.req ? ' <em>Required</em>' : ''}${o.count ? ` <output class="f__c" data-count-for="${o.count}"></output>` : ''}</span>${inner}${o.hint ? `<small class="f__h">${o.hint}</small>` : ''}</label>`,
  text: (name, label, val, o = {}) => F.wrap(label, `<input type="${o.type || 'text'}" name="${name}" value="${esc(val == null ? '' : val)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.req ? ' required' : ''}${o.max ? ` data-max="${o.max}"` : ''}${o.attrs ? ' ' + o.attrs : ''}>`, { ...o, count: o.max ? name : '' }),
  area: (name, label, val, o = {}) => F.wrap(label, `<textarea name="${name}" rows="${o.rows || 4}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.max ? ` data-max="${o.max}"` : ''}${o.attrs ? ' ' + o.attrs : ''}>${esc(val == null ? '' : val)}</textarea>`, { ...o, count: o.max ? name : '' }),
  select: (name, label, val, opts, o = {}) => F.wrap(label, `<select name="${name}"${o.attrs ? ' ' + o.attrs : ''}>${opts.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${String(v) === String(val) ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`, o),
  check: (name, label, on, o = {}) => `<label class="ck${o.cls ? ' ' + o.cls : ''}"><input type="checkbox" name="${name}"${on ? ' checked' : ''}${o.attrs ? ' ' + o.attrs : ''}><span>${label}</span></label>`,
  chips: (name, label, vals, opts, o = {}) => `<fieldset class="f f--chips${o.cls ? ' ' + o.cls : ''}"><legend class="f__l">${label}</legend><div class="chips">${opts.map(([v, l]) => `<label class="cp"><input type="checkbox" name="${name}" value="${esc(v)}" data-multi${(vals || []).includes(v) ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>${o.hint ? `<small class="f__h">${o.hint}</small>` : ''}</fieldset>`,
  zone: (name, label, iso, o = {}) => `<div class="f f--zone"><label><span class="f__l">${label}</span><input type="datetime-local" name="${name}" value="${iso && !isNaN(new Date(iso)) ? JD.toZoneInput(new Date(iso), ZJ) : ''}" data-zone></label><small class="f__h" data-zone-out></small></div>`,
};
function readForm(form) {
  const o = {};
  for (const el of form.elements) {
    if (!el.name || el.disabled && !el.dataset.keep) continue;
    if (el.type === 'checkbox' && el.hasAttribute('data-multi')) { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); }
    else if (el.type === 'checkbox') o[el.name] = el.checked;
    else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; }
    else if (el.hasAttribute('data-zone')) o[el.name] = zoneIn(el.value);
    else if (el.multiple) o[el.name] = [...el.selectedOptions].map(x => x.value);
    else o[el.name] = el.value;
  }
  return o;
}
function bindForm(root) {
  const zones = () => $$('[data-zone]', root).forEach(inp => {
    const out = inp.closest('.f--zone').querySelector('[data-zone-out]'); const iso = zoneIn(inp.value);
    if (!iso) { out.textContent = 'Jerusalem time. Leave empty for none.'; return; }
    const d = new Date(iso);
    out.innerHTML = `Jerusalem ${off(d, ZJ)} · <b>New York: ${esc(fN(iso))}</b> (${off(d, ZN)})`;
  });
  const counts = () => $$('[data-max]', root).forEach(inp => { const o = root.querySelector(`[data-count-for="${inp.name}"]`); if (o) { const n = inp.value.length, m = +inp.dataset.max; o.textContent = `${n} / ${m}`; o.classList.toggle('is-over', n > m); } });
  root.addEventListener('input', e => { if (e.target.matches('[data-zone]')) zones(); if (e.target.matches('[data-max]')) counts(); });
  zones(); counts();
}

/* ---------- toast, modal, confirm ---------- */
let toastT;
function toast(msg, kind) { const t = $('.toast'); t.className = 'toast' + (kind ? ' toast--' + kind : ''); t.innerHTML = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3800); }
function modal(o) {
  const d = D.createElement('dialog'); d.className = 'mdl' + (o.size ? ' mdl--' + o.size : '');
  d.innerHTML = `<form method="dialog" class="mdl__in"><header class="mdl__h"><h2>${o.title}</h2><button class="mdl__x" value="cancel" aria-label="Close" formnovalidate>${ic('close')}</button></header><div class="mdl__b">${o.body}</div>${o.foot === false ? '' : `<footer class="mdl__f">${o.foot || '<button class="b b--pri" value="ok">Done</button>'}</footer>`}</form>`;
  D.body.appendChild(d);
  d.addEventListener('close', () => { if (o.onClose) o.onClose(d.returnValue, d); d.remove(); });
  d.showModal();
  if (o.onMount) o.onMount(d);
  JD.media.hydrate(d);
  return d;
}
const ask = (title, html, ok = 'Confirm', danger) => new Promise(res => modal({ title, body: html, foot: `<button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b ${danger ? 'b--danger' : 'b--pri'}" value="ok">${ok}</button>`, onClose: v => res(v === 'ok') }));

/* ---------- media helpers ---------- */
const mediaMeta = id => V.imgMeta(st(), id) || {};
function thumbSrc(id, w = 480) {
  const S = st(); const m = mediaMeta(id);
  if (m.replace && m.replace !== id) return thumbSrc(m.replace, w);
  if (/^m-/.test(id)) return '';
  if (/^(https?:|data:|blob:)/.test(id)) return id;
  if (m.file) return m.file;
  return V.imgUrl(S, id, w);
}
const thumb = (id, o = {}) => { if (!id) return `<span class="th th--empty${o.cls ? ' ' + o.cls : ''}">${ic('image')}</span>`; const m = mediaMeta(id); const real = m.replace && m.replace !== id ? m.replace : id; return /^m-/.test(real) ? `<img class="th${o.cls ? ' ' + o.cls : ''}" data-idb="${esc(real)}" alt="${esc(o.alt || '')}" style="object-position:${esc(m.pos || '50% 50%')}">` : `<img class="th${o.cls ? ' ' + o.cls : ''}" src="${esc(thumbSrc(id, o.w || 480))}" alt="${esc(o.alt || '')}" loading="lazy" style="object-position:${esc(m.pos || '50% 50%')}">`; };
function allMedia() { const S = st(); return Object.keys(S.media.items).filter(id => !S.media.items[id].deleted && !S.media.items[id].replacing); }

/* ---------- sign-in (demo) ---------- */
function renderSignIn() {
  const S = st();
  $('#app').innerHTML = `<div class="signin">
  <section class="signin__brand">
    <img src="brand/jd-logo-reverse-800.png" width="800" height="251" alt="Jerusalem Dateline">
    <p class="signin__kicker">Newsroom</p>
    <h1>The content desk for Jerusalem Dateline</h1>
    <p>Episodes, reports, the Walk Through Scripture map, prayer, giving and the homepage, edited in one place and published to the site.</p>
    <div class="signin__sky">${V.skyline(S, { par: 'xMidYMax meet' })}</div>
  </section>
  <section class="signin__form" aria-labelledby="si-h">
    <h2 id="si-h">Choose a demo role</h2>
    <p class="muted">Each role sees what that job needs. Try the same task as an Editor and as a Contributor to see the permissions change.</p>
    <ul class="roles">${S.users.filter(u => u.active).map(u => `<li><button type="button" class="role" data-user="${esc(u.id)}"><span class="role__n">${esc(u.role)}</span><span class="role__d">${esc(ROLE_NOTE[u.role] || '')}</span><span class="role__p">${(S.roles[u.role] || []).length} of ${PERMS.length} permissions</span>${ic('chev-r')}</button></li>`).join('')}</ul>
    ${note('<b>Demo sign-in, not a security control.</b> No password is used and anyone with this link can open the dashboard. In production, staff sign in through CBN’s single sign-on with multi-factor authentication, and every permission is checked on the server.', 'note--warn')}
    <p class="muted signin__back"><a href="index.html">Back to the site</a></p>
  </section></div>`;
  $$('[data-user]').forEach(b => b.addEventListener('click', () => {
    const u = st().users.find(x => x.id === b.dataset.user);
    save(S2 => { S2.session = { uid: u.id, name: u.name, role: u.role, at: nowIso() }; const uu = S2.users.find(x => x.id === u.id); if (uu) uu.lastSeen = nowIso(); }, { action: 'signed in', type: 'session', title: u.role });
    if (!location.hash || location.hash === '#/') location.hash = '#/overview'; route(true);
  }));
}

/* ---------- shell ---------- */
function shell() {
  const S = st(), s = me();
  if (!$('.adm-shell')) {
    const groups = [...new Set(SECTIONS.map(x => x.group))];
    $('#app').innerHTML = `<div class="adm-demo"><p><b>Demo Newsroom.</b> Sign-in is simulated and every change is saved only in this browser. Nothing is sent or published outside it.</p><a href="index.html" target="_blank" rel="noopener">${ic('external')}<span>Open the site</span></a></div>
  <div class="adm-shell">
    <aside class="side" id="side" aria-label="Newsroom sections">
      <a class="side__brand" href="#/overview"><img src="brand/jd-logo-reverse-800.png" width="800" height="251" alt="Jerusalem Dateline"><span>Newsroom</span></a>
      <nav class="side__nav">${groups.map(g => `<p class="side__g">${g}</p><ul>${SECTIONS.filter(x => x.group === g).map(x => `<li><a href="#/${x.id}" data-sec="${x.id}">${ic(x.icon)}<span>${x.label}</span><i class="side__lock" hidden>${ic('lock')}</i><b class="side__n" hidden></b></a></li>`).join('')}</ul>`).join('')}</nav>
      <div class="side__foot"><button type="button" class="side__reset" data-reset>${ic('refresh')}<span>Reset demo</span></button></div>
    </aside>
    <div class="adm-main">
      <header class="top">
        <button type="button" class="top__menu" data-menu aria-label="Open sections" aria-expanded="false">${ic('menu')}</button>
        <div class="top__search"><label class="sr" for="gsearch">Search the Newsroom</label>${ic('search')}<input id="gsearch" type="search" placeholder="Search episodes, reports, places, media" autocomplete="off"><div class="gres" hidden></div></div>
        <div class="top__clocks" aria-label="Current time"><span><b>Jerusalem</b> <time data-clk="${ZJ}"></time></span><span><b>New York</b> <time data-clk="${ZN}"></time></span></div>
        <a class="top__site" href="index.html?preview=1" target="_blank" rel="noopener" title="Opens the site with unpublished items visible">${ic('eye')}<span>Preview site</span></a>
        <div class="top__me"><button type="button" class="me" data-me aria-expanded="false"><span class="me__av">${esc((s.name.replace('Demo ', '')[0] || 'D'))}</span><span class="me__t"><b>${esc(s.name)}</b><small>${esc(s.role)}</small></span>${ic('chev-d')}</button>
          <div class="me__menu" hidden><p>${esc(s.name)}<small>${esc(s.role)} · demo role</small></p><button type="button" data-switch>${ic('users')}<span>Switch role</span></button><button type="button" data-signout>${ic('logout')}<span>Sign out</span></button></div></div>
      </header>
      <main id="view" class="view" tabindex="-1"></main>
    </div>
  </div>`;
    bindShell();
  }
  paintNav();
}
function paintNav() {
  const S = st();
  const counts = { articles: S.articles.filter(a => a.status === 'review').length, prayer: (S.prayer.requests || []).filter(r => r.status === 'new').length, breaking: S.breaking.active ? 1 : 0 };
  $$('.side__nav a').forEach(a => {
    const sec = SECTIONS.find(x => x.id === a.dataset.sec);
    a.classList.toggle('is-locked', !!sec.perm && !can(sec.perm));
    $('.side__lock', a).hidden = !(sec.perm && !can(sec.perm));
    const n = $('.side__n', a), c = counts[sec.id];
    n.hidden = !c; n.textContent = sec.id === 'breaking' ? 'On' : c || '';
    n.classList.toggle('side__n--live', sec.id === 'breaking');
  });
}
function bindShell() {
  const tick = () => $$('[data-clk]').forEach(t => { const d = new Date(); t.textContent = JD.tz(d, t.dataset.clk, t.dataset.clk === ZJ ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { hour: 'numeric', minute: '2-digit' }); t.title = off(d, t.dataset.clk); });
  tick(); clearInterval(bindShell.t); bindShell.t = setInterval(tick, 15000);
  const side = $('#side'), mb = $('[data-menu]');
  mb.addEventListener('click', () => { const o = side.classList.toggle('is-open'); mb.setAttribute('aria-expanded', String(o)); });
  side.addEventListener('click', e => { if (e.target.closest('a')) { side.classList.remove('is-open'); mb.setAttribute('aria-expanded', 'false'); } });
  const meb = $('[data-me]'), mm = $('.me__menu');
  meb.addEventListener('click', e => { e.stopPropagation(); mm.hidden = !mm.hidden; meb.setAttribute('aria-expanded', String(!mm.hidden)); });
  if (!bindShell.doc) { bindShell.doc = true; D.addEventListener('click', e => { const m = $('.me__menu'), mb2 = $('[data-me]'), g = $('.gres'); if (m && !e.target.closest('.top__me')) { m.hidden = true; mb2.setAttribute('aria-expanded', 'false'); } if (g && !e.target.closest('.top__search')) g.hidden = true; }); }
  const out = (log) => { save(S => { S.session = null; }, log); $('#app').innerHTML = ''; renderSignIn(); };
  $('[data-switch]').addEventListener('click', () => out({ action: 'switched role', type: 'session', title: me().role }));
  $('[data-signout]').addEventListener('click', () => out({ action: 'signed out', type: 'session', title: me().role }));
  $('[data-reset]').addEventListener('click', resetDemo);
  globalSearch();
}
async function resetDemo() {
  if (!can('settings')) { toast(`Your role (${esc(me().role)}) can’t reset the demo. Sign in as the Administrator.`, 'warn'); return; }
  const ok = await ask('Reset the demo?', '<p>This puts every episode, report, page setting and media item back to the original concept content, removes uploads stored in this browser and signs you out.</p><p>It only affects this browser.</p>', 'Reset demo', true);
  if (!ok) return;
  await JD.reset();
  Object.keys(localStorage).filter(k => /^jd-(autosave|preview)/.test(k)).forEach(k => localStorage.removeItem(k));
  location.hash = '#/overview';
  location.reload();
}
function globalSearch() {
  const inp = $('#gsearch'), box = $('.gres');
  inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase(); if (q.length < 2) { box.hidden = true; return; }
    const S = st(), hit = s => String(s || '').toLowerCase().includes(q);
    const groups = [
      ['Episodes', S.episodes.filter(e => hit(e.title) || hit(e.description)).slice(0, 5).map(e => [`#/episodes/edit/${encodeURIComponent(e.slug)}`, e.title, V.date(e.date, { short: true })])],
      ['Articles', S.articles.filter(a => hit(a.title) || hit(a.dek)).slice(0, 5).map(a => [`#/articles/edit/${encodeURIComponent(a.slug)}`, a.title, STATUS[a.status] || a.status])],
      ['Places', S.places.filter(p => hit(p.name) || hit(p.alt)).slice(0, 4).map(p => [`#/locations/place/${p.id}`, p.name, p.region])],
      ['Team', S.team.filter(m => hit(m.name)).slice(0, 3).map(m => [`#/team/${m.id}`, m.name, m.role])],
      ['Media', allMedia().filter(id => { const m = mediaMeta(id); return hit(m.alt) || hit(m.credit) || hit(id) || (m.tags || []).some(hit); }).slice(0, 4).map(id => [`#/media/item/${encodeURIComponent(id)}`, mediaMeta(id).alt || id, mediaMeta(id).folder || ''])],
    ].filter(g => g[1].length);
    box.innerHTML = groups.length ? groups.map(([g, rows]) => `<p>${g}</p><ul>${rows.map(([h, t, s]) => `<li><a href="${h}"><span>${esc(t)}</span><small>${esc(s)}</small></a></li>`).join('')}</ul>`).join('') : `<p class="gres__none">Nothing matches “${esc(inp.value)}”.</p>`;
    box.hidden = false;
  });
  box.addEventListener('click', e => { if (e.target.closest('a')) { box.hidden = true; inp.value = ''; } });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { box.hidden = true; inp.blur(); } });
}

/* ---------- router ---------- */
let teardown = [], guard = null, lastHash = '';
const onLeave = fn => teardown.push(fn);
// listeners on long-lived elements (#view, document) must be removed when the section changes
const listen = (t, type, fn) => { t.addEventListener(type, fn); onLeave(() => t.removeEventListener(type, fn)); };
function route(force) {
  if (!me()) { renderSignIn(); return; }
  if (!force && guard && location.hash !== lastHash && guard()) {
    if (!confirm('You have unsaved changes. Leave this page? (A copy is kept as an autosave in this browser.)')) { history.replaceState(null, '', lastHash); return; }
  }
  guard = null;
  teardown.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); teardown = [];
  lastHash = location.hash;
  shell();
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const sec = SECTIONS.find(x => x.id === parts[0]) || SECTIONS[0];
  $$('.side__nav a').forEach(a => { const on = a.dataset.sec === sec.id; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const view = $('#view');
  view.className = 'view view--' + sec.id;
  D.title = `${sec.label} | Newsroom | Jerusalem Dateline`;
  if (sec.perm && !can(sec.perm)) {
    view.innerHTML = `${head(sec.label)}<div class="locked">${ic('lock')}<h2>${esc(sec.label)} isn’t part of your role</h2><p>You are signed in as <b>${esc(me().role)}</b>. ${esc(ROLE_NOTE[me().role] || '')}</p><p>${rolesWith(sec.perm)}</p><p>${btn('Switch role', { cls: 'b--pri', attrs: 'data-switch2' })}</p></div>`;
    $('[data-switch2]', view).addEventListener('click', () => $('[data-switch]').click());
    return;
  }
  view.innerHTML = '';
  try { R[sec.id](view, parts.slice(1)); } catch (e) { console.error(e); view.innerHTML = `${head(sec.label)}<div class="locked"><h2>This section hit an error</h2><p>${esc(e.message)}</p></div>`; }
  JD.media.hydrate(view);
  if (!force) { view.focus({ preventScroll: true }); scrollTo(0, 0); }
}
const rolesWith = p => { const r = Object.entries(st().roles).filter(([, ps]) => ps.includes(p)).map(([n]) => n); return r.length ? `Roles that can use it: ${r.map(esc).join(', ')}.` : ''; };
const go = h => { if (location.hash === h) route(true); else location.hash = h; };
const rerender = () => route(true);

/* ---- 10-overview.js ---- */
/* ---------- Overview ---------- */
function weekDays(anchor) { // Monday-first week in Jerusalem, as YYYY-MM-DD strings
  const t = anchor || jDate(); const d = new Date(t + 'T12:00:00Z'); const dow = (d.getUTCDay() + 6) % 7;
  return [...Array(7)].map((_, i) => new Date(d.getTime() + (i - dow) * 864e5).toISOString().slice(0, 10));
}
function calItems(S, from, to) { // everything dated between two Jerusalem dates (inclusive)
  const day = iso => iso ? (iso.length <= 10 ? iso : jDate(new Date(iso))) : '';
  const out = [];
  S.articles.forEach(a => { const d = day(a.publishAt || a.date); if (d >= from && d <= to) out.push({ d, kind: 'article', status: itemStatus(a), title: a.title, href: `#/articles/edit/${encodeURIComponent(a.slug)}`, slug: a.slug, at: a.publishAt || a.date }); });
  S.episodes.forEach(e => { const d = day(e.publishAt || e.date); if (d >= from && d <= to) out.push({ d, kind: 'episode', status: itemStatus(e), title: e.title, href: `#/episodes/edit/${encodeURIComponent(e.slug)}`, at: e.publishAt }); });
  S.schedule.forEach(x => { const d = day(x.at); if (d >= from && d <= to) out.push({ d, kind: 'schedule', status: x.status, title: `${x.type}: ${x.title}`, href: `#/schedule/${x.id}`, at: x.at }); });
  (S.newsletter.editions || []).forEach(n => { const d = n.sendAt ? day(n.sendAt) : n.date; if (d >= from && d <= to) out.push({ d, kind: 'newsletter', status: n.status, title: `Dispatch: ${n.subject}`, href: `#/newsletter/${n.id}`, at: n.sendAt }); });
  return out.sort((a, b) => String(a.at || a.d).localeCompare(String(b.at || b.d)));
}
const KIND_IC = { article: 'file', episode: 'video', schedule: 'radio', newsletter: 'mail' };

R.overview = el => {
  const S = st(), now = new Date(), today = jDate();
  const month = today.slice(0, 7);
  const liveEps = V.episodes(S), liveArts = V.articles(S);
  const review = S.articles.filter(a => a.status === 'review');
  const drafts = S.articles.filter(a => a.status === 'draft').concat(S.episodes.filter(e => e.status === 'draft'));
  const sched = [...S.articles, ...S.episodes].filter(x => x.status === 'scheduled' && !isLive(x)).concat((S.newsletter.editions || []).filter(n => n.status === 'scheduled'));
  const newReq = (S.prayer.requests || []).filter(r => r.status === 'new');
  const subs = (S.newsletter.subscribersDemo || 0) + (S.newsletter.signups || []).length;
  const up = S.schedule.filter(x => new Date(x.at) >= new Date(now - 3 * 36e5)).sort((a, b) => a.at.localeCompare(b.at)).slice(0, 5);
  const days = weekDays(today), items = calItems(S, days[0], days[6]);
  const w = V.weekScripture(S), v = V.verse(S, w.ref);
  const b = S.breaking, bLive = b.active && (!b.start || new Date(b.start) <= now) && (!b.end || new Date(b.end) > now);
  const qa = [['New episode', '#/episodes/new', 'video', 'content.edit'], ['New article', '#/articles/new', 'edit', 'content.edit'], ['Breaking news', '#/breaking', 'alert', 'breaking'], ['Update Scripture', '#/scripture', 'book', 'biblical'], ['Edit homepage', '#/homepage', 'layout', 'homepage'], ['Upload media', '#/media/upload', 'upload', 'media.upload']];
  const kpi = (n, label, sub, href, tag) => `<a class="kpi" href="${href}"><b>${n}</b><span>${label}</span><small>${sub}</small>${tag || ''}</a>`;
  el.innerHTML = `${head('Overview', `${esc(fJ(now.toISOString(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} in Jerusalem · signed in as ${esc(me().role)}`)}
  <nav class="qa" aria-label="Quick actions">${qa.map(([l, h, i, p]) => can(p) ? `<a class="qa__b" href="${h}">${ic(i)}<span>${l}</span></a>` : `<span class="qa__b is-off" title="Not part of the ${esc(me().role)} role">${ic('lock')}<span>${l}</span></span>`).join('')}</nav>
  <section class="kpis" aria-label="At a glance">
    ${kpi(liveEps.length, 'Episodes on the site', liveEps[0] ? `Latest ${V.date(liveEps[0].date, { short: true })}` : 'None yet', '#/episodes')}
    ${kpi(liveArts.filter(a => (a.publishAt || a.date).slice(0, 7) === month).length, `Reports published in ${V.date(today).split(' ')[0]}`, `${liveArts.length} on the site in all`, '#/articles')}
    ${kpi(review.length, 'Waiting for review', review.length ? 'Oldest ' + ago(review.map(a => a.updated || a.date).sort()[0]) : 'Nothing waiting', '#/articles/list/review')}
    ${kpi(sched.length, 'Scheduled to publish', sched.length ? 'Next ' + ago(sched.map(x => x.publishAt || x.sendAt).filter(Boolean).sort()[0]) : 'Nothing scheduled', '#/articles/calendar')}
    ${kpi(newReq.length, 'Prayer requests to read', 'Demo requests from this browser', '#/prayer')}
    ${kpi(V.num(subs), 'Dispatch subscribers', 'Includes signups made in this browser', '#/newsletter', demoTag())}
  </section>
  <div class="ov">
    <div class="ov__main">
      <section class="card"><header class="card__h"><h2>This week</h2><a href="#/articles/calendar">Open the editorial calendar</a></header>
        <ol class="week">${days.map(d => { const its = items.filter(x => x.d === d); const dd = new Date(d + 'T12:00:00Z'); return `<li class="week__d${d === today ? ' is-today' : ''}"><p class="week__h"><b>${dd.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })}</b> ${dd.getUTCDate()}</p>${its.length ? `<ul>${its.map(x => `<li><a class="cal-it cal-it--${x.kind} cal-it--${esc(String(x.status).toLowerCase().replace(/\s+/g, '-'))}" href="${x.href}" title="${esc(x.title)}">${ic(KIND_IC[x.kind])}<span>${esc(x.title)}</span></a></li>`).join('')}</ul>` : '<p class="week__none">Nothing planned</p>'}</li>`; }).join('')}</ol>
        <p class="legend-row">${['article', 'episode', 'schedule', 'newsletter'].map(k => `<span class="cal-it cal-it--${k}">${ic(KIND_IC[k])}<span>${{ article: 'Report', episode: 'Episode', schedule: 'Recording or broadcast', newsletter: 'Dispatch' }[k]}</span></span>`).join('')}</p>
      </section>
      <section class="card"><header class="card__h"><h2>Needs attention</h2></header>
        ${review.length + drafts.length ? `<ul class="rows">${review.map(a => `<li><a href="#/articles/edit/${encodeURIComponent(a.slug)}">${chip('review')}<span>${esc(a.title)}</span><small>${esc((a.authors || []).join(', '))} · ${ago(a.updated || a.date)}</small></a></li>`).join('')}${drafts.slice(0, 6).map(a => `<li><a href="#/${a.youtube || a.vimeo ? 'episodes' : 'articles'}/edit/${encodeURIComponent(a.slug)}">${chip('draft')}<span>${esc(a.title || 'Untitled')}</span><small>${a.youtube || a.vimeo ? 'Episode' : 'Report'} · ${ago(a.updated || a.date)}</small></a></li>`).join('')}</ul>` : `<p class="empty-s">${ic('check')} No drafts or reports waiting for review.</p>`}
      </section>
      <section class="card"><header class="card__h"><h2>Recent activity</h2><a href="#/users/activity">All activity</a></header>
        <ul class="act">${S.activity.slice(0, 9).map(actRow).join('')}</ul>
      </section>
    </div>
    <div class="ov__side">
      <section class="card card--navy"><header class="card__h"><h2>Breaking news banner</h2></header>
        ${bLive ? `<p class="brk-on"><span class="dot"></span>${esc(b.priority === 'live' ? 'LIVE NOW' : b.priority === 'update' ? 'Update' : 'Breaking')}: ${esc(b.headline)}</p><p class="muted-l">${b.end ? `Ends ${esc(fJ(b.end))} Jerusalem` : 'No end time set'}</p>` : `<p class="muted-l">${b.active && b.start && new Date(b.start) > now ? `Scheduled for ${esc(fJ(b.start))} Jerusalem` : 'Not showing on the site.'}</p>`}
        ${can('breaking') ? `<a class="b b--gold" href="#/breaking">${ic('alert')}<span>${bLive ? 'Manage banner' : 'Post breaking news'}</span></a>` : ''}
      </section>
      <section class="card"><header class="card__h"><h2>Upcoming broadcasts</h2><a href="#/schedule">Schedule</a></header>
        <ul class="up">${up.map(x => `<li><a href="#/schedule/${x.id}"><span class="up__t">${esc(x.type)}</span><b>${esc(x.title)}</b><span class="up__z"><span>${esc(fJ(x.at))} <small>Jerusalem</small></span><span>${esc(fN(x.at))} <small>New York</small></span></span>${chip(x.status)}</a></li>`).join('') || '<li class="empty-s">Nothing scheduled.</li>'}</ul>
      </section>
      <section class="card card--verse"><header class="card__h"><h2>Scripture of the week</h2>${can('biblical') ? '<a href="#/scripture">Change</a>' : ''}</header>
        <blockquote><p>${esc(v.text)}</p><footer>${esc(w.ref)} <abbr>${esc(v.tr || 'KJV')}</abbr></footer></blockquote>
        <p class="muted">Week of ${esc(V.date(w.week))}${w.note ? ' · ' + esc(w.note) : ''}</p>
      </section>
    </div>
  </div>`;
};
function actRow(a) {
  const link = a.href ? ` <a href="${esc(a.href)}">Open</a>` : '';
  return `<li><span class="act__av" title="${esc(a.role || '')}">${esc((a.who || '?').replace('Demo ', '')[0])}</span><p><b>${esc(a.who)}</b> ${esc(a.action)} ${a.type && a.type !== 'session' ? `<span class="act__type">${esc(a.type)}</span>` : ''} ${a.title ? `<span class="act__title">${esc(a.title)}</span>` : ''}${link}<small>${esc(ago(a.at))} · ${esc(fJ(a.at))} Jerusalem</small></p></li>`;
}

/* ---- 20-episodes.js ---- */
/* ---------- Episodes ---------- */
function parseVideo(u) {
  u = String(u || '').trim(); let m;
  if ((m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u))) return { p: 'youtube', id: m[1] };
  if (/^[\w-]{11}$/.test(u)) return { p: 'youtube', id: u };
  if ((m = /vimeo\.com\/(?:video\/|channels\/[\w-]+\/)?(\d+)/.exec(u))) return { p: 'vimeo', id: m[1] };
  if (/^\d{6,}$/.test(u)) return { p: 'vimeo', id: u };
  return null;
}
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(j => { if (j && j.error) throw new Error(j.error); return j; });
const bestYtThumb = id => new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 200 ? i.src : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`); i.onerror = () => res(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`); i.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`; });
async function importVideo(url) {
  const v = parseVideo(url); if (!v) throw new Error('That doesn’t look like a YouTube or Vimeo link.');
  if (v.p === 'youtube') {
    const watch = 'https://www.youtube.com/watch?v=' + v.id;
    const o = await getJSON(`https://www.youtube.com/oembed?url=${encodeURIComponent(watch)}&format=json`).catch(() => getJSON(`https://noembed.com/embed?url=${encodeURIComponent(watch)}`));
    return { ...v, title: o.title, author: o.author_name, thumb: await bestYtThumb(v.id) };
  }
  const o = await getJSON(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent('https://vimeo.com/' + v.id)}`);
  return { ...v, title: o.title, author: o.author_name, description: o.description || '', duration: o.duration || 0, date: (o.upload_date || '').slice(0, 10), thumb: o.thumbnail_url ? o.thumbnail_url.replace(/_\d+x\d+/, '_1280x720') : '' };
}

/* preview an unsaved item on the real page template */
function previewItem(kind, item, orig, url) {
  localStorage.setItem('jd-preview-item', JSON.stringify({ kind, item, orig, at: Date.now() }));
  const full = url + (url.includes('?') ? '&' : '?') + 'preview=item';
  previewFrame(full + '&embed=1', full, 'Preview: not published');
}
function previewFrame(src, openUrl, title) {
  modal({
    title: title || 'Preview', size: 'full', foot: false,
    body: `<div class="pv"><div class="pv__bar"><div class="seg" role="group" aria-label="Device"><button type="button" class="is-on" data-w="1280">${ic('monitor')}<span>Desktop</span></button><button type="button" data-w="768">${ic('layout')}<span>Tablet</span></button><button type="button" data-w="390">${ic('phone')}<span>Mobile</span></button></div><a class="b b--ghost" href="${esc(openUrl)}" target="_blank" rel="noopener">${ic('external')}<span>Open in a new tab</span></a></div><div class="pv__stage"><div class="pv__dev"><iframe src="${esc(src)}" title="Page preview"></iframe></div></div></div>`,
    onMount: d => {
      const stage = $('.pv__stage', d), dev = $('.pv__dev', d), fr = $('iframe', d);
      let w = 1280;
      const fit = () => { const sw = stage.clientWidth - 24, sh = stage.clientHeight - 24; const k = Math.min(1, sw / w); fr.style.width = w + 'px'; fr.style.height = (sh / k) + 'px'; fr.style.transform = `scale(${k})`; dev.style.width = (w * k) + 'px'; dev.style.height = sh + 'px'; dev.classList.toggle('pv__dev--m', w < 800); };
      $$('[data-w]', d).forEach(b => b.addEventListener('click', () => { w = +b.dataset.w; $$('[data-w]', d).forEach(x => x.classList.toggle('is-on', x === b)); fit(); }));
      requestAnimationFrame(fit); const ro = new ResizeObserver(fit); ro.observe(stage);
    },
  });
}

/* chapters editor */
const chapRow = c => `<tr><td><input name="ct" value="${esc(hms(c.t || 0))}" aria-label="Start time" inputmode="numeric" class="chap__t"></td><td><input name="cn" value="${esc(c.title || '')}" aria-label="Chapter title"></td><td class="chap__a"><button type="button" class="ib" data-up aria-label="Move up">${ic('chev-u')}</button><button type="button" class="ib" data-down aria-label="Move down">${ic('chev-d')}</button><button type="button" class="ib ib--danger" data-del aria-label="Remove chapter">${ic('trash')}</button></td></tr>`;
function chapters(list) { return `<div class="chap" data-chapters><table class="tbl tbl--compact"><thead><tr><th scope="col">Starts at</th><th scope="col">Chapter title</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>${(list || []).map(chapRow).join('')}</tbody></table><p class="chap__btns">${btn('Add chapter', { icon: 'plus', cls: 'b--sm', attrs: 'data-chap-add' })}${btn('Paste from a YouTube description', { icon: 'copy', cls: 'b--sm b--ghost', attrs: 'data-chap-paste' })}</p><p class="f__h" data-chap-msg></p></div>`; }
function bindChapters(root, onChange) {
  const box = $('[data-chapters]', root), tb = $('tbody', box);
  box.addEventListener('click', e => {
    const tr = e.target.closest('tr');
    if (e.target.closest('[data-del]')) tr.remove();
    else if (e.target.closest('[data-up]') && tr.previousElementSibling) tr.parentNode.insertBefore(tr, tr.previousElementSibling);
    else if (e.target.closest('[data-down]') && tr.nextElementSibling) tr.parentNode.insertBefore(tr.nextElementSibling, tr);
    else if (e.target.closest('[data-chap-add]')) { const last = readChapters(root).pop(); tb.insertAdjacentHTML('beforeend', chapRow({ t: last ? last.t + 60 : 0, title: '' })); $('tr:last-child [name=cn]', tb).focus(); }
    else if (e.target.closest('[data-chap-paste]')) {
      modal({ title: 'Paste chapters', body: `<p class="muted">Paste the chapter list from the YouTube description. Lines that start with a time, like “3:24 Interview with Isaac Herzog”, become chapters.</p><textarea class="mono" rows="10" data-paste></textarea>`, foot: `<button class="b b--ghost" value="cancel">Cancel</button><button class="b b--pri" value="ok">Replace chapters</button>`, onClose: (v, d) => {
        if (v !== 'ok') return;
        const rows = $('[data-paste]', d).value.split(/\n/).map(l => /^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–—:]?\s*(.+)$/.exec(l)).filter(Boolean).map(m => ({ t: parseT(m[1]), title: m[2].trim() }));
        if (!rows.length) { toast('No lines with a time were found.', 'warn'); return; }
        tb.innerHTML = rows.map(chapRow).join(''); toast(`${rows.length} chapters added`); onChange && onChange();
      } });
      return;
    } else return;
    onChange && onChange();
  });
}
function readChapters(root) { return $$('[data-chapters] tbody tr', root).map(tr => ({ t: parseT($('[name=ct]', tr).value), title: $('[name=cn]', tr).value.trim() })).filter(c => c.title); }
function checkChapters(list, dur) {
  const msg = [];
  if (list.length && list[0].t !== 0) msg.push('YouTube only shows chapters when the first one starts at 0:00.');
  for (let i = 1; i < list.length; i++) if (list[i].t <= list[i - 1].t) { msg.push(`“${list[i].title}” starts before the chapter above it.`); break; }
  if (dur && list.some(c => c.t >= dur)) msg.push('A chapter starts after the end of the episode.');
  return msg;
}

/* autosave (this browser only) */
const AS = {
  key: (k, id) => `jd-autosave:${k}:${id || 'new'}`,
  get: (k, id) => { try { return JSON.parse(localStorage.getItem(AS.key(k, id)) || 'null'); } catch (e) { return null; } },
  set: (k, id, item) => { try { localStorage.setItem(AS.key(k, id), JSON.stringify({ at: nowIso(), item })); } catch (e) { /* storage full */ } },
  clear: (k, id) => localStorage.removeItem(AS.key(k, id)),
};

R.episodes = (el, args) => {
  if (args[0] === 'edit' || args[0] === 'new') return episodeEditor(el, args[0] === 'new' ? null : args[1]);
  const S = st();
  const f = { q: '', status: args[0] === 'list' ? args[1] || '' : '', cat: '' };
  el.innerHTML = `${head('Episodes', `${S.episodes.length} episodes. In production the YouTube playlist syncs here automatically; in the demo you can import any public YouTube or Vimeo link.`, `${btn('Import from YouTube or Vimeo', { icon: 'download', cls: 'b--ghost', attrs: 'data-import' })}<a class="b b--pri" href="#/episodes/new">${ic('plus')}<span>New episode</span></a>`)}
  <div class="tools"><label class="tools__q">${ic('search')}<span class="sr">Search episodes</span><input type="search" data-q placeholder="Search titles and descriptions"></label>
    <label><span class="sr">Status</span><select data-status><option value="">All statuses</option>${['published', 'scheduled', 'review', 'draft', 'archived'].map(s => `<option value="${s}"${f.status === s ? ' selected' : ''}>${STATUS[s]}</option>`).join('')}</select></label>
    <label><span class="sr">Category</span><select data-cat><option value="">All categories</option>${S.epCats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label><output data-count class="tools__n"></output></div>
  <div class="tblwrap"><table class="tbl tbl--list"><thead><tr><th scope="col" class="w-th"><span class="sr">Thumbnail</span></th><th scope="col">Episode</th><th scope="col">Air date</th><th scope="col">Length</th><th scope="col">Chapters</th><th scope="col">Status</th><th scope="col" class="num">YouTube views</th></tr></thead><tbody data-rows></tbody></table></div>`;
  const paint = () => {
    const q = f.q.toLowerCase();
    const rows = S.episodes.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).filter(e => (!f.status || itemStatus(e) === f.status) && (!f.cat || (e.categories || []).includes(f.cat)) && (!q || (e.title + ' ' + e.description).toLowerCase().includes(q)));
    $('[data-count]', el).textContent = `${rows.length} shown`;
    $('[data-rows]', el).innerHTML = rows.map(e => `<tr data-href="#/episodes/edit/${encodeURIComponent(e.slug)}"><td>${thumb(e.thumb, { cls: 'th--16x9' })}</td><td><a href="#/episodes/edit/${encodeURIComponent(e.slug)}" class="tbl__title">${esc(e.title || 'Untitled')}</a>${e.featured ? ` <span class="flag">${ic('star')}Featured</span>` : ''}<small>${(e.categories || []).map(c => esc(V.epCat(S, c).name)).join(' · ')}${e.vimeo ? ' · Vimeo' : ''}</small></td><td>${esc(V.date(e.date, { short: true }))}</td><td>${e.duration ? hms(e.duration) : '–'}</td><td>${(e.chapters || []).length || '–'}</td><td>${chip(itemStatus(e))}</td><td class="num">${e.views ? V.num(e.views) : '–'}</td></tr>`).join('') || `<tr><td colspan="7" class="empty-s">No episodes match.</td></tr>`;
    JD.media.hydrate(el);
  };
  $('[data-q]', el).addEventListener('input', e => { f.q = e.target.value; paint(); });
  $('[data-status]', el).addEventListener('change', e => { f.status = e.target.value; paint(); });
  $('[data-cat]', el).addEventListener('change', e => { f.cat = e.target.value; paint(); });
  $('[data-rows]', el).addEventListener('click', e => { const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a')) go(tr.dataset.href); });
  $('[data-import]', el).addEventListener('click', () => importDialog());
  paint();
};
function importDialog() {
  modal({ title: 'Import an episode', body: `<p class="muted">Paste a YouTube or Vimeo link. The title and thumbnail come from the video’s public oEmbed data; you then add chapters and details before publishing.</p>${F.text('url', 'Video link', '', { ph: 'https://www.youtube.com/watch?v=…', req: true })}<p class="f__h" data-msg role="status"></p>`, foot: `<button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b b--pri" type="button" data-go>${ic('download')}<span>Import</span></button>`, onMount: d => {
    const inp = $('[name=url]', d), msg = $('[data-msg]', d);
    $('[data-go]', d).addEventListener('click', async () => {
      msg.textContent = 'Fetching video details…';
      try {
        const v = await importVideo(inp.value);
        if (st().episodes.some(e => (v.p === 'youtube' ? e.youtube : e.vimeo) === v.id)) { msg.textContent = 'That video is already in the episode list.'; return; }
        sessionStorage.setItem('jd-import', JSON.stringify(v)); d.close('ok'); go('#/episodes/new');
      } catch (err) { msg.textContent = `${err.message || 'The video could not be read.'} Check the link, or that the video is public.`; }
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-go]', d).click(); } });
  } });
}

function episodeEditor(el, slug) {
  const S = st();
  const orig = slug ? V.ep(S, slug) : null;
  if (slug && !orig) { el.innerHTML = `${head('Episode not found')}<p><a href="#/episodes">Back to episodes</a></p>`; return; }
  let ep = orig ? clone(orig) : { slug: '', title: '', date: jDate(), duration: 0, description: '', chapters: [{ t: 0, title: '' }], categories: ['weekly'], presenters: ['chris-mitchell'], places: [], scripture: [], status: 'draft', transcript: '', captions: '', thumb: '', views: 0 };
  const imp = !orig && sessionStorage.getItem('jd-import'); if (imp) { sessionStorage.removeItem('jd-import'); const v = JSON.parse(imp); ep[v.p] = v.id; ep.title = v.title || ''; ep.thumb = v.thumb || ''; if (v.description) ep.description = v.description; if (v.duration) ep.duration = v.duration; if (v.date) ep.date = v.date; ep.importedFrom = v.p; }
  const auto = AS.get('episode', slug);
  const hasAuto = auto && (!orig || !orig.updated || auto.at > orig.updated) && JSON.stringify(auto.item) !== JSON.stringify(ep);
  let dirty = false;
  const vidVal = e => e.vimeo ? `https://vimeo.com/${e.vimeo}` : e.youtube ? `https://www.youtube.com/watch?v=${e.youtube}` : '';
  const paint = () => {
    const s = itemStatus(ep), live = isLive(ep);
    el.innerHTML = `${head(orig ? 'Edit episode' : 'New episode', orig ? `<a href="#/episodes">Episodes</a> / ${esc(ep.title)}` : '<a href="#/episodes">Episodes</a> / New', `${orig && live ? `<a class="b b--ghost" href="${esc(U.ep(ep))}" target="_blank" rel="noopener">${ic('external')}<span>View on site</span></a>` : ''}`)}
    ${hasAuto ? `<div class="banner">${ic('history')}<p>An autosaved version from ${esc(fJ(auto.at))} has changes that were not saved.</p>${btn('Restore it', { cls: 'b--sm b--pri', attrs: 'data-restore' })}${btn('Discard', { cls: 'b--sm b--ghost', attrs: 'data-discard' })}</div>` : ''}
    <form class="ed" data-form novalidate>
      <div class="ed__main">
        <section class="card"><header class="card__h"><h2>Video</h2>${ep.youtube || ep.vimeo ? chip(ep.vimeo ? 'vimeo' : 'youtube', ep.vimeo ? 'Vimeo' : 'YouTube') : ''}</header>
          <div class="row row--end">${F.text('video', 'YouTube or Vimeo link', vidVal(ep), { ph: 'https://www.youtube.com/watch?v=…', cls: 'grow' })}${btn('Fetch details', { icon: 'download', cls: 'b--ghost', attrs: 'data-fetch' })}</div>
          <p class="f__h" data-vmsg role="status">${ep.youtube || ep.vimeo ? `Video ID <code>${esc(ep.youtube || ep.vimeo)}</code>. The title and thumbnail can be refreshed from ${ep.vimeo ? 'Vimeo' : 'YouTube'}.` : 'Paste a link to fill in the title and thumbnail.'}</p>
        </section>
        <section class="card">
          ${F.text('title', 'Title', ep.title, { req: true, cls: 'f--big', max: 100 })}
          ${F.text('slug', 'Web address', ep.slug, { hint: `The page will be <code>${esc(location.origin + location.pathname.replace(/admin\.html$/, ''))}episode.html?e=<span data-slug-out>${esc(ep.slug || 'new-episode')}</span></code>`, ph: 'made-from-the-title' })}
          ${F.area('description', 'Description', ep.description, { rows: 5, max: 600 })}
          <div class="grid3">${F.text('date', 'Air date', ep.date, { type: 'date' })}${F.text('duration', 'Length', ep.duration ? hms(ep.duration) : '', { ph: '31:57', hint: 'Minutes:seconds, or hours:minutes:seconds' })}${F.text('captions', 'Captions file (WebVTT)', ep.captions, { ph: 'https://…/captions.vtt' })}</div>
        </section>
        <section class="card"><header class="card__h"><h2>Chapters</h2><span class="muted">Viewers jump to a chapter from the episode page.</span></header>${chapters(ep.chapters)}</section>
        <section class="card"><header class="card__h"><h2>Tags and connections</h2></header>
          ${F.chips('categories', 'Categories', ep.categories, S.epCats.map(c => [c.id, c.name]))}
          ${F.chips('presenters', 'Presenters', ep.presenters, S.team.map(m => [m.id, m.name]))}
          ${F.chips('places', 'Places in Walk Through Scripture', ep.places, S.places.map(p => [p.id, p.name]), { hint: 'The episode appears on each place’s page.' })}
          ${F.text('scripture', 'Scripture references', (ep.scripture || []).join(', '), { ph: 'Psalm 122:6-7, Isaiah 62:6', hint: 'Separate references with commas. <span data-ref-msg></span>' })}
        </section>
        <section class="card"><header class="card__h"><h2>Transcript</h2><span class="muted">Lines that start with a time, like [12:10], become links that jump to that moment.</span></header>${F.area('transcript', '<span class="sr">Transcript</span>', ep.transcript, { rows: 9, attrs: 'class="mono"', ph: '[0:00] Shalom and welcome to Jerusalem Dateline…' })}</section>
      </div>
      <aside class="ed__side">
        <section class="card card--pub"><header class="card__h"><h2>Publishing</h2>${chip(s)}</header>
          ${F.zone('publishAt', 'Publish date and time', ep.publishAt)}
          <div class="pubbtns" data-pub></div>
          <p class="f__h" data-saved>${orig && orig.updated ? `Last saved ${esc(ago(orig.updated))}${orig.updatedBy ? ' by ' + esc(orig.updatedBy) : ''}` : orig ? 'Imported from the published site' : 'Not saved yet'}</p>
          <p class="autos" data-autos aria-live="polite"></p>
        </section>
        <section class="card"><header class="card__h"><h2>Preview</h2></header><p class="muted">See this episode on the real page template before it goes live.</p><p class="row">${btn('Desktop', { icon: 'monitor', cls: 'b--ghost b--sm', attrs: 'data-prev="1280"' })}${btn('Mobile', { icon: 'phone', cls: 'b--ghost b--sm', attrs: 'data-prev="390"' })}</p></section>
        <section class="card"><header class="card__h"><h2>Thumbnail</h2></header><div class="thumbbox" data-thumb>${thumb(ep.thumb, { cls: 'th--16x9' })}</div><p class="row">${btn('Choose from library', { icon: 'image', cls: 'b--ghost b--sm', attrs: 'data-pick' })}${ep.youtube || ep.vimeo ? btn('Use the video’s thumbnail', { icon: 'refresh', cls: 'b--ghost b--sm', attrs: 'data-vthumb' }) : ''}</p></section>
        <section class="card">${F.check('featured', '<b>Feature on the homepage</b><small>Shows in “Latest broadcast” when the homepage is set to the featured episode.</small>', ep.featured)}</section>
        ${ep.views ? `<section class="card"><header class="card__h"><h2>On YouTube</h2></header><p class="stat"><b>${V.num(ep.views)}</b> public views</p><p class="f__h">Recorded from YouTube on ${esc(V.date(ep.viewsAsOf))}. Real figures, refreshed by the YouTube Data API in production.</p></section>` : ''}
        ${orig ? `<section class="card card--danger"><header class="card__h"><h2>Remove</h2></header><p class="row">${btn('Archive', { icon: 'archive', cls: 'b--ghost b--sm', attrs: 'data-archive', disabled: !can('content.publish') || ep.status === 'archived' })}${btn('Delete', { icon: 'trash', cls: 'b--danger-ghost b--sm', attrs: 'data-delete', disabled: !can('users'), title: can('users') ? '' : 'Only Administrators can delete' })}</p><p class="f__h">Archived episodes leave the site but stay here. Only Administrators can delete.</p></section>` : ''}
      </aside>
    </form>`;
    bind();
  };
  const collect = () => {
    const form = $('[data-form]', el), f = readForm(form);
    const v = parseVideo(f.video);
    const n = { ...ep, title: f.title.trim(), slug: V.slug(f.slug || f.title), description: f.description.trim(), date: f.date, duration: parseT(f.duration), captions: f.captions.trim(), categories: f.categories || [], presenters: f.presenters || [], places: f.places || [], scripture: f.scripture.split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean), transcript: f.transcript, chapters: readChapters(el), featured: !!f.featured, publishAt: f.publishAt || '' };
    delete n.youtube; delete n.vimeo; if (v) n[v.p] = v.id; else if (!f.video.trim()) { /* no video yet */ } else { n.youtube = ep.youtube; n.vimeo = ep.vimeo; }
    if (n.youtube && !n.id) n.id = n.youtube;
    return n;
  };
  const pubButtons = () => {
    const s = ep.status, P = can('content.publish');
    const b = [];
    if (s === 'published' || (s === 'scheduled' && isLive(ep))) { b.push(btn('Update', { icon: 'check', cls: 'b--pri', attrs: 'data-act="update"', disabled: !P })); b.push(btn('Unpublish', { cls: 'b--ghost', attrs: 'data-act="unpublish"', disabled: !P })); }
    else if (s === 'scheduled') { b.push(btn('Update schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="schedule"', disabled: !P })); b.push(btn('Publish now', { cls: 'b--gold', attrs: 'data-act="publish"', disabled: !P })); b.push(btn('Unschedule', { cls: 'b--ghost', attrs: 'data-act="unpublish"', disabled: !P })); }
    else {
      b.push(btn('Save draft', { cls: 'b--ghost', attrs: 'data-act="draft"' }));
      if (P) { b.push(btn('Publish now', { icon: 'send', cls: 'b--gold', attrs: 'data-act="publish"' })); b.push(btn('Schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="schedule"' })); }
      else b.push(btn(s === 'review' ? 'Waiting for review' : 'Submit for review', { icon: 'send', cls: 'b--pri', attrs: 'data-act="review"', disabled: s === 'review' }));
      if (s === 'archived' && P) b.push(btn('Restore to draft', { cls: 'b--ghost', attrs: 'data-act="draft"' }));
    }
    return b.join('') + (P ? '' : `<p class="f__h">${ic('lock', 'i--inline')} Your role (${esc(me().role)}) can’t publish. Submitting sends the episode to an Editor.</p>`);
  };
  const commit = (n, log, msg) => {
    const errs = [];
    if (!n.title) errs.push('Add a title.');
    if (!n.slug) errs.push('Add a web address.');
    if (st().episodes.some(e => e.slug === n.slug && e.slug !== (orig && orig.slug))) errs.push('Another episode already uses that web address.');
    if (['published', 'scheduled'].includes(n.status) && !n.youtube && !n.vimeo) errs.push('Add the YouTube or Vimeo link before publishing.');
    if (n.status === 'scheduled' && (!n.publishAt || new Date(n.publishAt) <= new Date())) errs.push('Choose a publish time in the future to schedule.');
    if (errs.length) { toast(errs.join(' '), 'warn'); return false; }
    const oldSlug = orig && orig.slug;
    if (oldSlug && oldSlug !== n.slug) delete n.file;
    n.updated = nowIso(); n.updatedBy = me().name;
    save(S => {
      const i = S.episodes.findIndex(e => e.slug === (oldSlug || n.slug));
      if (i > -1) S.episodes[i] = n; else S.episodes.unshift(n);
      if (n.featured) S.episodes.forEach(e => { if (e.slug !== n.slug) e.featured = false; });
      if (oldSlug && oldSlug !== n.slug) {
        ['live', 'draft'].forEach(k => { if (S.home[k].featuredEpisode === oldSlug) S.home[k].featuredEpisode = n.slug; });
        (S.newsletter.editions || []).forEach(x => { if (x.episode === oldSlug) x.episode = n.slug; });
        S.schedule.forEach(x => { if (x.episode === oldSlug) x.episode = n.slug; });
      }
    }, { ...log, title: n.title, href: `#/episodes/edit/${encodeURIComponent(n.slug)}` });
    AS.clear('episode', slug); AS.clear('episode', null);
    dirty = false; guard = null;
    toast(msg);
    history.replaceState(null, '', `#/episodes/edit/${encodeURIComponent(n.slug)}`); lastHash = location.hash;
    route(true);
    return true;
  };
  function bind() {
    const form = $('[data-form]', el);
    bindForm(form); bindChapters(form, () => mark());
    $('[data-pub]', el).innerHTML = pubButtons();
    const slugIn = $('[name=slug]', form), titleIn = $('[name=title]', form);
    let slugTouched = !!ep.slug;
    slugIn.addEventListener('input', () => { slugTouched = true; });
    titleIn.addEventListener('input', () => { if (!slugTouched) slugIn.value = V.slug(titleIn.value); });
    const refMsg = () => { const refs = $('[name=scripture]', form).value.split(/\s*[,;]\s*/).filter(Boolean); const miss = refs.filter(r => !V.verse(st(), r).text); $('[data-ref-msg]', form).innerHTML = miss.length ? `${ic('alert', 'i--inline')} No verse text stored for ${miss.map(esc).join(', ')}. Add it under <a href="#/scripture/verses">Scripture & Devotionals</a>.` : refs.length ? `${ic('check', 'i--inline')} Verse text available (KJV).` : ''; };
    $('[name=scripture]', form).addEventListener('input', refMsg); refMsg();
    const chapMsg = () => { const m = checkChapters(readChapters(form), parseT($('[name=duration]', form).value)); $('[data-chap-msg]', form).innerHTML = m.map(x => `${ic('alert', 'i--inline')} ${esc(x)}`).join('<br>'); };
    let tA;
    onLeave(() => clearTimeout(tA));
    function mark() { dirty = true; slugOut(); chapMsg(); clearTimeout(tA); tA = setTimeout(() => { AS.set('episode', slug, collect()); $('[data-autos]', el).textContent = `Autosaved in this browser at ${fJ(nowIso(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}`; }, 1200); }
    const slugOut = () => { const o = $('[data-slug-out]', form); if (o) o.textContent = V.slug(slugIn.value || titleIn.value) || 'new-episode'; };
    form.addEventListener('input', mark); form.addEventListener('change', mark);
    chapMsg();
    guard = () => dirty;
    $('[data-restore]', el)?.addEventListener('click', () => { ep = auto.item; dirty = true; paint(); toast('Autosaved version restored. Save to keep it.'); });
    $('[data-discard]', el)?.addEventListener('click', () => { AS.clear('episode', slug); $('.banner', el).remove(); });
    $('[data-fetch]', el).addEventListener('click', async () => {
      const m = $('[data-vmsg]', el); m.textContent = 'Fetching video details…';
      try {
        const v = await importVideo($('[name=video]', form).value);
        ep = collect(); delete ep.youtube; delete ep.vimeo; ep[v.p] = v.id;
        if (!ep.title || (v.title && v.title !== ep.title && await ask('Use the video’s title?', `<p>Replace “${esc(ep.title)}” with “${esc(v.title)}”?</p>`, 'Use video title'))) ep.title = v.title;
        ep.thumb = v.thumb || ep.thumb; if (v.duration && !ep.duration) ep.duration = v.duration; if (v.description && !ep.description) ep.description = v.description;
        dirty = true; paint(); toast(`Details fetched from ${v.p === 'vimeo' ? 'Vimeo' : 'YouTube'}`);
      } catch (err) { m.textContent = `${err.message || 'Could not read that video.'}`; }
    });
    $('[data-pick]', el).addEventListener('click', async () => { const id = await pickMedia({ title: 'Choose a thumbnail' }); if (id) { ep = collect(); ep.thumb = id; dirty = true; paint(); } });
    $('[data-vthumb]', el)?.addEventListener('click', async () => { const n = collect(); ep = n; ep.thumb = n.vimeo ? (await importVideo('https://vimeo.com/' + n.vimeo).catch(() => ({}))).thumb || ep.thumb : await bestYtThumb(n.youtube); dirty = true; paint(); });
    $$('[data-prev]', el).forEach(b => b.addEventListener('click', () => { const n = collect(); if (!n.slug) n.slug = 'preview-episode'; previewItem('episode', { ...n, status: 'published', file: undefined }, orig && orig.slug, `episode.html?e=${encodeURIComponent(n.slug)}`); setTimeout(() => { const w = $(`.mdl [data-w="${b.dataset.prev}"]`); if (w) w.click(); }, 50); }));
    $('[data-pub]', el).addEventListener('click', async e => {
      const a = e.target.closest('[data-act]'); if (!a) return;
      const n = collect(), act = a.dataset.act;
      if (act === 'draft') { n.status = 'draft'; commit(n, { action: 'saved a draft of', type: 'episode' }, 'Draft saved'); }
      else if (act === 'review') { n.status = 'review'; commit(n, { action: 'submitted for review', type: 'episode' }, 'Sent to the editors for review'); }
      else if (act === 'publish') { n.status = 'published'; if (!n.publishAt || new Date(n.publishAt) > new Date()) n.publishAt = nowIso(); commit(n, { action: 'published', type: 'episode' }, `Published. <a href="${esc(U.ep(n))}" target="_blank">View it on the site</a>`); }
      else if (act === 'schedule') { n.status = 'scheduled'; commit(n, { action: 'scheduled', type: 'episode' }, `Scheduled for ${esc(fJ(n.publishAt))} Jerusalem (${esc(fN(n.publishAt))} New York)`); }
      else if (act === 'update') { commit(n, { action: 'updated', type: 'episode' }, 'Changes are live on the site'); }
      else if (act === 'unpublish') { if (await ask('Unpublish this episode?', '<p>It will disappear from the site and go back to drafts.</p>', 'Unpublish')) { n.status = 'draft'; commit(n, { action: 'unpublished', type: 'episode' }, 'Unpublished and moved to drafts'); } }
    });
    $('[data-archive]', el)?.addEventListener('click', async () => { if (await ask('Archive this episode?', '<p>It leaves the site but stays in the Newsroom. You can restore it later.</p>', 'Archive')) { const n = collect(); n.status = 'archived'; commit(n, { action: 'archived', type: 'episode' }, 'Archived'); } });
    $('[data-delete]', el)?.addEventListener('click', async () => {
      const S = st(); const uses = [S.home.live.featuredEpisode === orig.slug && 'the homepage', (S.newsletter.editions || []).some(x => x.episode === orig.slug) && 'a Dispatch edition', S.places.some(p => (p.related.episodes || []).includes(orig.youtube)) && 'a place page'].filter(Boolean);
      if (await ask('Delete this episode?', `<p>“${esc(orig.title)}” will be removed from the Newsroom and the site. This can’t be undone, except by resetting the demo.</p>${uses.length ? `<p>It is also used on ${uses.join(', ')}; those links will be removed.</p>` : ''}`, 'Delete episode', true)) {
        save(S2 => { S2.episodes = S2.episodes.filter(e => e.slug !== orig.slug); S2.places.forEach(p => { p.related.episodes = (p.related.episodes || []).filter(x => x !== orig.youtube && x !== orig.slug); }); ['live', 'draft'].forEach(k => { if (S2.home[k].featuredEpisode === orig.slug) S2.home[k].featuredEpisode = 'auto'; }); }, { action: 'deleted', type: 'episode', title: orig.title });
        dirty = false; guard = null; AS.clear('episode', slug); toast('Episode deleted'); go('#/episodes');
      }
    });
  }
  paint();
  onLeave(() => { /* keep autosave for the next visit */ });
}

/* ---- 30-articles.js ---- */
/* ---------- Articles: list, calendar, editor with workflow ---------- */
const WF = ['draft', 'review', 'approved', 'scheduled', 'published', 'archived'];
const TYPES = [['news', 'News report'], ['commentary', 'Commentary'], ['devotional', 'Devotional']];

R.articles = (el, args) => {
  if (args[0] === 'edit' || args[0] === 'new') return articleEditor(el, args[0] === 'new' ? null : args[1]);
  if (args[0] === 'calendar') return articleCalendar(el, args[1]);
  const S = st();
  const f = { q: '', status: args[0] === 'list' ? args[1] || '' : '', cat: '', type: '' };
  const counts = WF.reduce((o, s) => (o[s] = S.articles.filter(a => itemStatus(a) === s).length, o), {});
  el.innerHTML = `${head('Articles', 'News reports, commentary and devotionals. Every report moves through Draft, In review, Approved, Scheduled and Published.', `<a class="b b--pri" href="#/articles/new">${ic('plus')}<span>New article</span></a>`)}
  <div class="tabs" role="tablist" aria-label="Workflow">${[['', 'All', S.articles.length], ...WF.map(s => [s, STATUS[s], counts[s]])].map(([s, l, n]) => `<a role="tab" href="#/articles${s ? '/list/' + s : ''}" aria-selected="${f.status === s}" class="tab${f.status === s ? ' is-on' : ''}">${l} <b>${n}</b></a>`).join('')}<a class="tab tab--end" href="#/articles/calendar">${ic('calendar')}Calendar</a></div>
  <div class="tools"><label class="tools__q">${ic('search')}<span class="sr">Search articles</span><input type="search" data-q placeholder="Search titles, summaries and bylines"></label>
    <label><span class="sr">Category</span><select data-cat><option value="">All categories</option>${S.cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
    <label><span class="sr">Type</span><select data-type><option value="">All types</option>${TYPES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><output data-count class="tools__n"></output></div>
  <div class="tblwrap"><table class="tbl tbl--list"><thead><tr><th scope="col" class="w-th"><span class="sr">Image</span></th><th scope="col">Report</th><th scope="col">Byline</th><th scope="col">Status</th><th scope="col">Publish date</th><th scope="col">Last change</th></tr></thead><tbody data-rows></tbody></table></div>`;
  const paint = () => {
    const q = f.q.toLowerCase();
    const rows = S.articles.slice().sort((a, b) => (b.publishAt || b.date || '').localeCompare(a.publishAt || a.date || '')).filter(a => (!f.status || itemStatus(a) === f.status) && (!f.cat || a.category === f.cat) && (!f.type || a.type === f.type) && (!q || [a.title, a.dek, (a.authors || []).join(' ')].join(' ').toLowerCase().includes(q)));
    $('[data-count]', el).textContent = `${rows.length} shown`;
    $('[data-rows]', el).innerHTML = rows.map(a => `<tr data-href="#/articles/edit/${encodeURIComponent(a.slug)}"><td>${thumb(a.image, { cls: 'th--16x9' })}</td><td><a class="tbl__title" href="#/articles/edit/${encodeURIComponent(a.slug)}">${esc(a.title || 'Untitled')}</a><small>${esc((TYPES.find(t => t[0] === a.type) || ['', 'News report'])[1])} · ${esc(V.cat(S, a.category).name)}${a.location ? ' · ' + esc(a.location) : ''}</small></td><td>${esc((a.authors || []).join(', ') || '–')}</td><td>${chip(itemStatus(a))}</td><td>${a.publishAt ? esc(fDay(a.publishAt)) : '–'}</td><td><small>${esc(ago(a.updated || a.date))}${a.updatedBy ? '<br>' + esc(a.updatedBy) : ''}</small></td></tr>`).join('') || `<tr><td colspan="6" class="empty-s">No articles here.${f.status === 'review' ? ' Nothing is waiting for review.' : ''}</td></tr>`;
  };
  $('[data-q]', el).addEventListener('input', e => { f.q = e.target.value; paint(); });
  $('[data-cat]', el).addEventListener('change', e => { f.cat = e.target.value; paint(); });
  $('[data-type]', el).addEventListener('change', e => { f.type = e.target.value; paint(); });
  $('[data-rows]', el).addEventListener('click', e => { const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a')) go(tr.dataset.href); });
  paint();
};

/* ---------- editorial calendar with drag and drop ---------- */
function articleCalendar(el, ym) {
  const S = st();
  ym = /^\d{4}-\d{2}$/.test(ym || '') ? ym : jDate().slice(0, 7);
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)), lead = (first.getUTCDay() + 6) % 7;
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [...Array(Math.ceil((lead + daysIn) / 7) * 7)].map((_, i) => new Date(Date.UTC(y, m - 1, 1 + i - lead)).toISOString().slice(0, 10));
  const items = calItems(S, cells[0], cells[cells.length - 1]);
  const mv = k => { const d = new Date(Date.UTC(y, m - 1 + k, 1)); return d.toISOString().slice(0, 7); };
  const today = jDate();
  const canDrag = x => x.kind === 'article' && !['published', 'archived'].includes(x.status) && can(x.status === 'scheduled' ? 'content.publish' : 'content.edit');
  el.innerHTML = `${head('Editorial calendar', 'Reports, episodes, recordings and Dispatch editions by publish date, in Jerusalem time. Drag a report to another day to reschedule it.', `<a class="b b--ghost" href="#/articles">${ic('list')}<span>List view</span></a><a class="b b--pri" href="#/articles/new">${ic('plus')}<span>New article</span></a>`)}
  <div class="calbar"><a class="ib" href="#/articles/calendar/${mv(-1)}" aria-label="Previous month">${ic('chev-l')}</a><h2>${first.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2><a class="ib" href="#/articles/calendar/${mv(1)}" aria-label="Next month">${ic('chev-r')}</a><a class="b b--sm b--ghost" href="#/articles/calendar/${today.slice(0, 7)}">Today</a>
    <p class="legend-row">${['article', 'episode', 'schedule', 'newsletter'].map(k => `<span class="cal-it cal-it--${k}">${ic(KIND_IC[k])}<span>${{ article: 'Report', episode: 'Episode', schedule: 'Recording or broadcast', newsletter: 'Dispatch' }[k]}</span></span>`).join('')}</p></div>
  <div class="cal" role="grid" aria-label="Editorial calendar">
    <div class="cal__h" role="row">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span role="columnheader">${d}</span>`).join('')}</div>
    <div class="cal__g">${cells.map(d => { const its = items.filter(x => x.d === d); return `<div class="cal__d${d.slice(0, 7) !== ym ? ' is-out' : ''}${d === today ? ' is-today' : ''}" data-day="${d}" role="gridcell"><p class="cal__n"><span>${+d.slice(8)}</span>${can('content.edit') ? `<button type="button" class="cal__add" data-new="${d}" aria-label="New article on ${d}">${ic('plus')}</button>` : ''}</p>${its.map(x => `<a class="cal-it cal-it--${x.kind} cal-it--${esc(String(x.status).toLowerCase().replace(/\s+/g, '-'))}${canDrag(x) ? ' is-drag' : ''}" href="${x.href}"${canDrag(x) ? ` draggable="true" data-slug="${esc(x.slug)}"` : ''} title="${esc(x.title)} (${esc(STATUS[String(x.status).toLowerCase()] || x.status)})">${ic(KIND_IC[x.kind])}<span>${esc(x.title)}</span></a>`).join('')}</div>`; }).join('')}</div>
  </div>
  ${note('Published reports keep their date; to move one, unpublish it first. You can also change any date from the report’s editor.')}`;
  let dragging = null;
  listen(el, 'dragstart', e => { const a = e.target.closest('[data-slug]'); if (!a) return; dragging = a.dataset.slug; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragging); a.classList.add('is-dragging'); });
  listen(el, 'dragend', e => { const a = e.target.closest('[data-slug]'); if (a) a.classList.remove('is-dragging'); $$('.cal__d.is-over', el).forEach(c => c.classList.remove('is-over')); });
  listen(el, 'dragover', e => { const c = e.target.closest('[data-day]'); if (!c || !dragging) return; e.preventDefault(); $$('.cal__d.is-over', el).forEach(x => x !== c && x.classList.remove('is-over')); c.classList.add('is-over'); });
  listen(el, 'drop', e => {
    const c = e.target.closest('[data-day]'); if (!c || !dragging) return; e.preventDefault();
    const a = st().articles.find(x => x.slug === dragging); dragging = null; if (!a) return;
    const time = a.publishAt ? JD.toZoneInput(new Date(a.publishAt), ZJ).slice(11) : '09:00';
    const iso = zoneIn(`${c.dataset.day}T${time}`);
    if (a.status === 'scheduled' && new Date(iso) <= new Date()) { toast('Scheduled reports need a future date. Pick a later day, or publish it from the editor.', 'warn'); rerender(); return; }
    save(S2 => { const x = S2.articles.find(z => z.slug === a.slug); x.publishAt = iso; x.updated = nowIso(); x.updatedBy = me().name; }, { action: 'rescheduled', type: 'article', title: `${a.title} to ${fDay(iso)}`, href: `#/articles/edit/${encodeURIComponent(a.slug)}` });
    toast(`Moved to ${esc(fJ(iso))} Jerusalem (${esc(fN(iso))} New York)`); rerender();
  });
  $$('[data-new]', el).forEach(b => b.addEventListener('click', e => { e.preventDefault(); sessionStorage.setItem('jd-newdate', b.dataset.new); go('#/articles/new'); }));
}

/* ---------- rich text ---------- */
function inlineSer(node) {
  let out = '';
  node.childNodes.forEach(n => {
    if (n.nodeType === 3) { out += n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    const t = n.tagName, inner = inlineSer(n);
    if (t === 'B' || t === 'STRONG') out += inner.trim() ? `<b>${inner}</b>` : inner;
    else if (t === 'I' || t === 'EM') out += inner.trim() ? `<i>${inner}</i>` : inner;
    else if (t === 'A' && /^(https?:\/\/|[a-z0-9-]+\.html)/.test(n.getAttribute('href') || '')) out += `<a href="${n.getAttribute('href').replace(/"/g, '%22')}">${inner}</a>`;
    else if (t === 'BR') out += '\n';
    else if (t === 'DIV' || t === 'P') out += '\n' + inner + '\n';
    else out += inner;
  });
  return out;
}
function blocksToHtml(S, blocks) {
  return (blocks || []).map(b => {
    if (b.t === 'h2') return `<h2>${esc(b.x)}</h2>`;
    if (b.t === 'quote') return `<blockquote>${V.inline(b.x)}</blockquote>`;
    if (b.t === 'list') return `<ul>${(b.items || []).map(x => `<li>${V.inline(x)}</li>`).join('')}</ul>`;
    if (b.t === 'img') return rteFig(b.id, b.x);
    if (b.t === 'verse') return rteVerse(S, b.x);
    return `<p>${V.inline(b.x)}</p>`;
  }).join('') || '<p><br></p>';
}
const rteFig = (id, cap) => `<figure class="rte-fig" contenteditable="false" data-img="${esc(id)}" data-cap="${esc(cap || '')}">${thumb(id, { w: 960 })}<figcaption>${esc(cap || 'No caption')}</figcaption><span class="rte-x"><button type="button" data-cap>Caption</button><button type="button" data-rm>Remove</button></span></figure>`;
const rteVerse = (S, ref) => { const v = V.verse(S, ref); return `<aside class="rte-verse" contenteditable="false" data-ref="${esc(ref)}"><b>${esc(ref)}</b> ${v.text ? esc(v.text) : '<em>No verse text stored for this reference yet.</em>'} <small>${esc(v.tr || '')}</small><span class="rte-x"><button type="button" data-rm>Remove</button></span></aside>`; };
function docToBlocks(doc) {
  const out = [];
  const push = (t, x) => String(x).replace(/ /g, ' ').split(/\n+/).map(s => s.trim()).filter(s => s && s !== '<b></b>' && s !== '<i></i>').forEach(s => out.push({ t, x: s }));
  doc.childNodes.forEach(n => {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) push('p', n.nodeValue); return; }
    if (n.nodeType !== 1) return;
    const t = n.tagName;
    if (n.dataset.img) out.push({ t: 'img', id: n.dataset.img, x: n.dataset.cap || '' });
    else if (n.dataset.ref) out.push({ t: 'verse', x: n.dataset.ref });
    else if (/^H[1-6]$/.test(t)) { const x = n.textContent.trim(); if (x) out.push({ t: 'h2', x }); }
    else if (t === 'BLOCKQUOTE') { const x = inlineSer(n).replace(/\n+/g, ' ').trim(); if (x) out.push({ t: 'quote', x }); }
    else if (t === 'UL' || t === 'OL') { const items = $$('li', n).map(li => inlineSer(li).replace(/\n+/g, ' ').trim()).filter(Boolean); if (items.length) out.push({ t: 'list', items }); }
    else push('p', inlineSer(n));
  });
  return out;
}
const words = blocks => (blocks || []).map(b => b.t === 'list' ? b.items.join(' ') : b.t === 'img' || b.t === 'verse' ? '' : b.x.replace(/<[^>]+>/g, '')).join(' ').split(/\s+/).filter(Boolean).length;
function rte(name, blocks) {
  const tools = [['p', 'Paragraph', 'P'], ['h2', 'Heading', 'heading'], ['bold', 'Bold', 'bold'], ['italic', 'Italic', 'italic'], ['link', 'Link', 'link'], ['quote', 'Quote', 'quote'], ['list', 'Bulleted list', 'list'], ['img', 'Insert image', 'image'], ['verse', 'Insert Scripture', 'book'], ['undo', 'Undo', 'undo']];
  return `<div class="rte" data-rte="${name}"><div class="rte__bar" role="toolbar" aria-label="Formatting">${tools.map(([c, l, i]) => `<button type="button" class="rte__b" data-cmd="${c}" title="${l}" aria-label="${l}">${i === 'P' ? '<b class="rte__p">¶</b>' : ic(i)}</button>`).join('')}</div><div class="rte__doc prose" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Report text" spellcheck="true">${blocksToHtml(st(), blocks)}</div><p class="rte__foot" data-wc></p></div>`;
}
function bindRte(root, onChange) {
  const box = $('[data-rte]', root), doc = $('.rte__doc', box);
  try { D.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* older engines */ }
  let range = null;
  const keep = () => { const s = getSelection(); if (s.rangeCount && doc.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); };
  const back = () => { doc.focus(); if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); } };
  const wc = () => { const w = words(docToBlocks(doc)); $('[data-wc]', box).textContent = `${V.num(w)} words · about ${Math.max(1, Math.round(w / 220))} min read`; };
  doc.addEventListener('keyup', keep); doc.addEventListener('mouseup', keep); doc.addEventListener('input', () => { keep(); wc(); onChange(); });
  doc.addEventListener('paste', e => {
    e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain');
    const paras = t.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    if (paras.length > 1) D.execCommand('insertHTML', false, paras.map(p => `<p>${esc(p).replace(/\n/g, ' ')}</p>`).join('')); else D.execCommand('insertText', false, t);
  });
  doc.addEventListener('click', async e => {
    const fig = e.target.closest('[data-img], [data-ref]'); if (!fig) return;
    if (e.target.closest('[data-rm]')) { fig.remove(); onChange(); wc(); }
    else if (e.target.closest('[data-cap]')) { const c = prompt('Caption for this image', fig.dataset.cap || ''); if (c != null) { fig.dataset.cap = c.trim(); $('figcaption', fig).textContent = c.trim() || 'No caption'; onChange(); } }
  });
  $('.rte__bar', box).addEventListener('mousedown', e => { if (e.target.closest('[data-cmd]')) e.preventDefault(); });
  $('.rte__bar', box).addEventListener('click', async e => {
    const b = e.target.closest('[data-cmd]'); if (!b) return; const c = b.dataset.cmd;
    back();
    if (c === 'p' || c === 'h2') D.execCommand('formatBlock', false, c);
    else if (c === 'quote') D.execCommand('formatBlock', false, 'blockquote');
    else if (c === 'bold' || c === 'italic' || c === 'undo') D.execCommand(c);
    else if (c === 'list') D.execCommand('insertUnorderedList');
    else if (c === 'link') { const u = prompt('Link address (https://… or a page on this site)', 'https://'); if (u && /^(https?:\/\/\S+|[a-z0-9-]+\.html\S*)$/.test(u.trim())) { back(); D.execCommand('createLink', false, u.trim()); } else if (u) toast('Links must start with https:// or point to a page on this site.', 'warn'); }
    else if (c === 'img') { const id = await pickMedia({ title: 'Insert an image' }); if (id) { back(); D.execCommand('insertHTML', false, rteFig(id, mediaMeta(id).alt || '') + '<p><br></p>'); JD.media.hydrate(doc); } }
    else if (c === 'verse') { const ref = await pickVerse(); if (ref) { back(); D.execCommand('insertHTML', false, rteVerse(st(), ref) + '<p><br></p>'); } }
    keep(); wc(); onChange();
  });
  wc();
  return () => docToBlocks(doc);
}
function pickVerse() {
  return new Promise(res => {
    let ok = false;
    modal({ title: 'Insert Scripture', body: `${F.text('ref', 'Reference', '', { ph: 'Psalm 122:6-7', hint: 'Verses already stored show their text below. New references can be added under Scripture & Devotionals.' })}<blockquote class="vprev" data-vp></blockquote>`, foot: `<button class="b b--ghost" value="cancel">Cancel</button><button class="b b--pri" value="ok">Insert</button>`, onMount: d => { const i = $('[name=ref]', d), p = $('[data-vp]', d); i.addEventListener('input', () => { const v = V.verse(st(), i.value.trim()); p.innerHTML = v.text ? `${esc(v.text)} <small>${esc(i.value.trim())} ${esc(v.tr)}</small>` : '<em>No stored text for this reference.</em>'; }); i.focus(); }, onClose: (v, d) => { ok = v === 'ok'; res(ok ? $('[name=ref]', d).value.trim() : null); } });
  });
}

/* ---------- article editor ---------- */
function articleEditor(el, slug) {
  const S = st();
  const orig = slug ? V.art(S, slug) : null;
  if (slug && !orig) { el.innerHTML = `${head('Article not found')}<p><a href="#/articles">Back to articles</a></p>`; return; }
  const nd = sessionStorage.getItem('jd-newdate'); sessionStorage.removeItem('jd-newdate');
  let a = orig ? clone(orig) : { slug: '', title: '', dek: '', type: 'news', category: 'israel', authors: [me().name.replace(/^Demo /, '') === me().name ? me().name : ''].filter(Boolean), location: 'Jerusalem', body: [], image: '', imageCaption: '', places: [], scripture: [], video: '', status: 'draft', publishAt: nd ? zoneIn(nd + 'T09:00') : '', revisions: [] };
  if (!orig) a.authors = [];
  const auto = AS.get('article', slug);
  const hasAuto = auto && (!orig || !orig.updated || auto.at > orig.updated) && JSON.stringify(auto.item.body) + auto.item.title !== JSON.stringify(a.body) + a.title;
  let dirty = false, getBody = null;
  const S2 = st();
  const paint = () => {
    const s = itemStatus(a), live = isLive(a);
    el.innerHTML = `${head(orig ? 'Edit article' : 'New article', orig ? `<a href="#/articles">Articles</a> / ${esc(a.title)}` : '<a href="#/articles">Articles</a> / New', orig && live ? `<a class="b b--ghost" href="${esc(U.art(a))}" target="_blank" rel="noopener">${ic('external')}<span>View on site</span></a>` : '')}
    ${hasAuto ? `<div class="banner">${ic('history')}<p>An autosaved version from ${esc(fJ(auto.at))} has changes that were not saved.</p>${btn('Restore it', { cls: 'b--sm b--pri', attrs: 'data-restore' })}${btn('Discard', { cls: 'b--sm b--ghost', attrs: 'data-discard' })}</div>` : ''}
    ${a.reviewNote && a.status === 'draft' ? `<div class="banner banner--warn">${ic('alert')}<p><b>Changes requested</b> by ${esc(a.reviewNote.by)} (${esc(ago(a.reviewNote.at))}): ${esc(a.reviewNote.text)}</p></div>` : ''}
    <ol class="wf" aria-label="Workflow">${WF.slice(0, 5).map((w, i) => `<li class="${w === s ? 'is-on' : WF.indexOf(s) > i && s !== 'archived' ? 'is-done' : ''}">${STATUS[w]}</li>`).join('')}${s === 'archived' ? '<li class="is-on">Archived</li>' : ''}</ol>
    <form class="ed" data-form novalidate>
      <div class="ed__main">
        <section class="card card--doc">
          ${F.area('title', '<span class="sr">Headline</span>', a.title, { rows: 2, attrs: 'class="ttl" placeholder="Headline"', max: 110 })}
          ${F.area('dek', 'Summary', a.dek, { rows: 3, max: 300, hint: 'Shown under the headline and in search results.' })}
          <div class="f"><span class="f__l">Report</span>${rte('body', a.body)}</div>
          ${F.text('pull', 'Pull quote (optional)', a.pull, { hint: 'Set in large type a few paragraphs in. Use the reporter’s or interviewee’s exact words only.' })}
        </section>
        <section class="card"><header class="card__h"><h2>Lead image</h2></header>
          <div class="leadimg"><div data-lead>${thumb(a.image, { cls: 'th--16x9', w: 960 })}</div><div>${F.text('imageCaption', 'Caption', a.imageCaption)}<p class="f__h">${a.image ? (V.credit(S2, a.image) ? 'Credit: ' + V.credit(S2, a.image) : `${ic('alert', 'i--inline')} This image has no credit in the media library.`) : 'No image chosen.'}</p><p class="row">${btn(a.image ? 'Change image' : 'Choose image', { icon: 'image', cls: 'b--ghost b--sm', attrs: 'data-pick' })}${a.image ? btn('Remove', { cls: 'b--ghost b--sm', attrs: 'data-unpick' }) : ''}</p></div></div>
        </section>
        <section class="card"><header class="card__h"><h2>Connections</h2></header>
          ${F.text('scripture', 'Scripture references', (a.scripture || []).join(', '), { ph: 'Luke 2:10-11', hint: 'Shown at the end of the report. Leave empty for news reports without a Scripture reference.' })}
          <div class="grid2">${F.select('video', 'Related episode', a.video, [['', 'None'], ...V.episodes(S2, { all: true }).filter(e => e.youtube).map(e => [e.youtube, `${V.date(e.date, { short: true })}: ${e.title}`])])}${F.text('videoStart', 'Start the video at', a.videoStart ? hms(a.videoStart) : '', { ph: '17:54', hint: 'Optional. Opens the episode at this story.' })}</div>
          ${F.chips('places', 'Places in Walk Through Scripture', a.places, S2.places.map(p => [p.id, p.name]))}
          ${F.text('source', 'Originally published at', a.source, { ph: 'https://cbn.com/news/israel/…', hint: 'For reports that first ran on CBN.com.' })}
        </section>
      </div>
      <aside class="ed__side">
        <section class="card card--pub"><header class="card__h"><h2>Workflow</h2>${chip(s)}</header>
          ${F.zone('publishAt', 'Publish date and time', a.publishAt)}
          <div class="pubbtns" data-pub></div>
          <p class="f__h" data-saved>${orig && orig.updated ? `Last saved ${esc(ago(orig.updated))}${orig.updatedBy ? ' by ' + esc(orig.updatedBy) : ''}` : orig ? 'Imported from CBN.com' : 'Not saved yet'}</p>
          <p class="autos" data-autos aria-live="polite"></p>
        </section>
        <section class="card"><header class="card__h"><h2>Details</h2></header>
          ${F.select('type', 'Type', a.type, TYPES, { hint: 'Readers see this label so news, commentary and devotional writing are never confused.' })}
          ${F.select('category', 'Category', a.category, S2.cats.map(c => [c.id, c.name]))}
          ${F.text('authors', 'Byline', (a.authors || []).join(', '), { attrs: 'list="dl-team"', hint: 'Separate names with commas.' })}<datalist id="dl-team">${S2.team.map(m => `<option value="${esc(m.name)}">`).join('')}</datalist>
          ${F.text('location', 'Dateline', a.location, { ph: 'Jerusalem' })}
          ${F.text('slug', 'Web address', a.slug, { hint: `article.html?a=<span data-slug-out>${esc(a.slug || 'new-report')}</span>` })}
        </section>
        <section class="card"><header class="card__h"><h2>Preview</h2></header><p class="row">${btn('Desktop', { icon: 'monitor', cls: 'b--ghost b--sm', attrs: 'data-prev="1280"' })}${btn('Mobile', { icon: 'phone', cls: 'b--ghost b--sm', attrs: 'data-prev="390"' })}</p></section>
        <section class="card"><header class="card__h"><h2>Search and sharing</h2></header>
          ${F.text('seoTitle', 'Search title', a.seoTitle, { max: 60, ph: 'Uses the headline if empty' })}
          ${F.area('seoDesc', 'Search description', a.seoDesc, { rows: 3, max: 160, ph: 'Uses the summary if empty' })}
          <div class="serp" aria-label="Search result preview"><p class="serp__u">williamsdigital.io › preview › jerusalem-dateline</p><p class="serp__t" data-serp-t></p><p class="serp__d" data-serp-d></p></div>
          <p class="f__h">This concept is hidden from search engines (noindex). In production these fields feed Google, Facebook and X previews.</p>
        </section>
        <section class="card"><header class="card__h"><h2>Revisions</h2><span class="muted">${(a.revisions || []).length}</span></header>
          ${(a.revisions || []).length ? `<ul class="revs">${a.revisions.map((r, i) => `<li><button type="button" data-rev="${i}"><b>${esc(fJ(r.at))}</b><span>${esc(r.by)} · ${esc(r.note || STATUS[r.status] || '')}</span></button></li>`).join('')}</ul>` : '<p class="muted">Each save keeps a revision you can compare and restore.</p>'}
        </section>
        ${orig ? `<section class="card card--danger"><header class="card__h"><h2>Remove</h2></header><p class="row">${btn('Archive', { icon: 'archive', cls: 'b--ghost b--sm', attrs: 'data-archive', disabled: !can('content.publish') || a.status === 'archived' })}${btn('Delete', { icon: 'trash', cls: 'b--danger-ghost b--sm', attrs: 'data-delete', disabled: !can('users'), title: can('users') ? '' : 'Only Administrators can delete' })}</p></section>` : ''}
      </aside>
    </form>`;
    bind();
  };
  const collect = () => {
    const f = readForm($('[data-form]', el));
    return { ...a, title: f.title.replace(/\s+/g, ' ').trim(), dek: f.dek.trim(), pull: f.pull.trim(), body: getBody ? getBody() : a.body, imageCaption: f.imageCaption.trim(), scripture: f.scripture.split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean), video: f.video, videoStart: parseT(f.videoStart) || undefined, places: f.places || [], source: f.source.trim(), type: f.type, category: f.category, authors: f.authors.split(/\s*,\s*/).map(x => x.trim()).filter(Boolean), authorIds: f.authors.split(/\s*,\s*/).map(n => (st().team.find(m => m.name === n.trim()) || {}).id).filter(Boolean), location: f.location.trim(), slug: V.slug(f.slug || f.title), seoTitle: f.seoTitle.trim(), seoDesc: f.seoDesc.trim(), publishAt: f.publishAt || '' };
  };
  const pubButtons = () => {
    const s = a.status, E = can('content.edit'), A = can('content.approve'), P = can('content.publish'), liveNow = isLive(a);
    const B = [];
    if (liveNow) { B.push(btn('Update', { icon: 'check', cls: 'b--pri', attrs: 'data-act="update"', disabled: !P })); if (P) { B.push(btn('Unpublish', { cls: 'b--ghost', attrs: 'data-act="unpublish"' })); } }
    else if (s === 'draft') { B.push(btn('Save draft', { cls: 'b--ghost', attrs: 'data-act="save"', disabled: !E })); B.push(btn('Submit for review', { icon: 'send', cls: P ? 'b--ghost' : 'b--pri', attrs: 'data-act="review"', disabled: !E })); if (P) { B.push(btn('Publish now', { icon: 'send', cls: 'b--gold', attrs: 'data-act="publish"' })); B.push(btn('Schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="schedule"' })); } }
    else if (s === 'review') { B.push(btn('Save', { cls: 'b--ghost', attrs: 'data-act="save"', disabled: !E })); if (A) { B.push(btn('Approve', { icon: 'check', cls: 'b--pri', attrs: 'data-act="approve"' })); B.push(btn('Request changes', { icon: 'undo', cls: 'b--ghost', attrs: 'data-act="changes"' })); } else B.push(btn('Withdraw to draft', { cls: 'b--ghost', attrs: 'data-act="withdraw"' })); }
    else if (s === 'approved') { B.push(btn('Save', { cls: 'b--ghost', attrs: 'data-act="save"', disabled: !E })); if (P) { B.push(btn('Schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="schedule"' })); B.push(btn('Publish now', { icon: 'send', cls: 'b--gold', attrs: 'data-act="publish"' })); } B.push(btn('Back to draft', { cls: 'b--ghost', attrs: 'data-act="withdraw"', disabled: !E })); }
    else if (s === 'scheduled') { B.push(btn('Update schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="schedule"', disabled: !P })); B.push(btn('Publish now', { cls: 'b--gold', attrs: 'data-act="publish"', disabled: !P })); B.push(btn('Unschedule', { cls: 'b--ghost', attrs: 'data-act="unschedule"', disabled: !P })); }
    else if (s === 'archived') B.push(btn('Restore to draft', { cls: 'b--pri', attrs: 'data-act="withdraw"', disabled: !P }));
    const why = !P ? `<p class="f__h">${ic('lock', 'i--inline')} Your role (${esc(me().role)}) can’t publish${A ? '' : ' or approve'}. ${liveNow ? 'Changes to published reports need an Editor.' : 'Submit the report and an Editor will review it.'}</p>` : '';
    return B.join('') + why;
  };
  const commit = (n, log, msg, revNote) => {
    const errs = [];
    if (!n.title) errs.push('Add a headline.');
    if (!n.slug) errs.push('Add a web address.');
    if (st().articles.some(x => x.slug === n.slug && x.slug !== (orig && orig.slug))) errs.push('Another article already uses that web address.');
    if (['published', 'scheduled', 'review', 'approved'].includes(n.status) && !(n.body || []).length) errs.push('Write the report before sending it on.');
    if (n.status === 'scheduled' && (!n.publishAt || new Date(n.publishAt) <= new Date())) errs.push('Choose a publish time in the future to schedule.');
    if (errs.length) { toast(errs.join(' '), 'warn'); return false; }
    const oldSlug = orig && orig.slug;
    if (oldSlug && oldSlug !== n.slug) delete n.file;
    n.updated = nowIso(); n.updatedBy = me().name; n.readMin = Math.max(1, Math.round(words(n.body) / 220));
    n.revisions = [{ id: uid('rv'), at: n.updated, by: me().name, status: n.status, note: revNote || STATUS[n.status], title: n.title, dek: n.dek, body: n.body, words: words(n.body) }, ...(n.revisions || [])].slice(0, 20);
    save(S3 => {
      const i = S3.articles.findIndex(x => x.slug === (oldSlug || n.slug));
      if (i > -1) S3.articles[i] = n; else S3.articles.unshift(n);
      if (oldSlug && oldSlug !== n.slug) { ['live', 'draft'].forEach(k => { S3.home[k].pinned = (S3.home[k].pinned || []).map(p => p === oldSlug ? n.slug : p); }); S3.places.forEach(p => { p.related.articles = (p.related.articles || []).map(x => x === oldSlug ? n.slug : x); }); (S3.newsletter.editions || []).forEach(x => { x.articles = (x.articles || []).map(y => y === oldSlug ? n.slug : y); }); }
    }, { ...log, title: n.title, href: `#/articles/edit/${encodeURIComponent(n.slug)}` });
    AS.clear('article', slug); AS.clear('article', null);
    dirty = false; guard = null; toast(msg);
    history.replaceState(null, '', `#/articles/edit/${encodeURIComponent(n.slug)}`); lastHash = location.hash; route(true);
    return true;
  };
  function bind() {
    const form = $('[data-form]', el);
    bindForm(form);
    let tA;
    const serp = () => { const f = readForm(form); $('[data-serp-t]', el).textContent = (f.seoTitle || f.title || 'Headline') + ' | Jerusalem Dateline'; $('[data-serp-d]', el).textContent = (f.seoDesc || f.dek || 'Summary').slice(0, 160); $('[data-slug-out]', el).textContent = V.slug(f.slug || f.title) || 'new-report'; };
    onLeave(() => clearTimeout(tA));
    const mark = () => { dirty = true; serp(); clearTimeout(tA); tA = setTimeout(() => { AS.set('article', slug, collect()); $('[data-autos]', el).textContent = `Autosaved in this browser at ${fJ(nowIso(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}`; }, 1200); };
    getBody = bindRte(form, mark);
    form.addEventListener('input', e => { if (!e.target.closest('.rte__doc')) mark(); }); form.addEventListener('change', mark);
    serp(); $('[data-pub]', el).innerHTML = pubButtons();
    guard = () => dirty;
    const slugIn = $('[name=slug]', form), titleIn = $('[name=title]', form); let slugTouched = !!a.slug;
    slugIn.addEventListener('input', () => { slugTouched = true; }); titleIn.addEventListener('input', () => { if (!slugTouched) slugIn.value = V.slug(titleIn.value); });
    $('[data-restore]', el)?.addEventListener('click', () => { a = { ...a, ...auto.item }; dirty = true; paint(); dirty = true; toast('Autosaved version restored. Save to keep it.'); });
    $('[data-discard]', el)?.addEventListener('click', () => { AS.clear('article', slug); $('.banner', el).remove(); });
    $('[data-pick]', el).addEventListener('click', async () => { const id = await pickMedia({ title: 'Choose the lead image' }); if (id) { a = collect(); a.image = id; dirty = true; paint(); dirty = true; } });
    $('[data-unpick]', el)?.addEventListener('click', () => { a = collect(); a.image = ''; dirty = true; paint(); dirty = true; });
    $$('[data-prev]', el).forEach(b => b.addEventListener('click', () => { const n = collect(); if (!n.slug) n.slug = 'preview-report'; previewItem('article', { ...n, status: 'published', date: n.publishAt || nowIso(), publishAt: n.publishAt || nowIso(), file: undefined }, orig && orig.slug, `article.html?a=${encodeURIComponent(n.slug)}`); setTimeout(() => { const w = $(`.mdl [data-w="${b.dataset.prev}"]`); if (w) w.click(); }, 50); }));
    $$('[data-rev]', el).forEach(b => b.addEventListener('click', () => {
      const r = a.revisions[+b.dataset.rev], cur = collect();
      const dw = words(cur.body) - (r.words || words(r.body));
      modal({ title: `Revision from ${esc(fJ(r.at))}`, size: 'wide', body: `<p class="muted">${esc(r.by)} · ${esc(r.note || '')} · ${V.num(r.words || words(r.body))} words (${dw === 0 ? 'same length as now' : `${Math.abs(dw)} words ${dw > 0 ? 'shorter' : 'longer'} than now`})${r.title !== cur.title ? ' · headline differs' : ''}</p><div class="revview prose"><h3>${esc(r.title)}</h3><p><em>${esc(r.dek)}</em></p>${(r.body || []).map(x => x.t === 'h2' ? `<h4>${esc(x.x)}</h4>` : x.t === 'list' ? `<ul>${x.items.map(i => `<li>${V.inline(i)}</li>`).join('')}</ul>` : x.t === 'img' ? `<p class="muted">[Image: ${esc(x.x || x.id)}]</p>` : x.t === 'verse' ? `<p class="muted">[Scripture: ${esc(x.x)}]</p>` : `<p>${V.inline(x.x)}</p>`).join('')}</div>`, foot: `<button class="b b--ghost" value="cancel">Close</button><button class="b b--pri" value="ok">Restore this version</button>`, onClose: v => { if (v === 'ok') { a = { ...collect(), title: r.title, dek: r.dek, body: clone(r.body) }; dirty = true; paint(); dirty = true; toast('Revision loaded into the editor. Save to keep it.'); } } });
    }));
    $('[data-pub]', el).addEventListener('click', async e => {
      const b = e.target.closest('[data-act]'); if (!b) return; const n = collect(), act = b.dataset.act;
      if (act === 'save') commit(n, { action: 'saved', type: 'article' }, 'Saved');
      else if (act === 'review') { n.status = 'review'; delete n.reviewNote; commit(n, { action: 'submitted for review', type: 'article' }, 'Submitted. An Editor will review it.', 'Submitted for review'); }
      else if (act === 'approve') { n.status = 'approved'; commit(n, { action: 'approved', type: 'article' }, 'Approved and ready to schedule', 'Approved'); }
      else if (act === 'changes') {
        modal({ title: 'Request changes', body: F.area('why', 'What needs to change?', '', { rows: 4, ph: 'Confirm the second source and tighten the third paragraph.' }), foot: `<button class="b b--ghost" value="cancel">Cancel</button><button class="b b--pri" value="ok">Send back to the writer</button>`, onClose: (v, d) => { if (v !== 'ok') return; const t = $('[name=why]', d).value.trim() || 'See comments.'; n.status = 'draft'; n.reviewNote = { by: me().name, at: nowIso(), text: t }; commit(n, { action: 'requested changes on', type: 'article' }, 'Sent back to the writer', 'Changes requested'); } });
      }
      else if (act === 'withdraw') { n.status = 'draft'; commit(n, { action: 'moved to draft', type: 'article' }, 'Moved to drafts'); }
      else if (act === 'publish') { n.status = 'published'; if (!n.publishAt || new Date(n.publishAt) > new Date()) n.publishAt = nowIso(); n.date = n.date || n.publishAt; delete n.reviewNote; commit(n, { action: 'published', type: 'article' }, `Published. <a href="${esc(U.art({ ...n, file: undefined }))}" target="_blank">View it on the site</a>`, 'Published'); }
      else if (act === 'schedule') { n.status = 'scheduled'; n.date = n.publishAt; commit(n, { action: 'scheduled', type: 'article' }, `Scheduled for ${esc(fJ(n.publishAt))} Jerusalem (${esc(fN(n.publishAt))} New York)`, 'Scheduled'); }
      else if (act === 'unschedule') { n.status = 'approved'; commit(n, { action: 'unscheduled', type: 'article' }, 'Unscheduled. The report is approved and waiting.'); }
      else if (act === 'update') commit(n, { action: 'updated', type: 'article' }, 'Changes are live on the site', 'Updated while published');
      else if (act === 'unpublish') { if (await ask('Unpublish this report?', '<p>It disappears from the site and goes back to drafts.</p>', 'Unpublish')) { n.status = 'draft'; commit(n, { action: 'unpublished', type: 'article' }, 'Unpublished'); } }
    });
    $('[data-archive]', el)?.addEventListener('click', async () => { if (await ask('Archive this report?', '<p>It leaves the site but stays in the Newsroom.</p>', 'Archive')) { const n = collect(); n.status = 'archived'; commit(n, { action: 'archived', type: 'article' }, 'Archived'); } });
    $('[data-delete]', el)?.addEventListener('click', async () => {
      if (await ask('Delete this report?', `<p>“${esc(orig.title)}” and its revisions will be removed. This can’t be undone, except by resetting the demo.</p>`, 'Delete report', true)) {
        save(S3 => { S3.articles = S3.articles.filter(x => x.slug !== orig.slug); ['live', 'draft'].forEach(k => { S3.home[k].pinned = (S3.home[k].pinned || []).filter(p => p !== orig.slug); }); S3.places.forEach(p => { p.related.articles = (p.related.articles || []).filter(x => x !== orig.slug); }); }, { action: 'deleted', type: 'article', title: orig.title });
        dirty = false; guard = null; AS.clear('article', slug); toast('Report deleted'); go('#/articles');
      }
    });
  }
  paint();
}

/* ---- 40-breaking-schedule.js ---- */
/* ---------- Breaking news ---------- */
const PRIOS = [['breaking', 'Breaking'], ['live', 'LIVE NOW (livestream)'], ['update', 'Update']];
function breakingState(b, now = new Date()) {
  if (!b.active) return { k: 'inactive', label: 'Not showing' };
  if (b.start && new Date(b.start) > now) return { k: 'scheduled', label: 'Scheduled' };
  if (b.end && new Date(b.end) <= now) return { k: 'ended', label: 'Expired' };
  return { k: 'live', label: 'Live on the site' };
}
R.breaking = el => {
  const S = st(); const b = clone(S.breaking);
  const hist = S.activity.filter(x => x.type === 'breaking').slice(0, 8);
  const paint = () => {
    const bs = breakingState(b);
    el.innerHTML = `${head('Breaking News', 'A banner across the top of every page. Use it for breaking stories and livestreams; it switches itself off at the end time.')}
    <div class="ed ed--even">
      <div class="ed__main">
        <section class="card card--pub"><header class="card__h"><h2>Status</h2>${chip(bs.k, bs.label)}</header>
          <p class="brk-status" data-bs>${statusLine(b)}</p>
        </section>
        <form class="card" data-form novalidate>
          ${F.select('priority', 'Label', b.priority || 'breaking', PRIOS, { hint: '“LIVE NOW” adds a pulsing dot and a Watch the livestream button.' })}
          ${F.text('headline', 'Headline', b.headline, { req: true, max: 120, ph: 'Iran launches missiles toward northern Israel' })}
          ${F.text('link', 'Links to', b.link, { ph: 'article.html?a=… or https://cbn.com/news/…', hint: 'A report on this site, or a CBN News page.' })}
          ${F.text('livestream', 'Livestream link', b.livestream, { ph: 'https://www.youtube.com/@JerusalemDateline/live' })}
          <div class="grid2">${F.zone('start', 'Show from', b.start)}${F.zone('end', 'Switch off at', b.end)}</div>
          <p class="row">${btn('1 hour', { cls: 'b--sm b--ghost', attrs: 'data-dur="1"' })}${btn('3 hours', { cls: 'b--sm b--ghost', attrs: 'data-dur="3"' })}${btn('12 hours', { cls: 'b--sm b--ghost', attrs: 'data-dur="12"' })}${btn('24 hours', { cls: 'b--sm b--ghost', attrs: 'data-dur="24"' })}<span class="muted">Quick end times, counted from now</span></p>
          <div class="pubbtns">${btn(bs.k === 'live' ? 'Update banner' : 'Go live now', { icon: 'alert', cls: 'b--gold', attrs: 'data-act="now"' })}${btn('Schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="schedule"' })}${b.active ? btn('Take it down', { icon: 'close', cls: 'b--danger-ghost', attrs: 'data-act="off"' }) : ''}</div>
        </form>
      </div>
      <aside class="ed__side">
        <section class="card"><header class="card__h"><h2>Preview</h2></header><div class="brkprev" data-prev></div><p class="f__h">How the banner sits above the site header.</p></section>
        <section class="card"><header class="card__h"><h2>Recent banners</h2></header>${hist.length ? `<ul class="act act--s">${hist.map(actRow).join('')}</ul>` : '<p class="muted">No banners yet.</p>'}</section>
      </aside>
    </div>`;
    const form = $('[data-form]', el); bindForm(form);
    const prev = () => { const f = readForm(form); const p = f.priority; $('[data-prev]', el).innerHTML = `<div class="bp bp--${esc(p)}"><span class="bp__tag">${p === 'live' ? '<i></i>Live now' : p === 'update' ? 'Update' : 'Breaking'}</span><span class="bp__t">${esc(f.headline || 'Your headline appears here')}</span>${f.livestream ? `<span class="bp__l">${ic('play')}Watch the livestream</span>` : ''}</div><div class="bp__hdr"><img src="brand/jd-logo-reverse-800.png" alt="" width="800" height="251"><span></span><span></span><span></span></div>`; };
    form.addEventListener('input', prev); prev();
    $$('[data-dur]', el).forEach(x => x.addEventListener('click', () => { const s = zoneIn($('[name=start]', form).value); const base = s && new Date(s) > new Date() ? new Date(s) : new Date(); const e = new Date(base.getTime() + x.dataset.dur * 36e5); $('[name=end]', form).value = JD.toZoneInput(e, ZJ); form.dispatchEvent(new Event('input', { bubbles: true })); }));
    $$('[data-act]', el).forEach(x => x.addEventListener('click', async () => {
      const f = readForm(form), act = x.dataset.act;
      if (act === 'off') { if (!(await ask('Take the banner down?', '<p>It disappears from every page right away.</p>', 'Take it down'))) return; save(S2 => { S2.breaking.active = false; }, { action: 'took down the breaking banner', type: 'breaking', title: b.headline }); toast('Banner removed from the site'); return rerender(); }
      if (!f.headline.trim()) { toast('Add a headline.', 'warn'); return; }
      if (f.end && new Date(f.end) <= new Date()) { toast('The switch-off time is in the past.', 'warn'); return; }
      if (f.link && !/^(https?:\/\/|[a-z0-9-]+\.html)/.test(f.link)) { toast('The link must start with https:// or point to a page on this site.', 'warn'); return; }
      const n = { active: true, priority: f.priority, headline: f.headline.trim(), link: f.link.trim(), livestream: f.livestream.trim(), start: act === 'now' ? (f.start && new Date(f.start) < new Date() ? f.start : '') : f.start, end: f.end };
      if (act === 'schedule' && (!n.start || new Date(n.start) <= new Date())) { toast('Choose a future “Show from” time to schedule.', 'warn'); return; }
      if (f.end && n.start && new Date(f.end) <= new Date(n.start)) { toast('The switch-off time must be after the start.', 'warn'); return; }
      save(S2 => { S2.breaking = n; }, { action: act === 'now' ? 'posted breaking news' : 'scheduled breaking news', type: 'breaking', title: n.headline });
      toast(act === 'now' ? `Live on the site${n.end ? `, until ${esc(fJ(n.end))} Jerusalem` : ''}. <a href="index.html" target="_blank">Check it</a>` : `Scheduled for ${esc(fJ(n.start))} Jerusalem`);
      rerender();
    }));
    const t = setInterval(() => { const x = $('[data-bs]', el); if (x) x.innerHTML = statusLine(st().breaking); }, 15000); onLeave(() => clearInterval(t));
  };
  paint();
};
function statusLine(b) {
  const bs = breakingState(b);
  if (bs.k === 'inactive') return 'No banner is showing. Fill in the form to post one.';
  if (bs.k === 'scheduled') return `Appears ${esc(ago(b.start))}: ${esc(fJ(b.start))} Jerusalem, ${esc(fN(b.start))} New York.${b.end ? ` Switches off ${esc(fJ(b.end))} Jerusalem.` : ''}`;
  if (bs.k === 'ended') return `Expired ${esc(ago(b.end))}, at ${esc(fJ(b.end))} Jerusalem. It no longer shows on the site.`;
  return `Showing on every page now.${b.end ? ` Switches off ${esc(ago(b.end))}: ${esc(fJ(b.end))} Jerusalem, ${esc(fN(b.end))} New York.` : ' No end time: take it down by hand.'}`;
}

/* ---------- Broadcast schedule ---------- */
const SCHED_TYPES = ['Recording', 'Air', 'Livestream', 'Field shoot', 'Interview'];
const SCHED_STATUS = ['Planned', 'Confirmed', 'In edit', 'Aired', 'Cancelled'];
function dstChanges(days = 200) { // finds the next clock changes in both zones by scanning hour by hour around offset changes
  const out = []; const start = Date.now();
  [ZJ, ZN].forEach(z => {
    let prev = JD.zoneOffset(new Date(start), z);
    for (let t = start; t < start + days * 864e5; t += 864e5) {
      const o = JD.zoneOffset(new Date(t), z);
      if (o !== prev) { let lo = t - 864e5, hi = t; while (hi - lo > 6e4) { const mid = (lo + hi) / 2; if (JD.zoneOffset(new Date(mid), z) === prev) lo = mid; else hi = mid; } out.push({ z, at: new Date(hi), from: prev, to: o }); prev = o; }
    }
  });
  return out.sort((a, b) => a.at - b.at);
}
const gapH = d => (JD.zoneOffset(d, ZJ) - JD.zoneOffset(d, ZN)) / 60;
R.schedule = (el, args) => {
  const S = st(), now = new Date();
  const list = S.schedule.slice().sort((a, b) => a.at.localeCompare(b.at));
  const showPast = args[0] === 'past';
  const rows = list.filter(x => showPast || new Date(x.at) >= new Date(now - 36e5 * 24));
  const byDay = rows.reduce((o, x) => { const d = jDate(new Date(x.at)); (o[d] = o[d] || []).push(x); return o; }, {});
  const ch = dstChanges();
  el.innerHTML = `${head('Broadcast Schedule', 'Recordings, broadcasts and livestreams. Times are entered in Jerusalem and shown for the New York team too; each entry is converted for its own date, so daylight-saving changes are always right.', can('schedule') ? btn('Add to schedule', { icon: 'plus', cls: 'b--pri', attrs: 'data-add' }) : '')}
  <section class="zones">
    <div><p>Jerusalem</p><b>${esc(JD.tz(now, ZJ, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }))}</b><small>${esc(JD.tz(now, ZJ, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${off(now, ZJ)}</small></div>
    <div><p>New York</p><b>${esc(JD.tz(now, ZN, { hour: 'numeric', minute: '2-digit' }))}</b><small>${esc(JD.tz(now, ZN, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${off(now, ZN)}</small></div>
    <div class="zones__gap"><p>Difference today</p><b>${gapH(now)} hours</b><small>Jerusalem is ahead of New York</small></div>
    <div class="zones__dst"><p>Coming clock changes</p>${ch.slice(0, 3).map(c => `<small>${c.z === ZJ ? 'Israel' : 'United States'}: ${esc(c.at.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: c.z }))}, ${c.to > c.from ? 'clocks go forward' : 'clocks go back'}. Gap becomes ${gapH(new Date(c.at.getTime() + 6e4))} h.</small>`).join('') || '<small>None in the next six months.</small>'}</div>
  </section>
  <div class="tools"><a class="tab${showPast ? '' : ' is-on'}" href="#/schedule">Upcoming</a><a class="tab${showPast ? ' is-on' : ''}" href="#/schedule/past">Everything</a></div>
  <div class="sched">${Object.keys(byDay).map(d => `<section class="sched__day"><h2>${esc(new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }))}${d === jDate() ? ' <span class="today">Today</span>' : ''}</h2>
    <table class="tbl"><thead><tr><th scope="col">Jerusalem</th><th scope="col">New York</th><th scope="col">What</th><th scope="col">People</th><th scope="col">Status</th><th scope="col"><span class="sr">Edit</span></th></tr></thead><tbody>${byDay[d].map(x => `<tr${args[0] === x.id ? ' class="is-hl"' : ''}><td class="tm"><b>${esc(JD.tz(new Date(x.at), ZJ, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }))}</b></td><td class="tm">${esc(JD.tz(new Date(x.at), ZN, { hour: 'numeric', minute: '2-digit' }))}${jDate(new Date(x.at)) !== JD.toZoneInput(new Date(x.at), ZN).slice(0, 10) ? `<small>${esc(JD.tz(new Date(x.at), ZN, { weekday: 'short' }))}</small>` : ''}</td><td><span class="stype stype--${esc(x.type.toLowerCase().replace(/\s+/g, '-'))}">${esc(x.type)}</span> <b>${esc(x.title)}</b>${x.notes ? `<small>${esc(x.notes)}</small>` : ''}${x.livestream ? `<small>${ic('radio', 'i--inline')} <a href="${esc(x.livestream)}" target="_blank" rel="noopener">Livestream link</a></small>` : ''}${x.episode ? `<small>${ic('video', 'i--inline')} <a href="#/episodes/edit/${encodeURIComponent(x.episode)}">Linked episode</a></small>` : ''}</td><td><small>Reporter: ${esc(x.reporter || '–')}<br>Producer: ${esc(x.producer || '–')}</small></td><td>${chip(x.status)}</td><td>${can('schedule') ? `<button type="button" class="ib" data-edit="${esc(x.id)}" aria-label="Edit ${esc(x.title)}">${ic('edit')}</button>` : ''}</td></tr>`).join('')}</tbody></table></section>`).join('') || '<p class="empty-s">Nothing on the schedule.</p>'}</div>
  ${note('Entries marked “Demo entry” are illustrations for the concept, not the bureau’s real plans. Production reads and writes the newsroom’s own planning calendar.')}`;
  const add = $('[data-add]', el); if (add) add.addEventListener('click', () => schedEditor(null));
  $$('[data-edit]', el).forEach(b => b.addEventListener('click', () => schedEditor(b.dataset.edit)));
  if (args[0] && S.schedule.find(x => x.id === args[0])) { const r = $('.is-hl', el); if (r) setTimeout(() => r.scrollIntoView({ block: 'center' }), 50); }
};
function schedEditor(id) {
  const S = st(); const x = id ? clone(S.schedule.find(s => s.id === id)) : { id: uid('s'), type: 'Recording', title: '', at: zoneIn(jDate() + 'T10:00'), producer: '', reporter: 'Chris Mitchell', status: 'Planned', notes: '', livestream: '', links: { youtube: '', cbn: '' }, episode: '' };
  const people = S.team.map(m => [m.name, m.name]);
  modal({
    title: id ? 'Edit schedule entry' : 'Add to the schedule', size: 'wide',
    body: `<div class="grid2">${F.select('type', 'Type', x.type, SCHED_TYPES)}${F.select('status', 'Status', x.status, SCHED_STATUS)}</div>
      ${F.text('title', 'Title', x.title, { req: true, ph: 'Studio record: Friday edition' })}
      ${F.zone('at', 'Date and time', x.at)}
      <div class="grid2">${F.select('reporter', 'Reporter or host', x.reporter, [['', 'None'], ...people])}${F.select('producer', 'Producer', x.producer, [['', 'None'], ...people])}</div>
      <div class="grid2">${F.text('livestream', 'Livestream link', x.livestream, { ph: 'https://www.youtube.com/…/live' })}${F.select('episode', 'Linked episode', x.episode, [['', 'None'], ...V.episodes(S, { all: true }).map(e => [e.slug, `${V.date(e.date, { short: true })}: ${e.title}`])])}</div>
      <div class="grid2">${F.text('yt', 'YouTube link', x.links && x.links.youtube)}${F.text('cbn', 'CBN.com link', x.links && x.links.cbn)}</div>
      ${F.area('notes', 'Notes', x.notes, { rows: 3 })}`,
    foot: `${id ? '<button class="b b--danger-ghost" value="delete" formnovalidate>Delete</button><span class="grow"></span>' : ''}<button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b b--pri" value="ok">${id ? 'Save' : 'Add'}</button>`,
    onMount: d => bindForm(d),
    onClose: async (v, d) => {
      if (v === 'delete') { if (await ask('Delete this entry?', `<p>${esc(x.title)}</p>`, 'Delete', true)) { save(S2 => { S2.schedule = S2.schedule.filter(s => s.id !== x.id); }, { action: 'removed from the schedule', type: 'schedule', title: x.title }); toast('Removed'); rerender(); } return; }
      if (v !== 'ok') return;
      const f = readForm($('form', d));
      if (!f.title.trim() || !f.at) { toast('Add a title and a time.', 'warn'); return; }
      const n = { ...x, type: f.type, status: f.status, title: f.title.trim(), at: f.at, reporter: f.reporter, producer: f.producer, livestream: f.livestream.trim(), episode: f.episode, links: { youtube: f.yt.trim(), cbn: f.cbn.trim() }, notes: f.notes.trim() };
      save(S2 => { const i = S2.schedule.findIndex(s => s.id === n.id); if (i > -1) S2.schedule[i] = n; else S2.schedule.push(n); }, { action: id ? 'updated the schedule' : 'added to the schedule', type: 'schedule', title: `${n.title}, ${fJ(n.at)} Jerusalem`, href: `#/schedule/${n.id}` });
      toast(`Saved: ${esc(fJ(n.at))} Jerusalem is ${esc(fN(n.at))} in New York`); go(`#/schedule/${n.id}`);
    },
  });
}

/* ---- 50-home.js ---- */
/* ---------- Homepage editor: split screen with live preview ---------- */
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => { a[k] = a[k] || {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
const LINKS = [['latest', 'The latest episode'], ['watch.html', 'Watch (episode library)'], ['walk.html', 'Walk Through Scripture'], ['news.html', 'News'], ['faith.html', 'Biblical Perspective'], ['pray.html', 'Pray for Jerusalem'], ['give.html', 'Support the ministry'], ['newsletter.html', 'The Dateline Dispatch']];

R.homepage = el => {
  const S = st();
  let cfg = clone(S.home.draft);
  cfg.sections = cfg.sections && cfg.sections.length ? cfg.sections : V.HOME_SECTIONS.map(([id]) => ({ id, on: true }));
  V.HOME_SECTIONS.forEach(([id]) => { if (!cfg.sections.find(s => s.id === id)) cfg.sections.push({ id, on: false }); });
  const secName = id => (V.HOME_SECTIONS.find(x => x[0] === id) || [id, id])[1];
  const arts = V.articles(S), eps = V.episodes(S);
  const differs = () => JSON.stringify(strip(cfg)) !== JSON.stringify(st().home.live);
  const imgList = (key, max) => `<ul class="imgl" data-imgl="${key}">${(getPath(cfg, key) || []).map((id, i, a) => `<li>${thumb(id, { cls: 'th--16x9' })}<span class="imgl__b"><button type="button" class="ib" data-mv="-1" data-i="${i}" aria-label="Move earlier"${i === 0 ? ' disabled' : ''}>${ic('chev-l')}</button><button type="button" class="ib" data-mv="1" data-i="${i}" aria-label="Move later"${i === a.length - 1 ? ' disabled' : ''}>${ic('chev-r')}</button><button type="button" class="ib ib--danger" data-rm="${i}" aria-label="Remove">${ic('close')}</button></span></li>`).join('')}${(getPath(cfg, key) || []).length < max ? `<li><button type="button" class="imgl__add" data-add>${ic('plus')}<span>Add image</span></button></li>` : ''}</ul>`;
  el.innerHTML = `${head('Homepage Editor', 'Edit the homepage on the left and watch the draft update on the right. Publish when it is ready; every published version is kept so you can go back.')}
  <div class="hpbar"><span data-hpstate></span><span class="grow"></span>${btn('Versions', { icon: 'history', cls: 'b--ghost', attrs: 'data-versions' })}${btn('Discard changes', { icon: 'undo', cls: 'b--ghost', attrs: 'data-discard' })}${btn('Save draft', { cls: 'b--ghost', attrs: 'data-save' })}<a class="b b--ghost" href="index.html?preview=home-draft" target="_blank" rel="noopener">${ic('eye')}<span>Preview</span></a>${btn('Publish', { icon: 'send', cls: 'b--gold', attrs: 'data-publish' })}</div>
  <div class="hp">
    <form class="hp__ctl" data-form novalidate>
      <details open><summary>Hero</summary>
        ${F.area('hero.headline', 'Headline', cfg.hero.headline, { rows: 2, max: 60 })}
        ${F.area('hero.sub', 'Supporting text', cfg.hero.sub, { rows: 3, max: 180 })}
        <div class="grid2">${F.text('hero.primary.label', 'First button', cfg.hero.primary.label)}${F.select('hero.primary.href', 'Goes to', cfg.hero.primary.href, LINKS)}</div>
        <div class="grid2">${F.text('hero.secondary.label', 'Second button', cfg.hero.secondary.label)}${F.select('hero.secondary.href', 'Goes to', cfg.hero.secondary.href, LINKS)}</div>
        <div class="f"><span class="f__l">Background images</span><small class="f__h">They cross-fade every seven seconds, in this order. Visitors who prefer reduced motion see only the first.</small>${imgList('hero.images', 6)}</div>
        <div class="grid2">${F.text('hero.lowerThird.place', 'Lower third: place', cfg.hero.lowerThird.place)}${F.text('hero.lowerThird.coord', 'Lower third: coordinates', cfg.hero.lowerThird.coord)}</div>
      </details>
      <details><summary>Sections and order</summary>
        <p class="f__h">Drag to reorder, or use the arrows. Hidden sections stay in the list so you can bring them back.</p>
        <ol class="secl" data-secl>${cfg.sections.map((s, i) => `<li draggable="true" data-sec="${s.id}"><span class="secl__g" aria-hidden="true">${ic('grip')}</span><label class="ck"><input type="checkbox" data-on="${s.id}"${s.on ? ' checked' : ''}><span>${esc(secName(s.id))}</span></label><span class="secl__b"><button type="button" class="ib" data-up="${i}" aria-label="Move ${esc(secName(s.id))} up"${i === 0 ? ' disabled' : ''}>${ic('chev-u')}</button><button type="button" class="ib" data-down="${i}" aria-label="Move ${esc(secName(s.id))} down"${i === cfg.sections.length - 1 ? ' disabled' : ''}>${ic('chev-d')}</button></span></li>`).join('')}</ol>
      </details>
      <details><summary>Latest broadcast</summary>
        ${F.select('featuredEpisode', 'Episode to feature', cfg.featuredEpisode || 'auto', [['auto', 'Automatic: the featured episode, or the newest'], ...eps.map(e => [e.slug, `${V.date(e.date, { short: true })}: ${e.title}`])])}
      </details>
      <details><summary>News from Jerusalem</summary>
        <p class="f__h">Pin up to three reports to the top. The rest of the section fills with the newest reports.</p>
        ${[0, 1, 2].map(i => F.select('pinned.' + i, `Pinned report ${i + 1}`, (cfg.pinned || [])[i] || '', [['', 'None'], ...arts.map(a => [a.slug, `${V.date(a.publishAt || a.date, { short: true })}: ${a.title}`])])).join('')}
      </details>
      <details><summary>Walk Through Scripture</summary>
        ${[0, 1, 2, 3].map(i => F.select('featuredPlaces.' + i, `Place ${i + 1}`, (cfg.featuredPlaces || [])[i] || '', S.places.map(p => [p.id, `${p.name} (${p.region})`]))).join('')}
      </details>
      <details><summary>Scripture of the week</summary>
        ${F.select('scriptureRef', 'Verse', cfg.scriptureRef || 'auto', [['auto', `Automatic: this week’s Scripture (${V.weekScripture(S).ref})`], ...Object.keys(S.scriptureText).concat(Object.keys((S.scripture && S.scripture.custom) || {})).filter((x, i, a) => a.indexOf(x) === i).sort().map(r => [r, r])])}
        <div class="f"><span class="f__l">Background image</span>${imgList('scriptureImgList', 1)}</div>
      </details>
      <details><summary>Through the Streets of Jerusalem</summary>
        <div class="f"><span class="f__l">Photo mosaic</span><small class="f__h">Six photos. The first one is shown largest.</small>${imgList('streets', 6)}</div>
      </details>
      <details><summary>Announcement bar</summary>
        ${F.check('announcement.on', 'Show an announcement bar under the header', cfg.announcement && cfg.announcement.on)}
        ${F.text('announcement.text', 'Text', cfg.announcement && cfg.announcement.text, { max: 120, ph: 'Watch our Christmas special from Bethlehem this Friday.' })}
        <div class="grid2">${F.text('announcement.linkText', 'Link text', cfg.announcement && cfg.announcement.linkText, { ph: 'Learn more' })}${F.text('announcement.link', 'Link', cfg.announcement && cfg.announcement.link, { ph: 'watch.html' })}</div>
      </details>
      <details><summary>Dispatch and giving</summary>
        ${F.text('newsletter.headline', 'Newsletter heading', cfg.newsletter.headline)}
        ${F.area('newsletter.text', 'Newsletter text', cfg.newsletter.text, { rows: 3 })}
        ${F.text('donation.headline', 'Giving heading', cfg.donation.headline)}
        ${F.area('donation.text', 'Giving text', cfg.donation.text, { rows: 3 })}
      </details>
    </form>
    <section class="hp__pv" aria-label="Draft preview"><div class="pv__bar"><div class="seg" role="group" aria-label="Device"><button type="button" class="is-on" data-w="1280">${ic('monitor')}<span>Desktop</span></button><button type="button" data-w="390">${ic('phone')}<span>Mobile</span></button></div><span class="muted" data-pvstate>Draft preview</span></div><div class="pv__stage"><div class="pv__dev"><iframe src="index.html?preview=home-draft&embed=1" title="Homepage draft preview"></iframe></div></div></section>
  </div>`;
  cfg.scriptureImgList = [cfg.scriptureImg || 'c-olives-view'];
  const form = $('[data-form]', el);
  bindForm(form);
  const state = () => { $('[data-hpstate]', el).innerHTML = differs() ? `${chip('draft', 'Unpublished changes')} <span class="muted">Draft saved in this browser</span>` : `${chip('published', 'Matches the live homepage')}`; };
  const strip = c => { const o = clone(c); o.scriptureImg = (o.scriptureImgList || [])[0] || ''; delete o.scriptureImgList; o.pinned = (o.pinned || []).filter(Boolean); return o; };
  let tS;
  const persist = log => { const out = strip(cfg); save(S2 => { S2.home.draft = out; }, log); state(); $('[data-pvstate]', el).textContent = 'Draft preview · updated ' + fJ(nowIso(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }); };
  const changed = () => { clearTimeout(tS); tS = setTimeout(() => persist(), 500); };
  form.addEventListener('input', e => { const n = e.target.name; if (!n || e.target.dataset.on) return; let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (/^(pinned|featuredPlaces)\.\d$/.test(n)) { const [k, i] = n.split('.'); cfg[k] = cfg[k] || []; cfg[k][+i] = v; } else setPath(cfg, n, v); changed(); });
  // image lists
  form.addEventListener('click', async e => {
    const box = e.target.closest('[data-imgl]'); if (!box) return;
    const key = box.dataset.imgl; const list = getPath(cfg, key) || []; setPath(cfg, key, list);
    if (e.target.closest('[data-add]')) { const id = await pickMedia({ title: 'Choose an image' }); if (!id) return; if (key === 'scriptureImgList') list.splice(0, 1, id); else list.push(id); }
    else if (e.target.closest('[data-rm]')) list.splice(+e.target.closest('[data-rm]').dataset.rm, 1);
    else if (e.target.closest('[data-mv]')) { const b = e.target.closest('[data-mv]'), i = +b.dataset.i, j = i + +b.dataset.mv; [list[i], list[j]] = [list[j], list[i]]; }
    else return;
    box.outerHTML = imgList(key, key === 'scriptureImgList' ? 1 : 6); JD.media.hydrate(form); changed();
  });
  // section order
  const secl = $('[data-secl]', form);
  const redrawSecs = () => { secl.innerHTML = cfg.sections.map((s, i) => `<li draggable="true" data-sec="${s.id}"><span class="secl__g" aria-hidden="true">${ic('grip')}</span><label class="ck"><input type="checkbox" data-on="${s.id}"${s.on ? ' checked' : ''}><span>${esc(secName(s.id))}</span></label><span class="secl__b"><button type="button" class="ib" data-up="${i}" aria-label="Move ${esc(secName(s.id))} up"${i === 0 ? ' disabled' : ''}>${ic('chev-u')}</button><button type="button" class="ib" data-down="${i}" aria-label="Move ${esc(secName(s.id))} down"${i === cfg.sections.length - 1 ? ' disabled' : ''}>${ic('chev-d')}</button></span></li>`).join(''); changed(); };
  secl.addEventListener('change', e => { const id = e.target.dataset.on; if (id) { cfg.sections.find(s => s.id === id).on = e.target.checked; changed(); } });
  secl.addEventListener('click', e => { const u = e.target.closest('[data-up]'), d = e.target.closest('[data-down]'); if (!u && !d) return; const i = +(u || d).dataset[u ? 'up' : 'down'], j = u ? i - 1 : i + 1; [cfg.sections[i], cfg.sections[j]] = [cfg.sections[j], cfg.sections[i]]; redrawSecs(); const b = secl.querySelector(`[data-${u ? 'up' : 'down'}="${j}"]`); (b && !b.disabled ? b : secl.querySelector(`[data-sec="${cfg.sections[j].id}"] input`)).focus(); });
  let dragId = null;
  secl.addEventListener('dragstart', e => { const li = e.target.closest('[data-sec]'); dragId = li && li.dataset.sec; if (li) { li.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); } });
  secl.addEventListener('dragend', () => { $$('.is-dragging, .is-over', secl).forEach(x => x.classList.remove('is-dragging', 'is-over')); });
  secl.addEventListener('dragover', e => { const li = e.target.closest('[data-sec]'); if (!li || !dragId) return; e.preventDefault(); $$('.is-over', secl).forEach(x => x.classList.remove('is-over')); li.classList.add('is-over'); });
  secl.addEventListener('drop', e => { const li = e.target.closest('[data-sec]'); if (!li || !dragId) return; e.preventDefault(); const from = cfg.sections.findIndex(s => s.id === dragId), to = cfg.sections.findIndex(s => s.id === li.dataset.sec); const [m] = cfg.sections.splice(from, 1); cfg.sections.splice(to, 0, m); dragId = null; redrawSecs(); });
  // preview device
  const stage = $('.pv__stage', el), dev = $('.pv__dev', el), fr = $('iframe', el); let w = 1280;
  const fit = () => { const sw = stage.clientWidth - 20, sh = stage.clientHeight - 20; const k = Math.min(1, sw / w); fr.style.width = w + 'px'; fr.style.height = (sh / k) + 'px'; fr.style.transform = `scale(${k})`; dev.style.width = (w * k) + 'px'; dev.style.height = sh + 'px'; dev.classList.toggle('pv__dev--m', w < 800); };
  $$('[data-w]', el).forEach(b => b.addEventListener('click', () => { w = +b.dataset.w; $$('[data-w]', el).forEach(x => x.classList.toggle('is-on', x === b)); fit(); }));
  const ro = new ResizeObserver(fit); ro.observe(stage); onLeave(() => ro.disconnect()); fit();
  // actions
  $('[data-save]', el).addEventListener('click', () => { clearTimeout(tS); persist({ action: 'saved a homepage draft', type: 'homepage', title: cfg.hero.headline }); toast('Draft saved. It is not on the live homepage until you publish.'); });
  $('[data-publish]', el).addEventListener('click', async () => {
    clearTimeout(tS); persist();
    if (!differs() && !(await ask('Publish anyway?', '<p>The draft already matches the live homepage.</p>', 'Publish'))) return;
    if (differs() && !(await ask('Publish the homepage?', '<p>Visitors will see these changes right away. The current homepage is kept in Versions so you can restore it.</p>', 'Publish'))) return;
    save(S2 => { const out = clone(S2.home.draft); S2.home.live = out; S2.home.versions = [{ id: uid('hv'), at: nowIso(), by: me().name, cfg: clone(out) }, ...(S2.home.versions || [])].slice(0, 15); }, { action: 'published the homepage', type: 'homepage', title: cfg.hero.headline, href: '#/homepage' });
    toast('Homepage published. <a href="index.html" target="_blank">Open it</a>'); state();
  });
  $('[data-discard]', el).addEventListener('click', async () => { if (!differs()) { toast('There are no unpublished changes.'); return; } if (await ask('Discard the draft?', '<p>The editor goes back to what is on the live homepage now.</p>', 'Discard changes', true)) { save(S2 => { S2.home.draft = clone(S2.home.live); }); rerender(); } });
  $('[data-versions]', el).addEventListener('click', () => {
    const vs = st().home.versions || [];
    modal({ title: 'Published versions', size: 'wide', body: `<p class="muted">Each time the homepage is published, that version is kept here. Restoring copies it into the draft so you can check it before publishing again.</p><ul class="vers">${vs.map((v, i) => `<li><div><b>${esc(fJ(v.at))} Jerusalem</b>${i === 0 ? ' ' + chip('published', 'Live now') : ''}<small>${esc(v.by)} · “${esc(v.cfg.hero.headline)}” · ${v.cfg.hero.images.length} hero images · ${(v.cfg.sections || []).filter(s => s.on).length} sections</small></div>${btn('Restore to draft', { cls: 'b--sm b--ghost', attrs: `data-restore="${i}"` })}</li>`).join('')}</ul>`, onMount: d => $$('[data-restore]', d).forEach(b => b.addEventListener('click', () => { const v = vs[+b.dataset.restore]; save(S2 => { S2.home.draft = clone(v.cfg); }, { action: 'restored a homepage version to the draft', type: 'homepage', title: fJ(v.at) }); d.close(); toast('Version restored to the draft. Publish to make it live.'); rerender(); })) });
  });
  state();
  const t = setInterval(() => { if (!document.contains(el)) clearInterval(t); }, 5000); onLeave(() => { clearInterval(t); clearTimeout(tS); });
};

/* ---- 60-places.js ---- */
/* ---------- Biblical locations: places, map editor, journeys ---------- */
const KINDS = [['city', 'Town or city'], ['church', 'Church or shrine'], ['water', 'Lake, river or pool'], ['mount', 'Mountain'], ['garden', 'Garden'], ['route', 'Route'], ['tomb', 'Tomb'], ['ruin', 'Archaeological site'], ['port', 'Port']];
const REGIONS = ['Galilee', 'Samaria', 'Judea', 'Jerusalem', 'Jordan Valley', 'Coast'];
const unproj = (S, x, y) => { const p = S.map.proj; return [x / (p.c * p.k) + p.lon0, p.lat1 - y / p.k]; };
const fitBox = (pts, minW) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; const w = Math.max(minW, (x1 - x0) * 1.5), h = Math.max(minW * 1.2, (y1 - y0) * 1.5); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return [cx - w / 2, cy - h / 2, w, h]; };
const vbOf = v => [v[0], v[1], v[2] - v[0], v[3] - v[1]];
function geoSvg(S, vb, inner, o = {}) {
  return `<svg class="amap${o.cls ? ' ' + o.cls : ''}" viewBox="${vb.map(n => n.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(o.label || 'Map')}"><defs><pattern id="pat-sea" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7c3.5-3 7 3 14 0" fill="none" stroke="currentColor" stroke-width="1"/></pattern></defs>${V.geo(S, { city: o.city })}${inner}</svg>`;
}

R.locations = (el, args) => {
  if (args[0] === 'journeys') return journeysEditor(el, args[1]);
  const S = st();
  const id = args[0] === 'place' ? args[1] : null;
  const list = S.places.slice().sort((a, b) => a.name.localeCompare(b.name));
  const tabs = `<div class="tabs"><a class="tab is-on" href="#/locations">Places <b>${S.places.length}</b></a><a class="tab" href="#/locations/journeys">Guided journeys <b>${S.journeys.length}</b></a><a class="tab tab--end" href="walk.html" target="_blank" rel="noopener">${ic('external')}Open the map</a></div>`;
  if (!id && args[0] !== 'new') {
    el.innerHTML = `${head('Biblical Locations', 'The places on the Walk Through Scripture map. Every place is labelled established, traditional, disputed or historically uncertain, so readers know what is known and what is tradition.', btn('Add a place', { icon: 'plus', cls: 'b--pri', attrs: 'data-new' }))}${tabs}
    <div class="locs">
      <div class="locs__map">${geoSvg(S, vbOf(S.map.views.holyland), S.places.map(p => { const [x, y] = V.proj(S, p.lon, p.lat); return `<a href="#/locations/place/${p.id}" class="amap__pin amap__pin--${esc(p.certainty)}${p.region === 'Jerusalem' ? ' amap__pin--jlm' : ''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="amap__sc" r="1"/><text class="amap__sc-t">${esc(p.name)}</text></a>`; }).join(''), { label: 'All places' })}</div>
      <div class="tblwrap"><table class="tbl tbl--list"><thead><tr><th scope="col" class="w-th"><span class="sr">Image</span></th><th scope="col">Place</th><th scope="col">Region</th><th scope="col">Label</th><th scope="col">Journeys</th></tr></thead><tbody>${list.map(p => `<tr data-href="#/locations/place/${p.id}"><td>${thumb(p.img, { cls: 'th--16x9' })}</td><td><a class="tbl__title" href="#/locations/place/${p.id}">${esc(p.name)}</a><small>${esc(p.alt || '')}</small></td><td>${esc(p.region)}</td><td>${V.certainty(S, p)}</td><td>${S.journeys.filter(j => j.stops.some(s => s.place === p.id)).length || '–'}</td></tr>`).join('')}</tbody></table></div>
    </div>`;
    $('[data-new]', el).addEventListener('click', () => go('#/locations/new'));
    const lm = $('.locs__map svg', el), sc = () => { const vb = lm.viewBox.baseVal; const k = Math.max(vb.width / lm.clientWidth, vb.height / lm.clientHeight); $$('.amap__sc', lm).forEach(c => { c.setAttribute('r', 5 * k); c.setAttribute('stroke-width', 1.6 * k); }); $$('.amap__sc-t', lm).forEach(t => { t.setAttribute('x', 8 * k); t.setAttribute('y', 4 * k); t.style.fontSize = (11 * k) + 'px'; }); };
    const ro = new ResizeObserver(sc); ro.observe(lm); onLeave(() => ro.disconnect());
    $('tbody', el).addEventListener('click', e => { const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a')) go(tr.dataset.href); });
    return;
  }
  placeEditor(el, id, tabs);
};

function placeEditor(el, id, tabs) {
  const S = st();
  const orig = id ? V.place(S, id) : null;
  if (id && !orig) { el.innerHTML = `${head('Place not found')}<p><a href="#/locations">Back to places</a></p>`; return; }
  let p = orig ? clone(orig) : { id: '', name: '', alt: '', region: 'Galilee', kind: 'city', lat: 32.79, lon: 35.5, certainty: 'traditional', certaintyNote: '', img: '', imgHist: '', summary: '', significance: '', scripture: [], history: '', modern: '', reflection: '', related: { episodes: [], articles: [] }, alternates: [] };
  let dirty = false;
  let view = orig && (p.region === 'Jerusalem') ? 'jerusalem' : 'fit';
  const viewBox = () => { if (view === 'fit') { const pts = [[p.lon, p.lat], ...(p.alternates || []).map(a => [a.lon, a.lat])].map(([lo, la]) => V.proj(S, lo, la)); return fitBox(pts, p.region === 'Jerusalem' ? 40 : 220); } return vbOf(S.map.views[view]); };
  const drawMap = () => {
    const vb = viewBox(), [x, y] = V.proj(S, p.lon, p.lat);
    const others = S.places.filter(o => o.id !== p.id).map(o => { const [ox, oy] = V.proj(S, o.lon, o.lat); return `<g class="amap__o" transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)})"><circle r="1" class="amap__sc"/><text class="amap__sc-t">${esc(o.name)}</text></g>`; }).join('');
    const alts = (p.alternates || []).map((a, i) => { const [ax, ay] = V.proj(S, a.lon, a.lat); return `<g class="amap__alt" data-drag="alt" data-i="${i}" transform="translate(${ax.toFixed(2)} ${ay.toFixed(2)})"><circle r="1" class="amap__sc"/><text class="amap__sc-t">${esc(a.name || 'Alternative site')}</text></g>`; }).join('');
    $('[data-map]', el).innerHTML = geoSvg(S, vb, `${others}${alts}<g class="amap__me" data-drag="me" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><circle r="1" class="amap__sc"/><text class="amap__sc-t">${esc(p.name || 'New place')}</text></g>`, { city: view === 'jerusalem' || (view === 'fit' && p.region === 'Jerusalem'), label: 'Position of ' + (p.name || 'the place') });
    scaleMarks();
  };
  const scaleMarks = () => { const svg = $('[data-map] svg', el); if (!svg) return; const vb = svg.viewBox.baseVal; const k = Math.max(vb.width / svg.clientWidth, vb.height / svg.clientHeight); $$('.amap__sc', svg).forEach(c => { const me = c.closest('.amap__me, .amap__alt'); c.setAttribute('r', (me ? 9 : 5) * k); c.setAttribute('stroke-width', 2 * k); }); $$('.amap__sc-t', svg).forEach(t => { t.setAttribute('x', 12 * k); t.setAttribute('y', 4 * k); t.style.fontSize = (13 * k) + 'px'; }); };
  const paint = () => {
    const c = S.certainty;
    el.innerHTML = `${head(orig ? esc(p.name) : 'New place', `<a href="#/locations">Biblical Locations</a> / ${orig ? esc(p.name) : 'New'}`, orig ? `<a class="b b--ghost" href="${esc(U.place(p))}" target="_blank" rel="noopener">${ic('external')}<span>View page</span></a><a class="b b--ghost" href="walk.html?place=${esc(p.id)}" target="_blank" rel="noopener">${ic('map')}<span>On the map</span></a>` : '')}${tabs}
    <form class="ed" data-form novalidate>
      <div class="ed__main">
        <section class="card"><header class="card__h"><h2>Position</h2><div class="seg seg--sm" role="group" aria-label="Map view">${[['fit', 'This place'], ['holyland', 'Whole land'], ['galilee', 'Galilee'], ['jerusalem', 'Jerusalem'], ['coast', 'Coast']].map(([k, l]) => `<button type="button" data-view="${k}"${view === k ? ' class="is-on"' : ''}>${l}</button>`).join('')}</div></header>
          <div class="mapedit" data-map></div>
          <p class="f__h">Drag the gold pin to move the place, or click anywhere on the map to drop it there. Hollow pins are alternative sites scholars propose.</p>
          <div class="grid3">${F.text('lat', 'Latitude', p.lat, { type: 'number', attrs: 'step="0.00001"' })}${F.text('lon', 'Longitude', p.lon, { type: 'number', attrs: 'step="0.00001"' })}<div class="f"><span class="f__l">Shown as</span><p class="mono" data-coord>${V.coord(p.lat, p.lon)}</p></div></div>
        </section>
        <section class="card">
          <div class="grid2">${F.text('name', 'Name', p.name, { req: true })}${F.text('alt', 'Other names', p.alt, { ph: 'Kfar Nahum' })}</div>
          <div class="grid3">${F.select('region', 'Region', p.region, REGIONS)}${F.select('kind', 'Map symbol', p.kind, KINDS)}${F.text('id', 'Web address', p.id, { hint: 'place-<span data-id-out>' + esc(p.id || 'new-place') + '</span>', attrs: orig ? 'readonly' : '' })}</div>
          ${F.area('summary', 'Summary', p.summary, { rows: 2, max: 200 })}
          ${F.area('significance', 'Why it matters', p.significance, { rows: 4 })}
          ${F.area('history', 'History', p.history, { rows: 4 })}
          ${F.area('modern', 'Today', p.modern, { rows: 3 })}
          ${F.area('reflection', 'Reflection (optional)', p.reflection, { rows: 3, hint: 'Devotional text. Seed reflections are marked “Concept draft” on the site for the bureau to replace.' })}
        </section>
        <section class="card"><header class="card__h"><h2>Alternative sites</h2>${btn('Add alternative', { icon: 'plus', cls: 'b--sm b--ghost', attrs: 'data-alt-add' })}</header>
          ${(p.alternates || []).length ? (p.alternates || []).map((a, i) => `<div class="grid4 alt" data-alt="${i}">${F.text('an' + i, 'Name', a.name)}${F.text('ala' + i, 'Latitude', a.lat, { type: 'number', attrs: 'step="0.00001"' })}${F.text('alo' + i, 'Longitude', a.lon, { type: 'number', attrs: 'step="0.00001"' })}<button type="button" class="ib ib--danger" data-alt-rm="${i}" aria-label="Remove ${esc(a.name)}">${ic('trash')}</button></div>`).join('') : '<p class="muted">None. Add one when scholars propose another location for the same event; set the label to “Disputed site”.</p>'}
        </section>
      </div>
      <aside class="ed__side">
        <section class="card card--pub"><header class="card__h"><h2>Certainty</h2></header>
          <fieldset class="certpick">${Object.entries(c).map(([k, v]) => `<label class="certopt"><input type="radio" name="certainty" value="${k}"${p.certainty === k ? ' checked' : ''}><span>${V.certainty(S, { certainty: k }, { title: true })}<small>${esc(v.note)}</small></span></label>`).join('')}</fieldset>
          ${F.area('certaintyNote', 'Note for this place', p.certaintyNote, { rows: 4, hint: 'Explain what is known. Shown on the place page and the map panel.' })}
          <div class="pubbtns">${btn('Save place', { icon: 'check', cls: 'b--pri', attrs: 'data-save' })}${btn('Preview', { icon: 'eye', cls: 'b--ghost', attrs: 'data-prev' })}</div>
          <p class="autos" data-autos></p>
        </section>
        <section class="card"><header class="card__h"><h2>Images</h2></header>
          <div class="f"><span class="f__l">Main photo</span><div data-img="img">${thumb(p.img, { cls: 'th--16x9' })}</div><p class="row">${btn('Choose', { cls: 'b--sm b--ghost', attrs: 'data-pickimg="img"' })}</p></div>
          <div class="f"><span class="f__l">Historical photograph</span><div data-img="imgHist">${thumb(p.imgHist, { cls: 'th--16x9' })}</div><p class="row">${btn('Choose', { cls: 'b--sm b--ghost', attrs: 'data-pickimg="imgHist"' })}${p.imgHist ? btn('Remove', { cls: 'b--sm b--ghost', attrs: 'data-unimg="imgHist"' }) : ''}</p></div>
        </section>
        <section class="card"><header class="card__h"><h2>Scripture and reporting</h2></header>
          ${F.text('scripture', 'Scripture references', (p.scripture || []).join(', '))}
          ${F.select('relEp', 'Related episodes', '', V.episodes(S).map(e => [e.youtube || e.slug, `${V.date(e.date, { short: true })}: ${e.title}`]), { attrs: 'multiple size="5"', hint: 'Hold Ctrl or ⌘ to choose several.' })}
          ${F.select('relArt', 'Related reports', '', V.articles(S).map(a => [a.slug, a.title]), { attrs: 'multiple size="5"' })}
        </section>
        ${orig ? `<section class="card card--danger"><p class="row">${btn('Delete place', { icon: 'trash', cls: 'b--danger-ghost b--sm', attrs: 'data-del', disabled: !can('users') && !can('content.publish') })}</p><p class="f__h">Places used in a guided journey can’t be deleted until they are removed from it.</p></section>` : ''}
      </aside>
    </form>`;
    const form = $('[data-form]', el);
    $$('[name=relEp] option', form).forEach(o => { o.selected = (p.related.episodes || []).includes(o.value); });
    $$('[name=relArt] option', form).forEach(o => { o.selected = (p.related.articles || []).includes(o.value); });
    bindForm(form); drawMap(); bind();
  };
  const collect = () => {
    const f = readForm($('[data-form]', el));
    return { ...p, name: f.name.trim(), alt: f.alt.trim(), region: f.region, kind: f.kind, id: orig ? p.id : V.slug(f.id || f.name), lat: +(+f.lat).toFixed(5), lon: +(+f.lon).toFixed(5), certainty: f.certainty, certaintyNote: f.certaintyNote.trim(), summary: f.summary.trim(), significance: f.significance.trim(), history: f.history.trim(), modern: f.modern.trim(), reflection: f.reflection.trim(), scripture: f.scripture.split(/\s*[,;]\s*/).filter(Boolean), related: { episodes: f.relEp || [], articles: f.relArt || [] }, alternates: (p.alternates || []).map((a, i) => ({ ...a, name: (f['an' + i] || '').trim(), lat: +f['ala' + i], lon: +f['alo' + i] })) };
  };
  function bind() {
    const form = $('[data-form]', el);
    const mark = () => { dirty = true; guard = () => dirty; };
    form.addEventListener('input', e => { mark(); if (['lat', 'lon', 'name'].includes(e.target.name) || /^a(n|la|lo)\d/.test(e.target.name)) { p = collect(); drawMap(); $('[data-coord]', el).textContent = V.coord(p.lat, p.lon); } if (e.target.name === 'name' && !orig) $('[name=id]', form).value = V.slug(e.target.value); });
    form.addEventListener('change', mark);
    $$('[data-view]', el).forEach(b => b.addEventListener('click', () => { view = b.dataset.view; $$('[data-view]', el).forEach(x => x.classList.toggle('is-on', x === b)); drawMap(); }));
    const ro = new ResizeObserver(scaleMarks); ro.observe($('[data-map]', el)); onLeave(() => ro.disconnect());
    // drag / click to place
    const box = $('[data-map]', el);
    let drag = null;
    const toMap = e => { const svg = $('svg', box); const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return unproj(S, q.x, q.y); };
    box.addEventListener('pointerdown', e => { const g = e.target.closest('[data-drag]'); if (!g) return; drag = { kind: g.dataset.drag, i: +g.dataset.i }; box.setPointerCapture(e.pointerId); e.preventDefault(); });
    box.addEventListener('pointermove', e => { if (!drag) return; const [lo, la] = toMap(e); setPos(drag, lo, la, false); });
    box.addEventListener('pointerup', e => { if (drag) { const [lo, la] = toMap(e); setPos(drag, lo, la, true); drag = null; return; } if (e.target.closest('[data-drag]')) return; const [lo, la] = toMap(e); setPos({ kind: 'me' }, lo, la, true); });
    const setPos = (d, lo, la, done) => {
      const f = $('[data-form]', el);
      if (d.kind === 'me') { $('[name=lat]', f).value = la.toFixed(5); $('[name=lon]', f).value = lo.toFixed(5); }
      else { $(`[name=ala${d.i}]`, f).value = la.toFixed(5); $(`[name=alo${d.i}]`, f).value = lo.toFixed(5); }
      p = collect(); mark();
      const g = d.kind === 'me' ? $('.amap__me', box) : $(`.amap__alt[data-i="${d.i}"]`, box);
      const [x, y] = V.proj(S, lo, la); if (g) g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      $('[data-coord]', el).textContent = V.coord(p.lat, p.lon);
      if (done && view === 'fit') drawMap();
    };
    $('[data-alt-add]', el).addEventListener('click', () => { p = collect(); p.alternates = [...(p.alternates || []), { name: 'Alternative site', lat: +(p.lat + 0.01).toFixed(5), lon: +(p.lon + 0.01).toFixed(5) }]; mark(); paint(); });
    $$('[data-alt-rm]', el).forEach(b => b.addEventListener('click', () => { p = collect(); p.alternates.splice(+b.dataset.altRm, 1); mark(); paint(); }));
    $$('[data-pickimg]', el).forEach(b => b.addEventListener('click', async () => { const m = await pickMedia({ title: 'Choose an image' }); if (m) { p = collect(); p[b.dataset.pickimg] = m; mark(); paint(); } }));
    $$('[data-unimg]', el).forEach(b => b.addEventListener('click', () => { p = collect(); p[b.dataset.unimg] = ''; mark(); paint(); }));
    $('[data-prev]', el).addEventListener('click', () => { const n = collect(); if (!n.id) n.id = 'preview-place'; previewItem('place', { ...n, file: undefined }, orig && orig.id, `place.html?p=${encodeURIComponent(n.id)}`); });
    $('[data-save]', el).addEventListener('click', () => {
      const n = collect(), errs = [];
      if (!n.name) errs.push('Add a name.');
      if (!n.id) errs.push('Add a web address.');
      if (!orig && st().places.some(x => x.id === n.id)) errs.push('Another place already uses that web address.');
      if (!(n.lat > 29 && n.lat < 34 && n.lon > 33.5 && n.lon < 36.5)) errs.push('The position is outside the map.');
      if (n.certainty === 'disputed' && !(n.alternates || []).length && !n.certaintyNote) errs.push('Explain the dispute in the note, or add an alternative site.');
      if (errs.length) { toast(errs.join(' '), 'warn'); return; }
      save(S2 => { const i = S2.places.findIndex(x => x.id === n.id); if (i > -1) S2.places[i] = n; else S2.places.push(n); }, { action: orig ? 'updated a place' : 'added a place', type: 'location', title: n.name, href: `#/locations/place/${n.id}` });
      dirty = false; guard = null; toast(`Saved. ${orig ? '' : 'The place is now on the map. '}<a href="walk.html?place=${esc(n.id)}" target="_blank">See it on the map</a>`);
      if (!orig) go(`#/locations/place/${n.id}`); else rerender();
    });
    $('[data-del]', el)?.addEventListener('click', async () => {
      const used = st().journeys.filter(j => j.stops.some(s => s.place === p.id));
      if (used.length) { toast(`It is a stop in ${used.map(j => esc(j.title)).join(', ')}. Remove it from ${used.length > 1 ? 'those journeys' : 'that journey'} first.`, 'warn'); return; }
      if (await ask('Delete this place?', `<p>${esc(p.name)} will be removed from the map and its page will go.</p>`, 'Delete place', true)) { save(S2 => { S2.places = S2.places.filter(x => x.id !== p.id); ['live', 'draft'].forEach(k => { S2.home[k].featuredPlaces = (S2.home[k].featuredPlaces || []).filter(x => x !== p.id); }); }, { action: 'deleted a place', type: 'location', title: p.name }); guard = null; go('#/locations'); }
    });
  }
  paint();
}

/* ---------- journeys ---------- */
function journeysEditor(el, jid) {
  const S = st();
  const jx = S.journeys.find(j => j.id === jid) || S.journeys[0];
  let j = clone(jx), dirty = false;
  const tabs = `<div class="tabs"><a class="tab" href="#/locations">Places <b>${S.places.length}</b></a><a class="tab is-on" href="#/locations/journeys">Guided journeys <b>${S.journeys.length}</b></a><a class="tab tab--end" href="walk.html?journey=${esc(j.id)}" target="_blank" rel="noopener">${ic('external')}Open this journey</a></div>`;
  const stopRow = (s, i, n) => `<li class="stop" data-i="${i}"><span class="stop__n">${i + 1}</span><div class="stop__f"><div class="grid2">${F.select('place' + i, 'Place', s.place, S.places.map(p => [p.id, p.name]))}${F.text('ref' + i, 'Scripture', s.ref)}</div>${F.text('title' + i, 'Stop title', s.title)}${F.area('text' + i, 'What happened here', s.text, { rows: 2 })}<small class="f__h">${V.verse(S, s.ref).text ? esc(V.verse(S, s.ref).text.slice(0, 140)) + '…' : `${ic('alert', 'i--inline')} No stored verse text for this reference.`}</small></div><div class="stop__b"><button type="button" class="ib" data-up="${i}" aria-label="Move stop ${i + 1} earlier"${i === 0 ? ' disabled' : ''}>${ic('chev-u')}</button><button type="button" class="ib" data-down="${i}" aria-label="Move stop ${i + 1} later"${i === n - 1 ? ' disabled' : ''}>${ic('chev-d')}</button><button type="button" class="ib ib--danger" data-rm="${i}" aria-label="Remove stop ${i + 1}">${ic('trash')}</button></div></li>`;
  const routeSvg = () => {
    const pts = j.stops.map(s => V.place(S, s.place)).filter(Boolean).map(p => V.proj(S, p.lon, p.lat));
    const vb = pts.length ? fitBox(pts, 160) : vbOf(S.map.views.holyland);
    return geoSvg(S, vb, `<path class="amap__route" d="${V.curve(pts)}"/>${pts.map((q, i) => `<g class="amap__stop" transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})"><circle class="amap__sc" r="1"/><text class="amap__sc-t">${i + 1}. ${esc(V.place(S, j.stops[i].place).name)}</text></g>`).join('')}`, { label: 'Route of ' + j.title });
  };
  const paint = () => {
    el.innerHTML = `${head('Guided journeys', 'Six journeys through the Gospels and Acts. Each stop links a place, a passage and a short explanation.')}${tabs}
    <div class="jtabs">${S.journeys.map(x => `<a href="#/locations/journeys/${x.id}" class="${x.id === j.id ? 'is-on' : ''}">${esc(x.title)} <small>${x.stops.length} stops</small></a>`).join('')}</div>
    <form class="ed" data-form novalidate>
      <div class="ed__main">
        <section class="card">${F.text('jtitle', 'Journey title', j.title)}${F.area('jdek', 'Introduction', j.dek, { rows: 2 })}</section>
        <section class="card"><header class="card__h"><h2>Stops</h2>${btn('Add stop', { icon: 'plus', cls: 'b--sm b--ghost', attrs: 'data-add' })}</header><ol class="stops">${j.stops.map((s, i) => stopRow(s, i, j.stops.length)).join('')}</ol></section>
      </div>
      <aside class="ed__side">
        <section class="card card--pub"><header class="card__h"><h2>Route</h2></header><div class="mapedit mapedit--route" data-route>${routeSvg()}</div><div class="pubbtns">${btn('Save journey', { icon: 'check', cls: 'b--pri', attrs: 'data-save' })}</div><p class="f__h">The route on the public map is drawn through the stops in this order.</p></section>
      </aside>
    </form>`;
    const form = $('[data-form]', el);
    const sync = () => { const f = readForm(form); j.title = f.jtitle; j.dek = f.jdek; j.stops = j.stops.map((s, i) => ({ place: f['place' + i], ref: f['ref' + i].trim(), title: f['title' + i].trim(), text: f['text' + i].trim() })); };
    form.addEventListener('input', e => { dirty = true; guard = () => dirty; sync(); if (/^place\d/.test(e.target.name)) { $('[data-route]', el).innerHTML = routeSvg(); scaleRoute(); } });
    form.addEventListener('change', e => { if (e.target.matches('select')) form.dispatchEvent(new Event('input', { bubbles: true })); });
    $('.stops', el).addEventListener('click', e => {
      const u = e.target.closest('[data-up]'), d = e.target.closest('[data-down]'), r = e.target.closest('[data-rm]'); if (!u && !d && !r) return;
      sync(); dirty = true; guard = () => dirty;
      if (r) j.stops.splice(+r.dataset.rm, 1); else { const i = +(u || d).dataset[u ? 'up' : 'down'], k = u ? i - 1 : i + 1; [j.stops[i], j.stops[k]] = [j.stops[k], j.stops[i]]; }
      paint();
    });
    $('[data-add]', el).addEventListener('click', () => { sync(); j.stops.push({ place: S.places[0].id, ref: '', title: '', text: '' }); dirty = true; paint(); $('.stops li:last-child select', el).focus(); });
    $('[data-save]', el).addEventListener('click', () => {
      sync();
      if (j.stops.length < 2) { toast('A journey needs at least two stops.', 'warn'); return; }
      if (j.stops.some(s => !s.title)) { toast('Give every stop a title.', 'warn'); return; }
      save(S2 => { const i = S2.journeys.findIndex(x => x.id === j.id); S2.journeys[i] = clone(j); }, { action: 'updated a journey', type: 'location', title: j.title, href: `#/locations/journeys/${j.id}` });
      dirty = false; guard = null; toast(`Saved. <a href="walk.html?journey=${esc(j.id)}" target="_blank">Walk the journey</a>`); rerender();
    });
    const scaleRoute = () => { const svg = $('[data-route] svg', el); if (!svg) return; const vb = svg.viewBox.baseVal; const k = Math.max(vb.width / svg.clientWidth, vb.height / svg.clientHeight); $$('.amap__sc', svg).forEach(c => { c.setAttribute('r', 6 * k); c.setAttribute('stroke-width', 2 * k); }); $$('.amap__sc-t', svg).forEach(t => { t.setAttribute('x', 9 * k); t.setAttribute('y', 4 * k); t.style.fontSize = (11 * k) + 'px'; }); svg.querySelector('.amap__route').style.strokeWidth = (2.5 * k) + 'px'; };
    requestAnimationFrame(scaleRoute);
  };
  paint();
}

/* ---- 70-faith.js ---- */
/* ---------- Scripture & Devotionals ---------- */
const TRS = [['KJV', 'King James Version (public domain)'], ['WEB', 'World English Bible (public domain)'], ['ASV', 'American Standard Version (public domain)'], ['Licensed', 'Another translation CBN is licensed to use']];
const fetchVerse = (ref, tr) => getJSON(`https://bible-api.com/${encodeURIComponent(ref)}?translation=${(tr || 'kjv').toLowerCase()}`).then(j => (j.text || '').replace(/\s*\n\s*/g, ' ').trim());
const weekState = (w, cur) => w.status === 'draft' ? 'draft' : cur && w.id === cur.id ? 'live' : w.week > jDate() ? 'scheduled' : 'past';
const mondayOf = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); };

R.scripture = (el, args) => {
  const S = st(), tab = args[0] || 'weekly';
  const tabs = `<div class="tabs">${[['weekly', 'Weekly Scripture', S.scripture.weeks.length], ['devotionals', 'Devotionals', S.devotionals.length], ['verses', 'Verse texts', Object.keys(S.scripture.custom || {}).length]].map(([k, l, n]) => `<a class="tab${tab === k || (tab === 'devo' && k === 'devotionals') ? ' is-on' : ''}" href="#/scripture/${k}">${l} <b>${n}</b></a>`).join('')}</div>`;
  if (tab === 'devotionals' || tab === 'devo') return devotionals(el, tabs, args[1]);
  if (tab === 'verses') return verseTexts(el, tabs);
  const cur = V.weekScripture(S), v = V.verse(S, cur.ref);
  const weeks = S.scripture.weeks.slice().sort((a, b) => b.week.localeCompare(a.week));
  el.innerHTML = `${head('Scripture & Devotionals', 'The verse of the week runs across the homepage and the Biblical Perspective page. Quote only public-domain translations or ones CBN is licensed to use, and always give the reference.', btn('Add a week', { icon: 'plus', cls: 'b--pri', attrs: 'data-add' }))}${tabs}
  <section class="card card--verse card--big"><header class="card__h"><h2>On the site now</h2>${chip('live')}</header>
    <div class="bigverse">${thumb(cur.image || 'c-olives-view', { cls: 'th--wide' })}<blockquote><p>${esc(v.text) || '<em>No verse text stored.</em>'}</p><footer>${esc(cur.ref)} <abbr>${esc(v.tr || 'KJV')}</abbr> · week of ${esc(V.date(cur.week))}</footer></blockquote></div>
    <p class="row">${btn('Change this week’s Scripture', { icon: 'edit', cls: 'b--pri', attrs: `data-edit="${cur.id}"` })}<a class="b b--ghost" href="index.html#scripture" target="_blank" rel="noopener">${ic('external')}<span>See it on the homepage</span></a></p>
  </section>
  <div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Week of</th><th scope="col">Reference</th><th scope="col">Note</th><th scope="col">Status</th><th scope="col"><span class="sr">Edit</span></th></tr></thead><tbody>${weeks.map(w => `<tr><td>${esc(V.date(w.week, { short: true }))}</td><td><b>${esc(w.ref)}</b><small>${esc((V.verse(S, w.ref).text || 'No stored text').slice(0, 90))}…</small></td><td>${esc(w.note || '')}</td><td>${chip(weekState(w, cur), { live: 'On the site', past: 'Past', scheduled: 'Scheduled', draft: 'Draft' }[weekState(w, cur)])}</td><td><button type="button" class="ib" data-edit="${w.id}" aria-label="Edit week of ${esc(w.week)}">${ic('edit')}</button></td></tr>`).join('')}</tbody></table></div>
  ${note('The site shows the most recent week that has started and isn’t a draft. Scheduled weeks switch over on their own on Monday, Jerusalem time.')}`;
  $$('[data-edit]', el).forEach(b => b.addEventListener('click', () => weekEditor(b.dataset.edit)));
  $('[data-add]', el).addEventListener('click', () => weekEditor(null));
};
function weekEditor(id) {
  const S = st(); const cur = V.weekScripture(S);
  const last = S.scripture.weeks.slice().sort((a, b) => b.week.localeCompare(a.week))[0];
  const w = id ? clone(S.scripture.weeks.find(x => x.id === id)) : { id: uid('w'), week: new Date(Date.parse(last.week) + 7 * 864e5).toISOString().slice(0, 10), ref: '', note: '', image: 'c-olives-view', status: 'scheduled' };
  const v = V.verse(S, w.ref);
  let img = w.image;
  modal({
    title: id ? `Week of ${esc(V.date(w.week))}` : 'Add a week', size: 'wide',
    body: `<div class="grid2">${F.text('week', 'Week starting (Monday)', w.week, { type: 'date' })}${F.select('status', 'Status', w.status === 'draft' ? 'draft' : 'scheduled', [['scheduled', 'Ready (shows when the week starts)'], ['draft', 'Draft (never shows)']])}</div>
      <div class="grid2">${F.text('ref', 'Reference', w.ref, { req: true, ph: 'Isaiah 62:6-7' })}${F.select('tr', 'Translation', v.tr && v.tr !== 'KJV' ? (TRS.find(t => t[0] === v.tr) ? v.tr : 'Licensed') : 'KJV', TRS)}</div>
      <div class="f"><span class="f__l">Verse text</span><textarea name="text" rows="4">${esc(v.text)}</textarea><small class="f__h"><button type="button" class="linkbtn" data-fetch>${ic('download', 'i--inline')} Fetch the public-domain text</button> <span data-fmsg role="status"></span></small></div>
      ${F.text('lic', 'Licence or permission (for licensed translations)', '', { ph: 'e.g. Used with permission of the publisher' })}
      ${F.text('note', 'Short note', w.note, { ph: 'Watchmen on the walls of Jerusalem.' })}
      <div class="f"><span class="f__l">Background image</span><div class="row" data-wimg>${thumb(img, { cls: 'th--16x9 th--sm' })}${btn('Choose', { cls: 'b--sm b--ghost', attrs: 'data-pick' })}</div></div>`,
    foot: `${id && weekState(w, cur) !== 'live' ? btn('Show it now', { icon: 'send', cls: 'b--gold', attrs: 'data-now' }) : ''}<span class="grow"></span><button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b b--pri" value="ok">Save</button>`,
    onMount: d => {
      const f = $('form', d);
      $('[data-fetch]', d).addEventListener('click', async () => { const ref = $('[name=ref]', f).value.trim(), tr = $('[name=tr]', f).value; const m = $('[data-fmsg]', d); if (!ref) { m.textContent = 'Add the reference first.'; return; } if (tr === 'Licensed') { m.textContent = 'Licensed translations are entered by hand from the licensed source.'; return; } m.textContent = 'Fetching…'; try { $('[name=text]', f).value = await fetchVerse(ref, tr); m.textContent = `Fetched (${tr}). Check it against a printed Bible before publishing.`; } catch (e) { m.textContent = 'Could not fetch that reference. Check the spelling, or paste the text in.'; } });
      $('[data-pick]', d).addEventListener('click', async () => { const m = await pickMedia({ title: 'Background image' }); if (m) { img = m; $('[data-wimg] .th', d).outerHTML = thumb(img, { cls: 'th--16x9 th--sm' }); JD.media.hydrate(d); } });
      $('[data-now]', d)?.addEventListener('click', () => { d.dataset.now = '1'; d.close('ok'); });
    },
    onClose: (rv, d) => {
      if (rv !== 'ok') return;
      const f = readForm($('form', d)); const ref = f.ref.trim(), text = f.text.replace(/\s+/g, ' ').trim();
      if (!ref || !text) { toast('Add the reference and the verse text.', 'warn'); return; }
      if (f.tr === 'Licensed' && !f.lic.trim()) { toast('Add the licence for this translation, or use a public-domain one.', 'warn'); return; }
      const now = d.dataset.now === '1';
      const n = { ...w, ref, note: f.note.trim(), image: img, week: now ? jDate() : mondayOf(f.week || w.week), status: f.status === 'draft' && !now ? 'draft' : 'scheduled' };
      save(S2 => {
        S2.scripture.custom = S2.scripture.custom || {};
        const stored = V.verse({ ...S2, scripture: { ...S2.scripture, custom: {} } }, ref);
        if (stored.text !== text || (f.tr !== 'KJV')) S2.scripture.custom[ref] = { text, tr: f.tr === 'Licensed' ? 'Licensed' : f.tr, lic: f.lic.trim(), by: me().name, at: nowIso() };
        const i = S2.scripture.weeks.findIndex(x => x.id === n.id); if (i > -1) S2.scripture.weeks[i] = n; else S2.scripture.weeks.push(n);
        if (now) S2.scripture.weeks.forEach(x => { if (x.id !== n.id && x.status === 'live') x.status = 'scheduled'; });
      }, { action: now ? 'changed the Scripture of the week to' : 'saved the Scripture for the week of ' + V.date(n.week, { short: true }), type: 'scripture', title: ref, href: '#/scripture' });
      toast(now ? `${esc(ref)} is now the Scripture of the week. <a href="index.html#scripture" target="_blank">See it</a>` : 'Saved'); rerender();
    },
  });
}
function verseTexts(el, tabs) {
  const S = st(), cu = S.scripture.custom || {};
  el.innerHTML = `${head('Scripture & Devotionals', 'Verse texts added in the Newsroom. The 100+ references already used on the site are stored from the King James Version.', btn('Add a verse', { icon: 'plus', cls: 'b--pri', attrs: 'data-add' }))}${tabs}
  ${Object.keys(cu).length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Reference</th><th scope="col">Text</th><th scope="col">Translation</th><th scope="col">Added</th><th scope="col"><span class="sr">Remove</span></th></tr></thead><tbody>${Object.entries(cu).map(([r, x]) => `<tr><td><b>${esc(r)}</b></td><td>${esc(x.text)}</td><td>${esc(x.tr)}${x.lic ? `<small>${esc(x.lic)}</small>` : ''}</td><td><small>${esc(x.by || '')}<br>${esc(ago(x.at))}</small></td><td><button type="button" class="ib ib--danger" data-del="${esc(r)}" aria-label="Remove ${esc(r)}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty-b">${ic('book')}<p>No verses added yet. References you add here can be used in reports, episodes, places and the verse of the week.</p></div>`}
  <h2 class="h2s">Stored King James Version texts</h2><p class="muted">${Object.keys(S.scriptureText).length} references, from the public-domain KJV.</p><p class="refcloud">${Object.keys(S.scriptureText).sort().map(r => `<span>${esc(r)}</span>`).join('')}</p>`;
  $('[data-add]', el).addEventListener('click', () => {
    modal({ title: 'Add a verse', body: `<div class="grid2">${F.text('ref', 'Reference', '', { req: true, ph: 'Zechariah 8:3' })}${F.select('tr', 'Translation', 'KJV', TRS)}</div><div class="f"><span class="f__l">Text</span><textarea name="text" rows="4"></textarea><small class="f__h"><button type="button" class="linkbtn" data-fetch>${ic('download', 'i--inline')} Fetch the public-domain text</button> <span data-fmsg></span></small></div>${F.text('lic', 'Licence or permission (licensed translations only)', '')}`, foot: `<button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b b--pri" value="ok">Add verse</button>`,
      onMount: d => $('[data-fetch]', d).addEventListener('click', async () => { const f = $('form', d), m = $('[data-fmsg]', d), tr = $('[name=tr]', f).value; if (tr === 'Licensed') { m.textContent = 'Enter licensed text by hand.'; return; } m.textContent = 'Fetching…'; try { $('[name=text]', f).value = await fetchVerse($('[name=ref]', f).value.trim(), tr); m.textContent = 'Fetched.'; } catch (e) { m.textContent = 'Could not fetch that reference.'; } }),
      onClose: (v, d) => { if (v !== 'ok') return; const f = readForm($('form', d)); if (!f.ref.trim() || !f.text.trim()) { toast('Add a reference and its text.', 'warn'); return; } if (f.tr === 'Licensed' && !f.lic.trim()) { toast('Add the licence for this translation.', 'warn'); return; } save(S2 => { S2.scripture.custom = S2.scripture.custom || {}; S2.scripture.custom[f.ref.trim()] = { text: f.text.replace(/\s+/g, ' ').trim(), tr: f.tr, lic: f.lic.trim(), by: me().name, at: nowIso() }; }, { action: 'added verse text for', type: 'scripture', title: f.ref.trim() }); toast('Verse added'); rerender(); } });
  });
  $$('[data-del]', el).forEach(b => b.addEventListener('click', async () => { if (await ask('Remove this verse text?', `<p>${esc(b.dataset.del)}</p><p>Pages that quote it fall back to the stored KJV text, if there is one.</p>`, 'Remove', true)) { save(S2 => { delete S2.scripture.custom[b.dataset.del]; }, { action: 'removed verse text for', type: 'scripture', title: b.dataset.del }); rerender(); } }));
}
function devotionals(el, tabs, id) {
  const S = st();
  if (id) return devoEditor(el, tabs, id);
  el.innerHTML = `${head('Scripture & Devotionals', 'Short devotionals from the land, shown on the Biblical Perspective page and the homepage. Mark devotional writing clearly; it is never presented as news.', `<a class="b b--pri" href="#/scripture/devo/new">${ic('plus')}<span>New devotional</span></a>`)}${tabs}
  <div class="tblwrap"><table class="tbl tbl--list"><thead><tr><th scope="col" class="w-th"><span class="sr">Image</span></th><th scope="col">Devotional</th><th scope="col">Scripture</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead><tbody>${S.devotionals.slice().sort((a, b) => b.date.localeCompare(a.date)).map(d => `<tr data-href="#/scripture/devo/${d.id}"><td>${thumb(d.img, { cls: 'th--16x9' })}</td><td><a class="tbl__title" href="#/scripture/devo/${d.id}">${esc(d.title)}</a>${d.draft ? ' <span class="flag flag--draft">Concept draft</span>' : ''}<small>${esc((V.place(S, d.place) || {}).name || '')}</small></td><td>${esc(d.ref)}</td><td>${esc(V.date(d.date, { short: true }))}</td><td>${chip(itemStatus(d))}</td></tr>`).join('')}</tbody></table></div>
  ${note('Devotionals marked “Concept draft” were written for this proposal so the layout can be judged. The bureau replaces them with its own writing before launch.')}`;
  $('tbody', el).addEventListener('click', e => { const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a')) go(tr.dataset.href); });
}
function devoEditor(el, tabs, id) {
  const S = st(), orig = id === 'new' ? null : S.devotionals.find(d => d.id === id);
  let d = orig ? clone(orig) : { id: '', title: '', place: 'jerusalem', ref: '', date: jDate(), img: '', draft: false, body: [], status: 'draft' };
  let dirty = false;
  const paint = () => {
    el.innerHTML = `${head(orig ? esc(d.title) : 'New devotional', '<a href="#/scripture/devotionals">Devotionals</a>')}${tabs}
    <form class="ed" data-form novalidate><div class="ed__main"><section class="card">
      ${F.text('title', 'Title', d.title, { req: true, cls: 'f--big' })}
      <div class="grid3">${F.text('ref', 'Scripture', d.ref, { ph: 'Luke 19:41-42' })}${F.select('place', 'Place', d.place, [['', 'None'], ...S.places.map(p => [p.id, p.name])])}${F.text('date', 'Date', d.date, { type: 'date' })}</div>
      ${F.area('body', 'Text', (d.body || []).join('\n\n'), { rows: 14, hint: 'Leave a blank line between paragraphs.' })}
    </section></div>
    <aside class="ed__side"><section class="card card--pub"><header class="card__h"><h2>Publishing</h2>${chip(itemStatus(d))}</header>
      ${F.check('draft', '<b>Mark as concept draft</b><small>Shows a “Concept draft” tag on the site.</small>', d.draft)}
      <div class="pubbtns">${btn('Save draft', { cls: 'b--ghost', attrs: 'data-act="draft"' })}${can('content.publish') ? btn(d.status === 'published' ? 'Update' : 'Publish', { icon: 'send', cls: 'b--gold', attrs: 'data-act="published"' }) : ''}${d.status === 'published' && can('content.publish') ? btn('Unpublish', { cls: 'b--ghost', attrs: 'data-act="draft"' }) : ''}</div>
    </section>
    <section class="card"><header class="card__h"><h2>Image</h2></header><div data-im>${thumb(d.img, { cls: 'th--16x9' })}</div><p class="row">${btn('Choose', { cls: 'b--sm b--ghost', attrs: 'data-pick' })}</p></section></aside></form>`;
    const form = $('[data-form]', el);
    form.addEventListener('input', () => { dirty = true; guard = () => dirty; });
    $('[data-pick]', el).addEventListener('click', async () => { const m = await pickMedia({ title: 'Devotional image' }); if (m) { d = collect(); d.img = m; dirty = true; paint(); } });
    $$('[data-act]', el).forEach(b => b.addEventListener('click', () => {
      const n = collect(); n.status = b.dataset.act; if (!n.title) { toast('Add a title.', 'warn'); return; }
      if (!orig && st().devotionals.some(x => x.id === n.id)) n.id += '-' + Date.now().toString(36).slice(-3);
      save(S2 => { const i = S2.devotionals.findIndex(x => x.id === (orig ? orig.id : n.id)); if (i > -1) S2.devotionals[i] = n; else S2.devotionals.unshift(n); }, { action: n.status === 'published' ? 'published a devotional' : 'saved a devotional', type: 'devotional', title: n.title, href: `#/scripture/devo/${n.id}` });
      dirty = false; guard = null; toast(n.status === 'published' ? 'Published to the Biblical Perspective page' : 'Saved'); go(`#/scripture/devo/${n.id}`);
    }));
  };
  const collect = () => { const f = readForm($('[data-form]', el)); return { ...d, id: orig ? d.id : V.slug(f.title), title: f.title.trim(), ref: f.ref.trim(), place: f.place, date: f.date, draft: !!f.draft, body: f.body.split(/\n\s*\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean) }; };
  paint();
}

/* ---------- Prayer management ---------- */
R.prayer = (el, args) => {
  const S = st(), P = S.prayer, tab = args[0] || 'requests';
  const reqs = (P.requests || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  const counts = { new: reqs.filter(r => r.status === 'new').length, prayed: reqs.filter(r => r.status === 'prayed').length, archived: reqs.filter(r => r.status === 'archived').length };
  const tabs = `<div class="tabs">${[['requests', 'Requests', counts.new ? counts.new + ' new' : reqs.length], ['focus', 'Weekly focus', ''], ['prayers', 'Prayers', P.topics.length]].map(([k, l, n]) => `<a class="tab${tab === k ? ' is-on' : ''}" href="#/prayer/${k}">${l} ${n !== '' ? `<b>${n}</b>` : ''}</a>`).join('')}<a class="tab tab--end" href="pray.html" target="_blank" rel="noopener">${ic('print')}Printable guide</a></div>`;
  const headH = head('Prayer Management', 'The weekly prayer focus, the prayers on the Pray for Jerusalem page, and requests sent from the site.');
  if (tab === 'focus') {
    const f = P.focus;
    el.innerHTML = `${headH}${tabs}<form class="card card--narrow" data-form novalidate>
      ${F.text('title', 'Title', f.title, { req: true })}<div class="grid2">${F.text('week', 'Week of', f.week, { type: 'date' })}${F.text('ref', 'Scripture', f.ref)}</div>${F.area('body', 'Text', f.body, { rows: 6 })}${F.check('draft', '<b>Concept draft</b><small>Shows the “Concept draft” tag on the site.</small>', f.draft)}
      <div class="pubbtns">${btn('Save and publish', { icon: 'send', cls: 'b--gold', attrs: 'data-save' })}<a class="b b--ghost" href="pray.html" target="_blank" rel="noopener">${ic('external')}<span>View the page</span></a></div></form>`;
    $('[data-save]', el).addEventListener('click', () => { const x = readForm($('[data-form]', el)); if (!x.title.trim()) { toast('Add a title.', 'warn'); return; } save(S2 => { S2.prayer.focus = { title: x.title.trim(), week: x.week, ref: x.ref.trim(), body: x.body.trim(), draft: !!x.draft }; }, { action: 'updated the weekly prayer focus', type: 'prayer', title: x.title.trim(), href: '#/prayer/focus' }); toast('Prayer focus updated on the site'); rerender(); });
    return;
  }
  if (tab === 'prayers') {
    el.innerHTML = `${headH}${tabs}<form data-form novalidate>${P.topics.map((t, i) => `<section class="card card--narrow"><div class="grid2">${F.text('t' + i, 'Title', t.title)}${F.text('r' + i, 'Scripture', t.ref)}</div>${F.area('p' + i, 'Prayer', t.prayer, { rows: 4 })}<div class="row">${F.check('v' + i, 'Show on the page', t.visible !== false)}${F.check('d' + i, 'Concept draft', t.draft)}</div></section>`).join('')}<div class="pubbtns card--narrow">${btn('Save prayers', { icon: 'check', cls: 'b--gold', attrs: 'data-save' })}</div></form>`;
    $('[data-save]', el).addEventListener('click', () => { const x = readForm($('[data-form]', el)); save(S2 => { S2.prayer.topics = S2.prayer.topics.map((t, i) => ({ ...t, title: x['t' + i].trim(), ref: x['r' + i].trim(), prayer: x['p' + i].trim(), visible: !!x['v' + i], draft: !!x['d' + i] })); }, { action: 'updated the prayers', type: 'prayer', title: 'Pray for Jerusalem', href: '#/prayer/prayers' }); toast('Prayers saved'); rerender(); });
    return;
  }
  const filt = args[1] || 'new';
  const shown = reqs.filter(r => filt === 'all' || r.status === filt);
  el.innerHTML = `${headH}${tabs}
  ${note('<b>Demo requests only.</b> Requests sent from the prayer form on this preview are stored in this browser and nowhere else. In production they would go to the prayer team CBN designates, be visible only to staff with the Prayer permission, and never be shown publicly.', 'note--warn')}
  <div class="tools">${[['new', 'New', counts.new], ['prayed', 'Prayed for', counts.prayed], ['archived', 'Archived', counts.archived], ['all', 'All', reqs.length]].map(([k, l, n]) => `<a class="tab${filt === k ? ' is-on' : ''}" href="#/prayer/requests/${k}">${l} <b>${n}</b></a>`).join('')}</div>
  ${shown.length ? `<ul class="reqs">${shown.map(r => `<li class="req req--${r.status}"><div class="req__h"><b>${esc(r.name || 'Anonymous')}</b>${r.city ? ` · ${esc(r.city)}` : ''}${r.topic ? ` · ${esc(r.topic)}` : ''}${r.sample ? ' <span class="flag">Sample</span>' : r.demo ? ' <span class="flag">Sent from this browser</span>' : ''}<small>${esc(fJ(r.date))} Jerusalem · ${esc(ago(r.date))}</small></div><p>${esc(r.text)}</p><p class="req__m">${r.share ? `${ic('users', 'i--inline')} May be prayed over by the team by first name` : `${ic('lock', 'i--inline')} Private: for the prayer team only`}</p><div class="row">${r.status !== 'prayed' ? btn('Mark prayed for', { icon: 'candle', cls: 'b--sm b--ghost', attrs: `data-st="prayed" data-id="${r.id}"` }) : ''}${r.status !== 'archived' ? btn('Archive', { icon: 'archive', cls: 'b--sm b--ghost', attrs: `data-st="archived" data-id="${r.id}"` }) : btn('Move back to new', { cls: 'b--sm b--ghost', attrs: `data-st="new" data-id="${r.id}"` })}${btn('Delete', { icon: 'trash', cls: 'b--sm b--danger-ghost', attrs: `data-delr="${r.id}"` })}</div></li>`).join('')}</ul>` : `<div class="empty-b">${ic('candle')}<p>No ${filt === 'all' ? '' : esc(STATUS[filt] || filt).toLowerCase() + ' '}requests. Try the form on the <a href="pray.html#request" target="_blank">Pray for Jerusalem page</a>; it appears here straight away.</p></div>`}`;
  $$('[data-st]', el).forEach(b => b.addEventListener('click', () => { save(S2 => { const r = S2.prayer.requests.find(x => x.id === b.dataset.id); r.status = b.dataset.st; r.handledBy = me().name; r.handledAt = nowIso(); }, { action: b.dataset.st === 'prayed' ? 'marked a prayer request as prayed for' : b.dataset.st === 'archived' ? 'archived a prayer request' : 'reopened a prayer request', type: 'prayer', title: '' }); rerender(); paintNav(); }));
  $$('[data-delr]', el).forEach(b => b.addEventListener('click', async () => { if (await ask('Delete this request?', '<p>It is removed permanently.</p>', 'Delete', true)) { save(S2 => { S2.prayer.requests = S2.prayer.requests.filter(x => x.id !== b.dataset.delr); }, { action: 'deleted a prayer request', type: 'prayer', title: '' }); rerender(); paintNav(); } }));
};

/* ---- 80-media.js ---- */
/* ---------- Media library ---------- */
const LICS = ['Client asset', 'Public domain', 'No known restrictions (Library of Congress)', 'CC0', 'CC BY 2.0', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'Licensed (see rights notes)', 'Unknown: do not publish'];
let TPL = null;
const tplText = () => TPL || (TPL = Object.values(V.pages).map(f => f.toString()).join('\n') + JSON.stringify(V.STREETS || {}) + V.nav.toString() + V.footer.toString() + V.header.toString());
function usage(id) {
  const S = st(), out = [];
  const add = (label, href) => out.push({ label, href });
  S.episodes.forEach(e => { if (e.thumb === id) add(`Episode thumbnail: ${e.title}`, `#/episodes/edit/${encodeURIComponent(e.slug)}`); });
  S.articles.forEach(a => { if (a.image === id) add(`Lead image: ${a.title}`, `#/articles/edit/${encodeURIComponent(a.slug)}`); else if ((a.body || []).some(b => b.t === 'img' && b.id === id)) add(`In the text of: ${a.title}`, `#/articles/edit/${encodeURIComponent(a.slug)}`); if (a.ogImage === id) add(`Sharing image: ${a.title}`, `#/articles/edit/${encodeURIComponent(a.slug)}`); });
  S.places.forEach(p => { if (p.img === id || p.imgHist === id) add(`Place: ${p.name}`, `#/locations/place/${p.id}`); });
  [['live', 'Live homepage'], ['draft', 'Homepage draft']].forEach(([k, l]) => { const h = S.home[k]; if ((h.hero.images || []).includes(id)) add(`${l}: hero`, '#/homepage'); if (h.scriptureImg === id) add(`${l}: Scripture band`, '#/homepage'); if ((h.streets || []).includes(id)) add(`${l}: streets mosaic`, '#/homepage'); });
  S.team.forEach(m => { if (m.img === id || m.wide === id) add(`Team: ${m.name}`, `#/team/${m.id}`); });
  S.resources.forEach(r => { if (r.img === id) add(`Resource: ${r.title}`, '#/resources'); });
  S.scripture.weeks.forEach(w => { if (w.image === id) add(`Scripture for the week of ${V.date(w.week, { short: true })}`, '#/scripture'); });
  S.devotionals.forEach(d => { if (d.img === id) add(`Devotional: ${d.title}`, `#/scripture/devo/${d.id}`); });
  if (!/^m-/.test(id) && (tplText().includes(`'${id}'`) || tplText().includes(`"${id}"`))) add('Built into a page design (changed by a developer)', '');
  if (/^brand-/.test(id)) add('Site header, footer and favicon', '');
  return out;
}
const needsWork = id => { const m = mediaMeta(id); return !m.alt || (!m.credit && m.lic !== 'Client asset') || /^Unknown/.test(m.lic || ''); };
const isImg = id => { const m = mediaMeta(id); return !m.type || /^image\//.test(m.type); };
const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB';

async function shrink(file) { // downscale large photos before storing them in the browser
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return { blob: file, w: 0, h: 0 };
  try {
    const bmp = await createImageBitmap(file); const k = Math.min(1, 2400 / bmp.width);
    const c = D.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/webp', .86));
    return { blob: blob || file, w: c.width, h: c.height, ow: bmp.width, oh: bmp.height };
  } catch (e) { return { blob: file, w: 0, h: 0 }; }
}
async function uploadFiles(files, folder) {
  const ids = [];
  for (const f of files) {
    if (!/^(image\/|application\/pdf)/.test(f.type)) { toast(`${esc(f.name)} isn’t an image or PDF, so it was skipped.`, 'warn'); continue; }
    if (f.size > 25e6) { toast(`${esc(f.name)} is over 25 MB.`, 'warn'); continue; }
    const id = uid('m-'); const r = await shrink(f);
    try { await JD.media.put(id, r.blob); } catch (e) { toast('This browser refused to store the file (storage may be full).', 'warn'); break; }
    save(S => { S.media.items[id] = { folder: /pdf/.test(f.type) ? 'Documents' : folder || 'Field reporting', alt: '', caption: '', credit: '', lic: '', tags: [], added: nowIso(), name: f.name, size: r.blob.size, w: r.w, h: r.h, type: /pdf/.test(f.type) ? 'application/pdf' : (r.blob.type || f.type), by: me().name }; }, { action: 'uploaded', type: 'media', title: f.name, href: `#/media/item/${id}` });
    ids.push(id);
  }
  return ids;
}
function tile(id, sel) {
  const m = mediaMeta(id);
  const pdf = m.type === 'application/pdf';
  return `<button type="button" class="tile${sel ? ' is-sel' : ''}" data-id="${esc(id)}" aria-pressed="${!!sel}" title="${esc(m.alt || m.name || id)}">${pdf ? `<span class="tile__doc">${ic('file')}<span>PDF</span></span>` : thumb(id, { w: 480 })}${needsWork(id) ? `<span class="tile__warn" title="Needs alt text, a credit or a licence">${ic('alert')}</span>` : ''}<span class="tile__n">${esc(m.name || m.alt || id)}</span></button>`;
}

R.media = (el, args) => {
  const S = st();
  let folder = args[0] === 'folder' ? args[1] : '', q = '', rights = '', sel = args[0] === 'item' ? args[1] : null;
  const ids = () => allMedia().filter(id => {
    const m = mediaMeta(id);
    if (folder === '__attention') { if (!needsWork(id)) return false; } else if (folder === '__unused') { if (usage(id).length) return false; } else if (folder && m.folder !== folder) return false;
    if (rights && !(rights === 'cc' ? /^CC/.test(m.lic || '') : rights === 'client' ? m.lic === 'Client asset' : rights === 'pd' ? /Public domain|No known|CC0/.test(m.lic || '') : rights === 'unknown' ? (!m.lic || /^Unknown/.test(m.lic)) : true)) return false;
    if (q) { const s = [m.alt, m.caption, m.credit, m.name, id, (m.tags || []).join(' ')].join(' ').toLowerCase(); if (!q.split(/\s+/).every(t => s.includes(t))) return false; }
    return true;
  }).sort((a, b) => (mediaMeta(b).added || '').localeCompare(mediaMeta(a).added || '') || a.localeCompare(b));
  const folders = S.media.folders;
  el.innerHTML = `${head('Media Library', `${allMedia().length} files. Every photo carries alt text for screen readers, a credit and its licence, so nothing is published without rights.`, `${btn('Upload', { icon: 'upload', cls: 'b--pri', attrs: 'data-up' })}<input type="file" data-file multiple accept="image/*,application/pdf" hidden>`)}
  <div class="ml">
    <nav class="ml__f" aria-label="Folders"><ul>${[['', 'All media', allMedia().length], ...folders.map(f => [f, f, allMedia().filter(id => mediaMeta(id).folder === f).length]), ['__attention', 'Needs attention', allMedia().filter(needsWork).length]].map(([k, l, n]) => `<li><button type="button" data-folder="${esc(k)}" class="${folder === k ? 'is-on' : ''}">${ic(k === '__attention' ? 'alert' : k ? 'folder' : 'grid')}<span>${esc(l)}</span><b>${n}</b></button></li>`).join('')}<li><button type="button" data-folder="__unused" class="${folder === '__unused' ? 'is-on' : ''}">${ic('archive')}<span>Not used anywhere</span><b>…</b></button></li></ul></nav>
    <div class="ml__main">
      <div class="tools"><label class="tools__q">${ic('search')}<span class="sr">Search media</span><input type="search" data-q placeholder="Search alt text, credits, tags and file names"></label>
        <label><span class="sr">Rights</span><select data-rights><option value="">All rights</option><option value="client">Client assets</option><option value="cc">Creative Commons</option><option value="pd">Public domain</option><option value="unknown">Unknown or missing</option></select></label><output class="tools__n" data-n></output></div>
      <div class="drop" data-drop>${ic('upload')}<p><b>Drop photos or PDFs here</b> or <button type="button" class="linkbtn" data-up2>choose files</button>. Large photos are resized to 2,400 pixels and stored in this browser for the demo.</p></div>
      <div class="grid" data-grid></div>
    </div>
    <aside class="ml__d" data-detail hidden></aside>
  </div>`;
  const grid = $('[data-grid]', el), det = $('[data-detail]', el);
  const paint = () => { const list = ids(); $('[data-n]', el).textContent = `${list.length} shown`; grid.innerHTML = list.map(id => tile(id, id === sel)).join('') || `<p class="empty-s">Nothing here.</p>`; JD.media.hydrate(grid); };
  const open = id => { sel = id; $$('.tile', grid).forEach(t => { const on = t.dataset.id === id; t.classList.toggle('is-sel', on); t.setAttribute('aria-pressed', String(on)); }); detail(det, id, () => { paint(); open(sel); }, () => { sel = null; det.hidden = true; paint(); }); history.replaceState(null, '', `#/media/item/${encodeURIComponent(id)}`); lastHash = location.hash; };
  $$('[data-folder]', el).forEach(b => b.addEventListener('click', () => { folder = b.dataset.folder; $$('[data-folder]', el).forEach(x => x.classList.toggle('is-on', x === b)); paint(); }));
  $('[data-q]', el).addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); paint(); });
  $('[data-rights]', el).addEventListener('change', e => { rights = e.target.value; paint(); });
  grid.addEventListener('click', e => { const t = e.target.closest('[data-id]'); if (t) open(t.dataset.id); });
  const fileIn = $('[data-file]', el);
  const doUpload = async files => { if (!can('media.upload')) return; const got = await uploadFiles([...files], folder && !folder.startsWith('__') ? folder : ''); if (got.length) { toast(`${got.length} file${got.length > 1 ? 's' : ''} uploaded. Add alt text and a credit before using ${got.length > 1 ? 'them' : 'it'}.`); folder = ''; paint(); open(got[0]); } };
  [$('[data-up]', el), $('[data-up2]', el)].forEach(b => b.addEventListener('click', () => fileIn.click()));
  fileIn.addEventListener('change', () => { doUpload(fileIn.files); fileIn.value = ''; });
  const drop = $('[data-drop]', el);
  ['dragenter', 'dragover'].forEach(t => listen(el, t, e => { if ([...(e.dataTransfer.types || [])].includes('Files')) { e.preventDefault(); drop.classList.add('is-over'); } }));
  listen(el, 'dragleave', e => { if (!el.contains(e.relatedTarget)) drop.classList.remove('is-over'); });
  listen(el, 'drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); drop.classList.remove('is-over'); doUpload(e.dataTransfer.files); } });
  paint();
  if (sel && allMedia().includes(sel)) open(sel);
  if (args[0] === 'upload') setTimeout(() => fileIn.click(), 100);
};

function detail(box, id, refresh, close) {
  const S = st(), m = mediaMeta(id), item = S.media.items[id] || {}, uses = usage(id), pdf = m.type === 'application/pdf';
  const pos = (m.pos || '50% 50%').split(' ').map(parseFloat);
  const lics = LICS.includes(m.lic) || !m.lic ? LICS : [m.lic, ...LICS];
  box.hidden = false;
  box.innerHTML = `<header class="ml__dh"><h2>${esc(m.name || id)}</h2><button type="button" class="ib" data-close aria-label="Close details">${ic('close')}</button></header>
  ${pdf ? `<p class="tile__doc tile__doc--big">${ic('file')}<span>PDF document</span></p>` : `<div class="focal" data-focal>${thumb(id, { w: 960 }).replace('loading="lazy"', '')}<span class="focal__dot" style="left:${pos[0]}%;top:${pos[1]}%"></span></div>
  <p class="f__h">Click the photo to set its focal point. Crops on the site keep that point in view.</p>
  <div class="crops">${[['16 / 9', 'Wide'], ['4 / 5', 'Portrait'], ['1 / 1', 'Square'], ['3 / 1', 'Banner']].map(([r, l]) => `<figure><div style="aspect-ratio:${r}">${thumb(id, { w: 480 })}</div><figcaption>${l}</figcaption></figure>`).join('')}</div>`}
  <form data-mform novalidate>
    ${F.area('alt', 'Alt text', m.alt, { rows: 2, max: 160, hint: 'Describe what is in the photo for people using screen readers.' })}
    ${F.text('caption', 'Caption', m.caption)}
    <div class="grid2">${F.text('credit', 'Credit', m.credit, { ph: 'Photographer or source' })}${F.select('lic', 'Licence', m.lic || '', [['', 'Choose…'], ...lics.map(l => [l, l])])}</div>
    ${F.text('src', 'Source link', m.src, { ph: 'https://commons.wikimedia.org/…' })}
    <div class="grid2">${F.text('rights', 'Rights notes', m.rights, { ph: 'Editorial use only' })}${F.text('expires', 'Licence expires', m.expires, { type: 'date' })}</div>
    <div class="grid2">${F.select('folder', 'Folder', m.folder, S.media.folders)}${F.text('tags', 'Tags', (m.tags || []).join(', '), { ph: 'old city, christmas' })}</div>
  </form>
  <dl class="meta"><div><dt>File</dt><dd>${esc(id)}</dd></div>${m.w ? `<div><dt>Size</dt><dd>${m.w} × ${m.h}${m.size ? ' · ' + fmtSize(m.size) : ''}</dd></div>` : ''}<div><dt>Added</dt><dd>${esc(fDay(m.added))}${m.by ? ' by ' + esc(m.by) : ''}</dd></div>${item.replace ? `<div><dt>Replaced</dt><dd>${esc(fDay(item.replacedAt))} by ${esc(item.replacedBy || '')}</dd></div>` : ''}</dl>
  <section class="uses"><h3>Used in ${uses.length ? `${uses.length} place${uses.length > 1 ? 's' : ''}` : 'nothing yet'}</h3>${uses.length ? `<ul>${uses.map(u => `<li>${u.href ? `<a href="${u.href}">${esc(u.label)}</a>` : esc(u.label)}</li>`).join('')}</ul>` : '<p class="muted">Safe to delete.</p>'}</section>
  <div class="pubbtns">${btn('Save details', { icon: 'check', cls: 'b--pri', attrs: 'data-msave' })}${btn('Replace file', { icon: 'refresh', cls: 'b--ghost', attrs: 'data-repl' })}<input type="file" data-rfile accept="${pdf ? 'application/pdf' : 'image/*'}" hidden>${btn('Download', { icon: 'download', cls: 'b--ghost', attrs: 'data-dl' })}${btn('Delete', { icon: 'trash', cls: 'b--danger-ghost', attrs: 'data-mdel', disabled: !can('media.delete'), title: can('media.delete') ? '' : `Your role (${me().role}) can’t delete media` })}</div>`;
  JD.media.hydrate(box); bindForm(box);
  $('[data-close]', box).addEventListener('click', close);
  let newPos = m.pos || '50% 50%';
  const foc = $('[data-focal]', box);
  if (foc) foc.addEventListener('click', e => { const r = foc.getBoundingClientRect(); const x = Math.round((e.clientX - r.left) / r.width * 100), y = Math.round((e.clientY - r.top) / r.height * 100); newPos = `${x}% ${y}%`; $('.focal__dot', foc).style.cssText = `left:${x}%;top:${y}%`; $$('.crops img', box).forEach(i => { i.style.objectPosition = newPos; }); });
  $('[data-msave]', box).addEventListener('click', () => {
    const f = readForm($('[data-mform]', box));
    if (/^Unknown/.test(f.lic) && uses.length) toast('Saved. This file is in use but its licence is unknown: replace it or confirm the rights before launch.', 'warn');
    save(S2 => { const it = S2.media.items[id] = S2.media.items[id] || {}; Object.assign(it, { alt: f.alt.trim(), caption: f.caption.trim(), credit: f.credit.trim(), lic: f.lic, src: f.src.trim(), rights: f.rights.trim(), expires: f.expires, folder: f.folder, tags: f.tags.split(/\s*,\s*/).filter(Boolean), pos: newPos }); }, { action: 'updated media details for', type: 'media', title: f.alt.trim() || id, href: `#/media/item/${id}` });
    if (!/^Unknown/.test(f.lic) || !uses.length) toast('Details saved'); refresh();
  });
  $('[data-dl]', box).addEventListener('click', async () => { const a = D.createElement('a'); a.download = m.name || id; a.href = /^m-/.test(item.replace || id) ? await JD.media.url(item.replace || id) : thumbSrc(id, 2200); a.click(); });
  const rf = $('[data-rfile]', box);
  $('[data-repl]', box).addEventListener('click', () => rf.click());
  rf.addEventListener('change', async () => {
    const f = rf.files[0]; if (!f) return; const r = await shrink(f);
    if (/^m-/.test(id)) { await JD.media.put(id, r.blob); save(S2 => Object.assign(S2.media.items[id], { size: r.blob.size, w: r.w || m.w, h: r.h || m.h, name: f.name, replacedAt: nowIso(), replacedBy: me().name }), { action: 'replaced the file for', type: 'media', title: m.alt || id }); }
    else { const nid = uid('m-'); await JD.media.put(nid, r.blob); save(S2 => { S2.media.items[nid] = { folder: m.folder, alt: m.alt, credit: '', lic: '', tags: m.tags || [], added: nowIso(), name: f.name, size: r.blob.size, w: r.w, h: r.h, type: r.blob.type, by: me().name, replacing: id }; Object.assign(S2.media.items[id], { replace: nid, replacedAt: nowIso(), replacedBy: me().name }); }, { action: 'replaced the file for', type: 'media', title: m.alt || id }); }
    toast(`File replaced everywhere it is used (${uses.length} place${uses.length === 1 ? '' : 's'}). Check the credit and licence.`); refresh();
  });
  $('[data-mdel]', box).addEventListener('click', async () => {
    if (uses.length) { modal({ title: 'This file is in use', body: `<p>Remove it from these places before deleting it:</p><ul>${uses.map(u => `<li>${u.href ? `<a href="${u.href}">${esc(u.label)}</a>` : esc(u.label)}</li>`).join('')}</ul>` }); return; }
    if (!(await ask('Delete this file?', `<p>${esc(m.name || m.alt || id)} is not used anywhere. ${/^m-/.test(id) ? 'It will be removed from this browser.' : 'It will be hidden from the library.'}</p>`, 'Delete file', true))) return;
    if (/^m-/.test(id)) await JD.media.del(id).catch(() => {});
    save(S2 => { if (/^m-/.test(id)) delete S2.media.items[id]; else S2.media.items[id].deleted = true; }, { action: 'deleted media', type: 'media', title: m.name || m.alt || id });
    toast('Deleted'); close();
  });
}

/* picker used by every editor */
function pickMedia(o = {}) {
  return new Promise(res => {
    let chosen = null, q = '', folder = '';
    const list = () => allMedia().filter(id => isImg(id) && (!folder || mediaMeta(id).folder === folder) && (!q || [mediaMeta(id).alt, mediaMeta(id).credit, mediaMeta(id).name, id, (mediaMeta(id).tags || []).join(' ')].join(' ').toLowerCase().includes(q))).sort((a, b) => (mediaMeta(b).added || '').localeCompare(mediaMeta(a).added || ''));
    modal({
      title: o.title || 'Choose an image', size: 'full',
      body: `<div class="tools"><label class="tools__q">${ic('search')}<span class="sr">Search</span><input type="search" data-pq placeholder="Search the library"></label><label><span class="sr">Folder</span><select data-pf><option value="">All folders</option>${st().media.folders.map(f => `<option>${esc(f)}</option>`).join('')}</select></label>${can('media.upload') ? `${btn('Upload new', { icon: 'upload', cls: 'b--ghost', attrs: 'data-pup' })}<input type="file" data-pfile accept="image/*" hidden>` : ''}</div><div class="grid grid--pick" data-pg></div>`,
      foot: `<p class="muted grow" data-psel>Nothing selected</p><button class="b b--ghost" value="cancel">Cancel</button><button class="b b--pri" value="ok" data-pok disabled>Use this image</button>`,
      onMount: d => {
        const g = $('[data-pg]', d);
        const paint = () => { g.innerHTML = list().map(id => tile(id, id === chosen)).join(''); JD.media.hydrate(g); };
        $('[data-pq]', d).addEventListener('input', e => { q = e.target.value.toLowerCase(); paint(); });
        $('[data-pf]', d).addEventListener('change', e => { folder = e.target.value; paint(); });
        g.addEventListener('click', e => { const t = e.target.closest('[data-id]'); if (!t) return; chosen = t.dataset.id; $$('.tile', g).forEach(x => { x.classList.toggle('is-sel', x === t); x.setAttribute('aria-pressed', String(x === t)); }); const m = mediaMeta(chosen); $('[data-psel]', d).innerHTML = `<b>${esc(m.alt || m.name || chosen)}</b>${m.credit ? ' · ' + esc(m.credit) : ''}${needsWork(chosen) ? ` · ${ic('alert', 'i--inline')} needs alt text or a credit` : ''}`; $('[data-pok]', d).disabled = false; });
        g.addEventListener('dblclick', e => { if (e.target.closest('[data-id]')) d.close('ok'); });
        const pf = $('[data-pfile]', d);
        $('[data-pup]', d)?.addEventListener('click', () => pf.click());
        pf?.addEventListener('change', async () => { const got = await uploadFiles([...pf.files]); if (got[0]) { chosen = got[0]; q = ''; folder = ''; paint(); $('[data-pok]', d).disabled = false; $('[data-psel]', d).innerHTML = `<b>${esc(pf.files[0].name)}</b> uploaded. Add its alt text and credit in the Media Library.`; } });
        paint(); $('[data-pq]', d).focus();
      },
      onClose: v => res(v === 'ok' ? chosen : null),
    });
  });
}

/* ---- 90-misc.js ---- */
/* ---------- Team members ---------- */
R.team = (el, args) => {
  const S = st();
  if (args[0]) return memberEditor(el, args[0]);
  el.innerHTML = `${head('Team Members', 'Profiles on Meet the Team and each correspondent’s page. Order here is the order on the site.', `<a class="b b--pri" href="#/team/new">${ic('plus')}<span>Add a person</span></a>`)}
  <ol class="people">${S.team.map((m, i) => `<li class="person${m.visible === false ? ' is-hidden' : ''}">${thumb(m.img, { cls: 'th--port' })}<div><a class="tbl__title" href="#/team/${m.id}">${esc(m.name)}</a><small>${esc(m.role)}</small>${m.visible === false ? '<span class="flag">Hidden</span>' : ''}</div><span class="person__b"><button type="button" class="ib" data-mv="-1" data-i="${i}" aria-label="Move ${esc(m.name)} earlier"${i === 0 ? ' disabled' : ''}>${ic('chev-u')}</button><button type="button" class="ib" data-mv="1" data-i="${i}" aria-label="Move ${esc(m.name)} later"${i === S.team.length - 1 ? ' disabled' : ''}>${ic('chev-d')}</button><a class="ib" href="#/team/${m.id}" aria-label="Edit ${esc(m.name)}">${ic('edit')}</a></span></li>`).join('')}</ol>
  ${note('Biographies are taken word for word from the current Jerusalem Dateline site.')}`;
  $$('[data-mv]', el).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, j = i + +b.dataset.mv; save(S2 => { [S2.team[i], S2.team[j]] = [S2.team[j], S2.team[i]]; }, { action: 'reordered the team', type: 'team', title: S.team[i].name }); rerender(); }));
};
function memberEditor(el, id) {
  const S = st(), orig = id === 'new' ? null : V.member(S, id);
  if (id !== 'new' && !orig) { el.innerHTML = `${head('Not found')}<p><a href="#/team">Back</a></p>`; return; }
  let m = orig ? clone(orig) : { id: '', name: '', role: '', img: '', short: '', bio: [], site: '', visible: true };
  const paint = () => {
    el.innerHTML = `${head(orig ? esc(m.name) : 'Add a person', '<a href="#/team">Team Members</a>', orig ? `<a class="b b--ghost" href="${esc(U.member(m))}" target="_blank" rel="noopener">${ic('external')}<span>View profile</span></a>` : '')}
    <form class="ed" data-form novalidate><div class="ed__main"><section class="card">
      <div class="grid2">${F.text('name', 'Name', m.name, { req: true })}${F.text('role', 'Role', m.role, { ph: 'Middle East Correspondent' })}</div>
      ${F.area('short', 'Short introduction', m.short, { rows: 2, max: 220, hint: 'Shown on the team grid.' })}
      ${F.area('bio', 'Biography', (m.bio || []).join('\n\n'), { rows: 14, hint: 'Leave a blank line between paragraphs.' })}
      ${F.text('site', 'Personal website', m.site, { ph: 'https://' })}
    </section></div>
    <aside class="ed__side"><section class="card card--pub"><header class="card__h"><h2>Profile</h2></header>${F.check('visible', 'Show on the site', m.visible !== false)}<div class="pubbtns">${btn('Save', { icon: 'check', cls: 'b--pri', attrs: 'data-save' })}${btn('Preview', { icon: 'eye', cls: 'b--ghost', attrs: 'data-prev' })}</div></section>
    <section class="card"><header class="card__h"><h2>Photo</h2></header><div>${thumb(m.img, { cls: 'th--port' })}</div><p class="row">${btn('Choose', { cls: 'b--sm b--ghost', attrs: 'data-pick' })}</p><p class="f__h">Set the focal point in the Media Library so faces stay in frame.</p></section></aside></form>`;
    const form = $('[data-form]', el); let dirty = false;
    form.addEventListener('input', () => { dirty = true; guard = () => dirty; });
    const collect = () => { const f = readForm(form); return { ...m, id: orig ? m.id : V.slug(f.name), name: f.name.trim(), role: f.role.trim(), short: f.short.trim(), bio: f.bio.split(/\n\s*\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean), site: f.site.trim(), visible: !!f.visible }; };
    $('[data-pick]', el).addEventListener('click', async () => { const x = await pickMedia({ title: 'Profile photo' }); if (x) { m = collect(); m.img = x; paint(); } });
    $('[data-prev]', el).addEventListener('click', () => { const n = collect(); if (!n.id) n.id = 'preview-person'; previewItem('member', { ...n, file: undefined }, orig && orig.id, `member.html?m=${encodeURIComponent(n.id)}`); });
    $('[data-save]', el).addEventListener('click', () => {
      const n = collect(); if (!n.name) { toast('Add a name.', 'warn'); return; }
      if (!orig && st().team.some(x => x.id === n.id)) { toast('Someone with that name is already on the team.', 'warn'); return; }
      save(S2 => { const i = S2.team.findIndex(x => x.id === n.id); if (i > -1) S2.team[i] = n; else S2.team.push(n); }, { action: orig ? 'updated a profile' : 'added a team member', type: 'team', title: n.name, href: `#/team/${n.id}` });
      guard = null; toast('Profile saved'); go(`#/team/${n.id}`);
    });
  };
  paint();
}

/* ---------- Newsletter ---------- */
R.newsletter = (el, args) => {
  const S = st(), N = S.newsletter;
  if (args[0] && args[0] !== 'subscribers') return editionEditor(el, args[0]);
  const subs = (N.subscribersDemo || 0) + (N.signups || []).length;
  const tabs = `<div class="tabs"><a class="tab${args[0] ? '' : ' is-on'}" href="#/newsletter">Editions <b>${N.editions.length}</b></a><a class="tab${args[0] === 'subscribers' ? ' is-on' : ''}" href="#/newsletter/subscribers">Subscribers</a></div>`;
  const headH = head('Newsletter', 'The Dateline Dispatch: the week’s episode, reports from the bureau and Scripture, every Friday.', `<a class="b b--pri" href="#/newsletter/new">${ic('plus')}<span>New edition</span></a>`);
  if (args[0] === 'subscribers') {
    el.innerHTML = `${headH}${tabs}
    <section class="kpis kpis--3"><div class="kpi"><b>${V.num(subs)}</b><span>Subscribers</span><small>Demo figure plus signups made in this browser</small>${demoTag()}</div><div class="kpi"><b>${(N.signups || []).length}</b><span>Signups from this browser</span><small>Footer, homepage, recipe and Dispatch page forms</small></div><div class="kpi"><b>${N.editions.filter(e => e.status === 'sent').length}</b><span>Editions sent</span><small>Assembled from published content</small></div></section>
    ${note('Only the email’s domain is kept from demo signups, never the full address. In production the list lives in CBN’s email platform, which handles consent, double opt-in and unsubscribes.')}
    ${(N.signups || []).length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">When</th><th scope="col">Form</th><th scope="col">Email domain</th></tr></thead><tbody>${N.signups.map(x => `<tr><td>${esc(fJ(x.at))}</td><td>${esc(x.source)}</td><td>@${esc(x.domain)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty-b">${ic('mail')}<p>No signups yet. Try the form in the <a href="index.html#dispatch" target="_blank">site footer</a>.</p></div>`}`;
    return;
  }
  const eds = N.editions.slice().sort((a, b) => b.date.localeCompare(a.date));
  el.innerHTML = `${headH}${tabs}
  <div class="tblwrap"><table class="tbl tbl--list"><thead><tr><th scope="col">Date</th><th scope="col">Subject</th><th scope="col">Contents</th><th scope="col">Status</th><th scope="col" class="num">Recipients</th></tr></thead><tbody>${eds.map(e => `<tr data-href="#/newsletter/${e.id}"><td>${esc(V.date(e.date, { short: true }))}</td><td><a class="tbl__title" href="#/newsletter/${e.id}">${esc(e.subject)}</a>${e.sample ? ' <span class="flag">Assembled for the concept</span>' : ''}</td><td><small>${e.episode ? '1 episode · ' : ''}${(e.articles || []).length} reports${e.scripture ? ' · ' + esc(e.scripture) : ''}</small></td><td>${chip(e.status)}${e.status === 'scheduled' && e.sendAt ? `<small>${esc(fJ(e.sendAt))} Jerusalem</small>` : ''}</td><td class="num">${e.recipients ? V.num(e.recipients) + ' ' + demoTag('Demo') : '–'}</td></tr>`).join('')}</tbody></table></div>
  ${note('Sending is simulated. No email leaves this browser; production sends through CBN’s email platform.')}`;
  $('tbody', el).addEventListener('click', e => { const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a')) go(tr.dataset.href); });
};
function editionEditor(el, id) {
  const S = st(), orig = id === 'new' ? null : S.newsletter.editions.find(e => e.id === id);
  if (id !== 'new' && !orig) { el.innerHTML = `${head('Not found')}<p><a href="#/newsletter">Back</a></p>`; return; }
  const next = (() => { const d = new Date(jDate() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((5 - d.getUTCDay() + 7) % 7 || 7)); return d.toISOString().slice(0, 10); })();
  let e = orig ? clone(orig) : { id: 'ed-' + next + '-' + Date.now().toString(36).slice(-3), date: next, status: 'draft', subject: '', intro: '', episode: (V.episodes(S)[0] || {}).slug, articles: V.articles(S).slice(0, 3).map(a => a.slug), scripture: V.weekScripture(S).ref, sendAt: zoneIn(next + 'T15:00') };
  const ro = orig && orig.status === 'sent';
  const preview = x => { const ep = V.ep(S, x.episode), arts = (x.articles || []).map(s => V.art(S, s)).filter(Boolean), v = V.verse(S, x.scripture); return `<div class="mail"><p class="mail__meta"><b>From:</b> Jerusalem Dateline<br><b>Subject:</b> ${esc(x.subject || '(no subject)')}</p><div class="mail__body"><img src="brand/jd-logo-800.png" alt="Jerusalem Dateline" width="800" height="251" class="mail__logo"><p class="mail__date">${esc(V.date(x.date))} · From the Old City, Jerusalem</p><p>${esc(x.intro)}</p>${ep ? `<div class="mail__ep">${thumb(ep.thumb, { cls: 'th--16x9' })}<p class="mail__k">This week’s episode</p><h3>${esc(ep.title)}</h3><p class="mail__btn">Watch now</p></div>` : ''}${arts.length ? `<p class="mail__k">From the bureau</p><ul class="mail__arts">${arts.map(a => `<li>${thumb(a.image, { cls: 'th--16x9 th--sm' })}<span><b>${esc(a.title)}</b><small>${esc((a.authors || []).join(', '))}</small></span></li>`).join('')}</ul>` : ''}${v.text ? `<blockquote class="mail__v">${esc(v.text)}<footer>${esc(x.scripture)} ${esc(v.tr)}</footer></blockquote>` : ''}<p class="mail__foot">You are receiving this because you signed up at jerusalemdateline.com. Unsubscribe · Update preferences<br>CBN News · Jerusalem Dateline</p></div></div>`; };
  const paint = () => {
    el.innerHTML = `${head(orig ? esc(e.subject) : 'New edition', '<a href="#/newsletter">Newsletter</a>')}
    ${ro ? note(`Sent ${esc(V.date(e.date))}${e.recipients ? ` to ${V.num(e.recipients)} subscribers (demo figure)` : ''}. Sent editions can’t be edited.`) : ''}
    <form class="ed" data-form novalidate><div class="ed__main"><section class="card">
      ${F.text('subject', 'Subject line', e.subject, { req: true, max: 70, attrs: ro ? 'disabled' : '' })}
      ${F.area('intro', 'Opening note', e.intro, { rows: 3, attrs: ro ? 'disabled' : '' })}
      <div class="grid2">${F.text('date', 'Edition date', e.date, { type: 'date', attrs: ro ? 'disabled' : '' })}${F.text('scripture', 'Scripture', e.scripture, { attrs: ro ? 'disabled' : '' })}</div>
      ${F.select('episode', 'Episode', e.episode, [['', 'None'], ...V.episodes(S).slice(0, 12).map(x => [x.slug, `${V.date(x.date, { short: true })}: ${x.title}`])], { attrs: ro ? 'disabled' : '' })}
      ${F.chips('articles', 'Reports (up to four)', e.articles, V.articles(S).slice(0, 14).map(a => [a.slug, a.title]), { cls: 'f--chips-list' })}
    </section></div>
    <aside class="ed__side"><section class="card card--pub"><header class="card__h"><h2>Sending</h2>${chip(e.status)}</header>
      ${ro ? '' : F.zone('sendAt', 'Send at', e.sendAt)}
      <div class="pubbtns">${ro ? '' : `${btn('Save draft', { cls: 'b--ghost', attrs: 'data-act="draft"' })}${btn('Schedule', { icon: 'calendar', cls: 'b--pri', attrs: 'data-act="scheduled"' })}${btn('Send now', { icon: 'send', cls: 'b--gold', attrs: 'data-act="sent"' })}`}${btn('Send a test', { icon: 'mail', cls: 'b--ghost', attrs: 'data-test' })}</div>
      <p class="f__h">Simulated: nothing is emailed from this demo.</p></section>
      <section class="card"><header class="card__h"><h2>Email preview</h2></header><div data-mail>${preview(e)}</div></section></aside></form>`;
    const form = $('[data-form]', el); bindForm(form); JD.media.hydrate(el);
    const collect = () => { const f = readForm(form); return ro ? e : { ...e, subject: f.subject.trim(), intro: f.intro.trim(), date: f.date, scripture: f.scripture.trim(), episode: f.episode, articles: (f.articles || []).slice(0, 4), sendAt: f.sendAt || e.sendAt }; };
    form.addEventListener('input', () => { $('[data-mail]', el).innerHTML = preview(collect()); JD.media.hydrate(el); });
    form.addEventListener('change', ev => { if (ev.target.name === 'articles' && (readForm(form).articles || []).length > 4) { ev.target.checked = false; toast('Up to four reports per edition.', 'warn'); } });
    $('[data-test]', el).addEventListener('click', () => toast(`Simulated: a test of “${esc(collect().subject || 'this edition')}” would go to your own inbox. Nothing was sent.`));
    $$('[data-act]', el).forEach(b => b.addEventListener('click', async () => {
      const n = collect(), act = b.dataset.act; if (!n.subject) { toast('Add a subject line.', 'warn'); return; }
      if (act === 'scheduled' && (!n.sendAt || new Date(n.sendAt) <= new Date())) { toast('Choose a future send time.', 'warn'); return; }
      if (act === 'sent' && !(await ask('Send this edition now?', '<p>In the demo this only marks the edition as sent. No email goes out.</p>', 'Mark as sent'))) return;
      n.status = act; if (act === 'sent') { n.recipients = (st().newsletter.subscribersDemo || 0) + (st().newsletter.signups || []).length; n.sentAt = nowIso(); n.date = jDate(); }
      save(S2 => { const i = S2.newsletter.editions.findIndex(x => x.id === n.id); if (i > -1) S2.newsletter.editions[i] = n; else S2.newsletter.editions.unshift(n); }, { action: act === 'sent' ? 'sent (simulated) the Dispatch' : act === 'scheduled' ? 'scheduled the Dispatch' : 'saved a Dispatch draft', type: 'newsletter', title: n.subject, href: `#/newsletter/${n.id}` });
      toast(act === 'sent' ? 'Marked as sent (simulated). It now appears in the archive on the Dispatch page.' : act === 'scheduled' ? `Scheduled for ${esc(fJ(n.sendAt))} Jerusalem` : 'Draft saved'); go(`#/newsletter/${n.id}`);
    }));
  };
  paint();
}

/* ---------- Resources ---------- */
R.resources = el => {
  const S = st();
  el.innerHTML = `${head('Resources', 'Books, series and study guides on the Resources page, in this order.', btn('Add a resource', { icon: 'plus', cls: 'b--pri', attrs: 'data-add' }))}
  <div class="tblwrap"><table class="tbl tbl--list"><thead><tr><th scope="col" class="w-th"><span class="sr">Image</span></th><th scope="col">Resource</th><th scope="col">Type</th><th scope="col">Shown</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>${S.resources.map((r, i) => `<tr><td>${thumb(r.img, { cls: 'th--16x9' })}</td><td><b>${esc(r.title)}</b><small>${esc(r.url)}</small></td><td>${esc(r.type)}</td><td><label class="sw"><input type="checkbox" data-vis="${i}"${r.visible !== false ? ' checked' : ''}><span class="sr">Show ${esc(r.title)}</span></label></td><td class="nowrap"><button type="button" class="ib" data-mv="-1" data-i="${i}" aria-label="Move up"${i === 0 ? ' disabled' : ''}>${ic('chev-u')}</button><button type="button" class="ib" data-mv="1" data-i="${i}" aria-label="Move down"${i === S.resources.length - 1 ? ' disabled' : ''}>${ic('chev-d')}</button><button type="button" class="ib" data-edit="${i}" aria-label="Edit ${esc(r.title)}">${ic('edit')}</button></td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-vis]', el).forEach(c => c.addEventListener('change', () => { save(S2 => { S2.resources[+c.dataset.vis].visible = c.checked; }, { action: c.checked ? 'showed a resource' : 'hid a resource', type: 'resource', title: S.resources[+c.dataset.vis].title }); toast(c.checked ? 'Shown on the Resources page' : 'Hidden from the Resources page'); }));
  $$('[data-mv]', el).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, j = i + +b.dataset.mv; save(S2 => { [S2.resources[i], S2.resources[j]] = [S2.resources[j], S2.resources[i]]; }); rerender(); }));
  const edit = i => {
    const r = i == null ? { id: uid('res'), type: 'Study guide', title: '', desc: '', url: '', cta: 'Learn more', img: '', visible: true } : clone(st().resources[i]); let img = r.img;
    modal({ title: i == null ? 'Add a resource' : 'Edit resource', size: 'wide', body: `<div class="grid2">${F.text('title', 'Title', r.title, { req: true })}${F.select('type', 'Type', r.type, ['Book', 'Video series', 'Study guide', 'Devotional', 'Podcast', 'Website', 'Teaching'].concat(r.type && !['Book', 'Video series', 'Study guide', 'Devotional', 'Podcast', 'Website', 'Teaching'].includes(r.type) ? [r.type] : []))}</div>${F.area('desc', 'Description', r.desc, { rows: 3 })}<div class="grid2">${F.text('url', 'Link', r.url, { ph: 'https://' })}${F.text('cta', 'Button text', r.cta)}</div><div class="f"><span class="f__l">Image</span><div class="row" data-rimg>${thumb(img, { cls: 'th--16x9 th--sm' })}${btn('Choose', { cls: 'b--sm b--ghost', attrs: 'data-pick' })}</div></div>`,
      foot: `${i != null ? '<button class="b b--danger-ghost" value="delete" formnovalidate>Delete</button><span class="grow"></span>' : ''}<button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b b--pri" value="ok">Save</button>`,
      onMount: d => $('[data-pick]', d).addEventListener('click', async () => { const m = await pickMedia({ title: 'Resource image' }); if (m) { img = m; $('[data-rimg] .th', d).outerHTML = thumb(img, { cls: 'th--16x9 th--sm' }); JD.media.hydrate(d); } }),
      onClose: async (v, d) => {
        if (v === 'delete') { if (await ask('Delete this resource?', `<p>${esc(r.title)}</p>`, 'Delete', true)) { save(S2 => { S2.resources.splice(i, 1); }, { action: 'deleted a resource', type: 'resource', title: r.title }); rerender(); } return; }
        if (v !== 'ok') return; const f = readForm($('form', d));
        if (f.url && !/^https?:\/\//.test(f.url)) { toast('Links must start with https://', 'warn'); return; }
        const n = { ...r, title: f.title.trim(), type: f.type, desc: f.desc.trim(), url: f.url.trim(), cta: f.cta.trim(), img };
        save(S2 => { if (i == null) S2.resources.push(n); else S2.resources[i] = n; }, { action: i == null ? 'added a resource' : 'updated a resource', type: 'resource', title: n.title, href: '#/resources' }); toast('Saved'); rerender();
      } });
  };
  $('[data-add]', el).addEventListener('click', () => edit(null));
  $$('[data-edit]', el).forEach(b => b.addEventListener('click', () => edit(+b.dataset.edit)));
};

/* ---------- Support & giving ---------- */
const GIVE_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(cbn\.com|cbnisrael\.org)(\/|$)/i;
R.giving = el => {
  const S = st(), g = S.giving;
  el.innerHTML = `${head('Support & Giving', 'The Support the Ministry page and the giving box on the homepage. Gifts always complete on CBN’s secure giving pages.')}
  ${note('<b>No payments happen on this site.</b> Buttons open CBN’s official giving pages (securegiving.cbn.com and cbn.com) in a new tab. Links to any other address are refused.')}
  <form class="ed" data-form novalidate><div class="ed__main">
    <section class="card">${F.text('headline', 'Page headline', g.headline)}${F.area('intro', 'Introduction', g.intro, { rows: 3 })}${F.area('homeMessage', 'Homepage giving text', g.homeMessage, { rows: 3 })}</section>
    <section class="card"><header class="card__h"><h2>Suggested amounts</h2></header><div class="grid4">${[0, 1, 2].map(i => F.text('amt' + i, `Amount ${i + 1} ($)`, g.amounts[i], { type: 'number', attrs: 'min="1" step="1"' })).join('')}${F.text('defaultAmount', 'Selected first ($)', g.defaultAmount, { type: 'number', attrs: 'min="1"' })}</div></section>
    <section class="card"><header class="card__h"><h2>Official giving links</h2></header>
      ${F.text('monthlyBase', 'Monthly giving (amount is added to the end)', g.monthlyBase, { hint: 'Monthly gifts open this address followed by the amount.' })}
      ${F.text('giveNowUrl', 'One-time gift', g.giveNowUrl)}
      ${F.text('oneTimeUrl', 'Jerusalem Dateline giving page', g.oneTimeUrl)}
      <p class="row" data-tests></p>
    </section>
    <section class="card"><header class="card__h"><h2>Letter</h2></header>${F.area('letter', 'Letter from the bureau', (g.letter || []).join('\n\n'), { rows: 9, hint: 'Taken word for word from the current giving page. Leave a blank line between paragraphs.' })}</section>
    <section class="card"><header class="card__h"><h2>What gifts make possible</h2></header>${(g.impact || []).map((x, i) => `<div class="grid2">${F.text('it' + i, 'Title', x.title)}${F.text('ix' + i, 'Text', x.text)}</div>`).join('')}</section>
  </div><aside class="ed__side"><section class="card card--pub"><header class="card__h"><h2>Publish</h2></header><div class="pubbtns">${btn('Save and publish', { icon: 'send', cls: 'b--gold', attrs: 'data-save' })}<a class="b b--ghost" href="give.html" target="_blank" rel="noopener">${ic('external')}<span>View the page</span></a></div><p class="f__h" data-gmsg></p></section></aside></form>`;
  const form = $('[data-form]', el);
  const tests = () => { const f = readForm(form); $('[data-tests]', el).innerHTML = `<a class="b b--sm b--ghost" href="${esc(f.monthlyBase + (f.defaultAmount || 50))}" target="_blank" rel="noopener">${ic('external')}<span>Test monthly $${esc(f.defaultAmount)}</span></a><a class="b b--sm b--ghost" href="${esc(f.giveNowUrl)}" target="_blank" rel="noopener">${ic('external')}<span>Test one-time</span></a>`; };
  form.addEventListener('input', tests); tests();
  $('[data-save]', el).addEventListener('click', () => {
    const f = readForm(form); const bad = ['monthlyBase', 'giveNowUrl', 'oneTimeUrl'].filter(k => !GIVE_HOSTS.test(f[k].trim()));
    if (bad.length) { $('[data-gmsg]', el).innerHTML = `${ic('alert', 'i--inline')} Giving links must go to CBN’s official giving pages (cbn.com, securegiving.cbn.com or cbnisrael.org) over https.`; toast('Not saved: a giving link points outside CBN’s official giving system.', 'warn'); return; }
    const amounts = [0, 1, 2].map(i => Math.round(+f['amt' + i])).filter(n => n > 0);
    if (amounts.length < 3) { toast('Add three suggested amounts.', 'warn'); return; }
    save(S2 => { Object.assign(S2.giving, { headline: f.headline.trim(), intro: f.intro.trim(), homeMessage: f.homeMessage.trim(), amounts, defaultAmount: amounts.includes(+f.defaultAmount) ? +f.defaultAmount : amounts[1], monthlyBase: f.monthlyBase.trim(), giveNowUrl: f.giveNowUrl.trim(), oneTimeUrl: f.oneTimeUrl.trim(), letter: f.letter.split(/\n\s*\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean), impact: S2.giving.impact.map((x, i) => ({ ...x, title: f['it' + i].trim(), text: f['ix' + i].trim() })) }); }, { action: 'updated the giving page', type: 'giving', title: f.headline.trim(), href: '#/giving' });
    toast('Giving page updated'); rerender();
  });
};

/* ---------- Analytics (simulated) ---------- */
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function demoSeries(days) {
  const r = rng(20261222), out = [], end = new Date(jDate() + 'T12:00:00Z');
  for (let i = 89; i >= 0; i--) { const d = new Date(end.getTime() - i * 864e5); const dow = d.getUTCDay(); const base = 4200 + (89 - i) * 9; const bump = dow === 3 || dow === 6 ? 1.55 : dow === 4 || dow === 0 ? 1.2 : 1; out.push({ d: d.toISOString().slice(0, 10), v: Math.round(base * bump * (0.86 + r() * 0.28)) }); }
  return out.slice(-days);
}
function lineChart(data, o = {}) {
  const W = 760, H = 240, P = { l: 48, r: 12, t: 14, b: 28 };
  const max = Math.ceil(Math.max(...data.map(x => x.v)) / 2000) * 2000, n = data.length;
  const x = i => P.l + i * (W - P.l - P.r) / (n - 1), y = v => H - P.b - v / max * (H - P.t - P.b);
  const ticks = [0, max / 2, max];
  const xt = data.map((p, i) => [p, i]).filter(([, i]) => i === 0 || i === n - 1 || i % Math.ceil(n / 5) === 0);
  return `<div class="chart" data-line='${esc(JSON.stringify({ data, max, W, H, P }))}'><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label)}" tabindex="0">${ticks.map(t => `<line class="chart__grid" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text class="chart__ax" x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${V.compact(t)}</text>`).join('')}${xt.map(([p, i]) => `<text class="chart__ax" x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${esc(new Date(p.d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }))}</text>`).join('')}<path class="chart__area" d="M${x(0)} ${y(0)} ${data.map((p, i) => `L${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ')} L${x(n - 1)} ${y(0)}Z"/><path class="chart__line" d="${data.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ')}"/><line class="chart__xh" y1="${P.t}" y2="${H - P.b}" hidden/><circle class="chart__dot" r="4.5" hidden/></svg><div class="chart__tip" hidden></div></div>`;
}
function bindLine(root) {
  $$('[data-line]', root).forEach(c => {
    const { data, max, W, H, P } = JSON.parse(c.dataset.line); const svg = $('svg', c), tip = $('.chart__tip', c), xh = $('.chart__xh', c), dot = $('.chart__dot', c), n = data.length;
    const x = i => P.l + i * (W - P.l - P.r) / (n - 1), y = v => H - P.b - v / max * (H - P.t - P.b);
    let cur = n - 1;
    const show = i => { cur = Math.max(0, Math.min(n - 1, i)); const p = data[cur]; xh.hidden = dot.hidden = tip.hidden = false; xh.setAttribute('x1', x(cur)); xh.setAttribute('x2', x(cur)); dot.setAttribute('cx', x(cur)); dot.setAttribute('cy', y(p.v)); tip.textContent = ''; const b = D.createElement('b'); b.textContent = V.num(p.v); const s = D.createElement('span'); s.textContent = ' visits · ' + new Date(p.d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }); tip.append(b, s); const r = svg.getBoundingClientRect(), k = r.width / W; tip.style.left = Math.min(r.width - 170, Math.max(0, x(cur) * k - 80)) + 'px'; tip.style.top = Math.max(0, y(p.v) * k - 46) + 'px'; };
    const hide = () => { xh.hidden = dot.hidden = tip.hidden = true; };
    svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width * W; show(Math.round((px - P.l) / ((W - P.l - P.r) / (n - 1)))); });
    svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide); svg.addEventListener('focus', () => show(cur));
    svg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { show(cur - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { show(cur + 1); e.preventDefault(); } });
  });
}
const barList = (rows, o = {}) => { const max = Math.max(...rows.map(r => r[1])); return `<ul class="bars">${rows.map(([l, v, sub]) => `<li tabindex="0" title="${esc(l)}: ${esc(o.fmt ? o.fmt(v) : V.num(v))}"><span class="bars__l">${esc(l)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="bars__t"><i style="width:${(v / max * 100).toFixed(1)}%"></i></span><b>${esc(o.fmt ? o.fmt(v) : V.num(v))}</b></li>`).join('')}</ul>`; };
const tableOf = (cols, rows) => `<table class="tbl tbl--compact"><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="num">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
R.analytics = (el, args) => {
  const S = st(), days = [7, 30, 90].includes(+args[0]) ? +args[0] : 30;
  const ser = demoSeries(days), r = rng(days * 7 + 3);
  const total = ser.reduce((a, b) => a + b.v, 0), prev = demoSeries(Math.min(90, days * 2)).slice(0, Math.max(1, Math.min(90, days * 2) - days)).reduce((a, b) => a + b.v, 0) || total;
  const k = total / 30;
  const pages = [['Homepage', 0.24], ['Watch: episode library', 0.16], ['Latest episode page', 0.13], ['News from Jerusalem', 0.11], ['Walk Through Scripture map', 0.09], ['Pray for Jerusalem', 0.05], ['Chocolate challah recipe', 0.04]].map(([l, s]) => [l, Math.round(total * s * (0.9 + r() * 0.2))]);
  const sources = [['YouTube', .34], ['Search engines', .22], ['Direct', .16], ['Facebook', .12], ['Dateline Dispatch email', .09], ['CBN.com', .07]].map(([l, s]) => [l, Math.round(total * s)]);
  const walkViews = pages[4][1]; // place opens are a share of Walk Through Scripture map visits
  const places = S.places.slice().map((p, i) => [p.name, Math.round(walkViews * (0.05 + ((i * 37) % 11) / 100) * (0.8 + r() * 0.4))]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const eps = V.episodes(S).filter(e => e.views).sort((a, b) => b.views - a.views).slice(0, 6).map(e => [e.title, e.views, V.date(e.date, { short: true })]);
  el.innerHTML = `${head('Analytics', 'How people find and use the site.')}
  <div class="banner banner--demo">${ic('alert')}<p><b>Demo data.</b> Visits, pages, sources and map figures on this page are generated for the layout and are <b>not</b> Jerusalem Dateline’s audience numbers. In production this page reads Google Analytics 4 and YouTube Analytics. The YouTube view counts below are real public figures.</p></div>
  <div class="tools"><span class="tools__lab">Date range</span>${[7, 30, 90].map(d => `<a class="tab${d === days ? ' is-on' : ''}" href="#/analytics/${d}">Last ${d} days</a>`).join('')}</div>
  <section class="kpis kpis--4">
    <div class="kpi"><b>${V.compact(total)}</b><span>Visits</span><small>${total >= prev ? '+' : '−'}${Math.abs(Math.round((total / prev - 1) * 100))}% on the previous ${days} days</small>${demoTag()}</div>
    <div class="kpi"><b>${(2.6 + r() * .6).toFixed(1)}</b><span>Pages per visit</span><small>Across all visits</small>${demoTag()}</div>
    <div class="kpi"><b>${Math.round(k * days * .021).toLocaleString('en-US')}</b><span>Episode plays on the site</span><small>Embedded player starts</small>${demoTag()}</div>
    <div class="kpi"><b>${Math.round(k * days * .0016)}</b><span>Dispatch signups</span><small>From site forms</small>${demoTag()}</div>
  </section>
  <div class="ov ov--an">
    <section class="card ov__wide"><header class="card__h"><h2>Visits per day</h2>${demoTag()}<button type="button" class="linkbtn" data-tbl="vis">Show as table</button></header>${lineChart(ser, { label: `Visits per day, last ${days} days (demo data)` })}<div data-tblv="vis" hidden>${tableOf(['Date', 'Visits'], ser.map(p => [p.d, V.num(p.v)]))}</div><p class="f__h">Peaks follow the Wednesday and Saturday YouTube premieres (simulated pattern). Hover or use the arrow keys for each day.</p></section>
    <section class="card"><header class="card__h"><h2>Most-watched episodes</h2>${chip('published', 'Real data')}</header>${barList(eps, { fmt: V.compact })}<p class="f__h">Public YouTube view counts recorded on ${esc(V.date((V.episodes(S)[0] || {}).viewsAsOf || jDate()))}.</p></section>
    <section class="card"><header class="card__h"><h2>Top pages</h2>${demoTag()}</header>${barList(pages, { fmt: V.compact })}</section>
    <section class="card"><header class="card__h"><h2>Where visitors come from</h2>${demoTag()}</header>${barList(sources, { fmt: v => Math.round(v / total * 100) + '%' })}</section>
    <section class="card"><header class="card__h"><h2>Most-opened places on the map</h2>${demoTag()}</header>${barList(places, { fmt: V.num })}<p class="f__h">Times a place’s panel was opened on the map, out of ${V.num(walkViews)} map visits.</p></section>
  </div>`;
  bindLine(el);
  $$('[data-tbl]', el).forEach(b => b.addEventListener('click', () => { const t = $(`[data-tblv="${b.dataset.tbl}"]`, el); t.hidden = !t.hidden; b.textContent = t.hidden ? 'Show as table' : 'Hide table'; }));
};

/* ---------- Users, roles, activity ---------- */
R.users = (el, args) => {
  const S = st(), tab = args[0] || 'people';
  const tabs = `<div class="tabs">${[['people', 'People', S.users.length], ['roles', 'Roles and permissions', Object.keys(S.roles).length], ['activity', 'Activity', S.activity.length]].map(([k, l, n]) => `<a class="tab${tab === k ? ' is-on' : ''}" href="#/users/${k}">${l} <b>${n}</b></a>`).join('')}</div>`;
  const headH = head('User Management', 'Who can use the Newsroom and what each role can do.', tab === 'people' ? btn('Add a person', { icon: 'plus', cls: 'b--pri', attrs: 'data-add' }) : '');
  const ssoNote = note('<b>Demo accounts.</b> These are not real people. In production, staff sign in with CBN single sign-on and multi-factor authentication; an Administrator assigns roles, and the server checks every permission. Removing a person here doesn’t affect any real account.', 'note--warn');
  if (tab === 'roles') {
    const roles = Object.keys(S.roles);
    el.innerHTML = `${headH}${tabs}${ssoNote}<form data-form><div class="tblwrap"><table class="tbl matrix"><thead><tr><th scope="col">Permission</th>${roles.map(r => `<th scope="col">${esc(r)}</th>`).join('')}</tr></thead><tbody>${PERMS.map(([p, l]) => `<tr><th scope="row">${esc(l)}</th>${roles.map(r => { const lock = r === 'Administrator' && ['users', 'settings'].includes(p); return `<td><label class="mx"><input type="checkbox" name="${esc(r)}|${p}"${S.roles[r].includes(p) ? ' checked' : ''}${lock || !can('users') ? ' disabled' : ''}><span class="sr">${esc(r)}: ${esc(l)}</span></label></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="pubbtns">${btn('Save permissions', { icon: 'check', cls: 'b--pri', attrs: 'data-save' })}</div><p class="f__h">Administrators always keep Users and Settings, so nobody can lock everyone out.</p></form>`;
    $('[data-save]', el).addEventListener('click', () => { const f = $('[data-form]', el); save(S2 => { roles.forEach(r => { S2.roles[r] = PERMS.map(([p]) => p).filter(p => { const c = f.elements[`${r}|${p}`]; return c && (c.checked || c.disabled && S2.roles[r].includes(p)); }); }); }, { action: 'changed role permissions', type: 'users', title: '', href: '#/users/roles' }); toast('Permissions saved. Menus update right away; try switching role.'); paintNav(); rerender(); });
    return;
  }
  if (tab === 'activity') {
    const who = args[1] || '', types = [...new Set(S.activity.map(a => a.type).filter(Boolean))].sort();
    el.innerHTML = `${headH}${tabs}<div class="tools"><label><span class="sr">Person</span><select data-who><option value="">Everyone</option>${[...new Set(S.activity.map(a => a.who))].map(w => `<option${w === who ? ' selected' : ''}>${esc(w)}</option>`).join('')}</select></label><label><span class="sr">Type</span><select data-type><option value="">All types</option>${types.map(t => `<option>${esc(t)}</option>`).join('')}</select></label></div><section class="card"><ul class="act" data-list></ul></section>`;
    const paint = () => { const w = $('[data-who]', el).value, t = $('[data-type]', el).value; $('[data-list]', el).innerHTML = S.activity.filter(a => (!w || a.who === w) && (!t || a.type === t)).map(actRow).join('') || '<li class="empty-s">No activity.</li>'; };
    $('[data-who]', el).addEventListener('change', paint); $('[data-type]', el).addEventListener('change', paint); paint();
    return;
  }
  el.innerHTML = `${headH}${tabs}${ssoNote}<div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Last active</th><th scope="col">Status</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>${S.users.map(u => `<tr${u.active ? '' : ' class="is-off"'}><td><b>${esc(u.name)}</b>${me().uid === u.id ? ' <span class="flag">You</span>' : ''}</td><td>${esc(u.email)}</td><td><select data-role="${u.id}" aria-label="Role for ${esc(u.name)}"${me().uid === u.id ? ' disabled' : ''}>${Object.keys(S.roles).map(r => `<option${r === u.role ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select></td><td><small>${esc(ago(u.lastSeen))}</small></td><td>${chip(u.active ? 'active' : 'inactive', u.active ? 'Active' : 'Deactivated')}</td><td class="nowrap"><a class="b b--sm b--ghost" href="#/users/activity/${encodeURIComponent(u.name)}">Activity</a>${me().uid === u.id ? '' : btn(u.active ? 'Deactivate' : 'Reactivate', { cls: 'b--sm b--ghost', attrs: `data-tog="${u.id}"` })}</td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-role]', el).forEach(s => s.addEventListener('change', () => { const u = S.users.find(x => x.id === s.dataset.role); save(S2 => { S2.users.find(x => x.id === u.id).role = s.value; }, { action: `changed ${u.name}’s role to`, type: 'users', title: s.value }); toast(`${esc(u.name)} is now ${esc(s.value)}`); }));
  $$('[data-tog]', el).forEach(b => b.addEventListener('click', () => { const u = S.users.find(x => x.id === b.dataset.tog); save(S2 => { const x = S2.users.find(y => y.id === u.id); x.active = !x.active; }, { action: u.active ? 'deactivated' : 'reactivated', type: 'users', title: u.name }); rerender(); }));
  $('[data-add]', el)?.addEventListener('click', () => modal({ title: 'Add a person', body: `${F.text('name', 'Name', '', { req: true })}${F.text('email', 'Work email', '', { type: 'email', req: true, ph: 'name@example.org' })}${F.select('role', 'Role', 'Contributor', Object.keys(S.roles))}<p class="f__h">In production, people are added from CBN’s staff directory and receive a single sign-on invitation. Here the person only appears on the demo sign-in screen.</p>`, foot: `<button class="b b--ghost" value="cancel" formnovalidate>Cancel</button><button class="b b--pri" value="ok">Add</button>`, onClose: (v, d) => { if (v !== 'ok') return; const f = readForm($('form', d)); if (!f.name.trim()) return; save(S2 => { S2.users.push({ id: uid('u'), name: f.name.trim(), email: f.email.trim(), role: f.role, active: true, lastSeen: '' }); }, { action: 'added a user', type: 'users', title: `${f.name.trim()} (${f.role})` }); toast('Added. They can now be chosen on the demo sign-in screen.'); rerender(); } }));
};

/* ---------- Website settings ---------- */
R.settings = el => {
  const S = st(), s = S.settings;
  const lsBytes = (localStorage.getItem(JD.KEY) || '').length * 2;
  el.innerHTML = `${head('Website Settings', 'Site-wide text, social links and search settings.')}
  <form class="ed" data-form novalidate><div class="ed__main">
    <section class="card"><header class="card__h"><h2>Identity</h2></header>${F.text('siteName', 'Site name', s.siteName)}${F.text('tagline', 'Tagline', s.tagline)}${F.area('footerBlurb', 'Footer description', s.footerBlurb, { rows: 3 })}</section>
    <section class="card"><header class="card__h"><h2>Social and YouTube</h2></header><div class="grid2">${F.text('youtube', 'YouTube channel', s.social.youtube)}${F.text('facebook', 'Facebook', s.social.facebook)}${F.text('x', 'X', s.social.x)}${F.text('instagram', 'Instagram', s.social.instagram)}</div>${F.text('playlist', 'Episode playlist ID', s.playlist, { hint: 'New uploads in this playlist arrive as episodes in production.' })}</section>
    <section class="card"><header class="card__h"><h2>Search engines</h2></header>${F.text('seoSuffix', 'Title ending', s.seoSuffix)}${F.area('defaultDesc', 'Default description', s.defaultDesc, { rows: 2, max: 160 })}
      <div class="lockrow">${ic('lock')}<p><b>Hidden from search engines.</b> Every page of this proposal carries noindex and nofollow, and that can’t be switched off here. The real site would turn indexing on at launch.</p></div></section>
    <section class="card"><header class="card__h"><h2>Time zones</h2></header><p>The Newsroom shows <b>Jerusalem</b> (Asia/Jerusalem) and <b>New York</b> (America/New_York). Daylight-saving rules come from the browser’s time-zone database, so each date converts correctly.</p></section>
  </div><aside class="ed__side">
    <section class="card card--pub"><header class="card__h"><h2>Save</h2></header><div class="pubbtns">${btn('Save settings', { icon: 'check', cls: 'b--pri', attrs: 'data-save' })}</div></section>
    <section class="card"><header class="card__h"><h2>Demo data</h2></header><p class="muted">Changes are stored in this browser: ${fmtSize(lsBytes)} of text, plus uploaded files.</p><p class="row">${btn('Export JSON', { icon: 'download', cls: 'b--sm b--ghost', attrs: 'data-export' })}${btn('Import JSON', { icon: 'upload', cls: 'b--sm b--ghost', attrs: 'data-import' })}<input type="file" accept="application/json" data-ifile hidden></p></section>
    <section class="card card--danger"><header class="card__h"><h2>Reset the demo</h2></header><p class="muted">Restores all original concept content in this browser and removes uploads.</p>${btn('Reset demo…', { icon: 'refresh', cls: 'b--danger-ghost', attrs: 'data-reset2' })}</section>
  </aside></form>`;
  $('[data-save]', el).addEventListener('click', () => { const f = readForm($('[data-form]', el)); const bad = ['youtube', 'facebook', 'x', 'instagram'].filter(k => f[k] && !/^https:\/\//.test(f[k])); if (bad.length) { toast('Social links must start with https://', 'warn'); return; } save(S2 => { Object.assign(S2.settings, { siteName: f.siteName.trim(), tagline: f.tagline.trim(), footerBlurb: f.footerBlurb.trim(), playlist: f.playlist.trim(), seoSuffix: f.seoSuffix, defaultDesc: f.defaultDesc.trim(), social: { youtube: f.youtube.trim(), facebook: f.facebook.trim(), x: f.x.trim(), instagram: f.instagram.trim() } }); }, { action: 'updated site settings', type: 'settings', title: '' }); toast('Settings saved'); });
  $('[data-reset2]', el).addEventListener('click', resetDemo);
  $('[data-export]', el).addEventListener('click', () => { const raw = localStorage.getItem(JD.KEY) || JSON.stringify({}); const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); a.download = `jerusalem-dateline-newsroom-${jDate()}.json`; a.click(); });
  const fi = $('[data-ifile]', el);
  $('[data-import]', el).addEventListener('click', () => fi.click());
  fi.addEventListener('change', async () => { try { const j = JSON.parse(await fi.files[0].text()); if (j.v !== JD.seed.v) throw new Error('This file is from a different version of the demo.'); if (!(await ask('Replace the demo content?', '<p>Everything in this browser is replaced with the file’s content.</p>', 'Import', true))) return; localStorage.setItem(JD.KEY, JSON.stringify(j)); JD.reload(); toast('Imported'); rerender(); } catch (e) { toast(esc(e.message || 'That file could not be read.'), 'warn'); } });
};

/* ---- 99-boot.js ---- */
/* ---------- boot ---------- */
addEventListener('hashchange', () => route());
JD.on(() => { if (!me()) { if ($('.adm-shell')) { $('#app').innerHTML = ''; } renderSignIn(); return; } if (!guard || !guard()) { if ($('.mdl[open]')) { paintNav(); return; } route(true); } else paintNav(); });
JD.media.hydrate(D);
route(true);

})();
