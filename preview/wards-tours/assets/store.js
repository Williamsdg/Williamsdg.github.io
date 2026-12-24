/* Ward's Tours concept: demonstration storage.

   WHAT THIS IS: a stand-in for the production backend. Content, drafts, version history and
   uploaded photos are saved in THIS BROWSER (IndexedDB), and open tabs are told about changes
   through a BroadcastChannel. Nothing is sent to a server and the real wardstours.com is never touched.

   WHAT REPLACES IT AT LAUNCH: the same functions (load, saveWorking, publish, restore, addPhoto)
   backed by a hosted database and file storage with a real sign-in. See DEVELOPER.md, "Going live". */
(function () {
  var DB = 'wards-tours-demo', VER = 1, CH = 'wards-tours-demo';
  var S = { state: null, urls: {} }, db = null, listeners = [], chan = null;
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  S.clone = clone;
  S.fresh = function () { var c = clone(window.WT_DEFAULT); delete c._schema; c.uploads = []; return c; };
  S.schema = window.WT_DEFAULT._schema;
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
  S.baseHash = hash(JSON.stringify(S.fresh()));

  function open() {
    return new Promise(function (res) {
      if (!window.indexedDB) return res(null);
      var rq;
      try { rq = indexedDB.open(DB, VER); } catch (e) { return res(null); }
      rq.onupgradeneeded = function () { var d = rq.result; if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv'); if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos'); };
      rq.onsuccess = function () { res(rq.result); }; rq.onerror = function () { res(null); }; rq.onblocked = function () { res(null); };
    });
  }
  function tx(store, mode, fn) {
    return new Promise(function (res, rej) {
      if (!db) return res(undefined);
      var t = db.transaction(store, mode), out; t.oncomplete = function () { res(out); }; t.onerror = t.onabort = function () { rej(t.error); };
      var r = fn(t.objectStore(store)); if (r) r.onsuccess = function () { out = r.result; };
    });
  }
  var mem = {};
  function kvGet(k) { return db ? tx('kv', 'readonly', function (s) { return s.get(k); }) : Promise.resolve(mem[k]); }
  function kvSet(k, v) { if (!db) { mem[k] = v; return Promise.resolve(); } return tx('kv', 'readwrite', function (s) { s.put(v, k); }); }

  function seed() { var c = S.fresh(); return { published: c, working: clone(c), history: [], meta: { base: S.baseHash, seeded: Date.now() } }; }
  function persist() { return kvSet('state', S.state); }
  function tell(type, extra) { var m = Object.assign({ type: type, at: Date.now() }, extra || {}); if (chan) try { chan.postMessage(m); } catch (e) {} listeners.forEach(function (f) { try { f(m, true); } catch (e) { console.error(e); } }); }
  S.on = function (f) { listeners.push(f); };

  /* Load everything once. Resolves with the state. */
  S.ready = open().then(function (d) {
    db = d; S.persistent = !!d;
    try { chan = new BroadcastChannel(CH); chan.onmessage = function (e) { reload().then(function () { listeners.forEach(function (f) { try { f(e.data, false); } catch (x) { console.error(x); } }); }); }; } catch (e) { chan = null; }
    return reload();
  });
  function reload() {
    return kvGet('state').then(function (st) {
      if (!st || !st.published || st.published.version !== window.WT_DEFAULT.version) st = seed();
      // An untouched demo picks up newer default content automatically.
      else if (st.meta.base !== S.baseHash && !st.history.length && JSON.stringify(st.working) === JSON.stringify(st.published)) st = seed();
      S.state = st; S.outdated = st.meta.base !== S.baseHash;
      return loadUrls().then(function () { return st; });
    });
  }
  S.reload = reload;
  function loadUrls() {
    var ids = {}; [S.state.published, S.state.working].forEach(function (c) { (c.uploads || []).forEach(function (u) { ids[u.id] = 1; }); });
    return Promise.all(Object.keys(ids).filter(function (id) { return !S.urls[id]; }).map(function (id) {
      return tx('photos', 'readonly', function (s) { return s.get(id); }).then(function (rec) { if (rec && rec.blob) S.urls[id] = URL.createObjectURL(rec.blob); });
    })).then(function () { if (window.WTR) Object.assign(window.WTR.blobUrls, S.urls); });
  }

  /* Which copy a page should show: ?preview=draft, ?version=ID, or what is published. */
  S.mode = function () { var q = new URLSearchParams(location.search); return q.get('version') ? 'version' : q.get('preview') === 'draft' ? 'draft' : 'live'; };
  S.content = function () {
    var m = S.mode(), st = S.state;
    if (m === 'draft') return st.working;
    if (m === 'version') { var v = st.history.filter(function (h) { return h.id === new URLSearchParams(location.search).get('version'); })[0]; return v ? v.snapshot : st.published; }
    return st.published;
  };

  S.saveWorking = function (c, quiet) { S.state.working = c; return persist().then(function () { if (!quiet) tell('working'); }); };
  S.dirty = function () { return JSON.stringify(S.state.working) !== JSON.stringify(S.state.published); };
  function record(label, detail) {
    S.state.history.unshift({ id: 'v' + Date.now().toString(36), at: Date.now(), label: label, detail: detail || '', snapshot: clone(S.state.published) });
    if (S.state.history.length > 40) S.state.history.length = 40;
  }
  /* Publish everything in the working copy. */
  S.publish = function (label, detail) {
    if (!S.state.history.length) { S.state.history.unshift({ id: 'v0', at: S.state.meta.seeded, label: 'Website as first delivered', detail: 'The starting point, before any changes.', snapshot: clone(S.state.published) }); }
    S.state.published = clone(S.state.working); record(label || 'Website updated', detail);
    return persist().then(function () { tell('published', { label: label }); });
  };
  /* Publish one tour without publishing other unfinished edits. */
  S.publishTour = function (id, label) {
    var w = S.state.working, p = S.state.published, t = w.tours.filter(function (x) { return x.id === id; })[0]; if (!t) return Promise.resolve();
    if (!S.state.history.length) { S.state.history.unshift({ id: 'v0', at: S.state.meta.seeded, label: 'Website as first delivered', detail: 'The starting point, before any changes.', snapshot: clone(p) }); }
    var i = p.tours.map(function (x) { return x.id; }).indexOf(id); if (i >= 0) p.tours[i] = clone(t); else p.tours.push(clone(t));
    // keep the order Kevin set, and carry over any photos the tour uses
    p.tours.sort(function (a, b) { return w.tours.map(function (x) { return x.id; }).indexOf(a.id) - w.tours.map(function (x) { return x.id; }).indexOf(b.id); });
    (w.uploads || []).forEach(function (u) { if (!(p.uploads || []).some(function (x) { return x.id === u.id; })) (p.uploads = p.uploads || []).push(clone(u)); });
    record(label || 'Tour updated', t.name);
    return persist().then(function () { tell('published', { label: label }); });
  };
  /* Publish only some parts of the content (for example just the pickup information). */
  S.publishKeys = function (keys, label, detail) {
    var w = S.state.working, p = S.state.published;
    if (!S.state.history.length) { S.state.history.unshift({ id: 'v0', at: S.state.meta.seeded, label: 'Website as first delivered', detail: 'The starting point, before any changes.', snapshot: clone(p) }); }
    keys.forEach(function (k) { p[k] = clone(w[k]); });
    (w.uploads || []).forEach(function (u) { if (!(p.uploads || []).some(function (x) { return x.id === u.id; })) (p.uploads = p.uploads || []).push(clone(u)); });
    record(label, detail);
    return persist().then(function () { tell('published', { label: label }); });
  };
  /* Throw away unpublished page edits but keep draft tours and uploaded photos. */
  S.discardPages = function () {
    var w = S.state.working, p = clone(S.state.published), ids = p.tours.map(function (t) { return t.id; });
    w.tours.forEach(function (t) { if (ids.indexOf(t.id) < 0) p.tours.push(t); });
    p.uploads = w.uploads || [];
    S.state.working = p; return persist().then(function () { tell('working'); });
  };
  S.restore = function (vid) {
    var v = S.state.history.filter(function (h) { return h.id === vid; })[0]; if (!v) return Promise.resolve();
    S.state.published = clone(v.snapshot); S.state.working = clone(v.snapshot);
    record('Restored an earlier version', 'Went back to: ' + v.label + ' (' + new Date(v.at).toLocaleString() + ')');
    return persist().then(loadUrls).then(function () { tell('published', { label: 'restore' }); });
  };
  S.discard = function () { S.state.working = clone(S.state.published); return persist().then(function () { tell('working'); }); };
  S.reset = function () {
    S.state = seed(); Object.keys(S.urls).forEach(function (k) { URL.revokeObjectURL(S.urls[k]); }); S.urls = {}; if (window.WTR) window.WTR.blobUrls = {};
    var p = db ? tx('photos', 'readwrite', function (s) { s.clear(); }) : Promise.resolve();
    try { localStorage.removeItem('wt-plan'); localStorage.removeItem('wt-demo-step'); sessionStorage.removeItem('wt-intro'); } catch (e) {}
    return p.then(persist).then(function () { tell('reset'); });
  };

  /* Photos: resized in the browser, then kept in IndexedDB. */
  S.addPhoto = function (file, alt) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = 1600, k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(url);
        cv.toBlob(function (blob) {
          if (!blob) return rej(new Error('Could not read that photo.'));
          var id = 'up-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          var meta = { id: id, alt: alt || (file.name || 'Photo').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' '), w: w, h: h, added: Date.now(), name: file.name || 'photo.jpg' };
          var done = function () { S.urls[id] = URL.createObjectURL(blob); if (window.WTR) window.WTR.blobUrls[id] = S.urls[id]; (S.state.working.uploads = S.state.working.uploads || []).push(meta); persist().then(function () { tell('working'); res(meta); }); };
          if (db) tx('photos', 'readwrite', function (s) { s.put({ blob: blob, meta: meta }, id); }).then(done, rej); else done();
        }, 'image/jpeg', 0.84);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('That file is not a photo this browser can open. Try a JPG or PNG.')); };
      im.src = url;
    });
  };
  /* Save a cropped copy of any photo as a new upload. box = fractions of the original. */
  S.cropPhoto = function (srcUrl, box, alt) {
    return fetch(srcUrl).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (res, rej) {
        var u = URL.createObjectURL(b), im = new Image();
        im.onload = function () {
          var sx = box.x * im.naturalWidth, sy = box.y * im.naturalHeight, sw = box.w * im.naturalWidth, sh = box.h * im.naturalHeight;
          var cv = document.createElement('canvas'); cv.width = Math.round(sw); cv.height = Math.round(sh); cv.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
          cv.toBlob(function (blob) { blob.name = 'cropped.jpg'; S.addPhoto(new File([blob], 'cropped.jpg', { type: 'image/jpeg' }), alt).then(res, rej); }, 'image/jpeg', 0.86);
        };
        im.onerror = rej; im.src = u;
      });
    });
  };
  S.photoBlob = function (id) { return db ? tx('photos', 'readonly', function (s) { return s.get(id); }).then(function (r) { return r && r.blob; }) : Promise.resolve(null); };
  S.deletePhoto = function (id) {
    var w = S.state.working; w.uploads = (w.uploads || []).filter(function (u) { return u.id !== id; });
    return persist().then(function () { tell('working'); });
  };
  window.WTS = S;
})();
