/* Local demo data layer. Everything lives in this browser's localStorage under
 * the namespace set in athlete.config.js. Swap these functions for API calls
 * to move to a real backend; the pages only talk to this object.
 */
(function () {
  var NS = (window.STORE_NS || 'athlete') + ':';
  var LISTS = ['inquiries', 'bookings', 'messages', 'subscribers', 'cartlog'];

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(NS + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(NS + key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function seed(force) {
    if (!force && read('seeded', false)) return;
    var s = window.ATHLETE_SEED || {};
    LISTS.forEach(function (k) { write(k, clone(s[k] || [])); });
    write('seeded', true);
  }

  var Store = {
    ns: NS,
    statuses: ['New Inquiry', 'In Discussion', 'Proposal Sent', 'Agreement Pending', 'Confirmed', 'Completed'],
    bookingStatuses: ['Requested', 'In Review', 'Confirmed', 'Completed', 'Declined'],

    /* Config = defaults from athlete.config.js with saved edits laid over the
       top, one top-level section at a time. */
    config: function () {
      var base = clone(window.ATHLETE_DEFAULT);
      var saved = read('config', {});
      Object.keys(saved).forEach(function (k) { base[k] = saved[k]; });
      return base;
    },
    saveSection: function (section, value) {
      var saved = read('config', {});
      saved[section] = value;
      return write('config', saved);
    },
    hasEdits: function () { return Object.keys(read('config', {})).length > 0; },

    list: function (key) { seed(); return read(key, []); },
    add: function (key, rec) {
      seed();
      var all = read(key, []);
      var prefix = { inquiries: 'JC', bookings: 'BK', messages: 'MS', subscribers: 'NL', cartlog: 'CL' }[key] || 'ID';
      rec.id = prefix + '-' + Math.floor(1000 + Math.random() * 9000) + String(Date.now()).slice(-2);
      rec.ts = new Date().toISOString();
      all.unshift(rec);
      write(key, all);
      return rec;
    },
    update: function (key, id, patch) {
      var all = read(key, []);
      all.forEach(function (r) { if (r.id === id) Object.keys(patch).forEach(function (k) { r[k] = patch[k]; }); });
      write(key, all);
    },
    remove: function (key, id) {
      write(key, read(key, []).filter(function (r) { return r.id !== id; }));
    },

    cart: function () { return read('cart', []); },
    setCart: function (c) { write('cart', c); },

    visits: function () { return (window.ATHLETE_SEED || {}).visits || []; },

    reset: function () {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf(NS) === 0) localStorage.removeItem(k); });
      seed(true);
    }
  };

  seed();
  window.Store = Store;
})();
