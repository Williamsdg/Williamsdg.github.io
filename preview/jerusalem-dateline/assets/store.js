/* Jerusalem Dateline concept: shared content store.
   The public site and the Newsroom dashboard read and write the same state, kept in this
   browser's localStorage (text) and IndexedDB (uploaded media). In production this file is
   replaced by calls to the CMS API; the shape of the state mirrors the proposed data model. */
(function (root) {
  'use strict';
  const KEY = 'jd-newsroom-v1';
  const STATIC = ['images', 'scriptureText', 'map', 'art', 'cats', 'epCats', 'certainty'];
  const seed = root.JD_SEED;
  let cache = null;

  const clone = o => JSON.parse(JSON.stringify(o));
  function read() {
    try { const raw = localStorage.getItem(KEY); if (!raw) return null; const s = JSON.parse(raw); return s && s.v === seed.v ? s : null; } catch (e) { return null; }
  }
  function assemble(saved) {
    const st = clone(saved || seed);
    STATIC.forEach(k => { st[k] = seed[k]; });
    return st;
  }
  function state() { if (!cache) cache = assemble(read()); return cache; }
  function persist(st) {
    const out = {}; Object.keys(st).forEach(k => { if (!STATIC.includes(k) && k.slice(0, 2) !== '__') out[k] = st[k]; });
    out.rev = (out.rev || 0) + 1; st.rev = out.rev; out.savedAt = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) { alert('This browser’s storage is full. Remove some uploaded media or reset the demo.'); throw e; }
    return st;
  }
  function update(fn, log) {
    const st = state();
    const r = fn(st);
    if (log) {
      st.activity = st.activity || [];
      st.activity.unshift({ id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: new Date().toISOString(), who: (st.session && st.session.name) || 'Visitor', role: (st.session && st.session.role) || '', ...log });
      st.activity = st.activity.slice(0, 300);
    }
    persist(st);
    return r;
  }
  function reset() {
    localStorage.removeItem(KEY);
    Object.keys(localStorage).filter(k => /^jd-(progress|saved|dismiss)/.test(k)).forEach(k => localStorage.removeItem(k));
    cache = null;
    return idbClear();
  }
  function dirty() { return !!read(); }
  function reload() { cache = null; return state(); }
  function on(cb) { root.addEventListener('storage', e => { if (e.key === KEY || e.key === null) { cache = null; cb(state()); } }); }

  /* ---------- per-visitor (not editorial) data: progress and saved episodes ---------- */
  const local = {
    get(k, d) { try { const v = localStorage.getItem('jd-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('jd-' + k, JSON.stringify(v)); } catch (e) { /* storage full: progress is optional */ } },
  };

  /* ---------- IndexedDB for uploaded media ---------- */
  const DB = 'jd-media', STORE = 'files';
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!root.indexedDB) return rej(new Error('IndexedDB unavailable'));
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  function tx(mode, fn) { return db().then(d => new Promise((res, rej) => { const t = d.transaction(STORE, mode); const s = t.objectStore(STORE); const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); })); }
  const urls = {};
  const media = {
    put(id, blob) { delete urls[id]; return tx('readwrite', s => s.put(blob, id)); },
    get(id) { return tx('readonly', s => s.get(id)); },
    del(id) { if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; } return tx('readwrite', s => s.delete(id)); },
    url(id) { if (urls[id]) return Promise.resolve(urls[id]); return media.get(id).then(b => b ? (urls[id] = URL.createObjectURL(b)) : ''); },
    hydrate(rootEl) {
      (rootEl || document).querySelectorAll('img[data-idb]:not([src])').forEach(img => { media.url(img.dataset.idb).then(u => { if (u) img.src = u; else img.classList.add('is-missing'); }).catch(() => img.classList.add('is-missing')); });
    },
  };
  function idbClear() { return db().then(() => tx('readwrite', s => s.clear())).catch(() => {}); }

  /* ---------- clock (Asia/Jerusalem and America/New_York, DST-correct through Intl) ---------- */
  const fmt = {};
  function tz(d, zone, opts) { const k = zone + JSON.stringify(opts); fmt[k] = fmt[k] || new Intl.DateTimeFormat('en-US', { timeZone: zone, ...opts }); return fmt[k].format(d); }
  function zoneOffset(d, zone) { // minutes east of UTC for that zone at that instant
    const p = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(d).reduce((o, x) => (o[x.type] = x.value, o), {});
    return Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - d.getTime()) / 60000);
  }
  function fromZone(localStr, zone) { // 'YYYY-MM-DDTHH:mm' interpreted in zone -> Date
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(localStr); if (!m) return null;
    const guess = Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
    let d = new Date(guess - zoneOffset(new Date(guess), zone) * 60000);
    d = new Date(guess - zoneOffset(d, zone) * 60000);
    return d;
  }
  function toZoneInput(d, zone) { // Date -> 'YYYY-MM-DDTHH:mm' wall time in zone
    const p = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).reduce((o, x) => (o[x.type] = x.value, o), {});
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  }

  root.JD = { KEY, seed, state, update, persist, reset, dirty, reload, on, local, media, tz, zoneOffset, fromZone, toZoneInput, clone };
})(typeof window !== 'undefined' ? window : globalThis);
