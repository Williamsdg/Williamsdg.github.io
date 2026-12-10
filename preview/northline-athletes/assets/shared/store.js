/* Northline concept: the shared data store.
 *
 * The agency site, both player sites and the dashboard all read from here, so an
 * edit made in the dashboard shows up everywhere without a second update.
 * Nothing leaves the browser: edits are kept in this browser's localStorage only.
 *
 *   T5.get()                      the whole state (agency, founder, athletes, inquiries ...)
 *   T5.athlete(slug)              one athlete, or null
 *   T5.athletes({all:true})       athletes; hidden ones are left out unless all is set
 *   T5.update(fn, 'what changed') change state, save, tell every open page
 *   T5.on(fn)                     run fn after any change, including one made in another tab
 *   T5.addInquiry({...})          file a form submission into the dashboard inbox
 *   T5.img(key, 'sm')             URL of a library photo, or the upload itself
 *   T5.embed(url)                 turn a YouTube / Vimeo / file link into something playable
 */
(function (w, d) {
  'use strict';
  var SEED = w.T5_SEED;
  var KEY = 'northline:demo:v' + SEED.v;
  var html = d.documentElement;
  var base = html.getAttribute('data-base') || './';
  var DAY = 864e5;
  var BUILT = { 'easton-reyes': 'a', 'dante-marlowe': 'b' };   // athletes with their own folder in the build, and that folder's layout
  var subs = [];
  var state;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function fresh() {
    var s = clone(SEED), now = Date.now();
    s.inquiries.forEach(function (q, i) { q.at = now - q.daysAgo * DAY - (i + 1) * 41 * 6e4; });
    s.activity.forEach(function (a, i) { a.at = now - a.daysAgo * DAY - (i + 1) * 23 * 6e4; });
    s.opportunities.forEach(function (o) {
      o.due = now + o.dueIn * DAY;
      o.history.forEach(function (h, i) { h.at = now - h.daysAgo * DAY - i * 6e5; });
    });
    s.edited = false;
    return s;
  }

  function load() {
    try {
      var saved = JSON.parse(w.localStorage.getItem(KEY));
      if (saved && saved.v === SEED.v) return saved;
    } catch (e) { /* private mode or bad JSON: fall through to the seed */ }
    return fresh();
  }

  function persist() {
    try { w.localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }          // quota (a very large upload) or private mode
  }

  function emit(origin) {
    subs.slice().forEach(function (fn) { try { fn(state, origin || 'local'); } catch (e) { w.console && console.error(e); } });
  }

  state = load();

  var T5 = {
    seed: SEED,
    base: base,
    embedMode: /[?&]embed=1\b/.test(w.location.search),

    get: function () { return state; },

    athlete: function (slug) {
      for (var i = 0; i < state.athletes.length; i++) if (state.athletes[i].slug === slug) return state.athletes[i];
      return null;
    },

    athletes: function (opt) {
      opt = opt || {};
      return state.athletes.filter(function (a) { return opt.all || a.visible; });
    },

    /* Athletes picked for the homepage, in order, skipping any that were hidden or removed. */
    featured: function () {
      return state.agency.featured.map(T5.athlete).filter(function (a) { return a && a.visible; });
    },

    src: function (key) { return (state.sources && state.sources[key]) || null; },

    /* The slug a page is about: baked in at build time, or ?a=slug for athletes added in the dashboard. */
    pageSlug: function () {
      return html.getAttribute('data-slug') || new w.URLSearchParams(w.location.search).get('a') || '';
    },

    url: function (path) { return base + (path || ''); },
    profileUrl: function (slug) { return base + (BUILT[slug] ? 'athletes/' + slug + '/' : 'athletes/profile/?a=' + encodeURIComponent(slug)); },
    playerUrl: function (slug) {
      var a = T5.athlete(slug), layout = (a && a.site && a.site.layout) || BUILT[slug] || 'a';
      if (BUILT[slug] === layout) return base + 'player/' + slug + '/';
      return base + 'player/layout-' + layout + '/?a=' + encodeURIComponent(slug);
    },

    img: function (key, size) {
      if (!key) return '';
      if (/^(data:|blob:|https?:)/.test(key)) return key;
      return base + 'assets/img/' + key + (size === 'sm' ? '-sm' : '') + '.webp';
    },

    update: function (fn, note) {
      fn(state);
      state.edited = true;
      if (note) T5.log(note, true);
      var ok = persist();
      emit('local');
      return ok;
    },

    log: function (text, silent) {
      state.activity.unshift({ at: Date.now(), text: text });
      state.activity = state.activity.slice(0, 60);
      if (!silent) { state.edited = true; persist(); emit('local'); }
    },

    addInquiry: function (q) {
      q.id = T5.uid('q'); q.at = Date.now(); q.status = 'new';
      state.inquiries.unshift(q);
      var what = q.type === 'brand' ? 'Brand inquiry received from ' + (q.org || q.name)
        : q.type === 'application' ? 'Athlete application received from ' + q.name
        : 'Message received from ' + q.name;
      T5.log(what, true);
      state.edited = true; persist(); emit('local');
      return q;
    },

    subscribe: function (email) {
      if (state.subscribers.indexOf(email) < 0) state.subscribers.unshift(email);
      T5.log('Newsletter signup: ' + email, true);
      state.edited = true; persist(); emit('local');
    },

    reset: function () {
      try { w.localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
      state = fresh();
      emit('reset');
    },

    on: function (fn) {
      subs.push(fn);
      return function () { subs = subs.filter(function (f) { return f !== fn; }); };
    },

    uid: function (p) { return (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },

    /* Video links: returns {kind, src} or null when the link is empty or not recognised. */
    embed: function (url) {
      url = (url || '').trim();
      if (!url) return null;
      var m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
      if (m) return { kind: 'youtube', src: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0' };
      m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
      if (m) return { kind: 'vimeo', src: 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1' };
      if (/^https?:\/\/.+\.(mp4|webm|mov)(\?.*)?$/i.test(url)) return { kind: 'file', src: url };
      return null;
    },

    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
    },

    /* Accepts a timestamp, 'YYYY-MM-DD', or any other string (a bare year is returned as it is). */
    date: function (v, long) {
      if (typeof v === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
      var t = typeof v === 'number' ? new Date(v) : new Date(v + 'T12:00:00');
      return t.toLocaleDateString('en-US', long ? { year: 'numeric', month: 'long', day: 'numeric' } : { year: 'numeric', month: 'short', day: 'numeric' });
    },

    ago: function (ts) {
      var s = Math.max(0, Date.now() - ts), m = Math.round(s / 6e4);
      if (m < 1) return 'just now';
      if (m < 60) return m + ' min ago';
      var h = Math.round(m / 60);
      if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
      var dd = Math.round(h / 24);
      return dd + (dd === 1 ? ' day ago' : ' days ago');
    }
  };

  // A change made in another tab, or in the dashboard around a preview frame, lands here.
  w.addEventListener('storage', function (e) {
    if (e.key !== KEY && e.key !== null) return;
    state = load();
    emit('remote');
  });

  w.T5 = T5;
})(window, document);
