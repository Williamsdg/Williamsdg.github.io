/* Cahaba Heights concept: shared data layer.
 *
 * DEMONSTRATION ONLY. Everything is kept in this browser (localStorage for
 * records, IndexedDB for uploaded pictures) so the public site, the management
 * dashboard and the merchant portal can show one another's changes without a
 * server. It is not a database and not a login. The production build replaces
 * this file with calls to a hosted database (see production.html).
 *
 * Public API: window.CH
 *   CH.ready                       Promise, resolves when data + uploads are loaded
 *   CH.db()                        the whole state object (treat as read-only)
 *   CH.list(coll)                  array for a collection
 *   CH.find(coll, id)              one record
 *   CH.save(coll, rec, opts)       insert or update (by id). opts: {actor, action, silent}
 *   CH.remove(coll, id, opts)
 *   CH.patch(path, value, opts)    set a nested value, e.g. 'settings.contactEmail'
 *   CH.content(mode)               'published' (default) or 'draft' site content
 *   CH.setDraft(path, value)       edit draft content (live preview reads it)
 *   CH.draftDirty()                true when the draft differs from what is published
 *   CH.publishContent(actor)       copy draft -> published
 *   CH.discardDraft(actor)         copy published -> draft
 *   CH.setFeatured(bizId, on, actor)
 *   CH.log(actor, action, target)
 *   CH.on(fn)                      subscribe; fn(source) runs after any change ('local' | 'remote')
 *   CH.reset()                     back to the seed data
 *   CH.media.add(fileOrDataUrl, name, actor) -> Promise<'media:<id>'>
 *   CH.img(src)                    resolves 'media:<id>' or a path to something usable in <img src>
 *   CH.session.get(kind) / .set(kind, obj) / .clear(kind)     kind: 'admin' | 'merchant'
 *   CH.util                        esc, uid, slug, fmtDate, fmtTime, fmtRange, money, csv, download, todayISO
 */
(function () {
  'use strict';
  var KEY = 'chh.db.v1';
  var SKEY = 'chh.session.v1';
  var IDB_NAME = 'chh-media';
  var seed = window.CH_SEED || {};
  var state = null;
  var subs = [];
  var mediaCache = {};         // id -> dataURL
  var chan = null;
  try { chan = new BroadcastChannel('chh'); } catch (e) { chan = null; }

  /* ---------- utilities ---------- */
  var util = {
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    uid: function (p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },
    slug: function (s) {
      return String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/\+/g, ' and ').replace(/['’.]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    },
    clone: function (o) { return JSON.parse(JSON.stringify(o)); },
    todayISO: function () { var d = new Date(); return util.isoDate(d); },
    isoDate: function (d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    nowISO: function () { return new Date().toISOString(); },
    /* Parse 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm' as LOCAL time (never UTC). */
    parse: function (s) {
      if (!s) return null;
      if (s instanceof Date) return s;
      var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(s));
      if (!m) { var d = new Date(s); return isNaN(d) ? null : d; }
      return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
    },
    MONTHS: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    DAYS: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    fmtDate: function (s, style) {
      var d = util.parse(s); if (!d) return '';
      var M = util.MONTHS[d.getMonth()], D = util.DAYS[d.getDay()];
      if (style === 'short') return M.slice(0, 3) + ' ' + d.getDate() + ', ' + d.getFullYear();
      if (style === 'md') return M.slice(0, 3) + ' ' + d.getDate();
      if (style === 'long') return D + ', ' + M + ' ' + d.getDate() + ', ' + d.getFullYear();
      if (style === 'my') return M + ' ' + d.getFullYear();
      return M + ' ' + d.getDate() + ', ' + d.getFullYear();
    },
    fmtTime: function (s) {
      var d = util.parse(s); if (!d) return '';
      var h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return h + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap;
    },
    hasTime: function (s) { return /T\d{2}:\d{2}/.test(String(s || '')); },
    fmtRange: function (start, end) {
      if (!start) return '';
      var out = util.fmtDate(start, 'long');
      if (util.hasTime(start)) {
        out += ', ' + util.fmtTime(start);
        if (end && util.hasTime(end)) out += ' to ' + util.fmtTime(end);
      }
      return out;
    },
    ago: function (iso) {
      var d = new Date(iso); if (isNaN(d)) return '';
      var s = Math.max(0, (Date.now() - d.getTime()) / 1000);
      if (s < 60) return 'just now';
      if (s < 3600) return Math.floor(s / 60) + ' min ago';
      if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
      if (s < 86400 * 2) return 'yesterday';
      if (s < 86400 * 7) return Math.floor(s / 86400) + ' days ago';
      return util.fmtDate(util.isoDate(d), 'short');
    },
    money: function (n) { return '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }); },
    csv: function (rows, cols) {
      var q = function (v) {
        v = v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : String(v));
        return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      };
      var head = cols.map(function (c) { return q(c.label || c.key); }).join(',');
      var body = rows.map(function (r) {
        return cols.map(function (c) { return q(typeof c.get === 'function' ? c.get(r) : r[c.key]); }).join(',');
      });
      return [head].concat(body).join('\r\n');
    },
    download: function (filename, text, mime) {
      var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    },
    get: function (obj, path) {
      return String(path).split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
    },
    set: function (obj, path, value) {
      var ks = String(path).split('.'), o = obj;
      for (var i = 0; i < ks.length - 1; i++) {
        if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {};
        o = o[ks[i]];
      }
      o[ks[ks.length - 1]] = value;
    }
  };

  /* ---------- load / save ---------- */
  function fresh() {
    var s = util.clone(seed);
    s._seedVersion = seed.version;
    if (s.content && !s.content.draft) s.content.draft = util.clone(s.content.published);
    return s;
  }
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed._seedVersion === seed.version) return parsed;
      } catch (e) { /* fall through to seed */ }
    }
    return fresh();
  }
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn('Could not save to this browser (storage full or blocked).', e);
      return false;
    }
  }
  function emit(source) {
    subs.slice().forEach(function (fn) { try { fn(source); } catch (e) { console.error(e); } });
  }
  function changed(opts) {
    persist();
    if (chan) { try { chan.postMessage({ t: 'change' }); } catch (e) { /* ignore */ } }
    if (!(opts && opts.silent)) emit('local');
  }
  function pullRemote() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return; }
    if (!raw) { state = fresh(); }
    else { try { state = JSON.parse(raw); } catch (e) { return; } }
    media.sync().then(function () { emit('remote'); });
  }
  var remoteTimer = null;
  function onRemote() { clearTimeout(remoteTimer); remoteTimer = setTimeout(pullRemote, 60); }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) onRemote(); });
  if (chan) chan.onmessage = function () { onRemote(); };

  /* ---------- uploaded pictures (IndexedDB) ---------- */
  var media = {
    _db: null,
    open: function () {
      return new Promise(function (resolve) {
        if (media._db) return resolve(media._db);
        var req;
        try { req = indexedDB.open(IDB_NAME, 1); } catch (e) { return resolve(null); }
        req.onupgradeneeded = function () { req.result.createObjectStore('m'); };
        req.onsuccess = function () { media._db = req.result; resolve(media._db); };
        req.onerror = function () { resolve(null); };
        req.onblocked = function () { resolve(null); };
      });
    },
    /* Load every stored upload into memory so rendering can stay synchronous. */
    sync: function () {
      return media.open().then(function (db) {
        if (!db) return;
        return new Promise(function (resolve) {
          var tx = db.transaction('m', 'readonly'), st = tx.objectStore('m'), req = st.openCursor();
          req.onsuccess = function () {
            var c = req.result;
            if (c) { mediaCache[c.key] = c.value; c.continue(); }
          };
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        });
      });
    },
    _put: function (id, dataUrl) {
      mediaCache[id] = dataUrl;
      return media.open().then(function (db) {
        if (!db) return;
        return new Promise(function (resolve) {
          var tx = db.transaction('m', 'readwrite');
          tx.objectStore('m').put(dataUrl, id);
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        });
      });
    },
    _clear: function () {
      mediaCache = {};
      return media.open().then(function (db) {
        if (!db) return;
        return new Promise(function (resolve) {
          var tx = db.transaction('m', 'readwrite');
          tx.objectStore('m').clear();
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        });
      });
    },
    /* Shrink a picked file so a phone photo does not weigh 8 MB. */
    shrink: function (file, maxSide) {
      maxSide = maxSide || 1600;
      return new Promise(function (resolve, reject) {
        var fr = new FileReader();
        fr.onerror = function () { reject(new Error('Could not read that file.')); };
        fr.onload = function () {
          var src = fr.result;
          if (/^data:image\/svg/.test(src)) return resolve(src);
          var img = new Image();
          img.onerror = function () { reject(new Error('That file is not a picture this browser can open.')); };
          img.onload = function () {
            var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, maxSide / Math.max(w, h));
            var c = document.createElement('canvas');
            c.width = Math.round(w * k); c.height = Math.round(h * k);
            var ctx = c.getContext('2d');
            var png = /png/i.test(file.type) && file.size < 400000;   // keep small logos crisp + transparent
            if (!png) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
            ctx.drawImage(img, 0, 0, c.width, c.height);
            resolve(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.82));
          };
          img.src = src;
        };
        fr.readAsDataURL(file);
      });
    },
    /* Add a File (or a data URL) to the media library. Resolves to 'media:<id>'. */
    add: function (fileOrDataUrl, name, actor) {
      var p = (typeof fileOrDataUrl === 'string') ? Promise.resolve(fileOrDataUrl) : media.shrink(fileOrDataUrl);
      return p.then(function (dataUrl) {
        var id = util.uid('m');
        return media._put(id, dataUrl).then(function () {
          state.media = state.media || [];
          state.media.unshift({
            id: id, src: 'media:' + id,
            name: name || (fileOrDataUrl && fileOrDataUrl.name) || 'Upload',
            added: util.nowISO(), by: actor || 'Administrator', kb: Math.round(dataUrl.length * 0.75 / 1024)
          });
          api.log(actor, 'Uploaded a picture', name || (fileOrDataUrl && fileOrDataUrl.name) || 'Upload', true);
          changed();
          return 'media:' + id;
        });
      });
    }
  };

  /* ---------- public API ---------- */
  var api = {
    util: util,
    media: media,
    seedVersion: seed.version,
    db: function () { return state; },
    list: function (coll) { return (state && state[coll]) || []; },
    find: function (coll, id) {
      var arr = api.list(coll);
      for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
      return null;
    },
    save: function (coll, rec, opts) {
      opts = opts || {};
      state[coll] = state[coll] || [];
      if (!rec.id) rec.id = util.uid(coll.slice(0, 3));
      rec.updated = util.nowISO();
      var arr = state[coll], i = arr.findIndex(function (r) { return r.id === rec.id; });
      var isNew = i === -1;
      if (isNew) { if (opts.append) arr.push(rec); else arr.unshift(rec); } else arr[i] = rec;
      if (opts.action !== false) {
        api.log(opts.actor, opts.action || ((isNew ? 'Added ' : 'Updated ') + (opts.noun || coll)), rec.name || rec.title || rec.subject || rec.email || rec.id, true);
      }
      changed(opts);
      return rec;
    },
    remove: function (coll, id, opts) {
      opts = opts || {};
      var arr = state[coll] || [], i = arr.findIndex(function (r) { return r.id === id; });
      if (i === -1) return false;
      var rec = arr.splice(i, 1)[0];
      if (opts.action !== false) api.log(opts.actor, opts.action || ('Removed ' + (opts.noun || coll)), rec.name || rec.title || rec.subject || rec.email || rec.id, true);
      changed(opts);
      return true;
    },
    patch: function (path, value, opts) {
      opts = opts || {};
      util.set(state, path, value);
      if (opts.action) api.log(opts.actor, opts.action, opts.target || '', true);
      changed(opts);
    },
    /* Site content (headline, banner, navigation, footer, page text ...) has a draft and a published copy. */
    content: function (mode) {
      var c = state.content || {};
      return (mode === 'draft' ? c.draft : c.published) || {};
    },
    setDraft: function (path, value) {
      util.set(state.content.draft, path, value);
      state.content.draftSaved = util.nowISO();
      changed();
    },
    draftDirty: function () {
      return JSON.stringify(state.content.draft) !== JSON.stringify(state.content.published);
    },
    publishContent: function (actor, what) {
      state.content.published = util.clone(state.content.draft);
      state.content.publishedAt = util.nowISO();
      api.log(actor, 'Published website changes', what || 'Site content', true);
      changed();
    },
    discardDraft: function (actor) {
      state.content.draft = util.clone(state.content.published);
      api.log(actor, 'Discarded draft changes', 'Site content', true);
      changed();
    },
    setFeatured: function (bizId, on, actor) {
      ['draft', 'published'].forEach(function (m) {
        var c = state.content[m];
        c.featuredIds = (c.featuredIds || []).filter(function (x) { return x !== bizId; });
        if (on) c.featuredIds.push(bizId);
      });
      var b = api.find('businesses', bizId);
      api.log(actor, on ? 'Featured on the homepage' : 'Removed from homepage features', b ? b.name : bizId, true);
      changed();
    },
    isFeatured: function (bizId) { return (api.content('published').featuredIds || []).indexOf(bizId) !== -1; },
    log: function (actor, action, target, quiet) {
      state.activity = state.activity || [];
      state.activity.unshift({ id: util.uid('a'), at: util.nowISO(), actor: actor || 'Administrator', action: action, target: target || '' });
      if (state.activity.length > 400) state.activity.length = 400;
      if (!quiet) changed();
    },
    on: function (fn) { subs.push(fn); return function () { subs = subs.filter(function (f) { return f !== fn; }); }; },
    reset: function () {
      return media._clear().then(function () {
        state = fresh();
        api.log('Administrator', 'Reset the demonstration data', '', true);
        changed();
      });
    },
    img: function (src) {
      if (!src) return '';
      if (String(src).indexOf('media:') === 0) return mediaCache[String(src).slice(6)] || '';
      return src;
    },
    session: {
      _all: function () { try { return JSON.parse(sessionStorage.getItem(SKEY) || localStorage.getItem(SKEY) || '{}'); } catch (e) { return {}; } },
      get: function (kind) { return api.session._all()[kind] || null; },
      set: function (kind, obj) {
        var all = api.session._all(); all[kind] = obj;
        try { localStorage.setItem(SKEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
      },
      clear: function (kind) {
        var all = api.session._all(); delete all[kind];
        try { localStorage.setItem(SKEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
      }
    },
    /* Helpers shared by every surface */
    category: function (id) {
      var cs = state.categories || [];
      for (var i = 0; i < cs.length; i++) if (cs[i].id === id) return cs[i];
      return { id: id, name: id, short: id, color: '#5B6B5E' };
    },
    /* An event's place in time: 'upcoming' | 'past' | 'tba' (no confirmed date). */
    eventWhen: function (ev) {
      if (!ev.start) return 'tba';
      var end = util.parse(ev.end || ev.start);
      if (ev.recurrence && ev.recurrence.until) end = util.parse(ev.recurrence.until + 'T23:59');
      else if (ev.recurrence) return 'upcoming';
      if (!util.hasTime(ev.end || ev.start)) end = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59);
      return end.getTime() >= Date.now() ? 'upcoming' : 'past';
    },
    /* Expand an event into dated occurrences between two Dates (handles weekly / monthly repeats). */
    occurrences: function (ev, from, to) {
      var out = [], s = util.parse(ev.start);
      if (!s) return out;
      var push = function (d) { if (d >= from && d <= to) out.push(new Date(d)); };
      if (!ev.recurrence) { push(s); return out; }
      var until = ev.recurrence.until ? util.parse(ev.recurrence.until + 'T23:59') : new Date(s.getFullYear() + 1, s.getMonth(), s.getDate());
      var d = new Date(s), guard = 0;
      while (d <= until && d <= to && guard++ < 400) {
        push(d);
        if (ev.recurrence.freq === 'weekly') d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7, d.getHours(), d.getMinutes());
        else if (ev.recurrence.freq === 'monthly') d = new Date(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes());
        else break;
      }
      return out;
    }
  };

  state = load();
  if (!persistedOnce()) persist();
  function persistedOnce() { try { return !!localStorage.getItem(KEY) && JSON.parse(localStorage.getItem(KEY))._seedVersion === seed.version; } catch (e) { return false; } }

  api.ready = media.sync().then(function () { return api; }, function () { return api; });
  window.CH = api;
})();
