/* Bella Rose concept — catalogue access, live stock checks, and shopper state
 * (bag, wishlist, recently viewed). Nothing here writes to the Bella Rose store:
 * the only network calls are public, read-only GETs of their storefront JSON. */
(function () {
  'use strict';
  var C = window.BRCore;
  var S = window.BR_SNAPSHOT;
  var BR = window.BR = window.BR || {};
  BR.C = C;

  /* ---------- catalogue ---------- */
  var byH = {}, byVar = {};
  function index(rec) {
    byH[rec.h] = rec;
    rec.vars.forEach(function (v) { byVar[v[0]] = rec; });
  }
  S.products.forEach(index);
  BR.get = function (h) { return byH[h] || null; };
  BR.byVariant = function (id) { return byVar[id] || null; };
  BR.all = function () { return Object.keys(byH).map(function (h) { return byH[h]; }); };
  BR.col = function (key) { return (S.cols[key] || []).map(BR.get).filter(Boolean); };
  BR.best = function (key) { return (S.best[key] || []).map(BR.get).filter(Boolean); };
  BR.snapshotAt = new Date(S.at);
  BR.dresses = function () { return BR.col('dresses'); };
  BR.pool = function () { return BR.col('accessories').concat(BR.col('shoes')); };

  /* ---------- live checks (read-only, cached 10 minutes per tab) ---------- */
  var TTL = 10 * 60 * 1000;
  function cacheGet(k) {
    try { var o = JSON.parse(sessionStorage.getItem(k)); if (o && Date.now() - o.t < TTL) return o; } catch (e) {}
    return null;
  }
  function cacheSet(k, data) { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d: data })); } catch (e) {} }
  function getJSON(url) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    return fetch(url, { credentials: 'omit', signal: ctl ? ctl.signal : undefined, headers: { Accept: 'application/json' } })
      .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  BR.live = {
    // Whole collection: returns { list, at, live:true } or rejects.
    collection: function (handle) {
      var k = 'br-live-col-' + handle;
      var hit = cacheGet(k);
      var done = function (raw, at) {
        var list = raw.map(function (p) { var r = C.normalize(p); delete r.d; return r; });
        list.forEach(function (r) { var old = byH[r.h]; if (old) { Object.assign(old, r); index(old); } else index(r); });
        return { list: list.map(function (r) { return byH[r.h]; }), raw: raw, at: new Date(at), live: true };
      };
      if (hit) return Promise.resolve(done(hit.d, hit.t));
      return getJSON(C.STORE + '/collections/' + encodeURIComponent(handle) + '/products.json?limit=250').then(function (j) {
        var raw = (j.products || []).filter(function (p) { return !/gift card/i.test(p.title); });
        cacheSet(k, raw);
        return done(raw, Date.now());
      });
    },
    // One product, from /products/<handle>.js
    product: function (handle) {
      var k = 'br-live-p-' + handle;
      var hit = cacheGet(k);
      var done = function (raw, at) {
        var r = C.normalize(raw);
        var d = r.d; delete r.d;
        var old = byH[r.h];
        if (old) { Object.assign(old, r); index(old); } else index(r);
        return { rec: byH[r.h], desc: d || '', at: new Date(at), live: true };
      };
      if (hit) return Promise.resolve(done(hit.d, hit.t));
      return getJSON(C.STORE + '/products/' + encodeURIComponent(handle) + '.js').then(function (j) { cacheSet(k, j); return done(j, Date.now()); });
    }
  };
  BR.timeLabel = function (d) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };
  BR.dateLabel = function (d) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + BR.timeLabel(d);
  };

  /* ---------- shopper state ---------- */
  var KEY = 'br-concept-v1';
  var state = { bag: [], wish: [], recent: [] };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) state = Object.assign(state, saved); } catch (e) {}
  // drop anything the snapshot no longer knows
  state.bag = state.bag.filter(function (l) { return byVar[l.id]; });
  state.wish = state.wish.filter(function (h) { return byH[h]; });
  state.recent = state.recent.filter(function (h) { return byH[h]; });
  var bus = document.createElement('i');
  function save(kind) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    bus.dispatchEvent(new CustomEvent('change', { detail: kind }));
  }
  BR.on = function (fn) { bus.addEventListener('change', function (e) { fn(e.detail); }); };
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    try { state = Object.assign({ bag: [], wish: [], recent: [] }, JSON.parse(e.newValue)); } catch (x) {}
    bus.dispatchEvent(new CustomEvent('change', { detail: 'all' }));
  });

  BR.bag = {
    lines: function () { return state.bag.slice(); },
    count: function () { return state.bag.reduce(function (n, l) { return n + l.q; }, 0); },
    add: function (variantId, q) {
      q = q || 1;
      var l = state.bag.filter(function (x) { return x.id === variantId; })[0];
      if (l) l.q = Math.min(l.q + q, 10); else state.bag.unshift({ id: variantId, q: q });
      save('bag');
    },
    set: function (variantId, q) {
      state.bag = state.bag.map(function (l) { if (l.id === variantId) l.q = q; return l; }).filter(function (l) { return l.q > 0; });
      save('bag');
    },
    remove: function (variantId) { state.bag = state.bag.filter(function (l) { return l.id !== variantId; }); save('bag'); },
    subtotal: function () {
      return state.bag.reduce(function (s, l) {
        var r = byVar[l.id]; if (!r) return s;
        var v = r.vars.filter(function (x) { return x[0] === l.id; })[0];
        return s + (v ? v[4] : r.p) * l.q;
      }, 0);
    },
    checkoutUrl: function () { return C.checkoutUrl(state.bag.map(function (l) { return { id: l.id, q: l.q }; })); }
  };
  BR.wish = {
    list: function () { return state.wish.slice(); },
    has: function (h) { return state.wish.indexOf(h) >= 0; },
    toggle: function (h) {
      var i = state.wish.indexOf(h);
      if (i >= 0) state.wish.splice(i, 1); else state.wish.unshift(h);
      save('wish');
      return i < 0;
    }
  };
  BR.recent = {
    list: function () { return state.recent.slice(); },
    push: function (h) {
      state.recent = [h].concat(state.recent.filter(function (x) { return x !== h; })).slice(0, 12);
      save('recent');
    },
    clear: function () { state.recent = []; save('recent'); }
  };

  /* ---------- small helpers ---------- */
  BR.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  BR.qs = function (s, el) { return (el || document).querySelector(s); };
  BR.qsa = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  BR.param = function (k) { return new URLSearchParams(location.search).get(k); };
  BR.isNew = function (r, days) { return r.pub && (Date.now() - r.pub) < (days || 21) * 864e5; };
  // Their feed holds a few re-listed duplicates ("…-copy" handles with the same name).
  // Show one per name: the first that is in stock.
  BR.dedupe = function (list, want) {
    var seen = {}, out = [];
    var key = function (r) { return r.t.toLowerCase().replace(/^restock:\s*/, '').replace(/\s+/g, ' ').trim(); };
    list.forEach(function (r) {
      var k = key(r);
      if (k in seen) {
        var i = seen[k];
        var better = (!out[i].av && r.av) || (want && !C.sizeAvailable(out[i], want) && C.sizeAvailable(r, want));
        if (better) out[i] = r;
        return;
      }
      seen[k] = out.length; out.push(r);
    });
    return out;
  };
  BR.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
})();
