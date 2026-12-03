/* Klarencio MC — creator dashboard concept (Williams Digital).
   Everything here is a browser-only demonstration: state lives in localStorage, sign-in is simulated,
   file handling records names and sizes only. Storage, auth and commerce are isolated behind the
   `db`, `session` and `kmc.codes` / `kmc.site` seams so real services can replace them later. */
(function () {
  'use strict';
  var K = window.KMC || {};
  K.videos = K.videos || []; K.series = K.series || []; K.products = K.products || [];
  K.categories = K.categories || []; K.collections = K.collections || []; K.defaultCodes = K.defaultCodes || [];
  K.channels = K.channels || { main: { name: 'Klarencio MC', subs: '2,82 M', subsEn: '2.82M' }, sec: { name: 'Klarencito', subs: '20,8 K', subsEn: '20.8K' } };
  K.social = K.social || {};
  var PASS = 'aldeano-demo';
  var DEF_TAG = { es: 'Cada bloque, una nueva aventura.', en: 'Every block, a new adventure.' };

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function L(es, en) { return '<span class="es">' + es + '</span><span class="en">' + en + '</span>'; }
  function lang() { return document.documentElement.classList.contains('lang-en') ? 'en' : 'es'; }
  function tx(es, en) { return lang() === 'en' ? en : es; }
  function loc() { return lang() === 'en' ? 'en-US' : 'es-MX'; }
  function nf(n) { return Number(n).toLocaleString(loc()); }
  function money(n) { return '$' + Number(n).toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' USD'; }
  function compact(n) { return Number(n).toLocaleString(loc(), { notation: 'compact', maximumFractionDigits: 1 }); }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { return iso(new Date()); }
  function plus(n, from) { var d = from ? parse(from) : new Date(); d.setDate(d.getDate() + n); return iso(d); }
  function fdate(s, opt) { if (!s) return '—'; return parse(s).toLocaleDateString(loc(), opt || { day: 'numeric', month: 'short' }); }
  function fsize(b) { if (b >= 1e9) return (b / 1e9).toLocaleString(loc(), { maximumFractionDigits: 1 }) + ' GB'; if (b >= 1e6) return (b / 1e6).toLocaleString(loc(), { maximumFractionDigits: 1 }) + ' MB'; return Math.max(1, Math.round(b / 1e3)) + ' KB'; }
  function dur(s) { if (!s) return '—'; var m = Math.floor(s / 60), x = s % 60; return m + ':' + pad(x); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function thumb(id, v) { return 'https://i.ytimg.com/vi/' + id + '/' + (v || 'mqdefault') + '.jpg'; }
  function art(p, hex) { try { if (typeof K.art === 'function') { var s = K.art(p.art, hex || (p.colors && p.colors[0] && p.colors[0].hex), 0); if (s) return s; } } catch (e) { } return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="6" width="28" height="28" rx="5" fill="' + esc((p.colors && p.colors[0] && p.colors[0].hex) || '#22b573') + '"/></svg>'; }
  var I = {
    overview: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
    website: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>',
    content: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M10.5 9.5v5l4-2.5z"/>',
    media: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    production: '<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="10" rx="1.5"/><rect x="15.5" y="4" width="5" height="13" rx="1.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    merch: '<path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
    team: '<circle cx="9" cy="9" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5M16 6.2a3 3 0 0 1 0 5.6M17.5 14.3c2 .6 3.2 2.2 3.5 4.7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', up: '<path d="M6 14l6-6 6 6"/>', down: '<path d="M6 10l6 6 6-6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>',
    film: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M16 5v14M3.5 12h17"/>',
    img: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 2.5L16 12l4.5 4.5"/>',
    audio: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
    shapes: '<rect x="4" y="4" width="8" height="8" rx="1.5"/><circle cx="16" cy="16" r="4"/>',
    proj: '<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 13h6M9 16.5h6"/>',
    folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    left: '<path d="M14 6l-6 6 6 6"/>', right: '<path d="M10 6l6 6-6 6"/>', star: '<path d="M12 4l2.5 5.2 5.5.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.5-.8z"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }

  /* ---------- persistence seam ---------- */
  var db = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  var session = {
    ok: function () { try { return sessionStorage.getItem('kmc.admin.session') === '1'; } catch (e) { return false; } },
    start: function () { try { sessionStorage.setItem('kmc.admin.session', '1'); } catch (e) { } },
    end: function () { try { sessionStorage.removeItem('kmc.admin.session'); } catch (e) { } }
  };
  var seeds = {}, cache = {};
  function S(name) { if (!(name in cache)) { var v = db.get('kmc.admin.' + name, null); cache[name] = v == null ? seeds[name]() : v; } return cache[name]; }
  function save(name) { db.set('kmc.admin.' + name, cache[name]); }
  function site() { return db.get('kmc.site', {}) || {}; }
  function codes() { var c = db.get('kmc.codes', null); return Array.isArray(c) ? c : JSON.parse(JSON.stringify(K.defaultCodes)); }

  /* ---------- reference data ---------- */
  var ROLES = [
    { id: 'owner', es: 'Propietario', en: 'Owner' }, { id: 'editor', es: 'Editor de video', en: 'Video editor' },
    { id: 'thumb', es: 'Diseñador de miniaturas', en: 'Thumbnail designer' }, { id: 'content', es: 'Gestor de contenido', en: 'Content manager' },
    { id: 'merch', es: 'Gestor de mercancía', en: 'Merchandise manager' }
  ];
  var PERMS = [
    { id: 'site', es: 'Editar el sitio web', en: 'Edit the website' }, { id: 'content', es: 'Gestionar videos y series', en: 'Manage videos and series' },
    { id: 'footage', es: 'Ver metraje original', en: 'View original footage' }, { id: 'upload', es: 'Subir y borrar archivos', en: 'Upload and delete files' },
    { id: 'board', es: 'Mover tareas de producción', en: 'Move production tasks' }, { id: 'calendar', es: 'Editar el calendario', en: 'Edit the calendar' },
    { id: 'products', es: 'Gestionar productos e inventario', en: 'Manage products and inventory' }, { id: 'orders', es: 'Ver pedidos y ventas', en: 'View orders and sales' },
    { id: 'team', es: 'Administrar equipo y roles', en: 'Manage team and roles' }, { id: 'integrations', es: 'Conectar integraciones', en: 'Connect integrations' }
  ];
  var STAGES = [
    { id: 'ideas', es: 'Ideas', en: 'Ideas', c: '#97a1aa' }, { id: 'planned', es: 'Planeado', en: 'Planned', c: '#5aa9f5' },
    { id: 'recording', es: 'Grabación', en: 'Recording', c: '#f0705f' }, { id: 'editing', es: 'Edición', en: 'Editing', c: '#a58bf5' },
    { id: 'thumbnail', es: 'Diseño de miniatura', en: 'Thumbnail Design', c: '#ee7fb5' }, { id: 'review', es: 'Listo para revisión', en: 'Ready for Review', c: '#f2bd3d' },
    { id: 'scheduled', es: 'Programado', en: 'Scheduled', c: '#3fd58f' }, { id: 'published', es: 'Publicado', en: 'Published', c: '#22b573' }
  ];
  var TTYPES = [
    { id: 'video', es: 'Video', en: 'Video' }, { id: 'short', es: 'Short', en: 'Short' }, { id: 'social', es: 'Redes', en: 'Social' },
    { id: 'merch', es: 'Mercancía', en: 'Merch' }, { id: 'sponsor', es: 'Patrocinio', en: 'Sponsorship' }
  ];
  var ETYPES = [
    { id: 'upload', es: 'Video de YouTube', en: 'YouTube upload', c: '#f0705f' }, { id: 'short', es: 'YouTube Short', en: 'YouTube Short', c: '#ee7fb5' },
    { id: 'social', es: 'Publicación en redes', en: 'Social post', c: '#5aa9f5' }, { id: 'merch', es: 'Lanzamiento de mercancía', en: 'Merch launch', c: '#f2bd3d' },
    { id: 'sponsor', es: 'Fecha de patrocinio', en: 'Sponsorship deadline', c: '#a58bf5' }, { id: 'production', es: 'Producción', en: 'Production', c: '#3fd58f' }
  ];
  var FTYPES = [
    { id: 'footage', es: 'Metraje original', en: 'Original footage', c: '#f0705f', i: 'film' }, { id: 'edit', es: 'Videos editados', en: 'Edited videos', c: '#a58bf5', i: 'content' },
    { id: 'thumb', es: 'Miniaturas', en: 'Thumbnails', c: '#ee7fb5', i: 'img' }, { id: 'audio', es: 'Audio', en: 'Audio', c: '#5aa9f5', i: 'audio' },
    { id: 'graphic', es: 'Gráficos', en: 'Graphics', c: '#f2bd3d', i: 'shapes' }, { id: 'project', es: 'Proyectos de edición', en: 'Editing project files', c: '#3fd58f', i: 'proj' }
  ];
  var VSTATUS = [
    { id: 'published', es: 'Publicado', en: 'Published', cls: 'ok' }, { id: 'scheduled', es: 'Programado', en: 'Scheduled', cls: 'gold' },
    { id: 'draft', es: 'Borrador', en: 'Draft', cls: '' }, { id: 'hidden', es: 'Oculto en el sitio', en: 'Hidden on site', cls: 'red' }
  ];
  var OSTATUS = [
    { id: 'pending', es: 'Pendiente', en: 'Pending', cls: 'gold' }, { id: 'shipped', es: 'Enviado', en: 'Shipped', cls: 'blue' },
    { id: 'delivered', es: 'Entregado', en: 'Delivered', cls: 'ok' }, { id: 'refunded', es: 'Reembolsado', en: 'Refunded', cls: 'red' }
  ];
  var QUOTA = 2e12;
  function by(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function nm(o) { return o ? esc(o[lang()] && typeof o[lang()] === 'string' ? o[lang()] : (o[lang()] && o[lang()].name) || o.name || '') : '—'; }
  function opts(arr, sel, none) { return (none ? '<option value="">' + esc(none) + '</option>' : '') + arr.map(function (o) { return '<option value="' + esc(o.id) + '"' + (o.id === sel ? ' selected' : '') + '>' + nm(o) + '</option>'; }).join(''); }
  function member(id) { return by(S('team'), id); }
  function av(id, cls) { var m = member(id); if (!m) return '<span class="av ' + (cls || '') + '" title="' + tx('Sin asignar', 'Unassigned') + '">–</span>'; var ini = m.name.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); return '<span class="av ' + (cls || '') + '" style="background:' + m.c + '" title="' + esc(m.name) + '">' + esc(ini) + '</span>'; }

  /* ---------- demo seeds ---------- */
  seeds.team = function () {
    return [
      { id: 'kl', name: 'Klarencio', role: 'owner', c: '#f2bd3d' }, { id: 'ma', name: 'Mateo R.', role: 'editor', c: '#a58bf5' },
      { id: 'va', name: 'Valeria S.', role: 'thumb', c: '#ee7fb5' }, { id: 'di', name: 'Diego P.', role: 'content', c: '#5aa9f5' },
      { id: 'ca', name: 'Camila T.', role: 'merch', c: '#3fd58f' }
    ];
  };
  seeds.perms = function () {
    return {
      owner: PERMS.map(function (p) { return p.id; }), editor: ['footage', 'upload', 'board'], thumb: ['upload', 'board'],
      content: ['site', 'content', 'board', 'calendar', 'upload'], merch: ['products', 'orders', 'calendar']
    };
  };
  seeds.tasks = function () {
    var t = [
      ['Idea: 1,000,000 Aldeanos, destino por definir', 'ideas', 'video', 'kl', 16], ['Idea: Short de 100 Aldeanos vs…', 'ideas', 'short', 'di', 20],
      ['Guion del próximo episodio largo', 'planned', 'video', 'kl', 6], ['Encuesta a la comunidad: siguiente destino', 'planned', 'social', 'di', 4],
      ['Grabación del episodio de la semana', 'recording', 'video', 'kl', 3], ['Grabar tres Shorts de apoyo', 'recording', 'short', 'kl', 5],
      ['Edición: episodio largo (corte 1)', 'editing', 'video', 'ma', 2], ['Edición: Short de adelanto', 'editing', 'short', 'ma', -1],
      ['Miniatura del episodio largo (3 variantes)', 'thumbnail', 'video', 'va', 2], ['Arte para lanzamiento de sudadera', 'thumbnail', 'merch', 'va', 9],
      ['Revisión final del episodio de Klarencito', 'review', 'video', 'kl', 1], ['Entrega para Patrocinador A (mención de 30 s)', 'review', 'sponsor', 'di', 7],
      ['Short programado para el fin de semana', 'scheduled', 'short', 'di', 3], ['Aldeanos Sobreviven a La Fabrica WONKA', 'published', 'video', 'ma', -6]
    ];
    return t.map(function (x) { return { id: uid(), title: x[0], stage: x[1], type: x[2], who: x[3], due: plus(x[4]) }; });
  };
  seeds.events = function () {
    var e = [
      ['Episodio largo (canal principal)', 'upload', 3], ['Short de adelanto', 'short', 1], ['Short del fin de semana', 'short', 4], ['Episodio de Klarencito', 'upload', 8],
      ['Publicación en TikTok: detrás de cámaras', 'social', 2], ['Anuncio en Discord: encuesta', 'social', 5], ['Lanzamiento Sudadera Corona', 'merch', 12],
      ['Entrega de borrador — Patrocinador A', 'sponsor', 7], ['Día de grabación', 'production', 0], ['Día de grabación', 'production', 6], ['Sesión de edición', 'production', 9],
      ['Episodio largo (canal principal)', 'upload', 13], ['Short', 'short', 10], ['Reposición de stickers', 'merch', 18], ['Pago final — Patrocinador A', 'sponsor', 21], ['Short', 'short', -2], ['Episodio largo (canal principal)', 'upload', -6]
    ];
    return e.map(function (x) { return { id: uid(), title: x[0], type: x[1], date: plus(x[2]) }; });
  };
  seeds.ann = function () {
    return [
      { id: uid(), es: 'Nueva aventura cada semana en el canal principal.', en: 'A new adventure every week on the main channel.', date: plus(-2), pub: true },
      { id: uid(), es: 'La tienda está en fase de concepto: productos de demostración.', en: 'The shop is at concept stage: demonstration products.', date: plus(-9), pub: true },
      { id: uid(), es: 'Borrador: fecha del próximo en vivo.', en: 'Draft: date of the next live stream.', date: plus(0), pub: false }
    ];
  };
  seeds.site = function () { return { seriesDesc: {}, social: {}, about: { es: '', en: '' } }; };
  seeds.content = function () { return { ov: {}, added: [], order: {}, sched: [] }; };
  seeds.folders = function () { return FTYPES.map(function (t) { return { id: t.id, es: t.es, en: t.en, type: t.id }; }); };
  seeds.files = function () {
    var out = [], r = rng(7), longs = K.videos.filter(function (v) { return v.k === 'v'; }).slice(0, 6);
    function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 34); }
    function add(name, type, size, who, days, tags, vid) { out.push({ id: uid(), name: name, type: type, folder: type, size: Math.round(size), by: who, date: plus(-days), tags: tags, vid: vid || '', roles: type === 'footage' ? ['owner', 'editor'] : type === 'thumb' || type === 'graphic' ? ['owner', 'thumb', 'content'] : ['owner', 'editor', 'content'] }); }
    longs.forEach(function (v, i) {
      var s = slug(v.es) || ('video-' + i);
      add(s + '_raw_01.mkv', 'footage', (18 + r() * 40) * 1e9, 'kl', i * 6 + 3, ['raw', '1080p60'], '');
      if (i < 4) add(s + '_raw_02.mkv', 'footage', (9 + r() * 22) * 1e9, 'kl', i * 6 + 3, ['raw'], '');
      add(s + '_final.mp4', 'edit', (1.2 + r() * 2.6) * 1e9, 'ma', i * 6 + 1, ['final', '4K'], v.id);
      add(s + '_thumb_v3.png', 'thumb', (2 + r() * 5) * 1e6, 'va', i * 6 + 1, ['aprobada'], v.id);
      if (i < 3) add(s + '.prproj', 'project', (40 + r() * 200) * 1e6, 'ma', i * 6 + 2, ['premiere'], '');
    });
    add('intro_sting.wav', 'audio', 14e6, 'ma', 40, ['intro'], ''); add('voz_episodio_semana.wav', 'audio', 310e6, 'kl', 3, ['voz'], '');
    add('musica_fondo_pack.zip', 'audio', 1.4e9, 'ma', 55, ['música', 'licencia'], ''); add('corona_logo.svg', 'graphic', 48e3, 'va', 70, ['logo', 'marca'], '');
    add('overlays_canal.psd', 'graphic', 220e6, 'va', 33, ['overlay'], ''); add('banner_canal_2560.png', 'graphic', 6.2e6, 'va', 90, ['banner'], '');
    add('plantilla_miniaturas.psd', 'project', 460e6, 'va', 80, ['plantilla'], '');
    return out;
  };
  seeds.inv = function () { var o = {}, r = rng(21); K.products.forEach(function (p) { o[p.handle] = { stock: p.badge === 'ltd' ? Math.round(20 + r() * 60) : Math.round(80 + r() * 420), active: true }; }); return o; };
  seeds.orders = function () {
    var names = ['Sofía M.', 'Andrés L.', 'Lucía G.', 'Emilio C.', 'Renata V.', 'Tomás H.', 'Paula N.', 'Iker Z.', 'Ximena A.', 'Bruno F.'], r = rng(33), st = ['pending', 'pending', 'shipped', 'shipped', 'delivered', 'delivered', 'delivered', 'refunded', 'delivered', 'shipped'];
    return names.map(function (n, i) {
      var k = 1 + Math.floor(r() * 2), items = [], total = 0;
      for (var j = 0; j < k; j++) { var p = K.products[Math.floor(r() * K.products.length)]; if (!p) continue; var q = 1 + Math.floor(r() * 2); items.push({ h: p.handle, q: q }); total += p.price * q; }
      return { id: 'KMC-' + (1042 - i), who: n, date: plus(-i), items: items, total: total, status: st[i] };
    });
  };
  seeds.store = function () { return { domain: '', syncInv: true, syncOrders: true, currency: 'USD' }; };
  seeds.activity = function () {
    return [
      { who: 'ma', es: 'subió el corte 1 del episodio largo', en: 'uploaded cut 1 of the long episode', t: Date.now() - 36e5 },
      { who: 'va', es: 'añadió 3 variantes de miniatura', en: 'added 3 thumbnail variants', t: Date.now() - 3 * 36e5 },
      { who: 'di', es: 'programó un Short para el fin de semana', en: 'scheduled a Short for the weekend', t: Date.now() - 9 * 36e5 },
      { who: 'ca', es: 'actualizó el inventario de stickers', en: 'updated sticker inventory', t: Date.now() - 26 * 36e5 },
      { who: 'kl', es: 'aprobó la miniatura del último episodio', en: 'approved the latest episode thumbnail', t: Date.now() - 50 * 36e5 }
    ];
  };
  function log(es, en) { var a = S('activity'); a.unshift({ who: 'kl', es: es, en: en, t: Date.now() }); a.length = Math.min(a.length, 20); save('activity'); }
  function ago(t) { var h = Math.round((Date.now() - t) / 36e5); if (h < 1) return tx('hace un momento', 'just now'); if (h < 24) return tx('hace ' + h + ' h', h + 'h ago'); var d = Math.round(h / 24); return tx('hace ' + d + ' d', d + 'd ago'); }

  /* ---------- content model ---------- */
  function allVideos() {
    var c = S('content');
    return c.added.concat(K.videos).map(function (v) { var o = c.ov[v.id] || {}; return { id: v.id, ch: o.ch || v.ch, k: v.k, es: v.es, en: v.en || v.es, d: v.d, date: v.date, views: v.views, s: o.s || v.s || [], status: o.status || v.status || 'published', desc: o.desc || '', th: o.th || '', added: !!v.added }; });
  }
  function vtitle(v) { return esc(lang() === 'en' ? (v.en || v.es) : v.es); }
  function vthumb(v, big) { return v.th ? thumb(v.id, v.th) : thumb(v.id, big ? 'hqdefault' : 'mqdefault'); }
  function ov(id) { var c = S('content'); c.ov[id] = c.ov[id] || {}; return c.ov[id]; }
  function seriesVideos(key) {
    var vs = allVideos().filter(function (v) { return v.s.indexOf(key) > -1; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var ord = S('content').order[key];
    if (ord) vs.sort(function (a, b) { var x = ord.indexOf(a.id), y = ord.indexOf(b.id); return (x < 0 ? 1e6 : x) - (y < 0 ? 1e6 : y); });
    return vs;
  }

  /* ---------- shell ---------- */
  var NAV = [
    { id: 'overview', es: 'Resumen', en: 'Overview' }, { id: 'website', es: 'Sitio web', en: 'Website' }, { id: 'content', es: 'Contenido', en: 'Content' },
    { id: 'media', es: 'Archivo multimedia', en: 'Media archive' }, { id: 'production', es: 'Producción', en: 'Production' }, { id: 'calendar', es: 'Calendario', en: 'Calendar' },
    { id: 'merch', es: 'Tienda', en: 'Merchandise' }, { id: 'team', es: 'Equipo', en: 'Team' }
  ];
  var ui = { cq: '', cch: '', cser: '', cst: '', cpage: 0, oser: '', mfolder: 'all', mq: '', mtype: '', mview: 'grid', msel: '', calView: 'month', calDate: today() };
  function route() { var h = (location.hash || '').replace(/^#\/?/, '').split('/'); var r = by(NAV, h[0]) ? h[0] : 'overview'; return { r: r, sub: h[1] || '' }; }
  function renderNav() {
    var r = route().r, open = S('tasks').filter(function (t) { return t.stage !== 'published'; }).length;
    $('#side-nav').innerHTML = NAV.map(function (n) { return '<a href="#/' + n.id + '"' + (n.id === r ? ' aria-current="page"' : '') + '>' + ic(n.id) + L(n.es, n.en) + (n.id === 'production' ? '<span class="n">' + open + '</span>' : '') + '</a>'; }).join('');
  }
  function render() {
    var rt = route(), view = $('#view'), fid = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fid : '';
    var keep = {}; $$('[data-keep]', view).forEach(function (e) { keep[e.dataset.keep] = [e.scrollLeft, e.scrollTop]; });
    renderNav();
    view.innerHTML = VIEWS[rt.r](rt.sub);
    $$('[data-keep]', view).forEach(function (e) { var k = keep[e.dataset.keep]; if (k) { e.scrollLeft = k[0]; e.scrollTop = k[1]; } });
    if (fid) { var f = $('[data-fid="' + fid + '"]', view); if (f) f.focus({ preventScroll: true }); }
    document.title = tx(by(NAV, rt.r).es + ' · Panel Klarencio MC (concepto)', by(NAV, rt.r).en + ' · Klarencio MC dashboard (concept)');
    $('#gsearch').placeholder = tx('Buscar videos, tareas, archivos…', 'Search videos, tasks, files…');
  }
  function head(es, en, des, den, acts) { return '<div class="page-head"><div><h1>' + L(es, en) + '</h1><p>' + L(des, den) + '</p></div>' + (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>'; }
  function notice(es, en) { return '<div class="notice"><b>' + L('Demostración', 'Demonstration') + '</b><span>' + L(es, en) + '</span></div>'; }
  function tabs(base, list, cur) { return '<nav class="tabs" aria-label="' + tx('Secciones', 'Sections') + '">' + list.map(function (t) { return '<a href="#/' + base + '/' + t.id + '"' + (t.id === cur ? ' aria-current="page"' : '') + '>' + L(t.es, t.en) + '</a>'; }).join('') + '</nav>'; }
  var toastT;
  function toast(es, en) { var t = $('#toast'); t.innerHTML = L(esc(es), esc(en == null ? es : en)); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 3200); }

  /* ---------- dialog ---------- */
  var dlg = { cb: null, last: null };
  function openDialog(o) {
    dlg.last = document.activeElement; dlg.cb = o.submit || null; dlg.del = o.del || null;
    $('#dlg-title').innerHTML = o.title; $('#dlg-body').innerHTML = o.body;
    $('#dlg-foot').innerHTML = (o.del ? '<button type="button" class="btn btn-ghost btn-danger" data-act="dlg-del">' + ic('trash') + L('Eliminar', 'Delete') + '</button><span class="sp"></span>' : '') +
      '<button type="button" class="btn" data-act="dlg-close">' + L(o.submit ? 'Cancelar' : 'Cerrar', o.submit ? 'Cancel' : 'Close') + '</button>' + (o.submit ? '<button type="submit" class="btn btn-acc">' + (o.ok || L('Guardar', 'Save')) + '</button>' : '');
    $('#dlg-scrim').hidden = false; document.body.style.overflow = 'hidden';
    var coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches, first = $('#dlg-body input:not([type=hidden]),#dlg-body select,#dlg-body textarea');
    if (coarse || !first) { $('#dlg').setAttribute('tabindex', '-1'); $('#dlg').focus(); } else first.focus();
  }
  function closeDialog() { if ($('#dlg-scrim').hidden) return; $('#dlg-scrim').hidden = true; document.body.style.overflow = ''; dlg.cb = dlg.del = null; if (dlg.last && document.contains(dlg.last)) dlg.last.focus(); else $('#view').focus(); }
  function fval(form) { var o = {}; $$('[name]', form).forEach(function (e) { if (e.type === 'checkbox') { if (e.dataset.multi) { o[e.name] = o[e.name] || []; if (e.checked) o[e.name].push(e.value); } else o[e.name] = e.checked; } else if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.value.trim(); }); return o; }
  function fld(label, html, hint) { return '<div class="field"><span class="lbl">' + label + '</span>' + html + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</div>'; }
  function inp(name, val, label, attr) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><input class="input" id="f-' + name + '" name="' + name + '" value="' + esc(val) + '" ' + (attr || '') + '></div>'; }
  function sel(name, options, label) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><select class="input" id="f-' + name + '" name="' + name + '">' + options + '</select></div>'; }
  function area(name, val, label, attr) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><textarea class="input" id="f-' + name + '" name="' + name + '" ' + (attr || '') + '>' + esc(val) + '</textarea></div>'; }

  /* ---------- charts ---------- */
  function lineChart(vals, labels) {
    var w = 640, h = 190, p = 26, max = Math.max.apply(null, vals) * 1.1, min = Math.min.apply(null, vals) * .85, n = vals.length;
    var pts = vals.map(function (v, i) { return [p + i * (w - p * 2) / (n - 1), h - p - (v - min) / (max - min) * (h - p * 1.6)]; });
    var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ');
    var grid = [0, 1, 2, 3].map(function (i) { var y = h - p - i * (h - p * 1.6) / 3; return '<line x1="' + p + '" x2="' + (w - p) + '" y1="' + y + '" y2="' + y + '" stroke="#232a30"/><text x="0" y="' + (y + 3) + '">' + compact(min + (max - min) * i / 3) + '</text>'; }).join('');
    var xl = labels.map(function (l, i) { return i % 7 === 0 || i === n - 1 ? '<text x="' + pts[i][0] + '" y="' + (h - 4) + '" text-anchor="middle">' + esc(l) + '</text>' : ''; }).join('');
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + tx('Gráfico de demostración', 'Demonstration chart') + '"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22b573" stop-opacity=".35"/><stop offset="1" stop-color="#22b573" stop-opacity="0"/></linearGradient></defs>' + grid + '<path d="' + d + ' L' + pts[n - 1][0] + ' ' + (h - p) + ' L' + pts[0][0] + ' ' + (h - p) + 'Z" fill="url(#lg)"/><path d="' + d + '" fill="none" stroke="#3fd58f" stroke-width="2.2" stroke-linejoin="round"/>' + xl + '</svg>';
  }
  function barChart(vals, labels) {
    var w = 640, h = 200, p = 28, max = Math.max.apply(null, vals) * 1.15, n = vals.length, bw = (w - p * 2) / n;
    var bars = vals.map(function (v, i) { var bh = v / max * (h - p * 1.7), x = p + i * bw + bw * .18, y = h - p - bh; return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * .64).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + (i === n - 1 ? '#f2bd3d' : '#22b573') + '"><title>' + esc(labels[i]) + ': ' + money(v) + '</title></rect><text x="' + (x + bw * .32) + '" y="' + (h - 8) + '" text-anchor="middle">' + esc(labels[i]) + '</text>'; }).join('');
    var grid = [0, 1, 2, 3].map(function (i) { var y = h - p - i * (h - p * 1.7) / 3; return '<line x1="' + p + '" x2="' + (w - p) + '" y1="' + y + '" y2="' + y + '" stroke="#232a30"/><text x="0" y="' + (y + 3) + '">$' + compact(max * i / 3) + '</text>'; }).join('');
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + tx('Ventas semanales de demostración', 'Demonstration weekly sales') + '">' + grid + bars + '</svg>';
  }
  function demoViews() { var r = rng(11), a = [], l = []; for (var i = 27; i >= 0; i--) { a.push(Math.round(1.05e6 + r() * 5e5 + (i % 7 === 2 ? 6e5 : 0))); l.push(fdate(plus(-i), { day: 'numeric', month: 'short' })); } return { a: a, l: l }; }
  function demoSales() { var r = rng(5), a = [], l = []; for (var i = 11; i >= 0; i--) { a.push(Math.round(700 + r() * 900 + (11 - i) * 35)); l.push(fdate(plus(-i * 7), { day: 'numeric', month: 'numeric' })); } return { a: a, l: l }; }
  function storageBy() { var o = {}, tot = 0; S('files').forEach(function (f) { o[f.type] = (o[f.type] || 0) + f.size; tot += f.size; }); return { o: o, tot: tot }; }
  function storageMeter() {
    var s = storageBy();
    return '<div class="meter" role="img" aria-label="' + tx('Uso de almacenamiento', 'Storage usage') + '">' + FTYPES.map(function (t) { return '<i style="width:' + ((s.o[t.id] || 0) / QUOTA * 100).toFixed(2) + '%;background:' + t.c + '"></i>'; }).join('') + '</div>' +
      '<p class="hint" style="margin-top:8px">' + fsize(s.tot) + ' / ' + fsize(QUOTA) + ' · ' + (s.tot / QUOTA * 100).toFixed(1) + '%</p>' +
      '<div class="legend">' + FTYPES.map(function (t) { return '<span style="--c:' + t.c + '">' + nm(t) + ' · ' + fsize(s.o[t.id] || 0) + '</span>'; }).join('') + '</div>';
  }

  /* ---------- views ---------- */
  var VIEWS = {};

  VIEWS.overview = function () {
    var dv = demoViews(), sum = dv.a.reduce(function (a, b) { return a + b; }, 0), ds = demoSales(), sales = ds.a.slice(-4).reduce(function (a, b) { return a + b; }, 0);
    var up = S('events').filter(function (e) { return e.date >= today() && (e.type === 'upload' || e.type === 'short' || e.type === 'merch'); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 5);
    var pend = S('tasks').filter(function (t) { return t.stage !== 'published'; }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; }).slice(0, 6);
    var recent = K.videos.slice(0, 5), r = rng(3), top = K.products.slice(0, 4).map(function (p) { return { p: p, u: Math.round(20 + r() * 90) }; }).sort(function (a, b) { return b.u - a.u; });
    return head('Resumen', 'Overview', 'Todo el universo de Klarencio en una sola vista.', 'The whole Klarencio universe in one view.', '<a class="btn btn-acc" href="#/production">' + ic('plus') + L('Nueva tarea', 'New task') + '</a>') +
      notice('Las cifras marcadas como DEMO (vistas recientes, ventas, almacenamiento, actividad) son datos de demostración. Suscriptores, canales, títulos y miniaturas son información pública real de YouTube.', 'Figures marked DEMO (recent views, sales, storage, activity) are demonstration data. Subscribers, channels, titles and thumbnails are real public YouTube information.') +
      '<div class="cols tiles">' +
      '<div class="card tile c3"><div class="k">' + L('Suscriptores · Klarencio MC', 'Subscribers · Klarencio MC') + '<span class="real-tag">' + L('Público', 'Public') + '</span></div><b>' + esc(tx(K.channels.main.subs || '2,82 M', K.channels.main.subsEn || '2.82M')) + '</b><small>Klarencito: ' + esc(tx(K.channels.sec.subs || '20,8 K', K.channels.sec.subsEn || '20.8K')) + '</small></div>' +
      '<div class="card tile c3"><div class="k">' + L('Videos en la biblioteca', 'Videos in the library') + '<span class="real-tag">' + L('Público', 'Public') + '</span></div><b>' + nf(allVideos().length) + '</b><small>' + nf(K.videos.filter(function (v) { return v.k === 'v'; }).length) + ' ' + L('videos', 'videos') + ' · ' + nf(K.videos.filter(function (v) { return v.k === 's'; }).length) + ' Shorts</small></div>' +
      '<div class="card tile c3"><div class="k">' + L('Vistas · 28 días', 'Views · 28 days') + '<span class="demo-tag">Demo</span></div><b>' + compact(sum) + '</b><small class="up">▲ 8,4% ' + L('vs. periodo anterior', 'vs. previous period') + '</small></div>' +
      '<div class="card tile c3"><div class="k">' + L('Ventas de mercancía · 4 sem.', 'Merch sales · 4 wks') + '<span class="demo-tag">Demo</span></div><b>' + money(sales).replace(' USD', '') + '</b><small class="up">▲ 12% ' + L('vs. periodo anterior', 'vs. previous period') + '</small></div>' +
      '</div><div class="cols">' +
      '<div class="card c8"><div class="card-head"><h2>' + L('Rendimiento del contenido · vistas diarias', 'Content performance · daily views') + '</h2><span class="demo-tag">' + L('Cifras de demostración', 'Demonstration figures') + '</span></div>' + lineChart(dv.a, dv.l) + '</div>' +
      '<div class="card c4"><div class="card-head"><h2>' + L('Próximos lanzamientos', 'Upcoming releases') + '</h2><a href="#/calendar">' + L('Calendario', 'Calendar') + '</a></div><ul class="list">' + (up.length ? up.map(function (e) { var t = by(ETYPES, e.type); return '<li><span class="av" style="background:' + t.c + '">' + parse(e.date).getDate() + '</span><div class="g"><b>' + esc(e.title) + '</b><small>' + fdate(e.date, { weekday: 'long', day: 'numeric', month: 'short' }) + ' · ' + nm(t) + '</small></div></li>'; }).join('') : '<li class="hint">' + L('Nada programado.', 'Nothing scheduled.') + '</li>') + '</ul></div>' +
      '</div><div class="cols">' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Subidas recientes', 'Recent uploads') + '</h2><a href="#/content">' + L('Ver todo', 'View all') + '</a></div><ul class="list">' + recent.map(function (v) { return '<li><img class="th" src="' + thumb(v.id) + '" alt="" loading="lazy"><div class="g"><b>' + vtitle(v) + '</b><small>' + esc(K.channels[v.ch].name) + ' · ' + fdate(v.date) + ' · ' + (v.k === 's' ? 'Short' : dur(v.d)) + '</small></div></li>'; }).join('') + '</ul></div>' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Tareas pendientes', 'Pending tasks') + '</h2><a href="#/production">' + L('Tablero', 'Board') + '</a></div><ul class="list">' + pend.map(function (t) { var st = by(STAGES, t.stage), late = t.due && t.due < today(); return '<li>' + av(t.who) + '<div class="g"><b>' + esc(t.title) + '</b><small>' + nm(st) + ' · ' + (late ? '<span style="color:var(--red)">' : '<span>') + fdate(t.due) + '</span></small></div></li>'; }).join('') + '</ul></div>' +
      '</div><div class="cols">' +
      '<div class="card c4"><div class="card-head"><h2>' + L('Mercancía más vendida', 'Top-selling merch') + '</h2><span class="demo-tag">Demo</span></div><ul class="list">' + top.map(function (x) { return '<li><span class="pmock">' + art(x.p) + '</span><div class="g"><b>' + nm(x.p) + '</b><small>' + x.u + ' ' + L('unidades', 'units') + ' · ' + money(x.u * x.p.price) + '</small></div></li>'; }).join('') + '</ul></div>' +
      '<div class="card c4"><div class="card-head"><h2>' + L('Almacenamiento', 'Storage') + '</h2><span class="demo-tag">Demo</span></div>' + storageMeter() + '</div>' +
      '<div class="card c4"><div class="card-head"><h2>' + L('Actividad del equipo', 'Team activity') + '</h2><span class="demo-tag">Demo</span></div><ul class="list">' + S('activity').slice(0, 6).map(function (a) { var m = member(a.who); return '<li>' + av(a.who) + '<div class="g"><b>' + esc(m ? m.name : '—') + '</b><small>' + esc(a[lang()]) + ' · ' + ago(a.t) + '</small></div></li>'; }).join('') + '</ul></div></div>';
  };

  VIEWS.website = function () {
    var s = site(), x = S('site'), tg = s.tagline || DEF_TAG, it = s.intro || {}, bn = s.banner || {}, fp = s.featuredProducts || [], longs = allVideos().filter(function (v) { return v.k === 'v'; });
    var saveBtn = '<button class="btn btn-acc" data-act="site-save">' + L('Guardar cambios', 'Save changes') + '</button>';
    return head('Sitio web', 'Website', 'Edita lo que ven los fans en el sitio público.', 'Edit what fans see on the public site.', '<a class="btn" href="../index.html" target="_blank" rel="noopener">' + L('Ver sitio ↗', 'View site ↗') + '</a>' + saveBtn) +
      notice('Los cambios se guardan en este navegador y el sitio público del concepto los lee al instante (portada, banner, video y productos destacados). En producción se guardarían en un CMS.', 'Changes are saved in this browser and the concept’s public site reads them instantly (home hero, banner, featured video and products). In production they would be saved to a CMS.') +
      '<form id="site-form" data-form="site"><div class="cols">' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Portada', 'Homepage') + '</h2></div>' +
      inp('tag_es', tg.es || '', L('Titular (español)', 'Headline (Spanish)')) + inp('tag_en', tg.en || '', L('Titular (inglés)', 'Headline (English)')) +
      area('intro_es', it.es || '', L('Introducción (español)', 'Introduction (Spanish)'), 'placeholder="' + tx('Vacío = texto predeterminado', 'Empty = default text') + '"') + area('intro_en', it.en || '', L('Introducción (inglés)', 'Introduction (English)'), 'placeholder="' + tx('Vacío = texto predeterminado', 'Empty = default text') + '"') + '</div>' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Banner del sitio', 'Site banner') + '</h2><label class="switch"><input type="checkbox" name="bn_on"' + (bn.on ? ' checked' : '') + '><i></i><span>' + L('Mostrar', 'Show') + '</span></label></div>' +
      inp('bn_es', bn.es || '', L('Texto (español)', 'Text (Spanish)'), 'placeholder="' + tx('Ej.: ¡Nuevo episodio este sábado!', 'E.g.: New episode this Saturday!') + '"') + inp('bn_en', bn.en || '', L('Texto (inglés)', 'Text (English)')) +
      '<div class="card-head" style="margin-top:22px"><h2>' + L('Video destacado', 'Featured video') + '</h2></div>' +
      sel('fv', '<option value="">' + tx('Automático: el video más reciente', 'Automatic: the latest video') + '</option>' + longs.map(function (v) { return '<option value="' + v.id + '"' + (s.featuredVideo === v.id ? ' selected' : '') + '>' + vtitle(v) + '</option>'; }).join(''), L('Video en la portada', 'Video on the homepage')) + '</div>' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Mercancía destacada', 'Featured merchandise') + '</h2><span class="hint">' + L('Elige hasta 4', 'Choose up to 4') + '</span></div><div class="grid2">' + K.products.map(function (p) { return '<label class="check"><input type="checkbox" name="fp" data-multi="1" value="' + esc(p.handle) + '"' + (fp.indexOf(p.handle) > -1 ? ' checked' : '') + '><span>' + nm(p) + '</span></label>'; }).join('') + '</div><p class="hint" style="margin-top:8px">' + L('Sin selección = los productos predeterminados.', 'No selection = the default products.') + '</p></div>' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Redes sociales', 'Social links') + '</h2></div>' +
      ['youtube', 'youtube2', 'tiktok', 'discord', 'email'].map(function (k) { var lab = { youtube: 'YouTube · Klarencio MC', youtube2: 'YouTube · Klarencito', tiktok: 'TikTok', discord: 'Discord', email: tx('Correo de contacto', 'Contact email') }[k]; return inp('so_' + k, (x.social && x.social[k]) || K.social[k] || '', lab, k === 'email' ? 'type="email"' : 'type="url"'); }).join('') + '</div>' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Descripciones de series', 'Series descriptions') + '</h2></div>' +
      '<div class="field"><label for="sd-pick">' + L('Serie', 'Series') + '</label><select class="input" id="sd-pick" data-ch="sd-pick">' + K.series.map(function (se) { return '<option value="' + se.key + '"' + (ui.sdKey === se.key ? ' selected' : '') + '>' + nm(se) + '</option>'; }).join('') + '</select></div>' + sdFields(ui.sdKey || (K.series[0] && K.series[0].key)) + '</div>' +
      '<div class="card c6"><div class="card-head"><h2>' + L('Página “Sobre mí”', '“About me” page') + '</h2></div>' +
      area('ab_es', (x.about && x.about.es) || '', L('Biografía (español)', 'Biography (Spanish)'), 'rows="5" placeholder="' + tx('Vacío = biografía predeterminada basada en información pública', 'Empty = default biography based on public information') + '"') + area('ab_en', (x.about && x.about.en) || '', L('Biografía (inglés)', 'Biography (English)'), 'rows="5"') + '</div>' +
      '</div></form>' +
      '<div class="card" style="margin-bottom:16px"><div class="card-head"><h2>' + L('Anuncios', 'Announcements') + '</h2><button class="btn btn-sm" data-act="ann-edit" data-id="">' + ic('plus') + L('Nuevo anuncio', 'New announcement') + '</button></div><ul class="list">' +
      (S('ann').length ? S('ann').map(function (a) { return '<li><div class="g"><b>' + esc(a[lang()] || a.es) + '</b><small>' + fdate(a.date, { day: 'numeric', month: 'long' }) + '</small></div><span class="pill ' + (a.pub ? 'ok' : '') + '">' + (a.pub ? L('Publicado', 'Published') : L('Borrador', 'Draft')) + '</span><button class="icon-btn" data-act="ann-edit" data-id="' + a.id + '" aria-label="' + tx('Editar anuncio', 'Edit announcement') + '">' + ic('edit') + '</button></li>'; }).join('') : '<li class="hint">' + L('Sin anuncios.', 'No announcements.') + '</li>') + '</ul></div>' +
      '<div style="display:flex;justify-content:flex-end">' + saveBtn + '</div>';
  };
  function sdFields(key) {
    var se = K.series.filter(function (s) { return s.key === key; })[0]; if (!se) return '';
    var o = (S('site').seriesDesc || {})[key] || {};
    return '<div id="sd-fields" data-key="' + esc(key) + '">' + area('sd_es', o.es || se.es.desc, L('Descripción (español)', 'Description (Spanish)')) + area('sd_en', o.en || se.en.desc, L('Descripción (inglés)', 'Description (English)')) + '</div>';
  }
  function stashSd() { var f = $('#sd-fields'); if (!f) return; var x = S('site'); x.seriesDesc = x.seriesDesc || {}; x.seriesDesc[f.dataset.key] = { es: $('[name=sd_es]', f).value.trim(), en: $('[name=sd_en]', f).value.trim() }; save('site'); }

  VIEWS.content = function (sub) {
    sub = sub || 'videos';
    var t = tabs('content', [{ id: 'videos', es: 'Videos', en: 'Videos' }, { id: 'order', es: 'Orden de episodios', en: 'Episode order' }, { id: 'featured', es: 'Destacados programados', en: 'Scheduled features' }], sub);
    var h = head('Contenido', 'Content', 'Organiza los videos de YouTube en canales y series.', 'Organise YouTube videos into channels and series.', '<button class="btn btn-acc" data-act="vid-add">' + ic('plus') + L('Añadir video de YouTube', 'Add YouTube video') + '</button>');
    if (sub === 'order') return h + t + contentOrder();
    if (sub === 'featured') return h + t + contentFeatured();
    var vs = allVideos(), q = ui.cq.toLowerCase();
    vs = vs.filter(function (v) { return (!q || (v.es + ' ' + v.en).toLowerCase().indexOf(q) > -1) && (!ui.cch || v.ch === ui.cch) && (!ui.cser || (ui.cser === '_none' ? !v.s.length : v.s.indexOf(ui.cser) > -1)) && (!ui.cst || v.status === ui.cst); });
    var per = 20, pages = Math.max(1, Math.ceil(vs.length / per)); if (ui.cpage >= pages) ui.cpage = pages - 1;
    var page = vs.slice(ui.cpage * per, ui.cpage * per + per), sOpts = K.series.map(function (s) { return { id: s.key, es: s.es.name, en: s.en.name }; });
    return h + t +
      '<div class="toolbar"><input class="input grow" type="search" data-in="cq" data-fid="cq" value="' + esc(ui.cq) + '" placeholder="' + tx('Buscar por título…', 'Search by title…') + '" aria-label="' + tx('Buscar por título', 'Search by title') + '">' +
      '<select class="input" data-ch="cch" aria-label="' + tx('Canal', 'Channel') + '"><option value="">' + tx('Todos los canales', 'All channels') + '</option><option value="main"' + (ui.cch === 'main' ? ' selected' : '') + '>Klarencio MC</option><option value="sec"' + (ui.cch === 'sec' ? ' selected' : '') + '>Klarencito</option></select>' +
      '<select class="input" data-ch="cser" aria-label="' + tx('Serie', 'Series') + '"><option value="">' + tx('Todas las series', 'All series') + '</option><option value="_none"' + (ui.cser === '_none' ? ' selected' : '') + '>' + tx('Sin serie', 'No series') + '</option>' + opts(sOpts, ui.cser) + '</select>' +
      '<select class="input" data-ch="cst" aria-label="' + tx('Estado', 'Status') + '">' + opts(VSTATUS, ui.cst, tx('Todos los estados', 'All statuses')) + '</select></div>' +
      (page.length ? '<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>' + L('Video', 'Video') + '</th><th>' + L('Canal', 'Channel') + '</th><th>' + L('Serie', 'Series') + '</th><th>' + L('Estado', 'Status') + '</th><th><span class="sr">' + L('Acciones', 'Actions') + '</span></th></tr></thead><tbody>' +
        page.map(function (v) {
          return '<tr><td><div class="ttl"><img class="th" src="' + vthumb(v) + '" alt="" loading="lazy"><div><b>' + vtitle(v) + '</b><span class="hint">' + fdate(v.date, { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + (v.k === 's' ? 'Short' : dur(v.d)) + (v.added ? ' · <span class="demo-tag">' + tx('añadido', 'added') + '</span>' : '') + '</span></div></div></td>' +
            '<td data-l="' + tx('Canal', 'Channel') + '"><select class="input" data-ch="v-ch" data-id="' + v.id + '" data-fid="vch-' + v.id + '" aria-label="' + tx('Canal', 'Channel') + '"><option value="main"' + (v.ch === 'main' ? ' selected' : '') + '>Klarencio MC</option><option value="sec"' + (v.ch === 'sec' ? ' selected' : '') + '>Klarencito</option></select></td>' +
            '<td data-l="' + tx('Serie', 'Series') + '"><select class="input" data-ch="v-ser" data-id="' + v.id + '" data-fid="vser-' + v.id + '" aria-label="' + tx('Serie', 'Series') + '">' + opts(sOpts, v.s[0] || '', tx('Sin serie', 'No series')) + '</select>' + (v.s.length > 1 ? ' <span class="hint">+' + (v.s.length - 1) + '</span>' : '') + '</td>' +
            '<td data-l="' + tx('Estado', 'Status') + '"><select class="input" data-ch="v-st" data-id="' + v.id + '" data-fid="vst-' + v.id + '" aria-label="' + tx('Estado', 'Status') + '">' + opts(VSTATUS, v.status) + '</select></td>' +
            '<td class="acts"><button class="btn btn-sm" data-act="vid-edit" data-id="' + v.id + '">' + ic('edit') + L('Editar', 'Edit') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty">' + L('Ningún video coincide con los filtros.', 'No videos match the filters.') + '</div>') +
      '<div class="pager"><span>' + nf(vs.length) + ' ' + L('videos', 'videos') + ' · ' + L('página', 'page') + ' ' + (ui.cpage + 1) + ' / ' + pages + '</span><span><button class="btn btn-sm" data-act="cpage" data-d="-1"' + (ui.cpage ? '' : ' disabled') + '>' + ic('left') + L('Anterior', 'Previous') + '</button> <button class="btn btn-sm" data-act="cpage" data-d="1"' + (ui.cpage < pages - 1 ? '' : ' disabled') + '>' + L('Siguiente', 'Next') + ic('right') + '</button></span></div>';
  };
  function contentOrder() {
    var key = ui.oser || (K.series[0] && K.series[0].key), vs = seriesVideos(key), custom = !!S('content').order[key];
    return '<div class="toolbar"><select class="input" data-ch="oser" aria-label="' + tx('Serie', 'Series') + '" style="max-width:340px">' + K.series.map(function (s) { return '<option value="' + s.key + '"' + (s.key === key ? ' selected' : '') + '>' + nm(s) + '</option>'; }).join('') + '</select>' +
      '<span class="pill ' + (custom ? 'gold' : '') + '">' + (custom ? L('Orden personalizado', 'Custom order') : L('Orden cronológico', 'Chronological order')) + '</span>' + (custom ? '<button class="btn btn-sm" data-act="order-reset">' + L('Restablecer', 'Reset') + '</button>' : '') + '</div>' +
      '<p class="hint" style="margin-bottom:12px">' + L('Arrastra un episodio o usa las flechas. El episodio 1 es donde empiezan los nuevos espectadores.', 'Drag an episode or use the arrows. Episode 1 is where new viewers start.') + '</p>' +
      '<ol class="order" id="order-list" data-key="' + esc(key) + '">' + vs.map(function (v, i) {
        return '<li draggable="true" data-id="' + v.id + '"><span class="n">' + (i + 1) + '</span><img class="th sm" src="' + vthumb(v) + '" alt="" loading="lazy"><div class="g"><b>' + vtitle(v) + '</b><small>' + fdate(v.date, { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + (v.k === 's' ? 'Short' : dur(v.d)) + '</small></div>' +
          '<button class="icon-btn" data-act="order-move" data-id="' + v.id + '" data-d="-1" data-fid="up-' + v.id + '"' + (i ? '' : ' disabled') + ' aria-label="' + tx('Subir', 'Move up') + '">' + ic('up') + '</button><button class="icon-btn" data-act="order-move" data-id="' + v.id + '" data-d="1" data-fid="dn-' + v.id + '"' + (i < vs.length - 1 ? '' : ' disabled') + ' aria-label="' + tx('Bajar', 'Move down') + '">' + ic('down') + '</button></li>';
      }).join('') + '</ol>' + (vs.length ? '' : '<div class="empty">' + L('Esta serie no tiene episodios asignados.', 'This series has no episodes assigned.') + '</div>');
  }
  function contentFeatured() {
    var c = S('content'), vs = allVideos(), cur = site().featuredVideo, curV = vs.filter(function (v) { return v.id === cur; })[0] || vs.filter(function (v) { return v.k === 'v'; })[0];
    var longs = vs.filter(function (v) { return v.k === 'v'; });
    return '<div class="cols"><div class="card c5"><div class="card-head"><h2>' + L('Destacado ahora en la portada', 'Featured on the homepage now') + '</h2><span class="pill ' + (cur ? 'gold' : '') + '">' + (cur ? L('Manual', 'Manual') : L('Automático', 'Automatic')) + '</span></div>' +
      (curV ? '<img src="' + vthumb(curV, 1) + '" alt="" style="border-radius:8px;width:100%;aspect-ratio:16/9;object-fit:cover;margin-bottom:10px"><b>' + vtitle(curV) + '</b><p class="hint">' + esc(K.channels[curV.ch].name) + ' · ' + fdate(curV.date, { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' : '') +
      (cur ? '<button class="btn btn-sm" style="margin-top:12px" data-act="feat-auto">' + L('Volver a automático', 'Back to automatic') + '</button>' : '') + '</div>' +
      '<div class="card c7"><div class="card-head"><h2>' + L('Programar un destacado', 'Schedule a feature') + '</h2></div><form data-form="sched"><div class="field"><label for="sc-v">' + L('Video', 'Video') + '</label><select class="input" id="sc-v" name="vid">' + longs.map(function (v) { return '<option value="' + v.id + '">' + vtitle(v) + '</option>'; }).join('') + '</select></div><div class="grid2"><div class="field"><label for="sc-d">' + L('Destacar desde', 'Feature from') + '</label><input class="input" id="sc-d" type="date" name="date" value="' + plus(1) + '" required></div><div class="field"><span class="lbl">&nbsp;</span><button class="btn btn-acc" type="submit">' + L('Programar', 'Schedule') + '</button></div></div></form>' +
      '<ul class="list" style="margin-top:8px">' + (c.sched.length ? c.sched.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (s) { var v = vs.filter(function (x) { return x.id === s.vid; })[0]; if (!v) return ''; return '<li><img class="th sm" src="' + vthumb(v) + '" alt=""><div class="g"><b>' + vtitle(v) + '</b><small>' + L('Desde', 'From') + ' ' + fdate(s.date, { weekday: 'short', day: 'numeric', month: 'long' }) + '</small></div><button class="btn btn-sm" data-act="feat-now" data-id="' + v.id + '">' + L('Destacar ya', 'Feature now') + '</button><button class="icon-btn" data-act="sched-del" data-id="' + s.id + '" aria-label="' + tx('Quitar', 'Remove') + '">' + ic('trash') + '</button></li>'; }).join('') : '<li class="hint">' + L('No hay destacados programados.', 'No scheduled features.') + '</li>') + '</ul>' +
      '<p class="hint" style="margin-top:10px">' + L('En el concepto, la fecha queda registrada; el cambio automático por fecha necesitaría un servidor.', 'In the concept the date is recorded; switching automatically on the date would need a server.') + '</p></div></div>';
  }

  VIEWS.media = function () {
    var files = S('files'), folders = S('folders'), q = ui.mq.toLowerCase();
    var list = files.filter(function (f) { return (ui.mfolder === 'all' || f.folder === ui.mfolder) && (!ui.mtype || f.type === ui.mtype) && (!q || (f.name + ' ' + f.tags.join(' ')).toLowerCase().indexOf(q) > -1); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var sel = files.filter(function (f) { return f.id === ui.msel; })[0];
    function pv(f) { var t = by(FTYPES, f.type) || FTYPES[0], ext = (f.name.split('.').pop() || '').slice(0, 5); return '<span class="pv" style="--c:' + t.c + '">' + (f.vid && (f.type === 'thumb' || f.type === 'edit') ? '<img src="' + thumb(f.vid) + '" alt="" loading="lazy">' : ic(t.i)) + '<span class="ext">' + esc(ext) + '</span></span>'; }
    return head('Archivo multimedia', 'Media archive', 'Metraje, ediciones, miniaturas, audio y proyectos en un solo lugar.', 'Footage, edits, thumbnails, audio and projects in one place.', '<button class="btn" data-act="folder-add">' + ic('folder') + L('Nueva carpeta', 'New folder') + '</button>') +
      notice('Gestión de archivos simulada: al “subir” solo se registran el nombre y el tamaño; nada sale de tu equipo. La interfaz está preparada para conectarse a almacenamiento en la nube (S3, R2, Drive).', 'Simulated file management: “uploading” only records the name and size; nothing leaves your device. The interface is ready to connect to cloud storage (S3, R2, Drive).') +
      '<div class="media"><div class="card fcard"><h2 style="margin-bottom:10px">' + L('Carpetas', 'Folders') + '</h2><ul class="folders">' +
      '<li><button data-act="m-folder" data-id="all" aria-pressed="' + (ui.mfolder === 'all') + '">' + ic('folder') + L('Todos los archivos', 'All files') + '<small>' + files.length + '</small></button></li>' +
      folders.map(function (fo) { return '<li><button data-act="m-folder" data-id="' + esc(fo.id) + '" aria-pressed="' + (ui.mfolder === fo.id) + '">' + ic('folder') + nm(fo) + '<small>' + files.filter(function (f) { return f.folder === fo.id; }).length + '</small></button></li>'; }).join('') + '</ul>' +
      '<div class="stor" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)"><div class="card-head" style="margin-bottom:8px"><h2>' + L('Almacenamiento', 'Storage') + '</h2><span class="demo-tag">Demo</span></div>' + storageMeter() + '</div></div>' +
      '<div><label class="drop"><input type="file" multiple data-ch="m-upload" aria-label="' + tx('Subir archivos (simulado)', 'Upload files (simulated)') + '"><b>' + L('Subir archivos', 'Upload files') + '</b> · ' + L('toca o arrastra aquí (simulado)', 'tap or drop here (simulated)') + '</label>' +
      '<div class="toolbar"><input class="input grow" type="search" data-in="mq" data-fid="mq" value="' + esc(ui.mq) + '" placeholder="' + tx('Buscar por nombre o etiqueta…', 'Search by name or tag…') + '" aria-label="' + tx('Buscar archivos', 'Search files') + '">' +
      '<select class="input" data-ch="mtype" aria-label="' + tx('Tipo de archivo', 'File type') + '">' + opts(FTYPES, ui.mtype, tx('Todos los tipos', 'All types')) + '</select>' +
      '<div class="seg" role="group" aria-label="' + tx('Vista', 'View') + '"><button data-act="m-view" data-v="grid" aria-pressed="' + (ui.mview === 'grid') + '">' + L('Cuadrícula', 'Grid') + '</button><button data-act="m-view" data-v="list" aria-pressed="' + (ui.mview === 'list') + '">' + L('Lista', 'List') + '</button></div></div>' +
      (list.length ? '<div class="files ' + (ui.mview === 'list' ? 'as-list' : '') + '">' + list.map(function (f) { return '<button class="file" data-act="m-sel" data-id="' + f.id + '" data-fid="f-' + f.id + '" aria-pressed="' + (f.id === ui.msel) + '">' + pv(f) + '<span class="inf"><b>' + esc(f.name) + '</b><small>' + fsize(f.size) + ' · ' + fdate(f.date) + '</small></span></button>'; }).join('') + '</div>' : '<div class="empty">' + L('No hay archivos aquí.', 'No files here.') + '</div>') + '</div>' +
      '<div class="card preview" id="m-preview">' + (sel ? (function (f) {
        var t = by(FTYPES, f.type), m = member(f.by);
        return '<div class="pv" style="--c:' + t.c + '">' + (f.vid && (f.type === 'thumb' || f.type === 'edit') ? '<img src="' + thumb(f.vid, 'hqdefault') + '" alt="">' : ic(t.i)) + '</div><h2>' + esc(f.name) + '</h2>' +
          '<dl class="kv"><dt>' + L('Tipo', 'Type') + '</dt><dd>' + nm(t) + '</dd><dt>' + L('Tamaño', 'Size') + '</dt><dd>' + fsize(f.size) + '</dd><dt>' + L('Subido por', 'Uploaded by') + '</dt><dd>' + esc(m ? m.name : '—') + '</dd><dt>' + L('Fecha', 'Date') + '</dt><dd>' + fdate(f.date, { day: 'numeric', month: 'long', year: 'numeric' }) + '</dd></dl>' +
          '<div class="field"><label for="m-move">' + L('Carpeta', 'Folder') + '</label><select class="input" id="m-move" data-ch="m-move" data-id="' + f.id + '">' + opts(folders, f.folder) + '</select></div>' +
          '<div class="field"><span class="lbl">' + L('Etiquetas', 'Tags') + '</span><div class="tags">' + f.tags.map(function (g, i) { return '<span class="pill">' + esc(g) + '<button data-act="m-tag-del" data-id="' + f.id + '" data-i="' + i + '" aria-label="' + tx('Quitar etiqueta', 'Remove tag') + ' ' + esc(g) + '">×</button></span>'; }).join('') + '</div><form data-form="m-tag" data-id="' + f.id + '" style="display:flex;gap:6px;margin-top:6px"><input class="input" name="tag" aria-label="' + tx('Nueva etiqueta', 'New tag') + '" placeholder="' + tx('Nueva etiqueta', 'New tag') + '"><button class="btn btn-sm" type="submit">' + L('Añadir', 'Add') + '</button></form></div>' +
          '<div class="field"><span class="lbl">' + L('Quién puede acceder', 'Who can access') + '</span><div class="chips">' + ROLES.map(function (r) { var on = r.id === 'owner' || f.roles.indexOf(r.id) > -1; return '<button class="chip" data-act="m-role" data-id="' + f.id + '" data-r="' + r.id + '" data-fid="mr-' + r.id + '" aria-pressed="' + on + '"' + (r.id === 'owner' ? ' disabled' : '') + '>' + nm(r) + '</button>'; }).join('') + '</div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm" data-act="m-dl">' + L('Descargar', 'Download') + '</button><button class="btn btn-sm" data-act="m-share">' + L('Copiar enlace', 'Copy share link') + '</button><button class="btn btn-sm btn-ghost btn-danger" data-act="m-del" data-id="' + f.id + '">' + ic('trash') + L('Eliminar', 'Delete') + '</button></div><p class="hint" style="margin-top:8px">' + L('Descarga y enlace son acciones simuladas.', 'Download and link are simulated actions.') + '</p>';
      })(sel) : '<div class="empty">' + L('Selecciona un archivo para ver su vista previa, etiquetas y permisos.', 'Select a file to see its preview, tags and permissions.') + '</div>') + '</div></div>';
  };

  VIEWS.production = function () {
    var tasks = S('tasks');
    return head('Producción', 'Production', 'Del primer bloque de idea al video publicado.', 'From the first block of an idea to the published video.', '<button class="btn btn-acc" data-act="task-edit" data-id="">' + ic('plus') + L('Nueva tarea', 'New task') + '</button>') +
      '<p class="hint" style="margin-bottom:12px">' + L('Arrastra las tarjetas entre etapas, o usa el selector “Mover a” en cada tarjeta (táctil y teclado).', 'Drag cards between stages, or use each card’s “Move to” selector (touch and keyboard).') + ' <span class="demo-tag">' + L('Tareas de demostración', 'Demonstration tasks') + '</span></p>' +
      '<div class="board" data-keep="board">' + STAGES.map(function (st) {
        var ts = tasks.filter(function (t) { return t.stage === st.id; });
        return '<section class="col" data-stage="' + st.id + '" aria-label="' + nm(st) + '"><div class="col-head"><i style="--c:' + st.c + '"></i>' + nm(st) + '<small>' + ts.length + '</small></div>' +
          ts.map(function (t) { var late = t.due && t.due < today() && st.id !== 'published'; return '<article class="task" draggable="true" data-id="' + t.id + '"><h3>' + esc(t.title) + '</h3><div class="meta">' + av(t.who) + '<span class="pill">' + nm(by(TTYPES, t.type)) + '</span><span class="' + (late ? 'late' : '') + '">' + fdate(t.due) + '</span></div><div class="row"><select class="input" data-ch="task-move" data-id="' + t.id + '" data-fid="tm-' + t.id + '" aria-label="' + tx('Mover a', 'Move to') + '">' + opts(STAGES, t.stage) + '</select><button class="icon-btn" data-act="task-edit" data-id="' + t.id + '" aria-label="' + tx('Editar tarea', 'Edit task') + '">' + ic('edit') + '</button></div></article>'; }).join('') + '</section>';
      }).join('') + '</div>';
  };

  VIEWS.calendar = function () {
    var ev = S('events'), d = parse(ui.calDate), map = {}, t0 = today();
    ev.forEach(function (e) { (map[e.date] = map[e.date] || []).push(e); });
    var dows = []; for (var i = 0; i < 7; i++) dows.push(new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'short' }));
    function cell(day, out, max) {
      var es = map[day] || [];
      return '<div class="day' + (out ? ' out' : '') + (day === t0 ? ' today' : '') + '"><span class="dn">' + parse(day).getDate() + '</span><span class="dots">' + es.slice(0, 4).map(function (e) { return '<i style="--c:' + by(ETYPES, e.type).c + '"></i>'; }).join('') + '</span>' +
        es.slice(0, max).map(evBtn).join('') + (es.length > max ? '<span class="more">+' + (es.length - max) + '</span>' : '') + '</div>';
    }
    function evBtn(e) { return '<button class="ev" style="--c:' + by(ETYPES, e.type).c + '" data-act="ev-edit" data-id="' + e.id + '" title="' + esc(e.title) + '">' + esc(e.title) + '</button>'; }
    var title, grid = '', from, to;
    if (ui.calView === 'month') {
      var first = new Date(d.getFullYear(), d.getMonth(), 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
      title = first.toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
      for (var k = 0; k < 42; k++) { var c = new Date(start); c.setDate(start.getDate() + k); if (k >= 35 && c.getMonth() !== d.getMonth() && k % 7 === 0) break; grid += cell(iso(c), c.getMonth() !== d.getMonth(), 3); }
      from = iso(first); to = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    } else {
      var ws = new Date(d); ws.setDate(d.getDate() - ((d.getDay() + 6) % 7)); from = iso(ws); to = plus(6, from);
      title = fdate(from, { day: 'numeric', month: 'short' }) + ' – ' + fdate(to, { day: 'numeric', month: 'short', year: 'numeric' });
      for (var j = 0; j < 7; j++) grid += cell(plus(j, from), false, 12);
    }
    var ag = ev.filter(function (e) { return e.date >= from && e.date <= to; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return head('Calendario', 'Calendar', 'Subidas, Shorts, redes, lanzamientos y patrocinios.', 'Uploads, Shorts, social, launches and sponsorships.', '<button class="btn btn-acc" data-act="ev-edit" data-id="">' + ic('plus') + L('Nuevo evento', 'New event') + '</button>') +
      '<div class="cal-bar"><h2>' + esc(title) + '</h2><button class="icon-btn" data-act="cal-nav" data-d="-1" aria-label="' + tx('Anterior', 'Previous') + '">' + ic('left') + '</button><button class="btn btn-sm" data-act="cal-nav" data-d="0">' + L('Hoy', 'Today') + '</button><button class="icon-btn" data-act="cal-nav" data-d="1" aria-label="' + tx('Siguiente', 'Next') + '">' + ic('right') + '</button>' +
      '<div class="seg" role="group" aria-label="' + tx('Vista', 'View') + '" style="margin-left:auto"><button data-act="cal-view" data-v="month" aria-pressed="' + (ui.calView === 'month') + '">' + L('Mes', 'Month') + '</button><button data-act="cal-view" data-v="week" aria-pressed="' + (ui.calView === 'week') + '">' + L('Semana', 'Week') + '</button></div></div>' +
      '<div class="legend" style="margin:0 0 12px">' + ETYPES.map(function (t) { return '<span style="--c:' + t.c + '">' + nm(t) + '</span>'; }).join('') + ' <span class="demo-tag" style="margin-left:auto">' + L('Eventos de demostración', 'Demonstration events') + '</span></div>' +
      '<div class="cal ' + ui.calView + '">' + dows.map(function (x) { return '<div class="dow">' + esc(x) + '</div>'; }).join('') + grid + '</div>' +
      '<div class="agenda">' + (ag.length ? ag.map(function (e) { var t = by(ETYPES, e.type); return '<button class="ev" style="--c:' + t.c + '" data-act="ev-edit" data-id="' + e.id + '">' + esc(e.title) + '<small>' + fdate(e.date, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + nm(t) + '</small></button>'; }).join('') : '<div class="empty">' + L('Sin eventos en este periodo.', 'No events in this period.') + '</div>') + '</div>';
  };

  VIEWS.merch = function (sub) {
    sub = sub || 'products';
    var inv = S('inv'), h = head('Tienda', 'Merchandise', 'Productos, inventario, pedidos y descuentos.', 'Products, inventory, orders and discounts.', '<a class="btn" href="../tienda/index.html" target="_blank" rel="noopener">' + L('Ver tienda ↗', 'View shop ↗') + '</a>') +
      tabs('merch', [{ id: 'products', es: 'Productos', en: 'Products' }, { id: 'orders', es: 'Pedidos', en: 'Orders' }, { id: 'collections', es: 'Colecciones', en: 'Collections' }, { id: 'codes', es: 'Descuentos', en: 'Discount codes' }, { id: 'report', es: 'Ventas', en: 'Sales' }, { id: 'settings', es: 'Integración', en: 'Integration' }], sub);
    if (sub === 'orders') {
      return h + notice('Pedidos y clientes inventados para la demostración. El concepto no procesa pagos reales.', 'Orders and customers invented for the demonstration. The concept does not process real payments.') +
        '<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>' + L('Pedido', 'Order') + '</th><th>' + L('Cliente', 'Customer') + '</th><th>' + L('Artículos', 'Items') + '</th><th class="num">Total</th><th>' + L('Estado', 'Status') + '</th></tr></thead><tbody>' +
        S('orders').map(function (o) { return '<tr><td><b>' + esc(o.id) + '</b><br><span class="hint">' + fdate(o.date, { day: 'numeric', month: 'short' }) + '</span></td><td data-l="' + tx('Cliente', 'Customer') + '">' + esc(o.who) + '</td><td data-l="' + tx('Artículos', 'Items') + '"><span>' + o.items.map(function (i) { var p = K.products.filter(function (x) { return x.handle === i.h; })[0]; return i.q + '× ' + nm(p); }).join('<br>') + '</span></td><td class="num" data-l="Total">' + money(o.total) + '</td><td data-l="' + tx('Estado', 'Status') + '"><select class="input" data-ch="ord-st" data-id="' + o.id + '" data-fid="os-' + o.id + '" aria-label="' + tx('Estado del pedido', 'Order status') + ' ' + o.id + '">' + opts(OSTATUS, o.status) + '</select></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if (sub === 'collections') {
      return h + '<div class="cols">' + K.collections.map(function (c) { var ps = K.products.filter(function (p) { return p.coll === c.id; }); return '<div class="card c4"><div class="card-head"><h2>' + nm(c) + '</h2><span class="pill">' + ps.length + ' ' + L('productos', 'products') + '</span></div><p class="hint" style="margin-bottom:10px">' + esc(c[lang()].desc) + '</p><ul class="list">' + ps.map(function (p) { return '<li><span class="pmock">' + art(p) + '</span><div class="g"><b>' + nm(p) + '</b><small>' + money(p.price) + ' · ' + ((inv[p.handle] || {}).stock || 0) + ' ' + L('en stock', 'in stock') + '</small></div></li>'; }).join('') + '</ul></div>'; }).join('') + '</div><p class="hint">' + L('Las colecciones se sincronizarían con las colecciones de Shopify al conectar la tienda.', 'Collections would sync with Shopify collections once the store is connected.') + '</p>';
    }
    if (sub === 'codes') {
      var cs = codes();
      return h + notice('Estos códigos funcionan en el carrito de la tienda del concepto (en este navegador). Prueba ALDEANO10.', 'These codes work in the concept shop’s cart (in this browser). Try ALDEANO10.') +
        '<div class="cols"><div class="card c4"><div class="card-head"><h2>' + L('Nuevo código', 'New code') + '</h2></div><form data-form="code">' + inp('code', '', L('Código', 'Code'), 'required maxlength="20" autocapitalize="characters" placeholder="CORONA15"') + '<div class="grid2">' + sel('type', '<option value="pct">' + tx('Porcentaje (%)', 'Percentage (%)') + '</option><option value="fixed">' + tx('Monto fijo (USD)', 'Fixed amount (USD)') + '</option>', L('Tipo', 'Type')) + inp('value', '10', L('Valor', 'Value'), 'type="number" min="1" max="100" step="1" required') + '</div><button class="btn btn-acc btn-block" type="submit">' + L('Crear código', 'Create code') + '</button></form></div>' +
        '<div class="c8"><div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>' + L('Código', 'Code') + '</th><th>' + L('Descuento', 'Discount') + '</th><th>' + L('Activo', 'Active') + '</th><th><span class="sr">' + L('Acciones', 'Actions') + '</span></th></tr></thead><tbody>' +
        (cs.length ? cs.map(function (c, i) { return '<tr><td><b>' + esc(c.code) + '</b></td><td data-l="' + tx('Descuento', 'Discount') + '">' + (c.type === 'pct' ? c.value + '%' : money(c.value)) + '</td><td data-l="' + tx('Activo', 'Active') + '"><label class="switch"><input type="checkbox" data-ch="code-on" data-i="' + i + '" data-fid="co-' + i + '"' + (c.active ? ' checked' : '') + ' aria-label="' + tx('Activo', 'Active') + ' ' + esc(c.code) + '"><i></i></label></td><td class="acts"><button class="btn btn-sm btn-ghost btn-danger" data-act="code-del" data-i="' + i + '">' + ic('trash') + L('Eliminar', 'Delete') + '</button></td></tr>'; }).join('') : '<tr><td colspan="4" class="hint">' + L('Sin códigos.', 'No codes.') + '</td></tr>') + '</tbody></table></div></div></div>';
    }
    if (sub === 'report') {
      var ds = demoSales(), tot = ds.a.reduce(function (a, b) { return a + b; }, 0), r = rng(9), rows = K.products.map(function (p) { var u = Math.round(15 + r() * 140); return { p: p, u: u, rev: u * p.price }; }).sort(function (a, b) { return b.rev - a.rev; });
      return h + notice('Todas las cifras de ventas son de demostración. No hay ventas reales: la mercancía es conceptual.', 'All sales figures are demonstration data. There are no real sales: the merchandise is conceptual.') +
        '<div class="cols tiles"><div class="card tile c4"><div class="k">' + L('Ingresos · 12 semanas', 'Revenue · 12 weeks') + '<span class="demo-tag">Demo</span></div><b>' + money(tot).replace(' USD', '') + '</b><small>USD</small></div><div class="card tile c4"><div class="k">' + L('Pedidos', 'Orders') + '<span class="demo-tag">Demo</span></div><b>' + nf(Math.round(tot / 41)) + '</b><small>' + L('ticket medio', 'average order') + ' ' + money(41) + '</small></div><div class="card tile c4"><div class="k">' + L('Tasa de reembolso', 'Refund rate') + '<span class="demo-tag">Demo</span></div><b>1,8%</b><small>' + L('últimas 12 semanas', 'last 12 weeks') + '</small></div></div>' +
        '<div class="cols"><div class="card c7"><div class="card-head"><h2>' + L('Ventas semanales', 'Weekly sales') + '</h2><span class="demo-tag">' + L('Cifras de demostración', 'Demonstration figures') + '</span></div>' + barChart(ds.a, ds.l) + '</div><div class="card c5"><div class="card-head"><h2>' + L('Por producto', 'By product') + '</h2><span class="demo-tag">Demo</span></div><ul class="list">' + rows.slice(0, 6).map(function (x) { return '<li><span class="pmock">' + art(x.p) + '</span><div class="g"><b>' + nm(x.p) + '</b><small>' + x.u + ' ' + L('unidades', 'units') + '</small></div><b>' + money(x.rev).replace(' USD', '') + '</b></li>'; }).join('') + '</ul></div></div>';
    }
    if (sub === 'settings') {
      var st = S('store');
      return h + '<div class="cols"><div class="card c6"><div class="card-head"><h2>Shopify</h2><span class="pill red">' + L('No conectado · concepto', 'Not connected · concept') + '</span></div><p class="hint" style="margin-bottom:14px">' + L('El catálogo del concepto usa la misma forma de datos que Shopify Storefront (handle, opciones, variantes), así que conectar una tienda real no cambia la interfaz.', 'The concept catalogue uses the same data shape as Shopify Storefront (handle, options, variants), so connecting a real store does not change the interface.') + '</p><form data-form="store">' + inp('domain', st.domain, L('Dominio de la tienda', 'Store domain'), 'placeholder="tu-tienda.myshopify.com"') + sel('currency', ['USD', 'MXN', 'EUR'].map(function (c) { return '<option' + (st.currency === c ? ' selected' : '') + '>' + c + '</option>'; }).join(''), L('Moneda', 'Currency')) + '<label class="switch"><input type="checkbox" name="syncInv"' + (st.syncInv ? ' checked' : '') + '><i></i><span>' + L('Sincronizar inventario', 'Sync inventory') + '</span></label><br><label class="switch"><input type="checkbox" name="syncOrders"' + (st.syncOrders ? ' checked' : '') + '><i></i><span>' + L('Importar pedidos', 'Import orders') + '</span></label><div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn btn-acc" type="submit">' + L('Guardar ajustes', 'Save settings') + '</button><button class="btn" type="button" data-act="store-connect">' + L('Conectar tienda', 'Connect store') + '</button></div></form></div>' +
        '<div class="card c6"><div class="card-head"><h2>' + L('Otras plataformas', 'Other platforms') + '</h2></div><ul class="list">' + [['Pagos / Payments', 'El concepto no procesa pagos reales.', 'The concept does not process real payments.'], ['Impresión bajo demanda / Print on demand', 'Proveedor por definir con el creador.', 'Provider to be decided with the creator.'], ['Envíos / Shipping', 'Tarifas calculadas por la plataforma elegida.', 'Rates calculated by the chosen platform.']].map(function (x) { return '<li><div class="g"><b>' + x[0] + '</b><small>' + L(x[1], x[2]) + '</small></div><span class="pill">' + L('Pendiente', 'Pending') + '</span></li>'; }).join('') + '</ul></div></div>';
    }
    return h + '<p class="hint" style="margin-bottom:12px">' + L('Mercancía conceptual: productos de demostración, no mercancía oficial a la venta.', 'Conceptual merchandise: demonstration products, not official merchandise for sale.') + ' <span class="demo-tag">' + L('Inventario demo', 'Demo inventory') + '</span></p>' +
      '<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>' + L('Producto', 'Product') + '</th><th>' + L('Categoría', 'Category') + '</th><th>' + L('Colección', 'Collection') + '</th><th class="num">' + L('Precio', 'Price') + '</th><th>' + L('Inventario', 'Inventory') + '</th><th>' + L('A la venta', 'On sale') + '</th></tr></thead><tbody>' +
      K.products.map(function (p) { var x = inv[p.handle] || { stock: 0, active: true }, low = x.stock < 30; return '<tr><td><div class="ttl"><span class="pmock">' + art(p) + '</span><div><b>' + nm(p) + '</b><span class="hint">' + (p.sizes ? p.sizes.length + ' ' + tx('tallas', 'sizes') + ' · ' : '') + p.colors.length + ' ' + tx(p.colors.length === 1 ? 'color' : 'colores', p.colors.length === 1 ? 'colour' : 'colours') + '</span></div></div></td><td data-l="' + tx('Categoría', 'Category') + '">' + nm(by(K.categories, p.cat)) + '</td><td data-l="' + tx('Colección', 'Collection') + '">' + nm(by(K.collections, p.coll)) + '</td><td class="num" data-l="' + tx('Precio', 'Price') + '">' + money(p.price) + '</td><td data-l="' + tx('Inventario', 'Inventory') + '"><span style="display:inline-flex;gap:8px;align-items:center"><input class="input" type="number" min="0" step="1" value="' + x.stock + '" data-ch="inv" data-id="' + esc(p.handle) + '" data-fid="inv-' + esc(p.handle) + '" aria-label="' + tx('Inventario de', 'Inventory for') + ' ' + nm(p) + '">' + (low ? '<span class="pill gold">' + L('Bajo', 'Low') + '</span>' : '') + '</span></td><td data-l="' + tx('A la venta', 'On sale') + '"><label class="switch"><input type="checkbox" data-ch="inv-on" data-id="' + esc(p.handle) + '" data-fid="on-' + esc(p.handle) + '"' + (x.active ? ' checked' : '') + ' aria-label="' + tx('A la venta', 'On sale') + ': ' + nm(p) + '"><i></i></label></td></tr>'; }).join('') + '</tbody></table></div>';
  };

  VIEWS.team = function () {
    var team = S('team'), perms = S('perms');
    return head('Equipo', 'Team', 'Quién puede hacer qué dentro del panel.', 'Who can do what inside the dashboard.', '<button class="btn btn-acc" data-act="member-edit" data-id="">' + ic('plus') + L('Invitar miembro', 'Invite member') + '</button>') +
      notice('Equipo de demostración con nombres inventados. Los permisos son un concepto de roles: en producción se aplicarían en el servidor.', 'Demonstration team with invented names. Permissions are a role concept: in production they would be enforced on the server.') +
      '<div class="members">' + team.map(function (m) { return '<div class="card member"><div class="who">' + av(m.id, 'lg') + '<div><b>' + esc(m.name) + '</b><small>' + nm(by(ROLES, m.role)) + '</small></div></div><div style="display:flex;gap:8px"><select class="input" data-ch="member-role" data-id="' + m.id + '" data-fid="mr-' + m.id + '" aria-label="' + tx('Rol de', 'Role for') + ' ' + esc(m.name) + '"' + (m.id === 'kl' ? ' disabled' : '') + '>' + opts(ROLES, m.role) + '</select>' + (m.id === 'kl' ? '' : '<button class="icon-btn" data-act="member-del" data-id="' + m.id + '" aria-label="' + tx('Quitar a', 'Remove') + ' ' + esc(m.name) + '">' + ic('trash') + '</button>') + '</div></div>'; }).join('') + '</div>' +
      '<div class="card-head"><h2>' + L('Permisos por rol', 'Permissions by role') + '</h2></div><div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>' + L('Permiso', 'Permission') + '</th>' + ROLES.map(function (r) { return '<th>' + nm(r) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      PERMS.map(function (p) { return '<tr><td>' + nm(p) + '</td>' + ROLES.map(function (r) { var on = (perms[r.id] || []).indexOf(p.id) > -1; return '<td><label><input type="checkbox" data-ch="perm" data-r="' + r.id + '" data-p="' + p.id + '" data-fid="p-' + r.id + '-' + p.id + '"' + (on ? ' checked' : '') + (r.id === 'owner' ? ' disabled' : '') + ' aria-label="' + nm(r) + ': ' + nm(p) + '"></label></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };

  /* ---------- actions ---------- */
  function taskDialog(id) {
    var t = S('tasks').filter(function (x) { return x.id === id; })[0] || { title: '', stage: 'ideas', type: 'video', who: 'kl', due: plus(7) };
    openDialog({
      title: id ? L('Editar tarea', 'Edit task') : L('Nueva tarea', 'New task'),
      body: inp('title', t.title, L('Título', 'Title'), 'required maxlength="90"') + '<div class="grid2">' + sel('stage', opts(STAGES, t.stage), L('Etapa', 'Stage')) + sel('type', opts(TTYPES, t.type), L('Tipo', 'Type')) + sel('who', S('team').map(function (m) { return '<option value="' + m.id + '"' + (m.id === t.who ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join(''), L('Asignado a', 'Assigned to')) + inp('due', t.due, L('Fecha límite', 'Due date'), 'type="date"') + '</div>',
      submit: function (v) { if (!v.title) return false; if (id) Object.assign(t, v); else { v.id = uid(); S('tasks').push(v); log('creó la tarea “' + v.title + '”', 'created the task “' + v.title + '”'); } save('tasks'); toast('Tarea guardada', 'Task saved'); },
      del: id ? function () { cache.tasks = S('tasks').filter(function (x) { return x.id !== id; }); save('tasks'); toast('Tarea eliminada', 'Task deleted'); } : null
    });
  }
  function moveTask(id, stage) { var t = S('tasks').filter(function (x) { return x.id === id; })[0]; if (!t || t.stage === stage || !by(STAGES, stage)) return; t.stage = stage; save('tasks'); var s = by(STAGES, stage); log('movió “' + t.title + '” a ' + s.es, 'moved “' + t.title + '” to ' + s.en); toast('Movida a ' + s.es, 'Moved to ' + s.en); render(); }
  function eventDialog(id) {
    var e = S('events').filter(function (x) { return x.id === id; })[0] || { title: '', type: 'upload', date: ui.calDate };
    openDialog({
      title: id ? L('Editar evento', 'Edit event') : L('Nuevo evento', 'New event'),
      body: inp('title', e.title, L('Título', 'Title'), 'required maxlength="80"') + '<div class="grid2">' + sel('type', opts(ETYPES, e.type), L('Tipo', 'Type')) + inp('date', e.date, L('Fecha', 'Date'), 'type="date" required') + '</div>',
      submit: function (v) { if (!v.title || !v.date) return false; if (id) Object.assign(e, v); else { v.id = uid(); S('events').push(v); } save('events'); ui.calDate = v.date; toast('Evento guardado', 'Event saved'); },
      del: id ? function () { cache.events = S('events').filter(function (x) { return x.id !== id; }); save('events'); toast('Evento eliminado', 'Event deleted'); } : null
    });
  }
  function annDialog(id) {
    var a = S('ann').filter(function (x) { return x.id === id; })[0] || { es: '', en: '', date: today(), pub: true };
    openDialog({
      title: id ? L('Editar anuncio', 'Edit announcement') : L('Nuevo anuncio', 'New announcement'),
      body: area('es', a.es, L('Texto (español)', 'Text (Spanish)'), 'required') + area('en', a.en, L('Texto (inglés)', 'Text (English)')) + '<div class="grid2">' + inp('date', a.date, L('Fecha', 'Date'), 'type="date"') + '<div class="field"><span class="lbl">' + L('Estado', 'Status') + '</span><label class="switch"><input type="checkbox" name="pub"' + (a.pub ? ' checked' : '') + '><i></i><span>' + L('Publicado', 'Published') + '</span></label></div></div>',
      submit: function (v) { if (!v.es) return false; if (!v.en) v.en = v.es; if (id) Object.assign(a, v); else { v.id = uid(); S('ann').unshift(v); } save('ann'); toast('Anuncio guardado', 'Announcement saved'); },
      del: id ? function () { cache.ann = S('ann').filter(function (x) { return x.id !== id; }); save('ann'); toast('Anuncio eliminado', 'Announcement deleted'); } : null
    });
  }
  function videoDialog(id) {
    var v = allVideos().filter(function (x) { return x.id === id; })[0]; if (!v) return;
    var ths = ['', 'mq1', 'mq2', 'mq3'];
    openDialog({
      title: L('Editar video', 'Edit video'),
      body: '<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><img class="th" src="' + vthumb(v) + '" alt=""><div style="min-width:0"><b>' + vtitle(v) + '</b><p class="hint">' + esc(K.channels[v.ch].name) + ' · youtu.be/' + esc(v.id) + '</p></div></div>' +
        area('desc', v.desc, L('Descripción en el sitio', 'Description on the site'), 'placeholder="' + tx('Texto que acompaña al video en la biblioteca', 'Text shown with the video in the library') + '"') +
        '<div class="grid2">' + sel('status', opts(VSTATUS, v.status), L('Estado de publicación', 'Publishing status')) + sel('ch', '<option value="main"' + (v.ch === 'main' ? ' selected' : '') + '>Klarencio MC</option><option value="sec"' + (v.ch === 'sec' ? ' selected' : '') + '>Klarencito</option>', L('Canal', 'Channel')) + '</div>' +
        fld(L('Miniatura', 'Thumbnail'), '<div class="thumb-pick">' + ths.map(function (t, i) { return '<label><input type="radio" name="th" value="' + t + '"' + (v.th === t ? ' checked' : '') + ' aria-label="' + (i ? tx('Fotograma', 'Frame') + ' ' + i : tx('Miniatura de YouTube', 'YouTube thumbnail')) + '"><img src="' + thumb(v.id, t || 'mqdefault') + '" alt="" loading="lazy"></label>'; }).join('') + '</div>', L('La primera es la miniatura oficial de YouTube; las demás son fotogramas del video.', 'The first is the official YouTube thumbnail; the others are frames from the video.')) +
        fld(L('Series', 'Series'), '<div class="grid2">' + K.series.map(function (s) { return '<label class="check"><input type="checkbox" name="s" data-multi="1" value="' + s.key + '"' + (v.s.indexOf(s.key) > -1 ? ' checked' : '') + '><span>' + nm(s) + '</span></label>'; }).join('') + '</div>'),
      submit: function (f) { var o = ov(id); o.desc = f.desc; o.status = f.status; o.ch = f.ch; o.th = f.th || ''; o.s = f.s || []; save('content'); toast('Video actualizado', 'Video updated'); },
      del: v.added ? function () { var c = S('content'); c.added = c.added.filter(function (x) { return x.id !== id; }); delete c.ov[id]; save('content'); toast('Video quitado', 'Video removed'); } : null
    });
  }
  function addVideoDialog() {
    openDialog({
      title: L('Añadir video de YouTube', 'Add YouTube video'), ok: L('Añadir', 'Add'),
      body: inp('url', '', L('Enlace o ID de YouTube', 'YouTube link or ID'), 'required placeholder="https://youtu.be/…"') + '<p class="gate-err" id="add-err" role="alert"></p>' + inp('es', '', L('Título (español)', 'Title (Spanish)'), 'required') + inp('en', '', L('Título (inglés, opcional)', 'Title (English, optional)')) +
        '<div class="grid2">' + sel('ch', '<option value="main">Klarencio MC</option><option value="sec">Klarencito</option>', L('Canal', 'Channel')) + sel('k', '<option value="v">' + tx('Video', 'Video') + '</option><option value="s">Short</option>', L('Formato', 'Format')) + '</div>' +
        sel('ser', '<option value="">' + tx('Sin serie', 'No series') + '</option>' + K.series.map(function (s) { return '<option value="' + s.key + '">' + nm(s) + '</option>'; }).join(''), L('Serie', 'Series')) +
        '<p class="hint">' + L('El video se reproduce desde YouTube; aquí solo se guarda su ID. Con la API de YouTube, título y miniatura se rellenarían solos.', 'The video plays from YouTube; only its ID is stored here. With the YouTube API, title and thumbnail would fill in automatically.') + '</p>',
      submit: function (f) {
        var m = f.url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || f.url.match(/^([\w-]{11})$/), err = $('#add-err');
        if (!m) { err.innerHTML = L('No reconozco ese enlace de YouTube.', 'I don’t recognise that YouTube link.'); return false; }
        if (allVideos().some(function (v) { return v.id === m[1]; })) { err.innerHTML = L('Ese video ya está en la biblioteca.', 'That video is already in the library.'); return false; }
        if (!f.es) return false;
        S('content').added.unshift({ id: m[1], ch: f.ch, k: f.k, es: f.es, en: f.en || f.es, d: 0, date: today(), views: 0, s: f.ser ? [f.ser] : [], status: 'draft', added: true }); save('content');
        ui.cpage = 0; ui.cq = ''; log('añadió el video “' + f.es + '”', 'added the video “' + f.es + '”'); toast('Video añadido como borrador', 'Video added as a draft');
      }
    });
  }
  function memberDialog() {
    var colors = ['#f0705f', '#5aa9f5', '#a58bf5', '#ee7fb5', '#3fd58f', '#f2bd3d'];
    openDialog({
      title: L('Invitar miembro', 'Invite member'), ok: L('Invitar', 'Invite'),
      body: inp('name', '', L('Nombre', 'Name'), 'required maxlength="40" placeholder="' + tx('Ej.: Renata V.', 'E.g.: Renata V.') + '"') + sel('role', opts(ROLES.slice(1), 'editor'), L('Rol', 'Role')) + '<p class="hint">' + L('Invitación simulada: no se envía ningún correo.', 'Simulated invitation: no email is sent.') + '</p>',
      submit: function (f) { if (!f.name) return false; S('team').push({ id: uid(), name: f.name, role: f.role, c: colors[S('team').length % colors.length] }); save('team'); toast('Miembro añadido (simulado)', 'Member added (simulated)'); }
    });
  }
  function saveSite(form) {
    stashSd();
    var f = fval(form), s = site(), x = S('site');
    s.tagline = { es: f.tag_es || DEF_TAG.es, en: f.tag_en || f.tag_es || DEF_TAG.en };
    if (f.intro_es || f.intro_en) s.intro = { es: f.intro_es || f.intro_en, en: f.intro_en || f.intro_es }; else delete s.intro;
    s.banner = { on: !!f.bn_on && !!(f.bn_es || f.bn_en), es: f.bn_es || f.bn_en || '', en: f.bn_en || f.bn_es || '' };
    s.featuredVideo = f.fv || '';
    s.featuredProducts = (f.fp || []).slice(0, 4);
    db.set('kmc.site', s);
    x.social = {}; ['youtube', 'youtube2', 'tiktok', 'discord', 'email'].forEach(function (k) { x.social[k] = f['so_' + k]; });
    x.about = { es: f.ab_es, en: f.ab_en }; save('site');
    log('actualizó el sitio web', 'updated the website');
    toast((f.fp || []).length > 4 ? 'Guardado · se usan los primeros 4 productos' : 'Guardado · ya visible en el sitio público', (f.fp || []).length > 4 ? 'Saved · the first 4 products are used' : 'Saved · now visible on the public site');
    render();
  }
  function setOrder(key, ids) { S('content').order[key] = ids; save('content'); render(); }

  var ACT = {
    'menu-open': function () { $('#side').classList.add('on'); $('#side-scrim').classList.add('on'); var a = $('#side-nav a[aria-current]') || $('#side-nav a'); if (a) a.focus(); },
    'menu-close': closeMenu,
    signout: function () { session.end(); boot(); },
    reset: function () {
      openDialog({
        title: L('Restablecer datos demo', 'Reset demo data'), ok: L('Restablecer', 'Reset'),
        body: '<p>' + L('Se borrarán los cambios hechos en este navegador (tareas, calendario, archivos, ajustes del sitio y códigos) y volverán los datos de demostración originales.', 'Changes made in this browser (tasks, calendar, files, site settings and codes) will be erased and the original demonstration data restored.') + '</p>',
        submit: function () { var rm = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('kmc.admin.') === 0 || k === 'kmc.site' || k === 'kmc.codes') rm.push(k); } rm.forEach(db.del); cache = {}; toast('Datos demo restablecidos', 'Demo data reset'); }
      });
    },
    'dlg-close': closeDialog,
    'dlg-del': function () { var d = dlg.del; closeDialog(); if (d) { d(); render(); } },
    'site-save': function () { saveSite($('#site-form')); },
    'ann-edit': function (el) { annDialog(el.dataset.id); },
    'vid-add': addVideoDialog,
    'vid-edit': function (el) { videoDialog(el.dataset.id); },
    cpage: function (el) { ui.cpage += +el.dataset.d; render(); window.scrollTo(0, 0); },
    'order-move': function (el) { var key = $('#order-list').dataset.key, ids = seriesVideos(key).map(function (v) { return v.id; }), i = ids.indexOf(el.dataset.id), j = i + (+el.dataset.d); if (j < 0 || j >= ids.length) return; ids.splice(j, 0, ids.splice(i, 1)[0]); setOrder(key, ids); },
    'order-reset': function () { delete S('content').order[$('#order-list').dataset.key]; save('content'); toast('Orden cronológico restablecido', 'Chronological order restored'); render(); },
    'feat-now': function (el) { var s = site(); s.featuredVideo = el.dataset.id; db.set('kmc.site', s); toast('Destacado en la portada', 'Featured on the homepage'); render(); },
    'feat-auto': function () { var s = site(); s.featuredVideo = ''; db.set('kmc.site', s); toast('Portada en automático', 'Homepage set to automatic'); render(); },
    'sched-del': function (el) { var c = S('content'); c.sched = c.sched.filter(function (x) { return x.id !== el.dataset.id; }); save('content'); render(); },
    'm-folder': function (el) { ui.mfolder = el.dataset.id; render(); },
    'm-view': function (el) { ui.mview = el.dataset.v; render(); },
    'm-sel': function (el) { ui.msel = ui.msel === el.dataset.id ? '' : el.dataset.id; render(); if (ui.msel && window.innerWidth < 1241) { var p = $('#m-preview'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } },
    'm-tag-del': function (el) { var f = by(S('files'), el.dataset.id); f.tags.splice(+el.dataset.i, 1); save('files'); render(); },
    'm-role': function (el) { var f = by(S('files'), el.dataset.id), i = f.roles.indexOf(el.dataset.r); if (i > -1) f.roles.splice(i, 1); else f.roles.push(el.dataset.r); save('files'); render(); },
    'm-dl': function () { toast('Descarga simulada: en producción vendría del almacenamiento en la nube', 'Simulated download: in production this would come from cloud storage'); },
    'm-share': function () { toast('Enlace para compartir copiado (simulado)', 'Share link copied (simulated)'); },
    'm-del': function (el) { cache.files = S('files').filter(function (f) { return f.id !== el.dataset.id; }); save('files'); ui.msel = ''; toast('Archivo eliminado', 'File deleted'); render(); },
    'folder-add': function () { openDialog({ title: L('Nueva carpeta', 'New folder'), ok: L('Crear', 'Create'), body: inp('name', '', L('Nombre de la carpeta', 'Folder name'), 'required maxlength="40"'), submit: function (f) { if (!f.name) return false; var id = uid(); S('folders').push({ id: id, es: f.name, en: f.name }); save('folders'); ui.mfolder = id; toast('Carpeta creada', 'Folder created'); } }); },
    'task-edit': function (el) { taskDialog(el.dataset.id); },
    'ev-edit': function (el) { eventDialog(el.dataset.id); },
    'cal-view': function (el) { ui.calView = el.dataset.v; render(); },
    'cal-nav': function (el) { var d = +el.dataset.d, c = parse(ui.calDate); if (!d) ui.calDate = today(); else if (ui.calView === 'month') ui.calDate = iso(new Date(c.getFullYear(), c.getMonth() + d, 1)); else ui.calDate = plus(7 * d, ui.calDate); render(); },
    'code-del': function (el) { var c = codes(); c.splice(+el.dataset.i, 1); db.set('kmc.codes', c); toast('Código eliminado', 'Code deleted'); render(); },
    'store-connect': function () { toast('Conexión simulada: la tienda real se conecta al aprobar el proyecto', 'Simulated connection: the real store is connected once the project is approved'); },
    'member-edit': memberDialog,
    'member-del': function (el) { cache.team = S('team').filter(function (m) { return m.id !== el.dataset.id; }); save('team'); toast('Miembro quitado', 'Member removed'); render(); },
    'g-go': function (el) { var d = el.dataset; if (d.cq != null) { ui.cq = d.cq; ui.cpage = 0; ui.cch = ui.cser = ui.cst = ''; } if (d.msel) { ui.msel = d.msel; ui.mfolder = 'all'; ui.mq = ''; ui.mtype = ''; } $('#gsearch').value = ''; $('#gresults').hidden = true; if (location.hash === el.getAttribute('href')) render(); }
  };
  var CH = {
    'sd-pick': function (el) { stashSd(); ui.sdKey = el.value; var f = $('#sd-fields'); if (f) f.outerHTML = sdFields(el.value); },
    cch: function (el) { ui.cch = el.value; ui.cpage = 0; render(); }, cser: function (el) { ui.cser = el.value; ui.cpage = 0; render(); }, cst: function (el) { ui.cst = el.value; ui.cpage = 0; render(); },
    'v-ch': function (el) { ov(el.dataset.id).ch = el.value; save('content'); toast('Canal actualizado', 'Channel updated'); },
    'v-ser': function (el) { var id = el.dataset.id, cur = allVideos().filter(function (v) { return v.id === id; })[0].s.slice(1); ov(id).s = el.value ? [el.value].concat(cur.filter(function (k) { return k !== el.value; })) : []; save('content'); toast('Serie actualizada', 'Series updated'); render(); },
    'v-st': function (el) { ov(el.dataset.id).status = el.value; save('content'); toast('Estado actualizado', 'Status updated'); },
    oser: function (el) { ui.oser = el.value; render(); },
    mtype: function (el) { ui.mtype = el.value; render(); },
    'm-move': function (el) { by(S('files'), el.dataset.id).folder = el.value; save('files'); toast('Archivo movido', 'File moved'); render(); },
    'm-upload': function (el) {
      var fs = Array.prototype.slice.call(el.files || []); if (!fs.length) return;
      fs.forEach(function (f) { var ext = (f.name.split('.').pop() || '').toLowerCase(), type = /^(mkv|mov|avi|mxf)$/.test(ext) ? 'footage' : /^(mp4|webm|m4v)$/.test(ext) ? 'edit' : /^(png|jpe?g|webp|gif)$/.test(ext) ? 'thumb' : /^(wav|mp3|aac|flac|ogg|m4a)$/.test(ext) ? 'audio' : /^(prproj|aep|drp|veg|fcpxml|kdenlive)$/.test(ext) ? 'project' : 'graphic'; var folder = ui.mfolder !== 'all' ? ui.mfolder : type; S('files').unshift({ id: uid(), name: f.name, type: type, folder: folder, size: f.size || 1000, by: 'kl', date: today(), tags: [tx('nuevo', 'new')], vid: '', roles: ['owner'] }); });
      save('files'); ui.msel = S('files')[0].id; log('registró ' + fs.length + ' archivo(s)', 'recorded ' + fs.length + ' file(s)'); toast(fs.length + ' archivo(s) registrado(s) · nada se subió (simulado)', fs.length + ' file(s) recorded · nothing was uploaded (simulated)'); render();
    },
    'task-move': function (el) { moveTask(el.dataset.id, el.value); },
    'ord-st': function (el) { by(S('orders'), el.dataset.id).status = el.value; save('orders'); toast('Pedido actualizado', 'Order updated'); },
    inv: function (el) { var v = Math.max(0, Math.round(+el.value || 0)); el.value = v; (S('inv')[el.dataset.id] = S('inv')[el.dataset.id] || { active: true }).stock = v; save('inv'); toast('Inventario guardado', 'Inventory saved'); render(); },
    'inv-on': function (el) { (S('inv')[el.dataset.id] = S('inv')[el.dataset.id] || { stock: 0 }).active = el.checked; save('inv'); toast(el.checked ? 'Producto a la venta' : 'Producto pausado', el.checked ? 'Product on sale' : 'Product paused'); },
    'code-on': function (el) { var c = codes(); c[+el.dataset.i].active = el.checked; db.set('kmc.codes', c); toast(el.checked ? 'Código activado' : 'Código desactivado', el.checked ? 'Code enabled' : 'Code disabled'); },
    'member-role': function (el) { by(S('team'), el.dataset.id).role = el.value; save('team'); toast('Rol actualizado', 'Role updated'); render(); },
    perm: function (el) { var p = S('perms'), a = p[el.dataset.r] = p[el.dataset.r] || [], i = a.indexOf(el.dataset.p); if (el.checked && i < 0) a.push(el.dataset.p); if (!el.checked && i > -1) a.splice(i, 1); save('perms'); toast('Permisos guardados', 'Permissions saved'); }
  };
  var FORMS = {
    site: function (form) { saveSite(form); },
    sched: function (form) { var f = fval(form); if (!f.vid || !f.date) return; S('content').sched.push({ id: uid(), vid: f.vid, date: f.date }); save('content'); toast('Destacado programado', 'Feature scheduled'); render(); },
    'm-tag': function (form) { var f = fval(form); if (!f.tag) return; var file = by(S('files'), form.dataset.id); if (file.tags.indexOf(f.tag) < 0) file.tags.push(f.tag); save('files'); render(); },
    code: function (form) {
      var f = fval(form), code = f.code.toUpperCase().replace(/[^A-Z0-9]/g, ''), val = Math.round(+f.value), c = codes();
      if (!code || !(val > 0)) { toast('Escribe un código y un valor válidos', 'Enter a valid code and value'); return; }
      if (f.type === 'pct' && val > 100) val = 100;
      if (c.some(function (x) { return x.code === code; })) { toast('Ese código ya existe', 'That code already exists'); return; }
      c.push({ code: code, type: f.type, value: val, active: true }); db.set('kmc.codes', c); log('creó el código ' + code, 'created the code ' + code); toast('Código ' + code + ' creado', 'Code ' + code + ' created'); render();
    },
    store: function (form) { var f = fval(form); cache.store = { domain: f.domain, currency: f.currency, syncInv: !!f.syncInv, syncOrders: !!f.syncOrders }; save('store'); toast('Ajustes guardados · tienda aún no conectada', 'Settings saved · store not yet connected'); }
  };
  function closeMenu() { $('#side').classList.remove('on'); $('#side-scrim').classList.remove('on'); }

  /* ---------- global search ---------- */
  function gsearch(q) {
    var box = $('#gresults'); q = q.trim().toLowerCase(); if (q.length < 2) { box.hidden = true; return; }
    var out = [];
    NAV.forEach(function (n) { if ((n.es + ' ' + n.en).toLowerCase().indexOf(q) > -1) out.push('<a href="#/' + n.id + '" data-act="g-go"><span class="t">' + L(n.es, n.en) + '</span><small>' + L('Sección', 'Section') + '</small></a>'); });
    allVideos().filter(function (v) { return (v.es + ' ' + v.en).toLowerCase().indexOf(q) > -1; }).slice(0, 6).forEach(function (v) { out.push('<a href="#/content/videos" data-act="g-go" data-cq="' + esc(v.es) + '"><img class="th sm" src="' + vthumb(v) + '" alt=""><span class="t">' + vtitle(v) + '</span><small>' + L('Video', 'Video') + '</small></a>'); });
    S('tasks').filter(function (t) { return t.title.toLowerCase().indexOf(q) > -1; }).slice(0, 4).forEach(function (t) { out.push('<a href="#/production" data-act="g-go"><span class="t">' + esc(t.title) + '</span><small>' + L('Tarea', 'Task') + '</small></a>'); });
    S('files').filter(function (f) { return f.name.toLowerCase().indexOf(q) > -1; }).slice(0, 4).forEach(function (f) { out.push('<a href="#/media" data-act="g-go" data-msel="' + f.id + '"><span class="t">' + esc(f.name) + '</span><small>' + L('Archivo', 'File') + '</small></a>'); });
    K.products.filter(function (p) { return (p.es.name + ' ' + p.en.name).toLowerCase().indexOf(q) > -1; }).slice(0, 3).forEach(function (p) { out.push('<a href="#/merch/products" data-act="g-go"><span class="t">' + nm(p) + '</span><small>' + L('Producto', 'Product') + '</small></a>'); });
    box.innerHTML = out.length ? out.join('') : '<p>' + L('Sin resultados.', 'No results.') + '</p>'; box.hidden = false;
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var lg = e.target.closest('[data-lang]');
    if (lg) { var en = lg.dataset.lang === 'en'; try { localStorage.setItem('kmc.lang', en ? 'en' : 'es'); } catch (x) { } document.documentElement.classList.toggle('lang-en', en); document.documentElement.lang = en ? 'en' : 'es'; if (!$('#app').hidden) render(); return; }
    var a = e.target.closest('[data-act]');
    if (a && ACT[a.dataset.act]) { if (a.tagName === 'BUTTON') e.preventDefault(); ACT[a.dataset.act](a, e); }
    if (e.target.closest('#side-nav a')) closeMenu();
    if (!e.target.closest('.gsearch')) $('#gresults').hidden = true;
    if (e.target === $('#dlg-scrim')) closeDialog();
  });
  document.addEventListener('change', function (e) { var k = e.target.dataset && e.target.dataset.ch; if (k && CH[k]) CH[k](e.target, e); });
  var inT;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'gsearch') { gsearch(t.value); return; }
    var k = t.dataset && t.dataset.in; if (!k) return;
    ui[k] = t.value; if (k === 'cq') ui.cpage = 0;
    clearTimeout(inT); inT = setTimeout(function () { var pos = t.selectionStart; render(); var n = $('[data-fid="' + k + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } }, 180);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === 'gate-form') { var v = $('#gate-pass').value; if (v === PASS) { session.start(); $('#gate-pass').value = ''; $('#gate-err').textContent = ''; boot(); $('#view').focus(); } else { $('#gate-err').innerHTML = L('Contraseña incorrecta. Usa la contraseña del concepto indicada abajo.', 'Wrong password. Use the concept password shown below.'); } return; }
    if (f.id === 'dlg-form') { if (!f.reportValidity()) return; if (dlg.cb) { var cb = dlg.cb, r = cb(fval(f), f); if (r === false) return; closeDialog(); render(); } return; }
    var k = f.dataset.form; if (k && FORMS[k]) { if (!f.reportValidity()) return; FORMS[k](f); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('#dlg-scrim').hidden) { closeDialog(); return; } if (!$('#gresults').hidden) { $('#gresults').hidden = true; return; } if ($('#side').classList.contains('on')) { closeMenu(); $('.menu-btn').focus(); } }
    if (e.key === 'Tab' && !$('#dlg-scrim').hidden) {
      var f = $$('#dlg button:not([disabled]),#dlg input:not([disabled]),#dlg select,#dlg textarea,#dlg a[href]').filter(function (x) { return x.offsetParent !== null; }); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === $('#dlg'))) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  /* drag & drop: kanban cards and episode order */
  var dragId = '';
  document.addEventListener('dragstart', function (e) { var t = e.target.closest && e.target.closest('.task,.order li'); if (!t) return; dragId = t.dataset.id; t.classList.add('drag'); try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); } catch (x) { } });
  document.addEventListener('dragend', function () { dragId = ''; $$('.drag,.over').forEach(function (x) { x.classList.remove('drag', 'over'); }); });
  document.addEventListener('dragover', function (e) { if (!dragId) return; var t = e.target.closest && e.target.closest('.col,.order li'); if (!t) return; e.preventDefault(); $$('.over').forEach(function (x) { if (x !== t) x.classList.remove('over'); }); t.classList.add('over'); });
  document.addEventListener('drop', function (e) {
    if (!dragId) return; var col = e.target.closest('.col'), li = e.target.closest('.order li'), id = dragId; dragId = '';
    if (col) { e.preventDefault(); moveTask(id, col.dataset.stage); render(); }
    else if (li) { e.preventDefault(); var key = $('#order-list').dataset.key, ids = seriesVideos(key).map(function (v) { return v.id; }), from = ids.indexOf(id), to = ids.indexOf(li.dataset.id); if (from < 0 || to < 0 || from === to) { render(); return; } ids.splice(to, 0, ids.splice(from, 1)[0]); setOrder(key, ids); }
  });
  window.addEventListener('hashchange', function () { if ($('#app').hidden) return; closeDialog(); render(); window.scrollTo(0, 0); $('#view').focus({ preventScroll: true }); });

  function boot() {
    var ok = session.ok();
    $('#gate').hidden = ok; $('#app').hidden = !ok; $('#demo-float').hidden = !ok;
    if (ok) render(); else { document.title = tx('Iniciar sesión · Panel Klarencio MC (concepto)', 'Sign in · Klarencio MC dashboard (concept)'); if (!(window.matchMedia && matchMedia('(pointer:coarse)').matches)) $('#gate-pass').focus(); }
  }
  boot();
})();
