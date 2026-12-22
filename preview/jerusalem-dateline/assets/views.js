/* Shared page views: used by tools/build.js to prerender and by the browser to re-render. */
(function (root) {
'use strict';
const V = {};
/* 01-core.js */
/* ---------- core helpers shared by the build (node) and the browser ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
V.esc = esc;
const attr = (k, v) => (v == null || v === false || v === '') ? '' : (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`);
V.attr = attr;
/* inline markup allowed inside body text: <b>, <i>, <em>, <strong> and links to http(s) or site pages; everything else is escaped */
V.inline = x => esc(x).replace(/&lt;(\/?)(b|i|em|strong)&gt;/g, '<$1$2>').replace(/&lt;a href=&quot;((?:https?:\/\/|[a-z0-9-]+\.html)(?:(?!&quot;)[^<>])*)&quot;&gt;/g, '<a href="$1">').replace(/&lt;\/a&gt;/g, '</a>');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON = MONTHS.map(m => m.slice(0, 3));
function pd(s) { if (!s) return null; if (s instanceof Date) return s; const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(s); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0))) : new Date(s); }
V.pd = pd;
V.date = (s, o = {}) => { const d = pd(s); if (!d || isNaN(d)) return ''; return o.short ? `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}` : `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; };
V.dateNum = s => { const d = pd(s); return d ? `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}` : ''; };
V.dur = sec => { sec = Math.max(0, Math.round(sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };
V.mins = sec => `${Math.round((sec || 0) / 60)} min`;
V.iso = sec => `PT${Math.floor(sec / 3600) ? Math.floor(sec / 3600) + 'H' : ''}${Math.floor(sec % 3600 / 60)}M${sec % 60}S`;
V.slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
V.coord = (lat, lon) => `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`;
V.num = n => (n == null ? '' : Number(n).toLocaleString('en-US'));
V.compact = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n || 0);

/* ---------- lookups ---------- */
const NOW = () => (typeof window !== 'undefined' && window.JD_NOW) ? window.JD_NOW() : new Date();
V.now = NOW;
function live(item) {
  if (!item) return false;
  if (item.status === 'published') return true;
  if (item.status === 'scheduled' && item.publishAt && pd(item.publishAt) <= NOW()) return true;
  return false;
}
V.live = live;
V.episodes = (S, o = {}) => S.episodes.filter(e => o.all || live(e)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
V.articles = (S, o = {}) => S.articles.filter(a => o.all || live(a)).sort((a, b) => (b.publishAt || b.date || '').localeCompare(a.publishAt || a.date || ''));
V.ep = (S, k) => S.episodes.find(e => e.slug === k || e.id === k);
V.art = (S, k) => S.articles.find(a => a.slug === k);
V.place = (S, k) => S.places.find(p => p.id === k);
V.member = (S, k) => S.team.find(m => m.id === k);
V.team = S => S.team.filter(m => m.visible !== false);
V.featuredEp = S => { const h = V.homeCfg(S); const all = V.episodes(S); return (h.featuredEpisode && h.featuredEpisode !== 'auto' && all.find(e => e.slug === h.featuredEpisode || e.id === h.featuredEpisode)) || all.find(e => e.featured) || all[0]; };
V.homeCfg = S => (S.__preview === 'home-draft' ? S.home.draft : S.home.live);
V.verse = (S, ref) => { const c = S.scripture && S.scripture.custom && S.scripture.custom[ref]; if (c && c.text) return { ref, text: c.text, tr: c.tr || 'KJV' }; const t = (S.scriptureText && S.scriptureText[ref]) || (typeof JD_SCRIPTURE !== 'undefined' && JD_SCRIPTURE[ref]); return t ? (typeof t === 'string' ? { ref, text: t, tr: 'KJV' } : t) : { ref, text: '', tr: '' }; };
V.weekScripture = S => { const now = NOW().toISOString().slice(0, 10); const ws = (S.scripture.weeks || []).filter(w => w.status !== 'draft' && w.week <= now).sort((a, b) => b.week.localeCompare(a.week)); return ws[0] || S.scripture.weeks[0]; };
V.cat = (S, id) => (S.cats.find(c => c.id === id) || { id, name: id });
V.epCat = (S, id) => (S.epCats.find(c => c.id === id) || { id, name: id });

/* ---------- urls ---------- */
const U = V.U = {
  ep: e => e ? (e.file || `episode.html?e=${encodeURIComponent(e.slug)}`) : 'watch.html',
  art: a => a ? (a.file || `article.html?a=${encodeURIComponent(a.slug)}`) : 'news.html',
  place: p => p ? (p.file || `place.html?p=${encodeURIComponent(p.id)}`) : 'walk.html',
  member: m => m ? (m.file || `team.html#${m.id}`) : 'team.html',
  cat: c => `news.html?cat=${encodeURIComponent(c)}`,
  journey: j => `walk.html?journey=${encodeURIComponent(j)}`,
  yt: (id, t) => `https://www.youtube.com/watch?v=${id}${t ? '&t=' + t + 's' : ''}`,
  vid: (e, t) => e.vimeo ? `https://vimeo.com/${e.vimeo}${t ? '#t=' + t + 's' : ''}` : `https://www.youtube.com/watch?v=${e.youtube}${t ? '&t=' + t + 's' : ''}`,
};

/* ---------- images ---------- */
V.imgMeta = (S, id) => { if (!id) return null; const b = S.images[id], o = S.media && S.media.items && S.media.items[id]; return b || o ? Object.assign({}, b || {}, o || {}) : null; };
V.pic = (S, id, o = {}) => {
  if (!id) return o.fallback === false ? '' : `<span class="pic-empty${o.cls ? ' ' + o.cls : ''}" aria-hidden="true"></span>`;
  const meta = V.imgMeta(S, id) || {};
  if (meta.replace && meta.replace !== id) return V.pic(S, meta.replace, Object.assign({}, o, { alt: o.alt != null ? o.alt : meta.alt, pos: o.pos || meta.pos }));
  const alt = o.alt != null ? o.alt : (meta.alt || '');
  const cls = o.cls ? ` class="${o.cls}"` : '';
  if (/^m-/.test(id)) return `<img${cls} data-idb="${esc(id)}" alt="${esc(alt)}"${meta.w ? ` width="${meta.w}" height="${meta.h}"` : ''} loading="lazy" decoding="async" style="object-position:${esc(o.pos || meta.pos || '50% 50%')}">`;
  if (/^(https?:|data:|blob:)/.test(id)) return `<img${cls} src="${esc(id)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const m = S.images[id]; if (!m) return `<span class="pic-empty${o.cls ? ' ' + o.cls : ''}" aria-hidden="true"></span>`;
  const ws = m.ws, big = ws[ws.length - 1];
  const want = o.w || 960; const first = ws.find(w => w >= want) || big;
  const h = Math.round(m.h * Math.min(big, m.w) / m.w);
  return `<img${cls} src="img/${id}-${first}.webp" srcset="${ws.map(w => `img/${id}-${w}.webp ${Math.min(w, m.w)}w`).join(', ')}" sizes="${o.sizes || '(max-width: 760px) 100vw, 50vw'}" width="${Math.min(big, m.w)}" height="${h}" alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" style="object-position:${esc(o.pos || meta.pos || '50% 50%')};--ph:${m.c}">`;
};
V.imgUrl = (S, id, w = 1600) => { const m = S.images[id]; if (!m) return ''; const ws = m.ws; return `img/${id}-${ws.find(x => x >= w) || ws[ws.length - 1]}.webp`; };
V.credit = (S, id) => {
  const m = V.imgMeta(S, id); if (!m || !m.credit) return '';
  const lic = m.lic && m.lic !== 'Client asset' ? ` · ${m.licurl ? `<a href="${esc(m.licurl)}" rel="noopener license" target="_blank">${esc(m.lic)}</a>` : esc(m.lic)}` : '';
  const who = m.src ? `<a href="${esc(m.src)}" rel="noopener" target="_blank">${esc(m.credit)}</a>` : esc(m.credit);
  return `${m.date ? esc(m.date.replace(/^between/, 'c.')) + ' · ' : ''}${who}${lic}`;
};
V.figure = (S, id, o = {}) => `<figure class="fig${o.cls ? ' ' + o.cls : ''}">${V.pic(S, id, o)}${(o.caption !== false) ? `<figcaption>${o.caption ? `<span>${esc(o.caption)}</span> ` : ''}<small>${V.credit(S, id)}</small></figcaption>` : ''}</figure>`;

/* ---------- icons ---------- */
V.i = (n, cls) => `<svg class="i${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;

/* ---------- small components ---------- */
V.typeTag = t => ({ news: '<span class="ctype ctype--news">News report</span>', commentary: '<span class="ctype ctype--comment">Commentary</span>', devotional: '<span class="ctype ctype--devo">Devotional</span>' }[t] || '');
V.byline = (S, a) => {
  const names = (a.authors || []).map(n => { const m = V.team(S).find(t => t.name === n); return m ? `<a href="${U.member(m)}">${esc(n)}</a>` : esc(n); });
  return names.length ? names.join(' and ') : 'CBN News';
};
V.dateline = (place, date) => `<span class="dl">${place ? `<b>${esc(place)}</b>` : ''}${place && date ? '<i aria-hidden="true"></i>' : ''}${date ? `<time datetime="${esc(String(date).slice(0, 10))}">${esc(V.date(date))}</time>` : ''}</span>`;
V.TR = { KJV: 'King James Version', WEB: 'World English Bible', ASV: 'American Standard Version' };
V.trAbbr = tr => `<abbr title="${esc(V.TR[tr || 'KJV'] || tr)}">${esc(tr || 'KJV')}</abbr>`;
V.scripture = (S, ref, o = {}) => {
  const v = V.verse(S, ref); if (!v.text) return '';
  return `<blockquote class="verse${o.cls ? ' ' + o.cls : ''}"><p>${esc(v.text)}</p><footer><cite>${esc(v.ref || ref)}</cite> ${V.trAbbr(v.tr)}</footer></blockquote>`;
};
V.refList = (S, refs) => (refs || []).length ? `<ul class="refs">${refs.map(r => `<li><button type="button" class="ref" data-ref="${esc(r)}" aria-expanded="false">${esc(r)}</button><div class="ref__pop" hidden>${esc(V.verse(S, r).text)} <small>KJV</small></div></li>`).join('')}</ul>` : '';
V.certainty = (S, p, o = {}) => { const c = S.certainty[p.certainty] || S.certainty.established; return `<span class="cert cert--${esc(p.certainty)}"${o.title ? '' : ` title="${esc(p.certaintyNote || c.note)}"`}><i aria-hidden="true"></i>${esc(c.label)}</span>`; };
V.empty = (msg, cta) => `<div class="empty"><p>${msg}</p>${cta || ''}</div>`;

/* 02-chrome.js */
/* ---------- icon sprite (24px grid, 1.6 stroke) ---------- */
const ICONS = {
  play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  'chev-l': '<path d="m15 5-7 7 7 7"/>', 'chev-r': '<path d="m9 5 7 7-7 7"/>', 'chev-d': '<path d="m5 9 7 7 7-7"/>', 'chev-u': '<path d="m5 15 7-7 7 7"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  bookmark: '<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>',
  bookmarked: '<path d="M6 3.5h12v17l-6-4.2-6 4.2z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pin: '<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
  print: '<path d="M7 9V3.5h10V9M7 17H4.5V10h15v7H17"/><path d="M7 14h10v6.5H7z"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5.5H4.5V6H10"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  locate: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  edit: '<path d="M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 15v5h16v-5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="9" cy="10" r="2"/><path d="m3.5 18 5.5-5.5 4 4 3-3 4.5 4.5"/>',
  video: '<rect x="2.5" y="5.5" width="14" height="13" rx="1"/><path d="m16.5 10 5-3v10l-5-3z"/>',
  file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  grip: '<circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/>',
  youtube: '<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8z" fill="currentColor" stroke="none"/><path d="m10 15 5.2-3L10 9z" fill="var(--yt-play, #fff)" stroke="none"/>',
  facebook: '<path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.5v3.3h2.8V22H14V11.8h2.8l.4-3.3z" fill="currentColor" stroke="none"/>',
  x: '<path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.3l-4.9-6.4L5.3 21H2.2l7.2-8.2L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" fill="currentColor" stroke="none"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  heart: '<path d="M12 20s-8-4.8-8-10.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.6C20 15.2 12 20 12 20z"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/>',
  radio: '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
  layout: '<rect x="3" y="3.5" width="18" height="17" rx="1"/><path d="M3 9h18M10 9v11.5"/>',
  map: '<path d="m3 6 6-2.5 6 2.5 6-2.5v14.5L15 20.5 9 18l-6 2.5z"/><path d="M9 3.5V18M15 6v14.5"/>',
  route: '<circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M8.2 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.8"/>',
  hands: '<path d="M12 21v-6M12 15 8.5 11.5V5.2a1.4 1.4 0 0 1 2.8 0V11M12 15l3.5-3.5V5.2a1.4 1.4 0 0 0-2.8 0V11"/><path d="M8.5 9 5.4 12a3 3 0 0 0 0 4.2L9 20M15.5 9l3.1 3a3 3 0 0 1 0 4.2L15 20"/>',
  folder: '<path d="M3 6.5V19h18V8.5h-9L10 6H3.5"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3M20 16V6"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/><circle cx="12" cy="12" r="6.5"/>',
  logout: '<path d="M14 4h5.5v16H14M10 8l-4 4 4 4M6 12h10"/>',
  undo: '<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 8v4.5l3 1.8"/>',
  archive: '<rect x="3" y="4" width="18" height="4.5"/><path d="M4.5 8.5V20h15V8.5M10 12.5h4"/>',
  copy: '<rect x="8" y="8" width="12.5" height="12.5" rx="1"/><path d="M16 8V3.5H3.5V16H8"/>',
  alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17v.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  monitor: '<rect x="2.5" y="4" width="19" height="12.5" rx="1"/><path d="M8 20.5h8M12 16.5v4"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M11 18.5h2"/>',
  bold: '<path d="M7 4.5h6a3.5 3.5 0 0 1 0 7H7zM7 11.5h7a4 4 0 0 1 0 8H7z"/>',
  italic: '<path d="M10 4.5h8M6 19.5h8M14.5 4.5l-5 15"/>',
  quote: '<path d="M9.5 7H5v5.5h4.5V17c0 1.5-1 2.5-2.5 2.5M19 7h-4.5v5.5H19V17c0 1.5-1 2.5-2.5 2.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
  heading: '<path d="M5 4v16M15 4v16M5 12h10M18.5 20v-7l-2 1"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  crop: '<path d="M6 2.5V18h15.5M2.5 6H18v15.5"/>',
  refresh: '<path d="M20 11.5A8 8 0 0 0 5.6 6.6L4 8.5M4 4v4.5h4.5M4 12.5a8 8 0 0 0 14.4 4.9L20 15.5M20 20v-4.5h-4.5"/>',
  send: '<path d="M21 3 3 10.5l7 3 3 7z"/><path d="m21 3-11 10.5"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="1"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  candle: '<path d="M9 21V10h6v11M7 21h10M12 10V8M12 2.5c1.5 1.8 1.8 3 0 4.5-1.8-1.5-1.5-2.7 0-4.5z"/>',
  scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7M6 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2zM8 7v11a2 2 0 0 1-2 2M11 9h5M11 13h5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  zoomin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"/>',
  zoomout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6"/>',
  captions: '<rect x="2.5" y="5" width="19" height="14" rx="1"/><path d="M10 10.5a2.2 2.2 0 1 0 0 3M17 10.5a2.2 2.2 0 1 0 0 3"/>',
  transcript: '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>',
};
V.sprite = () => `<svg class="sprite" aria-hidden="true" width="0" height="0" style="position:absolute"><defs>${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}
<pattern id="pat-star" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" stroke-width=".8"><path d="M28 10 33 23 46 28 33 33 28 46 23 33 10 28 23 23Z"/><rect x="18" y="18" width="20" height="20"/><rect x="18" y="18" width="20" height="20" transform="rotate(45 28 28)"/><path d="M0 0 10 10M56 0 46 10M0 56l10-10M56 56 46 46"/></g></pattern>
<filter id="f-paper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .38  0 0 0 0 .30  0 0 0 0 .18  0 0 0 .07 0"/></filter>
</defs></svg>`;

/* ---------- motifs ---------- */
V.skyline = (S, o = {}) => {
  const a = S.art.skyline;
  return `<svg class="skyline${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${a.w} ${a.h}" preserveAspectRatio="${o.par || 'xMidYMax slice'}" aria-hidden="true" focusable="false">${o.fill !== false ? `<path class="skyline__fill" d="${a.fill}"/>` : ''}${o.line !== false ? `<path class="skyline__line" d="${a.line}" pathLength="1"${o.offset ? ` transform="translate(0 ${o.offset})"` : ''}/>` : ''}</svg>`;
};
V.olive = (S, o = {}) => {
  const b = S.art.olive;
  return `<svg class="olive${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${b.w} ${b.h}" aria-hidden="true" focusable="false"><path class="olive__stem" d="${b.stem}" pathLength="1"/>${b.fruit.map(f => `<path class="olive__twig" d="M${f.sx} ${f.sy}L${f.cx} ${f.cy}"/>`).join('')}${b.leaves.map(l => `<path class="olive__leaf" style="--i:${l.i}" d="${l.d}" transform="${l.t}"/>`).join('')}${b.fruit.map((f, i) => `<circle class="olive__fruit" style="--i:${10 + i}" cx="${f.cx}" cy="${f.cy}" r="${f.r}"/>`).join('')}</svg>`;
};
V.postmark = (label, date) => `<svg class="postmark" viewBox="0 0 200 120" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="46" stroke-width="2"/><circle cx="60" cy="60" r="36" stroke-width="1"/>${[0, 1, 2, 3, 4].map(i => `<path d="M114 ${36 + i * 12}c10-6 18 6 28 0s18 6 28 0 18 6 28 0" stroke-width="2"/>`).join('')}</g><defs><path id="pm-arc" d="M24 60a36 36 0 0 1 72 0"/><path id="pm-arc2" d="M20 62a40 40 0 0 0 80 0"/></defs><text font-size="9.5" letter-spacing="2" fill="currentColor"><textPath href="#pm-arc" startOffset="50%" text-anchor="middle">${esc(label)}</textPath></text><text x="60" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${esc(date)}</text><text font-size="8" letter-spacing="2.4" fill="currentColor"><textPath href="#pm-arc2" startOffset="50%" text-anchor="middle">31.77 N  35.21 E</textPath></text></svg>`;
V.cross = () => `<svg class="crossmark" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1v14M2 5h8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;

/* ---------- navigation model ---------- */
V.nav = S => {
  const ep = V.featuredEp(S), art = V.articles(S)[0];
  return [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'watch', label: 'Watch', href: 'watch.html', feature: ep && { img: ep.thumb, kicker: 'Latest episode', title: ep.title, href: U.ep(ep) }, links: [
      ['Latest episode', U.ep(ep)], ['Episode library', 'watch.html'], ['Special reports', 'watch.html?cat=special'], ['Interviews', 'watch.html?cat=interviews'], ['Archaeology', 'watch.html?cat=archaeology'], ['Faith stories', 'watch.html?cat=faith'], ['Continue watching', 'watch.html#continue'], ['Saved episodes', 'watch.html#saved']] },
    { id: 'news', label: 'News', href: 'news.html', feature: art && { img: art.image, kicker: art.location ? art.location.split(',')[0] : 'From the bureau', title: art.title, href: U.art(art) }, links: [['All reports', 'news.html'], ...S.cats.map(c => [c.name, U.cat(c.id)])] },
    { id: 'faith', label: 'Biblical Perspective', href: 'faith.html', feature: { img: 'c-olives-view', kicker: 'This week', title: 'Pray for the peace of Jerusalem', href: 'pray.html' }, links: [['Scripture of the week', 'faith.html#week'], ['Devotionals', 'faith.html#devotionals'], ['Pray for Jerusalem', 'pray.html'], ['Stories of faith', 'faith.html#stories'], ['Archaeology and the Bible', 'faith.html#archaeology'], ['Watch faith stories', 'watch.html?cat=faith']] },
    { id: 'walk', label: 'Explore the Holy Land', href: 'walk.html', feature: { img: 'c-kinneret', kicker: 'Walk Through Scripture', title: 'Discover the places where Jesus walked', href: 'walk.html' }, links: [['The interactive map', 'walk.html'], ...S.journeys.map(j => [j.title, U.journey(j.id)]), ['Every location', 'walk.html#places'], ['Through the Streets of Jerusalem', 'streets.html']] },
    { id: 'team', label: 'Meet the Team', href: 'team.html', feature: { img: 'jd-team-rooftop', kicker: 'The Jerusalem bureau', title: 'The team behind the broadcast', href: 'team.html' }, links: [...V.team(S).map(m => [m.name, U.member(m)]), ['Behind the broadcast', 'team.html#behind']] },
    { id: 'resources', label: 'Resources', href: 'resources.html' },
    { id: 'give', label: 'Give', href: 'give.html', cls: 'give' },
  ];
};

V.ribbon = () => `<div class="ribbon" role="note"><p>A design concept for <b>Jerusalem Dateline</b>, prepared by Williams Digital. This is not the live site, and nothing you enter here is sent anywhere.</p><div><button type="button" class="ribbon__btn" data-concept>About this preview</button><a class="ribbon__btn" href="admin.html">Open the Newsroom dashboard</a></div></div>`;

V.utility = S => {
  const ep = V.featuredEp(S);
  return `<div class="util"><div class="util__in">
  <p class="util__clock" data-clock><span class="util__city">Jerusalem</span><time data-clock-time>--:--</time><span data-clock-date></span></p>
  <nav class="util__links" aria-label="Quick links"><a href="${U.ep(ep)}">${V.i('play')}Watch the latest episode</a><a href="newsletter.html">${V.i('mail')}The Dateline Dispatch</a><a class="util__give" href="give.html">Support the ministry</a></nav>
</div></div>`;
};

V.header = (S, page) => {
  const nav = V.nav(S);
  const mega = n => n.links ? `<div class="mega" id="mega-${n.id}" hidden><div class="mega__in">
    <ul class="mega__links">${n.links.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul>
    ${n.feature ? `<a class="mega__feature" href="${n.feature.href}">${V.pic(S, n.feature.img, { w: 480, sizes: '360px', alt: '' })}<span class="mega__kicker">${esc(n.feature.kicker)}</span><span class="mega__title">${esc(n.feature.title)}</span></a>` : ''}
  </div></div>` : '';
  return `<header class="hdr" data-hdr>
${V.utility(S)}
<div class="hdr__bar"><div class="hdr__in">
  <a class="hdr__logo" href="index.html" aria-label="Jerusalem Dateline home"><img class="logo-c" src="brand/jd-logo-800.png" width="800" height="251" alt="Jerusalem Dateline"><img class="logo-r" src="brand/jd-logo-reverse-800.png" width="800" height="251" alt=""></a>
  <nav class="nav" aria-label="Main"><ul class="nav__list">${nav.map(n => `<li class="nav__item${n.cls ? ' nav__item--' + n.cls : ''}"><a class="nav__link" href="${n.href}"${n.id === page ? ' aria-current="page"' : ''}>${esc(n.label)}</a>${n.links ? `<button type="button" class="nav__more" aria-expanded="false" aria-controls="mega-${n.id}"><span class="sr">${esc(n.label)} menu</span>${V.i('chev-d')}</button>${mega(n)}` : ''}</li>`).join('')}</ul></nav>
  <div class="hdr__tools"><a class="hdr__search" href="search.html" aria-label="Search">${V.i('search')}</a><button type="button" class="hdr__burger" aria-expanded="false" aria-controls="drawer">${V.i('menu')}<span>Menu</span></button></div>
</div></div>
<div class="breaking-slot" data-breaking></div>
</header>
<div class="drawer" id="drawer" hidden><div class="drawer__in">
  <div class="drawer__top"><img src="brand/jd-logo-reverse-800.png" width="800" height="251" alt="Jerusalem Dateline"><button type="button" class="drawer__close" aria-label="Close menu">${V.i('close')}</button></div>
  <form class="drawer__search" action="search.html" role="search"><label class="sr" for="dq">Search</label><input id="dq" name="q" type="search" placeholder="Search episodes, reports and places"><button aria-label="Search">${V.i('search')}</button></form>
  <ul>${nav.map(n => `<li>${n.links ? `<details><summary>${esc(n.label)}${V.i('chev-d')}</summary><ul><li><a href="${n.href}">${n.id === 'walk' ? 'Open the map' : 'Overview'}</a></li>${n.links.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></details>` : `<a href="${n.href}">${esc(n.label)}</a>`}</li>`).join('')}</ul>
  <p class="drawer__clock" data-clock><span class="util__city">Jerusalem</span> <time data-clock-time>--:--</time> <span data-clock-date></span></p>
</div></div>`;
};

V.breaking = S => {
  const b = S.breaking; const now = NOW();
  if (!b || !b.active) return '';
  if (b.start && pd(b.start) > now) return '';
  if (b.end && pd(b.end) <= now) return '';
  const live = b.priority === 'live';
  return `<div class="breaking breaking--${esc(b.priority || 'breaking')}" role="region" aria-label="${live ? 'Live now' : 'Breaking news'}"><div class="breaking__in">
  <span class="breaking__tag">${live ? '<i aria-hidden="true"></i>Live now' : b.priority === 'update' ? 'Update' : 'Breaking'}</span>
  <a class="breaking__text" href="${esc(b.link || (b.livestream ? b.livestream : 'news.html'))}"${/^https?:/.test(b.link || b.livestream || '') ? ' target="_blank" rel="noopener"' : ''}>${esc(b.headline)}</a>
  ${b.livestream ? `<a class="breaking__live" href="${esc(b.livestream)}" target="_blank" rel="noopener">${V.i('play')}Watch the livestream</a>` : ''}
  <button type="button" class="breaking__x" aria-label="Hide this banner" data-breaking-x>${V.i('close')}</button>
</div></div>`;
};

V.announce = S => {
  const a = (V.homeCfg(S).announcement) || {};
  if (!a.on || !a.text) return '';
  return `<div class="announce"><p>${esc(a.text)}${a.link ? ` <a href="${esc(a.link)}">${esc(a.linkText || 'Learn more')}</a>` : ''}</p></div>`;
};

V.footer = S => {
  const so = S.settings.social;
  const col = (h, links) => `<div class="ftr__col"><h2>${h}</h2><ul>${links.map(([l, u, ext]) => `<li><a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(l)}${ext ? `<span class="sr"> (opens in a new tab)</span>` : ''}</a></li>`).join('')}</ul></div>`;
  return `<footer class="ftr">
  <div class="ftr__sky">${V.skyline(S, { par: 'xMidYMax slice' })}</div>
  <div class="ftr__body"><div class="ftr__in">
    <div class="ftr__brand">
      <img src="brand/jd-logo-reverse-800.png" width="800" height="251" alt="Jerusalem Dateline" loading="lazy">
      <p>${esc(S.settings.footerBlurb)}</p>
      <div class="ftr__partners"><a href="https://cbn.com/news/israel" target="_blank" rel="noopener"><img src="brand/cbn-news-reverse.svg" width="80" height="32" alt="CBN News" loading="lazy"></a><a href="https://cbnisrael.org/" target="_blank" rel="noopener"><img src="brand/cbn-israel-reverse.png" width="329" height="151" alt="CBN Israel" loading="lazy"></a></div>
    </div>
    ${col('Watch', [['Latest episode', U.ep(V.featuredEp(S))], ['Episode library', 'watch.html'], ['Special reports', 'watch.html?cat=special'], ['Watch on YouTube', so.youtube, 1]])}
    ${col('Read', [['News from Jerusalem', 'news.html'], ['Biblical Perspective', 'faith.html'], ['Pray for Jerusalem', 'pray.html'], ['Resources', 'resources.html']])}
    ${col('Explore', [['Walk Through Scripture', 'walk.html'], ['Guided journeys', 'walk.html#journeys'], ['Streets of Jerusalem', 'streets.html'], ['Meet the team', 'team.html']])}
    <div class="ftr__col ftr__dispatch"><h2>The Dateline Dispatch</h2><p>New episodes and the stories behind the headlines from Israel, in your inbox.</p>
      <form class="mini-sub" data-subscribe data-source="footer"><label class="sr" for="fe">Email address</label><input id="fe" type="email" name="email" required autocomplete="email" placeholder="Email address"><button type="submit">Subscribe</button><p class="mini-sub__msg" role="status" aria-live="polite"></p></form>
      <ul class="social">${[['YouTube', so.youtube, 'youtube'], ['Facebook', so.facebook, 'facebook'], ['X', so.x, 'x'], ['Instagram', so.instagram, 'instagram']].map(([l, u, i]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener" aria-label="Jerusalem Dateline on ${l}">${V.i(i)}</a></li>`).join('')}</ul>
    </div>
  <div class="ftr__legal"><p>&copy; ${new Date().getFullYear()} CBN News &middot; Jerusalem Dateline. Scripture quotations are from the King James Version (public domain).</p><nav aria-label="Legal"><a href="contact.html">Contact the show</a><a href="https://cbn.com/terms" target="_blank" rel="noopener">Terms of Use</a><a href="https://cbn.com/privacy" target="_blank" rel="noopener">Privacy Policy</a><a href="admin.html">Newsroom</a></nav></div>
  <p class="ftr__concept">Redesign concept by Williams Digital, for review by CBN News. Not the official website. <button type="button" data-concept>About this preview</button></p>
  </div></div>
</footer>`;
};

/* ---------- page furniture ---------- */
V.pageHead = (S, o) => `<header class="phead${o.img ? ' phead--img' : ''}${o.cls ? ' ' + o.cls : ''}">
  ${o.img ? `<div class="phead__img">${V.pic(S, o.img, { w: 2200, sizes: '100vw', eager: true, alt: '', pos: o.pos })}</div>` : `<svg class="phead__pat" aria-hidden="true"><rect width="100%" height="100%" fill="url(#pat-star)"/></svg>`}
  <div class="phead__in">
    ${o.crumbs ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${o.crumbs.map(([l, h], i) => `<li>${h && i < o.crumbs.length - 1 ? `<a href="${h}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`}</li>`).join('')}</ol></nav>` : ''}
    ${o.place ? `<p class="stamp">${esc(o.place)}${o.coord ? `<span>${esc(o.coord)}</span>` : ''}</p>` : ''}
    <h1 class="phead__h">${o.title}</h1>
    ${o.lede ? `<p class="phead__lede">${o.lede}</p>` : ''}
    ${o.extra || ''}
  </div>
  ${o.img && o.credit !== false ? `<p class="phead__credit">${V.credit(S, o.img)}</p>` : ''}
  ${o.edge !== false ? `<div class="phead__edge">${V.skyline(S, { par: 'xMidYMax meet' })}</div>` : ''}
</header>`;
V.secHead = (title, o = {}) => `<div class="sh${o.cls ? ' ' + o.cls : ''}"><h2 class="sh__h"${o.id ? ` id="${o.id}"` : ''}>${title}</h2>${o.sub ? `<p class="sh__sub">${o.sub}</p>` : ''}${o.link ? `<a class="sh__link" href="${o.link[1]}">${esc(o.link[0])}</a>` : ''}</div>`;

/* 03-cards.js */
/* ---------- cards ---------- */
V.epCard = (S, e, o = {}) => `<article class="ecard${o.cls ? ' ' + o.cls : ''}" data-ep="${esc(e.slug)}">
  <a class="ecard__link" href="${U.ep(e)}">
    <span class="ecard__img">${V.pic(S, e.thumb, { w: o.w || 480, sizes: o.sizes || '(max-width: 760px) 80vw, 320px', alt: '' })}<span class="ecard__dur"><span class="sr">Runtime </span>${V.dur(e.duration)}</span><span class="ecard__play" aria-hidden="true">${V.i('play')}</span><span class="ecard__prog" aria-hidden="true"><i></i></span></span>
    <span class="ecard__meta"><time datetime="${esc(e.date)}">${V.date(e.date)}</time>${e.kind === 'special' ? '<span class="ecard__kind">Special report</span>' : ''}</span>
    <span class="ecard__title">${esc(e.title)}</span>
  </a>
  ${o.desc ? `<p class="ecard__desc">${esc(e.description)}</p>` : ''}
</article>`;

V.artCard = (S, a, o = {}) => {
  const place = (a.location || '').split(',')[0].trim();
  return `<article class="acard acard--${o.size || 'std'}${o.cls ? ' ' + o.cls : ''}">
  ${o.img !== false ? `<a class="acard__img" href="${U.art(a)}" tabindex="-1" aria-hidden="true">${V.pic(S, a.image, { w: o.size === 'lead' ? 1600 : 960, sizes: o.size === 'lead' ? '(max-width: 760px) 100vw, 60vw' : '(max-width: 760px) 100vw, 30vw', alt: '' })}</a>` : ''}
  <div class="acard__body">
    <p class="acard__meta">${place ? `<span class="dl"><b>${esc(place)}</b></span>` : ''}${V.typeTag(a.type === 'news' && !o.showType ? '' : a.type)}<span class="acard__cat"><a href="${U.cat(a.category)}">${esc(V.cat(S, a.category).name)}</a></span></p>
    <h3 class="acard__title"><a href="${U.art(a)}">${esc(a.title)}</a></h3>
    ${o.dek !== false ? `<p class="acard__dek">${esc(a.dek)}</p>` : ''}
    <p class="acard__by">${V.byline(S, a)}<time datetime="${esc(String(a.publishAt || a.date).slice(0, 10))}">${V.date(a.publishAt || a.date)}</time>${a.video ? `<span class="acard__vid">${V.i('video')}Video</span>` : ''}</p>
  </div>
</article>`;
};

V.headline = (S, a) => `<li class="hl"><time datetime="${esc(String(a.date).slice(0, 10))}">${V.date(a.publishAt || a.date, { short: true })}</time><a href="${U.art(a)}">${esc(a.title)}</a>${a.type !== 'news' ? V.typeTag(a.type) : ''}</li>`;

V.placeCard = (S, p, o = {}) => `<article class="pcard${o.cls ? ' ' + o.cls : ''}"><a href="${U.place(p)}">
  <span class="pcard__img">${V.pic(S, p.img, { w: 480, sizes: '(max-width: 760px) 50vw, 280px', alt: '' })}</span>
  <span class="pcard__region">${esc(p.region)}</span>
  <span class="pcard__name">${esc(p.name)}</span>
  ${V.certainty(S, p)}
</a></article>`;

/* ---------- player ---------- */
V.player = (S, e, o = {}) => `<div class="player${o.cls ? ' ' + o.cls : ''}" data-player data-yt="${esc(e.youtube || '')}"${e.vimeo ? ` data-vimeo="${esc(e.vimeo)}"` : ''} data-ep="${esc(e.slug)}"${o.start ? ` data-start="${o.start}"` : ''}>
  <div class="player__frame">
    <button type="button" class="player__facade" data-play aria-label="Play ${esc(e.title)}">
      ${V.pic(S, e.thumb, { w: 1600, sizes: o.sizes || '(max-width: 960px) 100vw, 60vw', alt: '', eager: o.eager })}
      <span class="player__btn">${V.i('play')}</span>
      <span class="player__lt"><span>${esc(V.date(e.date))}</span><span>${V.dur(e.duration)}</span></span>
    </button>
    <div class="player__mount" data-mount></div>
  </div>
  <div class="player__bar">
    <button type="button" data-save aria-pressed="false">${V.i('bookmark')}<span>Save</span></button>
    <button type="button" data-share>${V.i('share')}<span>Share</span></button>
    <button type="button" data-fs>${V.i('expand')}<span>Full screen</span></button>
    <a href="${U.vid(e)}" target="_blank" rel="noopener">${V.i(e.vimeo ? 'play' : 'youtube')}<span>Watch on ${e.vimeo ? 'Vimeo' : 'YouTube'}</span></a>
  </div>
</div>`;

V.chapters = (S, e, o = {}) => {
  const ch = e.chapters || [];
  if (!ch.length) return `<div class="chapters chapters--none"><p>Chapter markers have not been added to this episode yet.</p></div>`;
  return `<ol class="chapters" data-chapters="${esc(e.slug)}"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${ch.map((c, i) => `<li><button type="button" data-seek="${c.t}"><time>${V.dur(c.t)}</time><span>${esc(c.title)}</span>${V.i('play')}</button></li>`).join('')}</ol>`;
};

/* ---------- map helpers ---------- */
V.proj = (S, lon, lat) => { const p = S.map.proj; return [(lon - p.lon0) * p.c * p.k, (p.lat1 - lat) * p.k]; };
V.curve = pts => { // Catmull-Rom through points, as cubic beziers
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
V.geo = (S, o = {}) => { // shared parchment geography layer
  const m = S.map;
  return `<g class="geo">
  <rect class="geo__land" x="-400" y="-400" width="${m.size[0] + 800}" height="${m.size[1] + 800}"/>
  <path class="geo__sea" d="${m.sea}"/>
  <path class="geo__seahatch" d="${m.sea}"/>
  ${m.galilee.map(d => `<path class="geo__lake" d="${d}"/>`).join('')}${m.dead.map(d => `<path class="geo__lake" d="${d}"/>`).join('')}
  ${m.jordan.map(d => `<path class="geo__river" d="${d}"/>`).join('')}
  <path class="geo__hach" d="${m.hachures}"/>
  ${o.city ? `<path class="geo__valley" d="${m.kidron}"/><path class="geo__valley" d="${m.hinnom}"/>${m.walls.map(d => `<path class="geo__wall" d="${d}"/>`).join('')}<path class="geo__via" d="${m.via}"/>` : ''}
</g>`;
};
V.miniMap = (S, o = {}) => {
  const m = S.map, vb = o.vb || [300, 330, 1000, 1700];
  const j = S.journeys.find(x => x.id === (o.journey || 'ministry')) || S.journeys[0];
  const pts = j.stops.map(s => { const p = V.place(S, s.place); return V.proj(S, p.lon, p.lat); });
  const marks = (o.places || S.places.map(p => p.id)).map(id => V.place(S, id)).filter(Boolean);
  return `<svg class="minimap" viewBox="${vb.join(' ')}" role="img" aria-labelledby="mm-t"><title id="mm-t">Illustrated map of the Holy Land showing ${esc(j.title)}</title>
  ${V.geo(S)}
  ${m.labels.filter(l => /region|sea|water/.test(l.cls) && !/jlm/.test(l.cls)).map(l => { const [x, y] = V.proj(S, l.lon, l.lat); return `<text class="geo__label geo__label--${l.cls.split(' ')[0]}" x="${x.toFixed(0)}" y="${y.toFixed(0)}">${esc(l.t)}</text>`; }).join('')}
  <path class="minimap__route" d="${V.curve(pts)}" pathLength="1"/>
  ${marks.map(p => { const [x, y] = V.proj(S, p.lon, p.lat); return `<g class="minimap__pin minimap__pin--${esc(p.certainty)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="9"/><circle r="3.5"/></g>`; }).join('')}
  ${marks.filter(p => (o.labels || []).includes(p.id)).map(p => { const [x, y] = V.proj(S, p.lon, p.lat); return `<text class="minimap__name" x="${(x + 16).toFixed(0)}" y="${(y + 6).toFixed(0)}">${esc(p.name)}</text>`; }).join('')}
</svg>`;
};

/* 04-home.js */
/* ---------- homepage ---------- */
V.HOME_SECTIONS = [
  ['broadcast', 'Latest broadcast'], ['news', 'News from Jerusalem'], ['walk', 'Walk Through Scripture'], ['scripture', 'Scripture of the week'],
  ['faith', 'Faith from the Holy Land'], ['streets', 'Through the Streets of Jerusalem'], ['host', 'Chris Mitchell'], ['support', 'Support the ministry'], ['dispatch', 'The Dateline Dispatch'],
];

V.hero = (S, h) => {
  const imgs = (h.images && h.images.length ? h.images : ['c-olives-view']);
  const ep = V.featuredEp(S);
  const href = x => x === 'latest' ? U.ep(ep) : x;
  return `<section class="hero" data-hero aria-labelledby="hero-h">
  <div class="hero__media${imgs.length > 1 ? ' hero__media--seq' : ''}" style="--n:${imgs.length}">${imgs.map((id, i) => `<div class="hero__slide" style="--i:${i}" data-credit="${esc(V.credit(S, id))}">${V.pic(S, id, { w: 2200, sizes: '100vw', eager: i === 0, alt: '' })}</div>`).join('')}</div>
  <div class="hero__shade"></div>
  <div class="hero__in">
    <h1 class="hero__h" id="hero-h">${esc(h.headline)}</h1>
    <p class="hero__sub">${esc(h.sub)}</p>
    <div class="hero__cta"><a class="btn btn--gold" href="${esc(href(h.primary.href))}">${V.i('play')}${esc(h.primary.label)}</a><a class="btn btn--line" href="${esc(href(h.secondary.href))}">${esc(h.secondary.label)}</a></div>
  </div>
  <div class="lt" aria-label="Location"><span class="lt__rule" aria-hidden="true"></span><p class="lt__place">${esc(h.lowerThird.place)}</p><p class="lt__coord">${esc(h.lowerThird.coord)}</p><p class="lt__time" data-clock><time data-clock-time>--:--</time> <span>local time</span></p></div>
  <a class="hero__scroll" href="#main-start" aria-label="Scroll to the latest broadcast">${V.olive(S, { cls: 'olive--scroll' })}<span>Scroll</span></a>
  <p class="hero__credit" data-hero-credit>${V.credit(S, imgs[0])}</p>
  <div class="hero__sky">${V.skyline(S, { cls: 'skyline--draw' })}</div>
</section>`;
};

V.homeBroadcast = (S, h) => {
  const ep = V.featuredEp(S); if (!ep) return '';
  const prev = V.episodes(S).filter(e => e.slug !== ep.slug).slice(0, 10);
  const pres = (ep.presenters || []).map(id => V.member(S, id)).filter(Boolean);
  return `<section class="bc" id="broadcast" aria-labelledby="bc-h"><div class="wrap">
  ${V.secHead('Latest broadcast', { id: 'bc-h', cls: 'sh--light', link: ['Episode library', 'watch.html'] })}
  <div class="bc__grid">
    <div class="bc__main">${V.player(S, ep, { sizes: '(max-width: 960px) 100vw, 62vw' })}</div>
    <div class="bc__info">
      <p class="bc__meta"><time datetime="${esc(ep.date)}">${V.date(ep.date)}</time><span>${V.mins(ep.duration)}</span></p>
      <h3 class="bc__title"><a href="${U.ep(ep)}">${esc(ep.title)}</a></h3>
      <p class="bc__desc">${esc(ep.description)}</p>
      ${pres.length ? `<p class="bc__host">With ${pres.map(m => `<a href="${U.member(m)}">${esc(m.name)}</a>`).join(', ').replace(/, ([^,]*)$/, ' and $1')}</p>` : ''}
      <h4 class="bc__chh">In this episode</h4>
      ${V.chapters(S, ep, { label: 'Chapters' })}
      <p class="bc__more"><a href="${U.ep(ep)}#transcript">${V.i('transcript')}Episode page and transcript</a></p>
    </div>
  </div>
  <div class="rail" data-rail>
    <div class="rail__head"><h3>Previous episodes</h3><div class="rail__btns"><button type="button" data-rail-prev aria-label="Scroll back">${V.i('chev-l')}</button><button type="button" data-rail-next aria-label="Scroll forward">${V.i('chev-r')}</button></div></div>
    <div class="rail__track" tabindex="0" aria-label="Previous episodes">${prev.map(e => V.epCard(S, e, { cls: 'ecard--dark' })).join('')}</div>
  </div>
</div></section>`;
};

V.homeNews = (S, h) => {
  const all = V.articles(S);
  const pinned = (h.pinned || []).map(s => all.find(a => a.slug === s)).filter(Boolean);
  const rest = all.filter(a => !pinned.includes(a));
  const lead = pinned[0] || rest.shift();
  const second = [...pinned.slice(1), ...rest].filter(a => a !== lead).slice(0, 2);
  const heads = all.filter(a => a !== lead && !second.includes(a)).slice(0, 7);
  const counts = S.cats.map(c => [c, all.filter(a => a.category === c.id).length]);
  return `<section class="newsx" id="news" aria-labelledby="news-h"><div class="wrap">
  ${V.secHead('News from Jerusalem', { id: 'news-h', link: ['All reports', 'news.html'] })}
  <div class="newsx__grid">
    <div class="newsx__lead">${lead ? V.artCard(S, lead, { size: 'lead', showType: true }) : ''}</div>
    <div class="newsx__second">${second.map(a => V.artCard(S, a, { size: 'second' })).join('')}</div>
    <aside class="newsx__latest" aria-labelledby="latest-h"><h3 id="latest-h">Latest headlines</h3><ol class="hls">${heads.map(a => V.headline(S, a)).join('')}</ol><a class="newsx__all" href="news.html">Every report from the bureau</a></aside>
  </div>
  <nav class="cats" aria-label="News categories"><ul>${counts.map(([c, n]) => `<li><a href="${U.cat(c.id)}">${esc(c.name)}${n ? `<span>${n}</span>` : ''}</a></li>`).join('')}</ul></nav>
</div></section>`;
};

V.homeWalk = (S, h) => {
  const fp = (h.featuredPlaces && h.featuredPlaces.length ? h.featuredPlaces : ['nazareth', 'capernaum', 'jerusalem', 'bethlehem']).map(id => V.place(S, id)).filter(Boolean);
  return `<section class="walkx" id="walk" aria-labelledby="walk-h"><div class="wrap walkx__grid">
  <div class="walkx__text">
    <p class="stamp">Galilee<span>Samaria</span><span>Judea</span></p>
    <h2 class="walkx__h" id="walk-h">Walk Through Scripture</h2>
    <p class="walkx__lede">Discover the places where Jesus walked. Follow six guided journeys across an illustrated map of the land, with the Scripture, history and present-day reporting for every stop.</p>
    <ol class="jlist">${S.journeys.map((j, i) => `<li><a href="${U.journey(j.id)}"><span class="jlist__n">${String(i + 1).padStart(2, '0')}</span><span class="jlist__t">${esc(j.title)}</span><span class="jlist__c">${j.stops.length} stops</span></a></li>`).join('')}</ol>
    <a class="btn btn--navy" href="walk.html">${V.i('map')}Open the map</a>
  </div>
  <div class="walkx__map"><a href="walk.html?journey=ministry" aria-label="Open the map at The Ministry of Jesus">${V.miniMap(S, { journey: 'ministry', labels: ['nazareth', 'capernaum', 'jerusalem', 'bethlehem', 'jordan-river', 'jericho', 'cana'] })}</a>
    <ul class="walkx__places">${fp.map(p => `<li>${V.placeCard(S, p)}</li>`).join('')}</ul>
  </div>
</div></section>`;
};

V.homeScripture = (S, h) => {
  const w = V.weekScripture(S); if (!w) return '';
  const ref = h.scriptureRef && h.scriptureRef !== 'auto' ? h.scriptureRef : w.ref;
  const img = h.scriptureImg && h.scriptureImg !== 'auto' ? h.scriptureImg : (w.image || 'c-olives-view');
  const v = V.verse(S, ref);
  return `<section class="vband" id="scripture" aria-label="Scripture of the week">
  <div class="vband__img">${V.pic(S, img, { w: 2200, sizes: '100vw', alt: '' })}</div>
  <div class="vband__in">
    <p class="stamp stamp--light">Scripture of the week<span>${V.date(w.week)}</span></p>
    <blockquote class="vband__q"><p>${esc(v.text)}</p><footer><cite>${esc(ref)}</cite> ${V.trAbbr(v.tr)}</footer></blockquote>
    <div class="vband__cta"><a class="btn btn--gold" href="pray.html">${V.i('hands')}Pray for Jerusalem</a><a class="btn btn--line" href="faith.html#week">Reflections on this verse</a></div>
  </div>
  <p class="vband__credit">${V.credit(S, img)}</p>
</section>`;
};

V.homeFaith = (S, h) => {
  const devo = (S.devotionals || []).filter(V.live).sort((a, b) => b.date.localeCompare(a.date))[0];
  const stories = V.articles(S).filter(a => ['faith', 'christian-communities'].includes(a.category)).slice(0, 3);
  const arch = V.episodes(S).filter(e => (e.categories || []).includes('archaeology')).slice(0, 2);
  const f = S.prayer.focus;
  return `<section class="faithx" id="faith" aria-labelledby="faith-h"><div class="wrap">
  ${V.secHead('Faith from the Holy Land', { id: 'faith-h', link: ['Biblical Perspective', 'faith.html'] })}
  <div class="faithx__grid">
    ${devo ? `<article class="devo-card"><a href="faith.html#${esc(devo.id)}"><span class="devo-card__img">${V.pic(S, devo.img, { w: 960, sizes: '(max-width: 760px) 100vw, 40vw', alt: '' })}</span>
      <span class="devo-card__kind">${V.typeTag('devotional')}${devo.draft ? '<span class="draft-tag">Concept draft</span>' : ''}</span>
      <span class="devo-card__t">${esc(devo.title)}</span><span class="devo-card__ref">${esc(devo.ref)}</span><span class="devo-card__x">${esc(devo.body[0])}</span></a></article>` : ''}
    <article class="pray-card"><p class="stamp">Pray for Jerusalem<span>Week of ${V.date(f.week, { short: true })}</span></p><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p>${f.draft ? '<p class="draft-tag">Concept draft for the bureau to replace</p>' : ''}<a class="btn btn--navy" href="pray.html">${V.i('hands')}This week’s prayer focus</a></article>
    <div class="faithx__list"><h3>Stories of faith</h3><ul>${stories.map(a => `<li>${V.artCard(S, a, { size: 'mini', dek: false })}</li>`).join('')}</ul>
      ${arch.length ? `<h3>Archaeology and the Bible</h3><ul class="faithx__eps">${arch.map(e => `<li>${V.epCard(S, e, { cls: 'ecard--row' })}</li>`).join('')}</ul>` : ''}</div>
  </div>
</div></section>`;
};

V.STREET_SET = ['jd-team-walk', 'c-mahane', 'jd-1p5a0804', 'c-westernwall', 'jd-challah-filming', 'jd-dsc01062'];
V.homeStreets = (S, h) => {
  const set = (h.streets && h.streets.length ? h.streets : V.STREET_SET).filter(id => S.images[id] || /^m-/.test(id));
  return `<section class="streetsx" id="streets" aria-labelledby="st-h"><div class="wrap">
  ${V.secHead('Through the Streets of Jerusalem', { id: 'st-h', link: ['Walk the streets', 'streets.html'] })}
  <div class="mosaic">${set.slice(0, 6).map((id, i) => `<figure class="mosaic__item mosaic__item--${i}"><a href="streets.html#photo-${esc(id)}">${V.pic(S, id, { w: i === 0 ? 1600 : 960, sizes: i === 0 ? '(max-width: 760px) 100vw, 50vw' : '(max-width: 760px) 50vw, 25vw' })}</a><figcaption>${esc((V.imgMeta(S, id) || {}).alt || '')}<small>${V.credit(S, id)}</small></figcaption></figure>`).join('')}</div>
</div></section>`;
};

V.homeHost = (S, h) => {
  const c = V.member(S, 'chris-mitchell'); if (!c) return '';
  return `<section class="hostx" id="host" aria-labelledby="host-h"><div class="wrap hostx__grid">
  <figure class="hostx__img">${V.pic(S, 'jd-chris-overlook', { w: 1600, sizes: '(max-width: 760px) 100vw, 45vw', alt: (V.imgMeta(S, 'jd-chris-overlook') || {}).alt })}<figcaption><small>${V.credit(S, 'jd-chris-overlook')}</small></figcaption></figure>
  <div class="hostx__text">
    <p class="stamp">Jerusalem<span>Since August 2000</span></p>
    <h2 id="host-h">From the Jerusalem bureau with Chris Mitchell</h2>
    <p>${esc(c.short)}</p>
    <dl class="facts"><div><dt>Bureau opened</dt><dd>August 2000</dd></div><div><dt>With CBN News since</dt><dd>1992</dd></div><div><dt>Books</dt><dd>${S.books.length}</dd></div></dl>
    <p class="hostx__links"><a class="btn btn--navy" href="${U.member(c)}">Meet Chris Mitchell</a><a class="btn btn--text" href="team.html">Meet the team</a></p>
  </div>
</div></section>`;
};

V.dispatch = (S, o = {}) => {
  const n = (V.homeCfg(S).newsletter) || {};
  const today = NOW();
  return `<section class="dispatch${o.cls ? ' ' + o.cls : ''}" id="dispatch" aria-labelledby="dp-h"><div class="wrap">
  <div class="letter">
    <div class="letter__paper" aria-hidden="true"></div>
    <div class="letter__stamp">${V.pic(S, 'c-david-tower', { w: 480, sizes: '160px', alt: '' })}<span>Jerusalem</span></div>
    ${V.postmark('THE DATELINE DISPATCH', `${String(today.getUTCDate()).padStart(2, '0')} ${MON[today.getUTCMonth()].toUpperCase()}`)}
    <div class="letter__body">
      <p class="letter__from">From the Old City, Jerusalem</p>
      <${o.h1 ? 'h1' : 'h2'} id="dp-h">${esc(n.headline || 'The Dateline Dispatch')}</${o.h1 ? 'h1' : 'h2'}>
      <p class="letter__text">${esc(n.text || 'New episodes and the stories behind the headlines from Israel, delivered to your inbox. All it costs is your email address.')}</p>
      <form class="sub" data-subscribe data-source="${esc(o.source || 'home')}" novalidate>
        <div class="sub__row"><label for="sub-e-${esc(o.source || 'home')}">Email address</label><input id="sub-e-${esc(o.source || 'home')}" type="email" name="email" autocomplete="email" required placeholder="you@example.com"><button type="submit" class="btn btn--navy">${V.i('mail')}Sign me up</button></div>
        <p class="sub__fine">Demo form: nothing is sent or stored outside this browser. In production, signups go to CBN’s email platform under <a href="https://cbn.com/privacy" target="_blank" rel="noopener">CBN’s Privacy Policy</a>.</p>
        <div class="sub__ok" role="status" aria-live="polite" hidden></div>
      </form>
      <p class="letter__sign">${V.cross()}Your Jerusalem Dateline team</p>
    </div>
  </div>
</div></section>`;
};

V.giveBox = (S, o = {}) => {
  const g = S.giving;
  return `<form class="givebox${o.cls ? ' ' + o.cls : ''}" data-give action="${esc(g.oneTimeUrl)}" target="_blank">
  <fieldset class="givebox__freq"><legend class="sr">Gift frequency</legend>
    <label><input type="radio" name="freq" value="monthly" checked><span>Monthly</span></label><label><input type="radio" name="freq" value="once"><span>One time</span></label></fieldset>
  <fieldset class="givebox__amts"><legend class="sr">Gift amount</legend>
    ${g.amounts.map(a => `<label><input type="radio" name="amt" value="${a}"${a === g.defaultAmount ? ' checked' : ''}><span>$${a}<small data-per>/month</small></span></label>`).join('')}
    <label class="givebox__other"><input type="radio" name="amt" value="other"><span>Other</span></label></fieldset>
  <button type="submit" class="btn btn--gold btn--wide">${V.i('heart')}<span data-give-label>Give $${g.defaultAmount} monthly through CBN Israel</span></button>
  <p class="givebox__fine">${V.i('lock')}Gifts are made on CBN’s secure giving page (opens in a new tab). This concept never collects payment details.</p>
</form>`;
};

V.homeSupport = (S, h) => {
  const d = h.donation || {};
  return `<section class="supportx" id="support" aria-labelledby="sup-h">
  <svg class="supportx__pat" aria-hidden="true"><rect width="100%" height="100%" fill="url(#pat-star)"/></svg>
  <div class="wrap supportx__grid">
    <div><p class="stamp stamp--light">Viewer-supported</p><h2 id="sup-h">${esc(d.headline || 'Keep the truth from Israel on the air')}</h2><p class="supportx__text">${esc(d.text || S.giving.homeMessage)}</p>
      <ul class="impact">${S.giving.impact.map(i => `<li><b>${esc(i.title)}</b><span>${esc(i.text)}</span></li>`).join('')}</ul></div>
    <div class="supportx__box">${V.giveBox(S)}<a class="supportx__all" href="give.html">See all ways to give</a></div>
  </div>
</section>`;
};

V.pages = V.pages || {};
V.pages.home = S => {
  const h = V.homeCfg(S);
  const map = { broadcast: V.homeBroadcast, news: V.homeNews, walk: V.homeWalk, scripture: V.homeScripture, faith: V.homeFaith, streets: V.homeStreets, host: V.homeHost, dispatch: (S2) => V.dispatch(S2, { source: 'home' }), support: V.homeSupport };
  const secs = (h.sections || V.HOME_SECTIONS.map(([id]) => ({ id, on: true }))).filter(s => s.on && map[s.id]);
  return {
    nav: 'home', hero: 'dark',
    title: 'Jerusalem Dateline with Chris Mitchell | CBN News from Jerusalem',
    desc: 'Weekly news from Israel and the Middle East with a biblical perspective, from the CBN News Jerusalem bureau with Chris Mitchell.',
    img: h.images && h.images[0],
    html: `${V.hero(S, h.hero)}<div id="main-start"></div>${secs.map(s => map[s.id](S, h)).join('')}`,
  };
};

/* 05-watch.js */
/* ---------- watch library ---------- */
V.pages.watch = S => {
  const eps = V.episodes(S);
  const lead = V.featuredEp(S);
  const top = [...eps].filter(e => e.views).sort((a, b) => b.views - a.views).slice(0, 6);
  const asOf = (eps.find(e => e.viewsAsOf) || {}).viewsAsOf;
  const presenters = V.team(S).filter(m => eps.some(e => (e.presenters || []).includes(m.id)));
  const months = [...new Set(eps.map(e => e.date.slice(0, 7)))];
  const row = (id, title, list, note) => list.length ? `<section class="erow" aria-labelledby="${id}-h"><div class="erow__head"><h2 id="${id}-h">${title}</h2>${note ? `<p>${note}</p>` : ''}</div><div class="erow__track">${list.map(e => V.epCard(S, e)).join('')}</div></section>` : '';
  return {
    nav: 'watch', hero: 'dark', title: 'Watch Jerusalem Dateline | Episode library', desc: 'Every episode of Jerusalem Dateline with Chris Mitchell: weekly broadcasts, special reports, interviews and biblical archaeology from Jerusalem.',
    html: `${V.pageHead(S, { title: 'Watch', lede: 'Every edition of Jerusalem Dateline, the weekly CBN News program from Jerusalem, with chapters for each story.', crumbs: [['Home', 'index.html'], ['Watch']] })}
<div class="wrap watch">
  ${lead ? `<section class="wlead" aria-labelledby="wl-h"><a class="wlead__img" href="${U.ep(lead)}" tabindex="-1" aria-hidden="true">${V.pic(S, lead.thumb, { w: 1600, sizes: '(max-width: 960px) 100vw, 60vw', alt: '', eager: true })}<span class="ecard__play">${V.i('play')}</span></a>
    <div class="wlead__text"><p class="stamp">Latest episode<span>${V.date(lead.date)}</span></p><h2 id="wl-h"><a href="${U.ep(lead)}">${esc(lead.title)}</a></h2><p>${esc(lead.description)}</p><p class="wlead__meta">${V.i('clock')}${V.mins(lead.duration)}${lead.chapters.length ? `<span>${lead.chapters.length} chapters</span>` : ''}</p><a class="btn btn--navy" href="${U.ep(lead)}">${V.i('play')}Watch now</a></div></section>` : ''}
  <section class="erow" id="continue" aria-labelledby="cw-h" data-continue hidden><div class="erow__head"><h2 id="cw-h">Continue watching</h2><p>Saved in this browser as you watch.</p></div><div class="erow__track" data-continue-list></div></section>
  <section class="erow" id="saved" aria-labelledby="sv-h" data-saved hidden><div class="erow__head"><h2 id="sv-h">Saved episodes</h2><p>Episodes you bookmarked on this device.</p></div><div class="erow__track" data-saved-list></div></section>
  ${row('top', 'Most watched on YouTube', top, asOf ? `Ranked by public YouTube view counts on ${V.date(asOf)}.` : '')}
  ${row('special', 'Special reports', eps.filter(e => (e.categories || []).includes('special')).slice(0, 8))}
  ${row('interviews', 'Interviews', eps.filter(e => (e.categories || []).includes('interviews')).slice(0, 8))}
  <section class="lib" id="library" aria-labelledby="lib-h" data-library>
    <div class="lib__head"><h2 id="lib-h">Episode library</h2><p class="lib__count" data-lib-count role="status" aria-live="polite">${eps.length} episodes</p></div>
    <form class="filters" data-lib-filters role="search" onsubmit="return false">
      <div class="filters__q"><label for="lq">Search episodes</label><input id="lq" name="q" type="search" placeholder="Title, guest or topic" autocomplete="off">${V.i('search')}</div>
      <div><label for="lc">Topic</label><select id="lc" name="cat"><option value="">All topics</option>${S.epCats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
      <div><label for="lp">Presenter</label><select id="lp" name="pres"><option value="">All presenters</option>${presenters.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></div>
      <div><label for="ld">Date</label><select id="ld" name="month"><option value="">Any date</option>${months.map(m => `<option value="${m}">${MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}</option>`).join('')}</select></div>
      <div><label for="ls">Sort</label><select id="ls" name="sort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="views">Most watched</option><option value="long">Longest</option></select></div>
    </form>
    <div class="lib__grid" data-lib-grid>${eps.map(e => `<div class="lib__item" data-cats="${esc((e.categories || []).join(' '))}" data-pres="${esc((e.presenters || []).join(' '))}" data-date="${esc(e.date)}" data-views="${e.views || 0}" data-len="${e.duration || 0}" data-q="${esc((e.title + ' ' + e.description + ' ' + (e.chapters || []).map(c => c.title).join(' ')).toLowerCase())}">${V.epCard(S, e)}</div>`).join('')}</div>
    <p class="lib__empty" data-lib-empty hidden>No episodes match those filters. <button type="button" data-lib-reset class="btn btn--text">Clear filters</button></p>
    <div class="lib__more"><button type="button" class="btn btn--line-dark" data-lib-more>Show more episodes</button></div>
  </section>
</div>`,
  };
};

/* ---------- episode ---------- */
V.pages.episode = (S, p) => {
  const e = V.ep(S, p.e);
  if (!e || (!V.live(e) && !S.__previewDraft)) return V.pages.notfound(S, { what: 'episode' });
  const all = V.episodes(S), i = all.indexOf(e);
  const newer = all[i - 1], older = all[i + 1];
  const pres = (e.presenters || []).map(id => V.member(S, id)).filter(Boolean);
  const arts = V.articles(S).filter(a => a.video === e.youtube);
  const rel = all.filter(x => x !== e && (x.categories || []).some(c => c !== 'weekly' && (e.categories || []).includes(c))).slice(0, 4);
  const related = rel.length >= 2 ? rel : all.filter(x => x !== e).slice(0, 4);
  const places = (e.places || []).map(id => V.place(S, id)).filter(Boolean);
  const tr = (e.transcript || '').trim();
  const ld = { '@context': 'https://schema.org', '@type': 'VideoObject', name: e.title, description: e.description, uploadDate: e.date, duration: V.iso(e.duration || 0), thumbnailUrl: [e.vimeo ? (/^https:/.test(e.thumb) ? e.thumb : '') : `https://i.ytimg.com/vi/${e.youtube}/maxresdefault.jpg`].filter(Boolean), embedUrl: e.vimeo ? `https://player.vimeo.com/video/${e.vimeo}` : `https://www.youtube-nocookie.com/embed/${e.youtube}`, contentUrl: U.vid(e), publisher: { '@type': 'Organization', name: 'CBN News' }, ...(e.chapters && e.chapters.length ? { hasPart: e.chapters.map((c, k) => ({ '@type': 'Clip', name: c.title, startOffset: c.t, endOffset: (e.chapters[k + 1] || { t: e.duration }).t, url: `${U.vid(e, c.t)}` })) } : {}) };
  return {
    nav: 'watch', hero: 'dark', title: `${e.title} | Jerusalem Dateline`, desc: e.description, img: e.thumb, ld, type: 'video.episode',
    html: `<section class="ephero"><div class="wrap">
  <nav class="crumbs crumbs--light" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="watch.html">Watch</a></li><li><span aria-current="page">${esc(e.title)}</span></li></ol></nav>
  ${!V.live(e) ? `<p class="preview-flag">${V.i('eye')}Preview of an unpublished episode (${esc(e.status)}). Only visible from the Newsroom.</p>` : ''}
  <div class="bc__grid">
    <div class="bc__main">${V.player(S, e, { eager: true, start: p.t })}</div>
    <div class="bc__info"><h2 class="bc__chh">Chapters</h2>${V.chapters(S, e, { label: 'Chapters' })}</div>
  </div>
</div></section>
<article class="wrap ep">
  <header class="ep__head">
    <p class="stamp">Jerusalem<span>${V.date(e.date)}</span><span>${V.dur(e.duration)}</span>${e.kind === 'special' ? '<span>Special report</span>' : ''}</p>
    <h1 class="ep__title">${esc(e.title)}</h1>
    ${pres.length ? `<p class="ep__pres">${pres.map(m => `<a href="${U.member(m)}">${V.pic(S, m.img, { w: 480, sizes: '40px', alt: '' })}<span>${esc(m.name)}<small>${esc(m.role)}</small></span></a>`).join('')}</p>` : ''}
  </header>
  <div class="ep__grid">
    <div class="ep__body">
      <p class="ep__desc">${esc(e.description)}</p>
      <div class="share" data-sharebar><span>Share this episode</span><button type="button" data-share-copy>${V.i('link')}Copy link</button><a data-share-net="facebook" href="https://www.facebook.com/sharer/sharer.php?u=" target="_blank" rel="noopener">${V.i('facebook')}<span class="sr">Facebook</span></a><a data-share-net="x" href="https://x.com/intent/post?url=" target="_blank" rel="noopener">${V.i('x')}<span class="sr">X</span></a><a data-share-net="email" href="mailto:?subject=${encodeURIComponent(e.title)}&body=">${V.i('mail')}<span class="sr">Email</span></a></div>
      <section class="ep__tr" id="transcript" aria-labelledby="tr-h"><h2 id="tr-h">Transcript</h2>
        ${tr ? `<div class="transcript" data-transcript>${tr.split(/\n+/).map(l => { const m = /^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(.*)$/.exec(l); if (!m) return `<p>${esc(l)}</p>`; const t = m[1].split(':').map(Number).reduce((a, b) => a * 60 + b, 0); return `<p><button type="button" data-seek="${t}">${esc(m[1])}</button>${esc(m[2])}</p>`; }).join('')}</div>`
        : `<p class="muted">A transcript has not been published for this episode yet. YouTube’s automatic captions are available in the player${V.i('captions', 'i--inline')}.</p>`}
        ${e.captions ? `<p class="muted">Edited captions: ${esc(e.captions)}</p>` : ''}
      </section>
    </div>
    <aside class="ep__side">
      <dl class="meta"><div><dt>Aired</dt><dd>${V.date(e.date)}</dd></div><div><dt>Runtime</dt><dd>${V.dur(e.duration)}</dd></div>${e.views ? `<div><dt>YouTube views</dt><dd>${V.num(e.views)}<small> on ${V.date(e.viewsAsOf, { short: true })}</small></dd></div>` : ''}<div><dt>Topics</dt><dd>${(e.categories || []).map(c => `<a href="watch.html?cat=${c}">${esc(V.epCat(S, c).name)}</a>`).join(', ')}</dd></div></dl>
      ${(e.scripture || []).length ? `<h2 class="side-h">Scripture</h2>${(e.scripture || []).map(r => V.scripture(S, r, { cls: 'verse--sm' })).join('')}` : ''}
      ${places.length ? `<h2 class="side-h">Places in this episode</h2><div class="side-places">${places.map(pl => V.placeCard(S, pl, { cls: 'pcard--row' })).join('')}</div>` : ''}
      ${arts.length ? `<h2 class="side-h">Read the reports</h2><ul class="side-list">${arts.map(a => `<li><a href="${U.art(a)}">${esc(a.title)}</a></li>`).join('')}</ul>` : ''}
    </aside>
  </div>
  <nav class="pn" aria-label="More episodes">${older ? `<a class="pn__prev" href="${U.ep(older)}">${V.i('chev-l')}<span><small>Previous episode</small>${esc(older.title)}</span></a>` : '<span></span>'}${newer ? `<a class="pn__next" href="${U.ep(newer)}"><span><small>Next episode</small>${esc(newer.title)}</span>${V.i('chev-r')}</a>` : '<span></span>'}</nav>
  <section class="erow" aria-labelledby="rel-h"><div class="erow__head"><h2 id="rel-h">Related episodes</h2></div><div class="erow__track">${related.map(x => V.epCard(S, x)).join('')}</div></section>
</article>`,
  };
};

/* 06-news.js */
/* ---------- news ---------- */
V.CAT_EP = { archaeology: 'archaeology', 'biblical-history': 'archaeology', faith: 'faith', interviews: 'interviews', 'special-reports': 'special' };
V.pages.news = S => {
  const all = V.articles(S);
  return {
    nav: 'news', hero: 'dark', title: 'News from Jerusalem | Jerusalem Dateline', desc: 'Reporting on Israel, the Middle East, faith, archaeology and Christian communities from the CBN News Jerusalem bureau.',
    html: `${V.pageHead(S, { title: '<span data-news-title>News from Jerusalem</span>', lede: '<span data-news-lede>Reporting from the CBN News Jerusalem bureau. News reports, commentary and devotional writing are labelled so you always know what you are reading.</span>', crumbs: [['Home', 'index.html'], ['News']] })}
<div class="wrap news" data-news>
  <nav class="cats cats--tabs" aria-label="Categories"><ul><li><a href="news.html" data-cat-link="" aria-current="page">All reports<span>${all.length}</span></a></li>${S.cats.map(c => { const n = all.filter(a => a.category === c.id).length; return `<li><a href="${U.cat(c.id)}" data-cat-link="${c.id}">${esc(c.name)}<span>${n}</span></a></li>`; }).join('')}</ul></nav>
  <form class="filters filters--news" data-news-filters role="search" onsubmit="return false">
    <div class="filters__q"><label for="nq">Search reports</label><input id="nq" name="q" type="search" placeholder="Search headlines and stories" autocomplete="off">${V.i('search')}</div>
    <div><label for="nt">Type</label><select id="nt" name="type"><option value="">News and commentary</option><option value="news">News reports</option><option value="commentary">Commentary</option></select></div>
    <div><label for="na">Reporter</label><select id="na" name="author"><option value="">Any reporter</option>${[...new Set(all.flatMap(a => a.authors || []))].sort().map(n => `<option>${esc(n)}</option>`).join('')}</select></div>
  </form>
  <p class="lib__count" data-news-count role="status" aria-live="polite">${all.length} reports</p>
  <div class="news__grid" data-news-grid>${all.map((a, i) => `<div class="news__item" data-cat="${esc(a.category)}" data-type="${esc(a.type)}" data-authors="${esc((a.authors || []).join('|'))}" data-q="${esc((a.title + ' ' + a.dek + ' ' + (a.location || '')).toLowerCase())}">${V.artCard(S, a, { size: 'std', showType: true })}</div>`).join('')}</div>
  <div class="news__empty" data-news-empty hidden><p>No reports in this category yet.</p><div data-news-eps></div></div>
  <nav class="pager" data-pager aria-label="Pages"></nav>
  <template data-cat-info>${JSON.stringify(Object.fromEntries(S.cats.map(c => [c.id, { name: c.name, desc: c.desc, ep: V.CAT_EP[c.id] || '' }])))}</template>
  <section class="erow" data-cat-eps hidden aria-labelledby="ce-h"><div class="erow__head"><h2 id="ce-h">Related broadcasts</h2></div><div class="erow__track">${V.episodes(S).filter(e => Object.values(V.CAT_EP).some(c => (e.categories || []).includes(c))).map(e => `<div data-ep-cats="${esc((e.categories || []).join(' '))}">${V.epCard(S, e)}</div>`).join('')}</div></section>
</div>`,
  };
};

V.block = (S, b) => {
  if (b.t === 'h2') return `<h2>${esc(b.x)}</h2>`;
  if (b.t === 'quote') return `<blockquote class="pull"><p>${V.inline(b.x)}</p>${b.by ? `<footer>${esc(b.by)}</footer>` : ''}</blockquote>`;
  if (b.t === 'img') return V.figure(S, b.id, { caption: b.x || '', cls: 'fig--body', w: 1600, sizes: '(max-width: 760px) 100vw, 720px' });
  if (b.t === 'verse') return V.scripture(S, b.x);
  if (b.t === 'list') return `<ul>${(b.items || []).map(x => `<li>${V.inline(x)}</li>`).join('')}</ul>`;
  return `<p>${V.inline(b.x)}</p>`;
};

V.pages.article = (S, p) => {
  const a = V.art(S, p.a);
  if (!a || (!V.live(a) && !S.__previewDraft)) return V.pages.notfound(S, { what: 'report' });
  const all = V.articles(S);
  const ep = a.video && S.episodes.find(e => e.youtube === a.video);
  const places = (a.places || []).map(id => V.place(S, id)).filter(Boolean);
  const rel = all.filter(x => x !== a && x.category === a.category).slice(0, 3);
  const related = rel.length ? rel : all.filter(x => x !== a).slice(0, 3);
  const loc = (a.location || '').trim().replace(/,\s*$/, '');
  const authorM = (a.authors || []).map(n => V.team(S).find(t => t.name === n)).filter(Boolean)[0];
  const body = a.body || [];
  const pullAt = a.pull ? Math.min(3, body.length) : -1;
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, description: a.dek, datePublished: a.date, dateModified: a.updated || a.date, author: (a.authors || []).map(n => ({ '@type': 'Person', name: n })), publisher: { '@type': 'Organization', name: 'CBN News', logo: { '@type': 'ImageObject', url: 'brand/jd-logo-800.png' } }, image: V.imgUrl(S, a.image), articleSection: V.cat(S, a.category).name, ...(loc ? { contentLocation: { '@type': 'Place', name: loc } } : {}) };
  return {
    nav: 'news', title: `${a.seoTitle || a.title} | Jerusalem Dateline`, desc: a.seoDesc || a.dek, img: a.ogImage || a.image, ld, type: 'article',
    html: `<article class="art" data-article="${esc(a.slug)}">
  <header class="art__head wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="news.html">News</a></li><li><a href="${U.cat(a.category)}">${esc(V.cat(S, a.category).name)}</a></li></ol></nav>
    ${!V.live(a) ? `<p class="preview-flag">${V.i('eye')}Preview of an unpublished report (${esc(a.status)}). Only visible from the Newsroom.</p>` : ''}
    <p class="art__kind">${V.typeTag(a.type)}<a href="${U.cat(a.category)}">${esc(V.cat(S, a.category).name)}</a></p>
    <h1 class="art__title">${esc(a.title)}</h1>
    <p class="art__dek">${esc(a.dek)}</p>
    <div class="art__by">${authorM ? V.pic(S, authorM.img, { w: 480, sizes: '48px', alt: '', cls: 'art__avatar' }) : ''}<div><p class="art__authors">By ${V.byline(S, a)}</p><p class="art__meta">${V.dateline(loc ? loc.toUpperCase() : '', a.publishAt || a.date)}<span>${a.readMin || 3} min read</span></p></div></div>
  </header>
  <figure class="art__fig">${V.pic(S, a.image, { w: 2200, sizes: '(max-width: 1200px) 100vw, 1200px', eager: true })}<figcaption class="wrap">${a.imageCaption ? `<span>${esc(a.imageCaption)}</span>` : ''}<small>${V.credit(S, a.image) || 'Image: CBN News'}</small></figcaption></figure>
  <div class="wrap art__grid">
    <div class="art__body prose">
      ${body.map((b, i) => (i === pullAt ? `<blockquote class="pull"><p>${esc(a.pull)}</p></blockquote>` : '') + V.block(S, b)).join('')}
      ${a.recipe ? `<aside class="recipe-get" id="recipe" aria-labelledby="rg-h"><h2 id="rg-h">Get the chocolate challah recipe</h2><p>Enter your email and the full recipe (PDF, three pages) downloads right away. You’ll also get the Dateline Dispatch newsletter.</p>
        <form class="sub" data-subscribe data-source="recipe" novalidate><div class="sub__row"><label for="rg-e">Email address</label><input id="rg-e" type="email" name="email" autocomplete="email" required placeholder="you@example.com"><button type="submit" class="btn btn--navy">${V.i('download')}Send me the recipe</button></div>
        <p class="sub__fine">Demo form: nothing is sent. In this preview the PDF is not attached; the live site delivers it after signup.</p><div class="sub__ok" role="status" aria-live="polite" hidden></div></form></aside>` : ''}
      ${(a.scripture || []).length ? `<section class="art__verses" aria-label="Scripture">${a.scripture.map(r => V.scripture(S, r)).join('')}</section>` : ''}
      ${a.source ? `<p class="art__source">${V.i('external')}This report was first published on <a href="${esc(a.source)}" target="_blank" rel="noopener">CBN.com</a>.</p>` : ''}
    </div>
    <aside class="art__side">
      <div class="share share--col" data-sharebar><span>Share</span><button type="button" data-share-copy>${V.i('link')}<span>Copy link</span></button><a data-share-net="facebook" href="https://www.facebook.com/sharer/sharer.php?u=" target="_blank" rel="noopener">${V.i('facebook')}<span>Facebook</span></a><a data-share-net="x" href="https://x.com/intent/post?url=" target="_blank" rel="noopener">${V.i('x')}<span>X</span></a><a data-share-net="email" href="mailto:?subject=${encodeURIComponent(a.title)}&body=">${V.i('mail')}<span>Email</span></a><button type="button" data-print>${V.i('print')}<span>Print</span></button></div>
      ${ep ? `<section class="side-video"><h2 class="side-h">Watch the report</h2>${V.player(S, ep, { sizes: '360px', start: a.videoStart })}<p><a href="${U.ep(ep)}${a.videoStart ? '?t=' + a.videoStart : ''}">${esc(ep.title)}</a></p></section>` : a.video ? `<section class="side-video"><h2 class="side-h">Watch the report</h2>${V.player(S, { slug: 'yt-' + a.video, youtube: a.video, title: a.title, thumb: 'yt-' + a.video, date: a.date, duration: 0 }, { sizes: '360px' })}</section>` : ''}
      ${places.length ? `<h2 class="side-h">Places in this story</h2><div class="side-places">${places.map(pl => V.placeCard(S, pl, { cls: 'pcard--row' })).join('')}</div>` : ''}
    </aside>
  </div>
  <section class="wrap art__rel" aria-labelledby="ar-h"><h2 id="ar-h" class="sh__h">More from ${esc(V.cat(S, a.category).name)}</h2><div class="art__relgrid">${related.map(x => V.artCard(S, x, { size: 'std', showType: true })).join('')}</div></section>
</article>`,
  };
};

/* 07-walk.js */
/* ---------- Walk Through Scripture ---------- */
const KIND = {
  city: '<path d="M5 20V10l3-2 3 2v-4l3-3 3 3v4l2-1v11z" /><path d="M10 20v-4h4v4"/>',
  church: '<path d="M12 2.5v4M10.3 4h3.4"/><path d="M6.5 20v-7a5.5 5.5 0 0 1 11 0v7z"/><path d="M10.5 20v-3.5a1.5 1.5 0 0 1 3 0V20"/>',
  water: '<path d="M3 9c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0M3 14c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0M3 19c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0"/>',
  mount: '<path d="m2.5 19 6.5-11 4 6.5 2.5-3.5 6 8z"/><path d="m7.4 10.6 1.6 1.4 1.6-1.4"/>',
  garden: '<path d="M12 21v-7M12 15l-3-2.5M12 13.5l3-2"/><path d="M5 11a7 5.5 0 0 1 14 0c0 2.5-3 3.5-7 3.5S5 13.5 5 11z"/>',
  route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h4a3 3 0 0 0 0-6h-1a3 3 0 0 1 0-6h7" stroke-dasharray="2 2.5"/>',
  tomb: '<path d="M3.5 20h17M5 20V9.5a7 7 0 0 1 14 0V20"/><circle cx="14.5" cy="15" r="3"/>',
  ruin: '<path d="M4 20h16M5 7h14M6 7v13M10 7v13M14 7v9M18 7v4M4 4.5h16"/>',
  port: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13M8 10h8M4.5 13.5a7.5 7.5 0 0 0 15 0"/>',
};
V.kindSprite = () => `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>${Object.entries(KIND).map(([k, v]) => `<symbol id="k-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}</defs></svg>`;
V.kind = k => `<svg class="kind" aria-hidden="true"><use href="#k-${k}"/></svg>`;

V.legend = S => `<ul class="legend">${Object.entries(S.certainty).map(([k, c]) => `<li><span class="legend__mark legend__mark--${k}" aria-hidden="true"></span><b>${esc(c.label)}</b><span>${esc(c.note)}</span></li>`).join('')}<li><span class="legend__mark legend__mark--alt" aria-hidden="true"></span><b>Alternative site</b><span>Another location scholars propose for the same event.</span></li></ul>`;

V.walkIntro = S => `<div class="panel__intro">
  <p class="stamp">The land of the Bible</p>
  <h1 class="panel__h">Walk Through Scripture</h1>
  <p class="panel__lede">Discover the places where Jesus walked. Choose a place on the map, or follow one of six guided journeys from Scripture.</p>
  <h2 class="panel__sub" id="journeys-h">Guided journeys</h2>
  <ol class="jlist jlist--panel">${S.journeys.map((j, i) => `<li><a href="${U.journey(j.id)}" data-journey="${j.id}"><span class="jlist__n">${String(i + 1).padStart(2, '0')}</span><span class="jlist__t">${esc(j.title)}<small>${esc(j.dek)}</small></span><span class="jlist__c">${j.stops.length} stops</span></a></li>`).join('')}</ol>
  <h2 class="panel__sub">Reading the map</h2>
  ${V.legend(S)}
</div>`;

V.placePanel = (S, p) => {
  const eps = (p.related.episodes || []).map(id => S.episodes.find(e => e.youtube === id || e.slug === id)).filter(e => e && V.live(e));
  const arts = (p.related.articles || []).map(s => V.art(S, s)).filter(a => a && V.live(a));
  const v = V.verse(S, (p.scripture || [])[0]);
  const [x] = [p];
  return `<article class="ppanel" data-place="${esc(p.id)}">
  <button type="button" class="ppanel__back" data-panel-back>${V.i('chev-l')}All places and journeys</button>
  <figure class="ppanel__img">${V.pic(S, p.img, { w: 960, sizes: '(max-width: 960px) 100vw, 420px' })}<figcaption><small>${V.credit(S, p.img)}</small></figcaption></figure>
  <p class="stamp">${esc(p.region)}<span>${esc(V.coord(p.lat, p.lon))}</span></p>
  <h2 class="ppanel__h">${esc(p.name)}</h2>
  ${p.alt ? `<p class="ppanel__alt">${esc(p.alt)}</p>` : ''}
  <div class="ppanel__cert">${V.certainty(S, p, { title: true })}<p>${esc(p.certaintyNote || S.certainty[p.certainty].note)}</p></div>
  <p class="ppanel__sum">${esc(p.summary)}</p>
  ${v.text ? V.scripture(S, p.scripture[0], { cls: 'verse--panel' }) : ''}
  <details class="ppanel__more" open><summary>Why it matters</summary><p>${esc(p.significance)}</p></details>
  <details class="ppanel__more"><summary>History</summary><p>${esc(p.history)}</p></details>
  <details class="ppanel__more"><summary>${esc(p.name)} today</summary><p>${esc(p.modern)}</p></details>
  ${eps.length || arts.length ? `<div class="ppanel__rel"><h3>Related reporting</h3><ul>${eps.map(e => `<li><a href="${U.ep(e)}">${V.i('video')}${esc(e.title)}</a></li>`).join('')}${arts.map(a => `<li><a href="${U.art(a)}">${V.i('file')}${esc(a.title)}</a></li>`).join('')}</ul></div>` : ''}
  <div class="ppanel__pray"><h3>${V.i('hands')}Reflection</h3><p>${esc(p.reflection)}</p></div>
  <a class="btn btn--navy btn--wide" href="${U.place(p)}">Explore ${esc(p.name)}</a>
</article>`;
};

V.journeyPanel = (S, j, k) => {
  const st = j.stops[k], p = V.place(S, st.place), v = V.verse(S, st.ref);
  const n = j.stops.length;
  return `<article class="jpanel" data-jpanel="${esc(j.id)}">
  <button type="button" class="ppanel__back" data-panel-back>${V.i('chev-l')}All journeys</button>
  <p class="stamp">Guided journey<span>${S.journeys.indexOf(j) + 1} of ${S.journeys.length}</span></p>
  <h2 class="jpanel__title">${esc(j.title)}</h2>
  <div class="jpanel__prog" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${k + 1}" aria-label="Journey progress"><i style="width:${((k + 1) / n * 100).toFixed(1)}%"></i></div>
  <p class="jpanel__count">Stop ${k + 1} of ${n}</p>
  <div class="jpanel__stop" data-stop="${k}">
    <p class="jpanel__place">${V.kind(p.kind)}<a href="${U.place(p)}" data-place-link="${esc(p.id)}">${esc(p.name)}</a>${V.certainty(S, p)}</p>
    <h3 class="jpanel__h">${esc(st.title)}</h3>
    <p>${esc(st.text)}</p>
    ${v.text ? V.scripture(S, st.ref, { cls: 'verse--panel' }) : `<p class="verse-ref">${esc(st.ref)}</p>`}
  </div>
  <div class="jpanel__nav"><button type="button" class="btn btn--line-dark" data-jstep="-1"${k === 0 ? ' disabled' : ''}>${V.i('chev-l')}Previous</button>${k < n - 1 ? `<button type="button" class="btn btn--navy" data-jstep="1">Next stop${V.i('chev-r')}</button>` : `<a class="btn btn--navy" href="walk.html#journeys">Choose another journey</a>`}</div>
  <ol class="jstops">${j.stops.map((s, i) => `<li${i === k ? ' aria-current="step"' : ''}${i < k ? ' class="done"' : ''}><button type="button" data-jgo="${i}"><span>${i + 1}</span>${esc(s.title)}<small>${esc(V.place(S, s.place).name)}</small></button></li>`).join('')}</ol>
</article>`;
};

V.pages.walk = S => {
  const m = S.map, vb = m.views.holyland;
  const label = l => { const [x, y] = V.proj(S, l.lon, l.lat); return `<text class="geo__label geo__label--${esc(l.cls.split(' ')[0])}${/jlm/.test(l.cls) ? ' geo__label--jlm' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(l.t)}${l.s ? `<tspan class="geo__sub" x="${x.toFixed(1)}" dy="1.25em">${esc(l.s)}</tspan>` : ''}</text>`; };
  return {
    nav: 'walk', title: 'Walk Through Scripture | Interactive map of the Holy Land | Jerusalem Dateline', desc: 'Discover the places where Jesus walked: an interactive, illustrated map of the Holy Land with Scripture, history and guided journeys from Nazareth to Jerusalem.', img: 'c-kinneret', bodyCls: 'is-atlas',
    html: `${V.kindSprite()}
<section class="atlas" data-atlas aria-label="Interactive map of the Holy Land">
  <div class="atlas__map" data-map>
    <svg class="atlas__svg" data-svg viewBox="${vb.map(n => n.toFixed(1)).join(' ')}" role="img" aria-labelledby="atlas-t"><title id="atlas-t">Illustrated map of the Holy Land, from Mount Hermon to the Dead Sea</title>
      <defs><pattern id="pat-sea" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7c3.5-3 7 3 14 0" fill="none" stroke="currentColor" stroke-width="1"/></pattern></defs>
      ${V.geo(S, { city: true })}
      <g class="geo__gates">${m.gates.map(g => `<g transform="translate(${g.x} ${g.y})"><rect class="geo__gate" x="-0.6" y="-0.6" width="1.2" height="1.2"/><text class="geo__label geo__label--gate" y="-1.4">${esc(g.name)}</text></g>`).join('')}</g>
      <g class="geo__labels">${m.labels.map(label).join('')}</g>
      <g class="routes" data-routes></g>
    </svg>
    <div class="atlas__pins" data-pins>${S.places.map(p => `<button type="button" class="pin pin--${esc(p.certainty)}" data-pin="${esc(p.id)}" data-lon="${p.lon}" data-lat="${p.lat}" aria-label="${esc(p.name)}, ${esc(S.certainty[p.certainty].label.toLowerCase())}"><span class="pin__dot">${V.kind(p.kind)}</span><span class="pin__name">${esc(p.name)}</span></button>${(p.alternates || []).map((a, i) => `<button type="button" class="pin pin--alt" data-pin="${esc(p.id)}" data-alt="${i}" data-lon="${a.lon}" data-lat="${a.lat}" aria-label="${esc(a.name)}, alternative site for ${esc(p.name)}"><span class="pin__dot"></span><span class="pin__name">${esc(a.name)}</span></button>`).join('')}`).join('')}</div>
    <div class="atlas__views" role="group" aria-label="Map area">${[['holyland', 'Holy Land'], ['galilee', 'Galilee'], ['jerusalem', 'Jerusalem'], ['coast', 'Coast']].map(([k, l], i) => `<button type="button" data-view="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>
    <div class="atlas__zoom" role="group" aria-label="Zoom"><button type="button" data-zoom="1" aria-label="Zoom in">${V.i('plus')}</button><button type="button" data-zoom="-1" aria-label="Zoom out">${V.i('minus')}</button><button type="button" data-view="holyland" aria-label="Show the whole map">${V.i('expand')}</button></div>
    <p class="atlas__hint" data-hint>Drag to explore. Use the buttons to zoom.</p>
    <svg class="atlas__compass" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="22" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M30 6 34 30 30 54 26 30Z" fill="currentColor" opacity=".25"/><path d="M30 6 34 30H26Z" fill="currentColor"/><path d="M6 30 30 26 54 30 30 34Z" fill="currentColor" opacity=".25"/><text x="30" y="4" text-anchor="middle" font-size="7" fill="currentColor">N</text></svg>
    <p class="atlas__src">${esc(m.sources)}</p>
  </div>
  <aside class="atlas__panel" data-panel aria-live="polite" tabindex="-1">${V.walkIntro(S)}</aside>
</section>
<section class="wrap jgrid-wrap" id="journeys" aria-labelledby="jg-h">
  ${V.secHead('Guided journeys', { id: 'jg-h', sub: 'Six routes through the Gospels and Acts. Each stop pairs the place with the Scripture that happened there.' })}
  <div class="jgrid">${S.journeys.map((j, i) => `<a class="jcard" href="${U.journey(j.id)}" data-journey="${j.id}"><span class="jcard__map">${V.miniMap(S, { journey: j.id, places: [...new Set(j.stops.map(s => s.place))], vb: [250, 300, 1050, 1750] })}</span><span class="jcard__n">Journey ${i + 1}</span><span class="jcard__t">${esc(j.title)}</span><span class="jcard__d">${esc(j.dek)}</span><span class="jcard__c">${j.stops.length} stops: ${[...new Set(j.stops.map(s => V.place(S, s.place).name))].join(', ')}</span></a>`).join('')}</div>
</section>
<section class="wrap places" id="places" aria-labelledby="pl-h">
  ${V.secHead('Every location', { id: 'pl-h', sub: 'Each place is marked as an established, traditional, disputed or historically uncertain site, so you know what is certain and what is honored by tradition.' })}
  <div class="places__filter" role="group" aria-label="Filter by region">${['All', ...new Set(S.places.map(p => p.region))].map((r, i) => `<button type="button" data-region="${i ? esc(r) : ''}" aria-pressed="${i === 0}">${esc(r)}</button>`).join('')}</div>
  <ul class="places__grid">${S.places.map(p => `<li data-region="${esc(p.region)}">${V.placeCard(S, p)}</li>`).join('')}</ul>
</section>`,
  };
};

V.pages.place = (S, prm) => {
  const p = V.place(S, prm.p);
  if (!p) return V.pages.notfound(S, { what: 'place' });
  const i = S.places.indexOf(p), prev = S.places[i - 1], next = S.places[i + 1];
  const eps = (p.related.episodes || []).map(id => S.episodes.find(e => e.youtube === id || e.slug === id)).filter(e => e && V.live(e));
  const arts = (p.related.articles || []).map(s => V.art(S, s)).filter(a => a && V.live(a));
  const inJ = S.journeys.filter(j => j.stops.some(s => s.place === p.id));
  const hist = p.imgHist && V.imgMeta(S, p.imgHist);
  const [x, y] = V.proj(S, p.lon, p.lat);
  const zoom = /jerusalem|olives|gethsemane|dolorosa|sepulchre|garden-tomb|siloam|upper-room|bethany/.test(p.id) ? 70 : 260;
  const ld = { '@context': 'https://schema.org', '@type': 'TouristAttraction', name: p.name, description: p.summary, geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lon }, image: V.imgUrl(S, p.img) };
  return {
    nav: 'walk', title: `${p.name} | Walk Through Scripture | Jerusalem Dateline`, desc: p.summary, img: p.img, ld, hero: 'dark',
    html: `${V.kindSprite()}${V.pageHead(S, { img: p.img, title: esc(p.name), place: p.region, coord: V.coord(p.lat, p.lon), lede: esc(p.summary), crumbs: [['Home', 'index.html'], ['Walk Through Scripture', 'walk.html'], [p.name]], extra: `<p class="phead__cert">${V.certainty(S, p, { title: true })}${p.alt ? `<span class="phead__alt">${esc(p.alt)}</span>` : ''}</p>` })}
<div class="wrap place">
  <div class="place__grid">
    <div class="place__body prose">
      <aside class="certnote certnote--${esc(p.certainty)}"><h2>${esc(S.certainty[p.certainty].label)}</h2><p>${esc(p.certaintyNote || S.certainty[p.certainty].note)}</p>${(p.alternates || []).length ? `<p>Also proposed: ${p.alternates.map(a => `${esc(a.name)} (${V.coord(a.lat, a.lon)})`).join('; ')}.</p>` : ''}</aside>
      <h2>Why it matters</h2><p>${esc(p.significance)}</p>
      <h2>In Scripture</h2>${(p.scripture || []).map(r => V.scripture(S, r)).join('')}
      <h2>History</h2><p>${esc(p.history)}</p>
      ${hist ? V.figure(S, p.imgHist, { caption: hist.alt, cls: 'fig--hist', w: 1600, sizes: '(max-width: 760px) 100vw, 720px' }) : ''}
      <h2>${esc(p.name)} today</h2><p>${esc(p.modern)}</p>
      <section class="reflect"><h2>${V.i('hands')}Reflection and prayer</h2><p>${esc(p.reflection)}</p><p class="draft-tag">Concept draft for the bureau to review</p></section>
    </div>
    <aside class="place__side">
      <div class="locator"><svg viewBox="${(x - zoom).toFixed(0)} ${(y - zoom * 1.25).toFixed(0)} ${zoom * 2} ${zoom * 2.5}" role="img" aria-label="${esc(p.name)} on the map">${V.geo(S, { city: zoom < 100 })}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" class="locator__pin"><circle r="${zoom / 9}"/><circle r="${zoom / 26}"/></g></svg><p>${esc(V.coord(p.lat, p.lon))}</p><a class="btn btn--line-dark btn--wide" href="walk.html?place=${esc(p.id)}">${V.i('map')}See it on the map</a></div>
      ${inJ.length ? `<h2 class="side-h">On these journeys</h2><ul class="side-list">${inJ.map(j => `<li><a href="${U.journey(j.id)}">${esc(j.title)}</a></li>`).join('')}</ul>` : ''}
      ${eps.length ? `<h2 class="side-h">Watch</h2>${eps.map(e => V.epCard(S, e, { cls: 'ecard--row' })).join('')}` : ''}
      ${arts.length ? `<h2 class="side-h">Read</h2><ul class="side-list">${arts.map(a => `<li><a href="${U.art(a)}">${esc(a.title)}</a></li>`).join('')}</ul>` : ''}
    </aside>
  </div>
  <nav class="pn" aria-label="More places">${prev ? `<a class="pn__prev" href="${U.place(prev)}">${V.i('chev-l')}<span><small>Previous place</small>${esc(prev.name)}</span></a>` : '<span></span>'}${next ? `<a class="pn__next" href="${U.place(next)}"><span><small>Next place</small>${esc(next.name)}</span>${V.i('chev-r')}</a>` : '<span></span>'}</nav>
</div>`,
  };
};

/* 08-faith.js */
/* ---------- Biblical Perspective ---------- */
V.devo = (S, d, o = {}) => `<article class="devo" id="${esc(d.id)}">
  <figure class="devo__img">${V.pic(S, d.img, { w: 960, sizes: '(max-width: 760px) 100vw, 40vw', alt: '' })}</figure>
  <div class="devo__body">
    <p class="devo__kind">${V.typeTag('devotional')}${d.draft ? '<span class="draft-tag">Concept draft</span>' : ''}<time datetime="${esc(d.date)}">${V.date(d.date)}</time></p>
    <h3 class="devo__t">${esc(d.title)}</h3>
    ${V.scripture(S, d.ref, { cls: 'verse--sm' })}
    <div class="devo__text${o.open ? '' : ' devo__text--clip'}" data-clip>${d.body.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    ${o.open ? '' : `<button type="button" class="btn btn--text" data-unclip aria-expanded="false">Read the devotional</button>`}
    ${d.place && V.place(S, d.place) ? `<p class="devo__place">${V.i('pin')}<a href="${U.place(V.place(S, d.place))}">${esc(V.place(S, d.place).name)}</a></p>` : ''}
  </div>
</article>`;

V.pages.faith = S => {
  const w = V.weekScripture(S);
  const past = (S.scripture.weeks || []).filter(x => V.live({ status: x.status === 'live' ? 'published' : x.status, publishAt: x.week }) && x !== w).sort((a, b) => b.week.localeCompare(a.week));
  const devos = (S.devotionals || []).filter(V.live).sort((a, b) => b.date.localeCompare(a.date));
  const stories = V.articles(S).filter(a => ['faith', 'christian-communities'].includes(a.category)).slice(0, 6);
  const arch = V.episodes(S).filter(e => (e.categories || []).includes('archaeology'));
  const faithEps = V.episodes(S).filter(e => (e.categories || []).includes('faith')).slice(0, 6);
  const v = V.verse(S, w.ref);
  return {
    nav: 'faith', hero: 'dark', title: 'Biblical Perspective | Faith from the Holy Land | Jerusalem Dateline', desc: 'Scripture of the week, devotionals, prayer for Jerusalem, stories of faith and biblical archaeology from the land of the Bible.', img: 'c-dominus',
    html: `${V.pageHead(S, { img: 'c-dominus', title: 'Faith from the Holy Land', place: 'Biblical Perspective', lede: 'Scripture, devotionals, prayer and stories of faith from the land where the Bible happened, alongside the week’s news.', crumbs: [['Home', 'index.html'], ['Biblical Perspective']] })}
<section class="wrap week" id="week" aria-labelledby="wk-h">
  <div class="week__grid">
    <div><h2 class="sh__h" id="wk-h">Scripture of the week</h2><p class="week__date">Week of ${V.date(w.week)}</p><p class="week__note">${esc(w.note || '')}</p>
      ${past.length ? `<h3 class="side-h">Earlier weeks</h3><ul class="side-list">${past.map(x => `<li><b>${esc(x.ref)}</b> <span>${V.date(x.week, { short: true })}</span></li>`).join('')}</ul>` : ''}</div>
    <blockquote class="week__q"><p>${esc(v.text)}</p><footer><cite>${esc(w.ref)}</cite> ${V.trAbbr(v.tr)}</footer></blockquote>
  </div>
</section>
${V.homeScripture(S, { scriptureRef: 'Psalm 122:6-7', scriptureImg: 'c-olives-view' }).replace('Scripture of the week<span>', 'Pray for Jerusalem<span>')}
<section class="wrap devos" id="devotionals" aria-labelledby="dv-h">
  ${V.secHead('Devotionals', { id: 'dv-h', sub: 'Short reflections from the land of the Bible. Devotional writing is labelled separately from news reporting.' })}
  ${devos.length ? devos.map(d => V.devo(S, d)).join('') : V.empty('No devotionals are published yet.')}
</section>
<section class="wrap" id="stories" aria-labelledby="sf-h">
  ${V.secHead('Stories of faith', { id: 'sf-h', link: ['Christian communities', U.cat('christian-communities')] })}
  <div class="art__relgrid">${stories.map(a => V.artCard(S, a, { size: 'std', showType: true })).join('')}</div>
  ${faithEps.length ? `<section class="erow" aria-labelledby="fe-h"><div class="erow__head"><h3 id="fe-h">Faith stories on Jerusalem Dateline</h3></div><div class="erow__track">${faithEps.map(e => V.epCard(S, e)).join('')}</div></section>` : ''}
</section>
<section class="archx" id="archaeology" aria-labelledby="ar2-h"><div class="wrap">
  ${V.secHead('Archaeology and the Bible', { id: 'ar2-h', cls: 'sh--light', sub: 'Digs beneath Jerusalem and across the land that shed light on the biblical text.' })}
  <div class="archx__grid">${arch.slice(0, 3).map(e => V.epCard(S, e, { cls: 'ecard--dark', desc: true })).join('')}</div>
  <p class="archx__places">Visit the sites: ${['pool-of-siloam', 'capernaum', 'jericho', 'caesarea', 'samaria'].map(id => V.place(S, id)).map(p => `<a href="${U.place(p)}">${esc(p.name)}</a>`).join('')}</p>
</div></section>
<section class="wrap praycta" aria-labelledby="pc-h"><div><h2 id="pc-h">Pray for Jerusalem</h2><p>This week’s prayer focus, four prayers for the region, Scripture for reflection and a printable guide.</p></div><a class="btn btn--navy" href="pray.html">${V.i('hands')}Pray with us this week</a></section>`,
  };
};

V.pages.pray = S => {
  const P = S.prayer, f = P.focus;
  const heads = V.articles(S).slice(0, 3);
  return {
    nav: 'faith', hero: 'dark', title: 'Pray for Jerusalem | Jerusalem Dateline', desc: 'A weekly prayer focus for Jerusalem and the Middle East, prayers for peace, families, Christian communities and those affected by conflict, and a printable guide.', img: 'c-wall-gold',
    html: `${V.pageHead(S, { img: 'c-wall-gold', title: 'Pray for Jerusalem', place: 'Psalm 122:6', lede: '“Pray for the peace of Jerusalem: they shall prosper that love thee.”', crumbs: [['Home', 'index.html'], ['Biblical Perspective', 'faith.html'], ['Pray for Jerusalem']] })}
<div class="wrap pray guide" id="guide">
  <section class="focus" aria-labelledby="fo-h">
    <p class="stamp">This week’s focus<span>Week of ${V.date(f.week)}</span></p>
    <h2 id="fo-h">${esc(f.title)}</h2><p class="focus__body">${esc(f.body)}</p>
    ${V.scripture(S, f.ref)}
    ${f.draft ? '<p class="draft-tag">Concept draft for the bureau to replace each week</p>' : ''}
    <div class="focus__tools no-print"><button type="button" class="btn btn--navy" data-print>${V.i('print')}Print this week’s guide</button><a class="btn btn--text" href="#request">Send a prayer request</a></div>
  </section>
  <section class="prayers" aria-labelledby="pr-h"><h2 class="sh__h" id="pr-h">Four prayers for the region</h2>
    <div class="prayers__grid">${P.topics.filter(t => t.visible !== false).map(t => `<article class="prayer" id="pray-${esc(t.id)}"><h3>${esc(t.title)}</h3><p class="prayer__text">${esc(t.prayer)}</p>${V.scripture(S, t.ref, { cls: 'verse--sm' })}</article>`).join('')}</div>
    <p class="draft-tag">Prayer text drafted for this concept. The bureau writes the weekly prayers in production.</p>
  </section>
  <section class="reflectlist" aria-labelledby="rf-h"><h2 class="sh__h" id="rf-h">Scripture for reflection</h2><div class="reflectlist__grid">${P.scriptures.map(r => V.scripture(S, r, { cls: 'verse--sm' })).join('')}</div></section>
  <section class="headpray no-print" aria-labelledby="hp-h"><h2 class="sh__h" id="hp-h">Pray through this week’s news</h2><p>Read a report from the bureau, then bring it to God: wisdom for leaders, comfort for those affected and peace for Jerusalem.</p><ul>${heads.map(a => `<li>${V.artCard(S, a, { size: 'mini', dek: false })}</li>`).join('')}</ul></section>
</div>
<section class="reqx no-print" id="request" aria-labelledby="rq-h"><div class="wrap reqx__grid">
  <div><h2 id="rq-h">Send a prayer request</h2><p>Share what you would like us to pray about. Requests can stay private to the prayer team, or be shared anonymously in the weekly prayer list.</p>
    <p class="reqx__alt">Need prayer right now? <a href="https://cbn.com/ask-prayer" target="_blank" rel="noopener">Ask CBN for prayer</a> on CBN.com.</p></div>
  <form class="reqform" data-prayer novalidate>
    <div class="row2"><div class="fld"><label for="pr-n">First name <small>optional</small></label><input id="pr-n" name="name" autocomplete="given-name"></div><div class="fld"><label for="pr-c">City or country <small>optional</small></label><input id="pr-c" name="city"></div></div>
    <div class="fld"><label for="pr-t">Topic</label><select id="pr-t" name="topic"><option>Peace</option><option>Family</option><option>Health</option><option>Israel and the Middle East</option><option>Salvation</option><option>Other</option></select></div>
    <div class="fld"><label for="pr-r">Your request</label><textarea id="pr-r" name="text" rows="5" required maxlength="1200"></textarea><p class="fld__err" hidden>Please write your request before sending.</p></div>
    <label class="check"><input type="checkbox" name="share"><span>The team may include this request, without my name, in the weekly prayer list.</span></label>
    <button type="submit" class="btn btn--gold">${V.i('send')}Send my request</button>
    <p class="sub__fine">Demo form: your request stays in this browser so the Newsroom’s prayer queue can be demonstrated. It is not sent to anyone.</p>
    <div class="sub__ok" role="status" aria-live="polite" hidden></div>
  </form>
</div></section>`,
  };
};

/* 09-streets.js */
/* ---------- Through the Streets of Jerusalem ---------- */
V.STREETS = {
  chapters: [
    { id: 'old-city', title: 'Inside the walls', place: 'Old City', text: 'Less than one square kilometer, four quarters, eight gates. The walls Suleiman the Magnificent built in the 1530s still frame daily life.', lead: 'c-david-tower', photos: ['c-wall-gold', 'c-westernwall', 'c-sepulchre', 'c-stanne', 'c-bethesda', 'c-temple-aerial'] },
    { id: 'olives', title: 'Across the Kidron', place: 'Mount of Olives', text: 'East of the walls, the Kidron Valley drops away and the Mount of Olives climbs toward Bethany, past Gethsemane and the churches that mark the last week of Jesus’ life.', lead: 'c-olives-aerial', photos: ['c-kidron', 'c-dominus', 'c-paternoster', 'c-all-nations', 'c-gethsemane', 'c-east-jerusalem'] },
    { id: 'newsroom', title: 'Behind the newsroom', place: 'On assignment', text: 'The bureau team on the rooftops and in the alleys of the Old City, and the crew that brings each week’s program to air.', lead: 'jd-team-walk', photos: ['jd-dsc01191', 'jd-dsc01386', 'jd-dsc01598', 'jd-dsc00681', 'jd-dsc01424', 'jd-jd261p5a1339', 'jd-1p5a0662', 'jd-dsc01667', 'jd-dsc01449', 'jd-1p5a2142'] },
    { id: 'table', title: 'At the table', place: 'Food and culture', text: 'From the covered lanes of Mahane Yehuda to the Sabbath table and the doughnuts of Hanukkah.', lead: 'c-mahane', photos: ['jd-challah-loaves', 'jd-challah-filming', 'c-sufganiyot', 'jd-challah-couple'] },
  ],
  pairs: [
    { id: 'jaffa', title: 'Jaffa Gate and the Citadel', then: 'loc-jaffa', now: 'c-david-tower', note: 'Around 1900, shops and carriages crowded the road outside Jaffa Gate. The Citadel’s minaret, known as the Tower of David, stands in both views. The vantage points differ.' },
    { id: 'wall', title: 'The Western Wall', then: 'loc-wall', now: 'c-westernwall', note: 'In the early twentieth century, worshippers prayed in a narrow lane against the wall. The open plaza dates from after 1967. The vantage points differ.' },
  ],
};

V.slider = (S, p) => `<figure class="ba" data-ba>
  <div class="ba__stage" style="--pos:50%">
    <div class="ba__now">${V.pic(S, p.now, { w: 1600, sizes: '(max-width: 960px) 100vw, 900px', alt: (V.imgMeta(S, p.now) || {}).alt })}</div>
    <div class="ba__then">${V.pic(S, p.then, { w: 1600, sizes: '(max-width: 960px) 100vw, 900px', alt: (V.imgMeta(S, p.then) || {}).alt })}</div>
    <span class="ba__tag ba__tag--then">Then<small>${esc(((V.imgMeta(S, p.then) || {}).date || '').replace(/^between /, 'c. '))}</small></span><span class="ba__tag ba__tag--now">Now</span>
    <span class="ba__handle" aria-hidden="true">${V.i('chev-l')}${V.i('chev-r')}</span>
    <label class="sr" for="ba-${p.id}">Compare then and now</label><input class="ba__range" id="ba-${p.id}" type="range" min="0" max="100" value="50" data-ba-range>
  </div>
  <figcaption><b>${esc(p.title)}</b> ${esc(p.note)}<small>Then: ${V.credit(S, p.then)}. Now: ${V.credit(S, p.now)}.</small></figcaption>
</figure>`;

V.pages.streets = S => {
  const ST = V.STREETS;
  const comm = ['time-jesus-birth-comes-alive-bethlehem-kids-thanks-local-pastors-family-colorado', 'hanukkahs-sweet-treats-jerusalem-cafe-turns-out-golden-doughnuts-festival-lights', '2026-christmas-theme-peace-earth-christians-pray-bring-joy-during-season-division', 'oklahoma-based-irish-dance-troupe-celtic-throne-spreads-joy-jerusalem'].map(s => V.art(S, s)).filter(a => a && V.live(a));
  const photo = (id, cls) => { const m = V.imgMeta(S, id); if (!m) return ''; return `<figure class="ph${cls ? ' ' + cls : ''}" id="photo-${esc(id)}"><button type="button" class="ph__btn" data-lightbox="${esc(id)}" aria-label="Enlarge: ${esc(m.alt)}">${V.pic(S, id, { w: 960, sizes: '(max-width: 760px) 100vw, 33vw' })}</button><figcaption>${esc(m.alt)}<small>${V.credit(S, id)}</small></figcaption></figure>`; };
  return {
    nav: 'walk', hero: 'dark', title: 'Through the Streets of Jerusalem | Jerusalem Dateline', desc: 'Photography from Jerusalem: the Old City, its landmarks, daily life, food and holidays, and the Jerusalem Dateline team behind the broadcast.', img: 'c-david-tower',
    html: `${V.pageHead(S, { img: 'c-mahane', title: 'Through the Streets of Jerusalem', place: 'Jerusalem', coord: '31.7767° N · 35.2345° E', lede: 'Landmarks, daily life, food and faith in the city the bureau calls home, photographed by the team and by photographers around the world.', crumbs: [['Home', 'index.html'], ['Explore the Holy Land', 'walk.html'], ['Streets of Jerusalem']] })}
<nav class="chapnav wrap" aria-label="Chapters"><ol>${ST.chapters.map(c => `<li><a href="#${c.id}">${esc(c.title)}</a></li>`).join('')}<li><a href="#then-now">Then and now</a></li><li><a href="#community">Community stories</a></li></ol></nav>
${ST.chapters.map((c, i) => `<section class="chap${i % 2 ? ' chap--alt' : ''}" id="${c.id}" aria-labelledby="ch-${c.id}">
  <div class="chap__lead">${V.pic(S, c.lead, { w: 2200, sizes: '100vw', alt: (V.imgMeta(S, c.lead) || {}).alt })}<div class="chap__cap"><p class="stamp stamp--light">${esc(c.place)}</p><h2 id="ch-${c.id}">${esc(c.title)}</h2><p>${esc(c.text)}</p></div><p class="chap__credit">${V.credit(S, c.lead)}</p></div>
  <div class="wrap gallery gallery--${c.photos.length > 6 ? 'many' : 'few'}">${c.photos.map((id, k) => photo(id, k === 0 ? 'ph--wide' : '')).join('')}</div>
  ${c.id === 'table' ? `<div class="wrap chap__story"><a class="btn btn--navy" href="article-chocolate-challah-recipe.html">Rachael Swanson’s chocolate challah: the recipe and the story</a></div>` : ''}
</section>`).join('')}
<section class="wrap thennow" id="then-now" aria-labelledby="tn-h">
  ${V.secHead('Then and now', { id: 'tn-h', sub: 'Drag the handle to compare photographs from the American Colony collection, taken between 1898 and 1946, with the same places today.' })}
  ${ST.pairs.filter(p => S.images[p.then] && S.images[p.now]).map(p => V.slider(S, p)).join('')}
</section>
<section class="wrap" id="community" aria-labelledby="cm-h">
  ${V.secHead('Community stories', { id: 'cm-h', sub: 'Reporting on the Israeli, Palestinian and Christian communities who share the city and its neighbors.' })}
  <div class="art__relgrid">${comm.map(a => V.artCard(S, a, { size: 'std', showType: true })).join('')}</div>
</section>
<dialog class="lightbox" data-lightbox-dlg aria-label="Photo viewer"><div class="lightbox__in"><figure><img alt=""><figcaption><span data-lb-cap></span><small data-lb-credit></small></figcaption></figure>
  <button type="button" class="lightbox__x" data-lb-close aria-label="Close">${V.i('close')}</button><button type="button" class="lightbox__prev" data-lb-step="-1" aria-label="Previous photo">${V.i('chev-l')}</button><button type="button" class="lightbox__next" data-lb-step="1" aria-label="Next photo">${V.i('chev-r')}</button></div></dialog>`,
  };
};

/* 10-team.js */
/* ---------- team ---------- */
V.memberWork = (S, m) => ({
  arts: V.articles(S).filter(a => (a.authors || []).includes(m.name)),
  eps: V.episodes(S).filter(e => (e.presenters || []).includes(m.id)),
});

V.pages.team = S => {
  const [chris, ...rest] = V.team(S);
  const bts = ['jd-dsc01191', 'jd-dsc01386', 'jd-dsc00681', 'jd-dsc01598', 'jd-dsc01424', 'jd-dsc00923'];
  return {
    nav: 'team', hero: 'dark', title: 'Meet the Team | CBN News Jerusalem bureau | Jerusalem Dateline', desc: 'Chris Mitchell, Julie Stahl, Joshua Swanson, John Waage and Paul Petitte: the CBN News Jerusalem bureau team behind Jerusalem Dateline.', img: 'jd-team-rooftop',
    html: `${V.pageHead(S, { img: 'jd-team-rooftop', pos: '50% 35%', title: 'Meet the Team', place: 'CBN News Jerusalem bureau', lede: 'The correspondents and producers who bring you the news from Jerusalem each week.', crumbs: [['Home', 'index.html'], ['Meet the Team']] })}
<section class="wrap lead-member" aria-labelledby="m-chris">
  <a class="lead-member__img" href="${U.member(chris)}" tabindex="-1" aria-hidden="true">${V.pic(S, chris.wide || chris.img, { w: 1600, sizes: '(max-width: 760px) 100vw, 50vw', alt: '' })}</a>
  <div class="lead-member__text"><p class="stamp">${esc(chris.role)}</p><h2 id="m-chris"><a href="${U.member(chris)}">${esc(chris.name)}</a></h2><p>${esc(chris.short)}</p><a class="btn btn--navy" href="${U.member(chris)}">Read Chris’s story</a></div>
</section>
<section class="wrap members" aria-label="The team"><ul>${rest.map(m => `<li class="member"><a href="${U.member(m)}"><span class="member__img">${V.pic(S, m.img, { w: 960, sizes: '(max-width: 760px) 100vw, 25vw', alt: '', pos: m.pos })}</span><span class="member__role">${esc(m.role)}</span><span class="member__name">${esc(m.name)}</span><span class="member__short">${esc(m.short)}</span></a></li>`).join('')}</ul></section>
<section class="behind" id="behind" aria-labelledby="bh-h"><div class="wrap behind__grid">
  <div class="behind__text"><h2 id="bh-h">Behind the broadcast</h2>
    <p>Jerusalem Dateline is produced by the CBN News Middle East bureau in Jerusalem, which Chris Mitchell opened in August 2000. Chris created the program and hosts it; the bureau’s correspondents report from Israel and across the region.</p>
    <p>The program is translated into multiple languages and watched around the world. Episodes are published on YouTube with chapters for each story, and the bureau’s reports appear daily on CBN.com.</p>
    <p class="muted">Photographs from the team’s Old City photo shoot.</p>
    <a class="btn btn--line" href="streets.html#newsroom">More from behind the newsroom</a></div>
  <div class="behind__photos">${bts.map(id => `<figure>${V.pic(S, id, { w: 960, sizes: '(max-width: 760px) 50vw, 25vw' })}<figcaption>${esc((V.imgMeta(S, id) || {}).alt || '')}</figcaption></figure>`).join('')}</div>
</div></section>`,
  };
};

V.pages.member = (S, prm) => {
  const m = V.member(S, prm.m);
  if (!m) return V.pages.notfound(S, { what: 'team member' });
  if (m.id === 'chris-mitchell') return V.pages.chris(S);
  const w = V.memberWork(S, m);
  return {
    nav: 'team', title: `${m.name}, ${m.role} | Jerusalem Dateline`, desc: m.short, img: m.img, type: 'profile',
    ld: { '@context': 'https://schema.org', '@type': 'Person', name: m.name, jobTitle: m.role, worksFor: { '@type': 'Organization', name: 'CBN News' }, ...(m.site ? { url: m.site } : {}) },
    html: `<article class="profile">
  <div class="wrap profile__grid">
    <figure class="profile__img">${V.pic(S, m.img, { w: 1600, sizes: '(max-width: 760px) 100vw, 45vw', eager: true, pos: m.pos })}<figcaption><small>${V.credit(S, m.img)}</small></figcaption></figure>
    <div class="profile__text">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="team.html">Meet the Team</a></li><li><span aria-current="page">${esc(m.name)}</span></li></ol></nav>
      <p class="stamp">${esc(m.role)}<span>CBN News, Jerusalem</span></p>
      <h1 class="profile__name">${esc(m.name)}</h1>
      <div class="prose">${m.bio.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      ${m.site ? `<p class="profile__site">${V.i('globe')}<a href="${esc(m.site)}" target="_blank" rel="noopener">${esc(m.site.replace(/^https?:\/\/|\/$/g, ''))}</a></p>` : ''}
    </div>
  </div>
  ${w.arts.length ? `<section class="wrap" aria-labelledby="mr-h"><h2 class="sh__h" id="mr-h">Recent reports by ${esc(m.name.split(' ')[0])}</h2><div class="art__relgrid">${w.arts.slice(0, 6).map(a => V.artCard(S, a, { size: 'std' })).join('')}</div></section>` : ''}
  ${w.eps.length ? `<section class="wrap erow" aria-labelledby="me-h"><div class="erow__head"><h2 id="me-h">Episodes featuring ${esc(m.name.split(' ')[0])}</h2></div><div class="erow__track">${w.eps.map(e => V.epCard(S, e)).join('')}</div></section>` : ''}
  <nav class="wrap pn" aria-label="Team">${V.team(S).filter(x => x !== m).slice(0, 2).map((x, i) => `<a class="pn__${i ? 'next' : 'prev'}" href="${U.member(x)}">${i ? '' : V.i('chev-l')}<span><small>${esc(x.role)}</small>${esc(x.name)}</span>${i ? V.i('chev-r') : ''}</a>`).join('')}</nav>
</article>`,
  };
};

V.pages.chris = S => {
  const m = V.member(S, 'chris-mitchell');
  const w = V.memberWork(S, m);
  const interviews = w.eps.filter(e => (e.categories || []).includes('interviews')).slice(0, 4);
  const top = [...w.eps].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 4);
  const v = V.verse(S, '1 Chronicles 12:32');
  return {
    nav: 'team', hero: 'dark', title: 'Chris Mitchell, CBN News Middle East Bureau Chief | Jerusalem Dateline', desc: m.short, img: 'jd-chris-overlook', type: 'profile',
    ld: { '@context': 'https://schema.org', '@type': 'Person', name: 'Chris Mitchell', jobTitle: 'Middle East Bureau Chief, CBN News', worksFor: { '@type': 'Organization', name: 'CBN News' }, alumniOf: ['University of New Hampshire', 'Regent University'], url: 'https://chrismitchellnews.com/' },
    html: `<header class="doc-hero">
  <div class="doc-hero__img">${V.pic(S, 'jd-chris-overlook', { w: 1600, sizes: '100vw', eager: true, alt: (V.imgMeta(S, 'jd-chris-overlook') || {}).alt, pos: '62% 40%' })}</div>
  <div class="doc-hero__in wrap">
    <nav class="crumbs crumbs--light" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="team.html">Meet the Team</a></li><li><span aria-current="page">Chris Mitchell</span></li></ol></nav>
    <h1 class="doc-hero__name">Chris Mitchell</h1>
    <div class="lt lt--static"><span class="lt__rule" aria-hidden="true"></span><p class="lt__place">Middle East Bureau Chief, CBN News</p><p class="lt__coord">Creator and host of Jerusalem Dateline</p></div>
  </div>
  <p class="phead__credit">${V.credit(S, 'jd-chris-overlook')}</p>
  <div class="phead__edge">${V.skyline(S, { line: false })}</div>
</header>
<article class="wrap doc">
  <section class="doc__intro"><p class="doc__lede">${esc(m.bio[0])}</p>${m.bio.slice(1, 2).map(p => `<p>${esc(p)}</p>`).join('')}</section>
  <section class="doc__chapter" aria-labelledby="c1"><p class="doc__num">I</p><h2 id="c1">The road to Jerusalem</h2><div class="prose">${m.bio.slice(2, 6).map(p => `<p>${esc(p)}</p>`).join('')}</div></section>
  <figure class="doc__wide">${V.pic(S, 'jd-chris-1434', { w: 960, sizes: '(max-width: 1100px) 100vw, 1100px' })}<figcaption>${esc((V.imgMeta(S, 'jd-chris-1434') || {}).alt)}<small>${V.credit(S, 'jd-chris-1434')}</small></figcaption></figure>
  <section class="doc__chapter" aria-labelledby="c2"><p class="doc__num">II</p><h2 id="c2">Opening the bureau</h2><div class="prose"><p>Chris opened the CBN News Jerusalem bureau in August 2000. Five weeks later, the Second Intifada began, and the new bureau was reporting on a conflict that would last for years.</p><p>He has reported from Israel and the Middle East ever since. As Middle East Bureau Chief, he created and hosts Jerusalem Dateline, bringing viewers the news from Jerusalem each week with a biblical perspective.</p></div></section>
  <section class="doc__chapter doc__chapter--verse" aria-labelledby="c3"><p class="doc__num">III</p><h2 id="c3">Understanding of the times</h2><div class="prose"><p>${esc(m.bio.find(p => /understanding of the times/.test(p)) || '')}</p></div>${v.text ? V.scripture(S, '1 Chronicles 12:32', { cls: 'verse--big' }) : ''}</section>
  <section class="timeline" aria-labelledby="tl-h"><h2 id="tl-h" class="sh__h">Career timeline</h2><ol>${S.timeline.map(t => `<li><p class="timeline__y">${esc(t.year)}</p><p class="timeline__t">${esc(t.text)}</p></li>`).join('')}</ol></section>
  <section class="books" aria-labelledby="bk-h"><h2 id="bk-h" class="sh__h">Books</h2><ul>${S.books.map(b => `<li class="book"><span class="book__spine" aria-hidden="true"><span>${esc(b.title)}</span></span><span class="book__t">${esc(b.title)}</span>${b.sub ? `<span class="book__s">${esc(b.sub)}</span>` : ''}<span class="book__m">${b.year}${b.publisher ? `, ${esc(b.publisher)}` : ''}</span></li>`).join('')}</ul><p class="muted">Find Chris’s books and the Israel Under Fire video series at <a href="https://chrismitchellnews.com/" target="_blank" rel="noopener">chrismitchellnews.com</a>.</p></section>
  ${interviews.length ? `<section class="erow" aria-labelledby="iv-h"><div class="erow__head"><h2 id="iv-h">Interviews</h2></div><div class="erow__track">${interviews.map(e => V.epCard(S, e)).join('')}</div></section>` : ''}
  <section class="erow" aria-labelledby="sr-h"><div class="erow__head"><h2 id="sr-h">Selected reporting</h2><p>The most-watched recent episodes on YouTube.</p></div><div class="erow__track">${top.map(e => V.epCard(S, e)).join('')}</div></section>
  ${w.arts.length ? `<section aria-labelledby="ra-h"><h2 id="ra-h" class="sh__h">Recent reports</h2><div class="art__relgrid">${w.arts.slice(0, 3).map(a => V.artCard(S, a, { size: 'std' })).join('')}</div></section>` : ''}
  <p class="profile__site">${V.i('globe')}<a href="https://chrismitchellnews.com/" target="_blank" rel="noopener">chrismitchellnews.com</a></p>
</article>`,
  };
};

/* 11-misc.js */
/* ---------- resources ---------- */
V.pages.resources = S => ({
  nav: 'resources', hero: 'dark', title: 'Resources | Jerusalem Dateline', desc: 'Video series, recipes, prayer guides, the interactive Holy Land map, the Dateline Dispatch and more from Jerusalem Dateline and CBN News.',
  html: `${V.pageHead(S, { title: 'Resources', lede: 'Study series, guides and tools from Jerusalem Dateline and CBN News, for your own study, your family or your small group.', crumbs: [['Home', 'index.html'], ['Resources']] })}
<div class="wrap">
  <ul class="res">${S.resources.filter(r => r.visible !== false).map(r => { const ext = /^https?:/.test(r.url); return `<li class="res__item"><a href="${esc(r.url)}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="res__img">${V.pic(S, r.img, { w: 960, sizes: '(max-width: 760px) 100vw, 33vw', alt: '' })}</span><span class="res__type">${esc(r.type)}</span><span class="res__t">${esc(r.title)}</span><span class="res__d">${esc(r.desc)}</span><span class="res__cta">${esc(r.cta)}${ext ? V.i('external') + '<span class="sr"> (opens in a new tab)</span>' : ''}</span></a></li>`; }).join('')}</ul>
  <section class="books books--res" aria-labelledby="bk2-h"><h2 id="bk2-h" class="sh__h">Books by Chris Mitchell</h2><ul>${S.books.map(b => `<li class="book"><span class="book__spine" aria-hidden="true"><span>${esc(b.title)}</span></span><span class="book__t">${esc(b.title)}</span>${b.sub ? `<span class="book__s">${esc(b.sub)}</span>` : ''}<span class="book__m">${b.year}${b.publisher ? `, ${esc(b.publisher)}` : ''}</span></li>`).join('')}</ul></section>
</div>`,
});

/* ---------- newsletter ---------- */
V.edition = (S, n) => {
  const ep = V.ep(S, n.episode), arts = (n.articles || []).map(s => V.art(S, s)).filter(Boolean), v = V.verse(S, n.scripture);
  return `<div class="edition">
  <div class="edition__mast"><img src="brand/jd-logo-800.png" width="800" height="251" alt="Jerusalem Dateline" loading="lazy"><p>The Dateline Dispatch<span>${V.date(n.date)}</span></p></div>
  <p class="edition__intro">${esc(n.intro)}</p>
  ${ep ? `<a class="edition__ep" href="${U.ep(ep)}">${V.pic(S, ep.thumb, { w: 960, sizes: '600px', alt: '' })}<span><small>This week on Jerusalem Dateline</small>${esc(ep.title)}</span></a>` : ''}
  ${arts.length ? `<h4>From the bureau</h4><ul>${arts.map(a => `<li><a href="${U.art(a)}">${esc(a.title)}</a><span>${esc(a.dek)}</span></li>`).join('')}</ul>` : ''}
  ${v.text ? `<div class="edition__verse"><p>${esc(v.text)}</p><cite>${esc(n.scripture)} (KJV)</cite></div>` : ''}
</div>`;
};
V.pages.newsletter = S => {
  const eds = (S.newsletter.editions || []).filter(e => e.status === 'sent').sort((a, b) => b.date.localeCompare(a.date));
  const feat = eds[0];
  return {
    nav: '', title: 'The Dateline Dispatch newsletter | Jerusalem Dateline', desc: 'New episodes and the stories behind the headlines from Israel, delivered to your inbox. Sign up for the Dateline Dispatch.',
    html: `<div class="nl-top">${V.dispatch(S, { source: 'newsletter', cls: 'dispatch--page', h1: true })}</div>
<section class="wrap nl" aria-labelledby="nl-h">
  <div class="nl__grid">
    <div><h2 class="sh__h" id="nl-h">In every edition</h2>
      <ul class="ticks"><li>${V.i('play')}<span><b>The new episode</b> with chapters, so you can jump to the stories you want.</span></li><li>${V.i('file')}<span><b>Stories behind the headlines</b> from the bureau’s correspondents.</span></li><li>${V.i('book')}<span><b>Scripture of the week</b> and a short reflection.</span></li><li>${V.i('hands')}<span><b>A prayer focus</b> for Jerusalem and the region.</span></li></ul>
      <p class="muted">Edition format proposed for this concept. Unsubscribe at any time.</p></div>
    ${feat ? `<div class="nl__feat"><h2 class="sh__h">Latest edition</h2>${V.edition(S, feat)}</div>` : ''}
  </div>
  <section class="nl__arch" aria-labelledby="na-h"><h2 class="sh__h" id="na-h">Past editions</h2>
    ${eds.length ? `<ul class="archive">${eds.map(e => `<li><details><summary><time datetime="${esc(e.date)}">${V.date(e.date)}</time><span>${esc(e.subject)}</span>${V.i('chev-d')}</summary>${V.edition(S, e)}</details></li>`).join('')}</ul>` : V.empty('No editions have been sent yet.')}
    <p class="muted">Editions in this preview were assembled from each week’s published episodes and reports to show the format.</p>
  </section>
</section>`,
  };
};

/* ---------- give ---------- */
V.pages.give = S => {
  const g = S.giving;
  return {
    nav: 'give', hero: 'dark', title: 'Give | Help Spread the Truth | Jerusalem Dateline', desc: g.intro, img: 'jd-team-four',
    html: `${V.pageHead(S, { img: 'jd-team-four', pos: '50% 30%', title: esc(g.headline), place: 'Support the ministry', lede: esc(g.intro), crumbs: [['Home', 'index.html'], ['Give']] })}
<div class="wrap give">
  <div class="give__grid">
    <section class="give__box" aria-labelledby="gb-h"><h2 id="gb-h">Your gift</h2>${V.giveBox(S, { cls: 'givebox--light' })}<p class="give__alt">Prefer the CBN Israel giving page? <a href="${esc(g.giveNowUrl)}" target="_blank" rel="noopener">Give now on CBN.com</a></p></section>
    <section class="give__letter" aria-labelledby="gl-h"><h2 id="gl-h" class="sr">A letter from the bureau</h2><div class="letter letter--plain"><div class="letter__paper" aria-hidden="true"></div><div class="letter__body">${g.letter.map(p => `<p>${esc(p)}</p>`).join('')}<p class="letter__sign">${V.cross()}Your Jerusalem Dateline team</p></div></div></section>
  </div>
  <section class="give__where" aria-labelledby="gw-h"><h2 id="gw-h" class="sh__h">Where your gift goes</h2><ul class="impact impact--cards">${g.impact.map((i, k) => `<li>${V.i(['radio', 'hands', 'video'][k] || 'heart')}<b>${esc(i.title)}</b><span>${esc(i.text)}</span></li>`).join('')}</ul></section>
  <section class="give__who" aria-labelledby="gwh-h"><img src="brand/cbn-israel.png" width="329" height="151" alt="CBN Israel" loading="lazy"><div><h2 id="gwh-h">${esc(g.whoTitle)}</h2><p>${esc(g.who)}</p><p><a href="http://www.ecfa.org/" target="_blank" rel="noopener">CBN Israel is ECFA accredited</a></p></div></section>
</div>`,
  };
};

/* ---------- search ---------- */
V.pages.search = S => ({
  nav: '', hero: 'dark', title: 'Search | Jerusalem Dateline', desc: 'Search episodes, reports, places, devotionals and resources.',
  html: `${V.pageHead(S, { title: 'Search', crumbs: [['Home', 'index.html'], ['Search']], extra: `<form class="bigsearch" action="search.html" role="search" data-search-form><label class="sr" for="sq">Search Jerusalem Dateline</label><input id="sq" name="q" type="search" placeholder="Try Capernaum, Hanukkah or Herzog" autocomplete="off">${V.i('search')}<button type="submit" class="btn btn--gold">Search</button></form>` })}
<div class="wrap search" data-search><p class="lib__count" data-search-count role="status" aria-live="polite">Search episodes, reports, places and devotionals.</p><div data-search-results></div></div>`,
});

/* ---------- contact ---------- */
V.pages.contact = S => ({
  nav: '', hero: 'dark', title: 'Contact the show | Jerusalem Dateline', desc: 'Send the Jerusalem Dateline team at the CBN News Jerusalem bureau a story suggestion, a question or your feedback.',
  html: `${V.pageHead(S, { title: 'Contact the show', lede: 'Send the Jerusalem Dateline team at the CBN News Jerusalem bureau a story suggestion, a question or your feedback.', crumbs: [['Home', 'index.html'], ['Contact']] })}
<div class="wrap contact">
  <form class="reqform" data-contact novalidate>
    <div class="fld"><label for="ct-t">Topic</label><select id="ct-t" name="topic"><option value="">What is your message about?</option><option>Story suggestion</option><option>Question for the team</option><option>Feedback on an episode</option><option>Something else</option></select></div>
    <div class="row2"><div class="fld"><label for="ct-f">First name</label><input id="ct-f" name="first" autocomplete="given-name" required></div><div class="fld"><label for="ct-l">Last name</label><input id="ct-l" name="last" autocomplete="family-name" required></div></div>
    <div class="fld"><label for="ct-e">Email address</label><input id="ct-e" name="email" type="email" autocomplete="email" required></div>
    <div class="row2"><div class="fld"><label for="ct-c">City <small>optional</small></label><input id="ct-c" name="city"></div><div class="fld"><label for="ct-co">Country <small>optional</small></label><input id="ct-co" name="country" autocomplete="country-name"></div></div>
    <div class="fld"><label for="ct-n">Notes <small>optional</small></label><textarea id="ct-n" name="notes" rows="5"></textarea></div>
    <label class="check"><input type="checkbox" name="consent"><span>I agree to receive The Dateline Dispatch and to be contacted by CBN News and CBN Israel. See CBN’s <a href="https://cbn.com/terms" target="_blank" rel="noopener">Terms of Use</a> and <a href="https://cbn.com/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</span></label>
    <button type="submit" class="btn btn--navy">${V.i('send')}Send message</button>
    <p class="sub__fine">Demo form: nothing is sent.</p><div class="sub__ok" role="status" aria-live="polite" hidden></div>
  </form>
  <aside class="contact__side"><h2>What to expect</h2><p>Our team in Jerusalem reads every message. We may not be able to reply personally to each one.</p><h2>Quick links</h2><ul class="side-list"><li><a href="give.html">Give to support the bureau</a></li><li><a href="https://cbn.com/ask-prayer" target="_blank" rel="noopener">Ask CBN for prayer</a></li><li><a href="pray.html">Pray for Jerusalem</a></li></ul><p class="contact__sign">Your Jerusalem Dateline team, reporting from Jerusalem.</p></aside>
</div>`,
});

/* ---------- not found ---------- */
V.pages.notfound = (S, o = {}) => ({
  nav: '', title: 'Page not found | Jerusalem Dateline', desc: 'This page could not be found.', status: 404,
  html: `<section class="nf"><div class="nf__map">${V.miniMap(S, { journey: 'final-week', vb: [600, 1520, 200, 200], places: ['jerusalem', 'bethany', 'mount-of-olives'] })}</div><div class="wrap nf__in">
  <p class="stamp">Jerusalem<span>31.7683° N · 35.2137° E</span></p>
  <h1>This street doesn’t lead anywhere.</h1>
  <p>${o.what ? `We couldn’t find that ${esc(o.what)}. It may have been moved, unpublished or renamed.` : 'The page you were looking for has moved, or the link is mistyped.'} Try one of these, or search the site.</p>
  <form class="bigsearch" action="search.html" role="search"><label class="sr" for="nfq">Search</label><input id="nfq" name="q" type="search" placeholder="Search episodes, reports and places">${V.i('search')}<button class="btn btn--gold">Search</button></form>
  <ul class="nf__links"><li><a href="index.html">Home</a></li><li><a href="watch.html">Watch the latest episode</a></li><li><a href="news.html">News from Jerusalem</a></li><li><a href="walk.html">Walk Through Scripture</a></li></ul>
</div></section>`,
});

root.JDV = V;
if (typeof module !== 'undefined') module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
