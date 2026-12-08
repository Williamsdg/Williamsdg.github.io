/* FootballScoop concept: one browser store shared by the public site and the Desk.
 * Everything lives in localStorage, so a story published in the Desk shows on the site
 * in the next tab without a server. Production swaps this file for an API (see NOTES.md). */
(function (w) {
  'use strict';
  var KEY = 'fs:demo:v3';
  var SKEY = 'fs:session:v1';
  var R = w.FS_REAL, D = w.FS_DEMO;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function uid(p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function fresh() {
    var stories = clone(R.stories);
    // Lead story on the real homepage today.
    stories.forEach(function (s) { s.featured = /blake-baker/.test(s.slug); s.premium = false; s.breaking = false; s.views = 0; });
    // Demo: one story flagged premium so the paywall can be shown.
    stories.forEach(function (s) { if (/update-on-eastern-michigans/.test(s.slug)) s.premium = true; });
    var seedViews = [4210, 3880, 5120, 1670, 2440, 9310, 3020, 1880, 4470, 2210, 3960, 2730, 6150, 2600, 1990, 2380];
    stories.forEach(function (s, i) { s.views = seedViews[i] || (8000 - i * 180); });
    return {
      v: 3,
      stories: stories,
      quick: clone(D.quick),
      carousel: R.carousel.map(function (c, i) { c = clone(c); c.id = 'c' + i; c.at = null; return c; }),
      coord: R.coord.map(function (c, i) { c = clone(c); c.id = 'k' + i; c.at = null; return c; }),
      jobs: R.jobs.map(function (j, i) { j = clone(j); j.id = 'j' + i; return j; }),
      openDates: R.openDates.map(function (o, i) { o = clone(o); o.id = 'o' + i; return o; }),
      threads: clone(D.threads),
      posts: clone(D.posts),
      tips: clone(D.tips),
      reports: clone(D.reports),
      pending: clone(D.pending),
      members: clone(D.members),
      saved: [],
      log: []
    };
  }

  var db;
  function load() {
    try { db = JSON.parse(w.localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || db.v !== 3) { db = fresh(); save(true); }
    return db;
  }
  function save(quiet) {
    try { w.localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { if (!quiet && w.FS && FS.toast) FS.toast('Browser storage is full. Remove an uploaded photo and try again.'); return false; }
    return true;
  }

  // Keep tabs in step: publish in the Desk, the site tab redraws.
  var listeners = [];
  w.addEventListener('storage', function (e) {
    if (e.key === KEY) { load(); listeners.forEach(function (f) { f('remote'); }); }
    if (e.key === SKEY) { listeners.forEach(function (f) { f('session'); }); }
  });

  function session() {
    try { return JSON.parse(w.localStorage.getItem(SKEY)); } catch (e) { return null; }
  }
  function signIn(p) { w.localStorage.setItem(SKEY, JSON.stringify(p)); listeners.forEach(function (f) { f('session'); }); }
  function signOut() { w.localStorage.removeItem(SKEY); listeners.forEach(function (f) { f('session'); }); }

  /* ---------- helpers */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function d(iso) { return iso ? new Date(iso) : new Date(); }
  function clock(iso) { var t = d(iso), h = t.getHours(), m = t.getMinutes(); return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm'); }
  function day(iso) { var t = d(iso); return DAY[t.getDay()] + ', ' + MON[t.getMonth()] + ' ' + t.getDate(); }
  function short(iso) { var t = d(iso); return MON[t.getMonth()] + ' ' + t.getDate() + ', ' + t.getFullYear(); }
  function ago(iso) {
    var s = (Date.now() - d(iso).getTime()) / 1000;
    if (s < 0) return 'scheduled ' + short(iso);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
    if (s < 86400 * 7) { var n = Math.floor(s / 86400); return n + (n === 1 ? ' day ago' : ' days ago'); }
    return short(iso);
  }
  function dayKey(iso) { var t = d(iso); return t.getFullYear() + '-' + t.getMonth() + '-' + t.getDate(); }

  function member(id) {
    if (id === 'staff') return { id: 'staff', name: 'FootballScoop staff', handle: 'FootballScoop', title: 'Editor', plan: 'premium', staff: true };
    var m = db.members.find(function (x) { return x.id === id; });
    return m || { id: id, name: 'Former member', handle: 'former', title: '', plan: 'free' };
  }
  function story(slug) { return db.stories.find(function (s) { return s.slug === slug || s.id === slug; }); }
  function live() {
    var now = Date.now();
    return db.stories.filter(function (s) { return s.status === 'published' && d(s.published).getTime() <= now; })
      .sort(function (a, b) { return d(b.published) - d(a.published); });
  }
  function slugify(t) { return String(t).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || uid('story-'); }
  function imgUrl(base, s, small) {
    if (!s || !s.img) return '';
    if (/^data:|^https?:/.test(s.img)) return s.img;
    return base + 'assets/img/' + s.img + (small ? '-sm' : '') + '.webp';
  }
  function feed(id) { return D.feeds.find(function (f) { return f.id === id; }) || { id: id, name: id, short: id }; }
  function log(text) { db.log.unshift({ at: new Date().toISOString(), text: text }); db.log = db.log.slice(0, 40); }

  var STATUS = {
    HIRED: 'hired', FIRED: 'fired', RESIGNED: 'left', RETIRED: 'left', OUT: 'out', SEARCHING: 'open', INTERIM: 'open', PROMOTED: 'hired'
  };

  w.FS = {
    KEY: KEY,
    load: load, save: save, reset: function () { db = fresh(); save(); listeners.forEach(function (f) { f('reset'); }); },
    get db() { return db; },
    on: function (f) { listeners.push(f); },
    session: session, signIn: signIn, signOut: signOut,
    personas: D.personas, feeds: D.feeds, forumCats: D.forumCats, traffic: D.traffic,
    esc: esc, clock: clock, day: day, short: short, ago: ago, dayKey: dayKey, uid: uid, slugify: slugify,
    member: member, story: story, live: live, imgUrl: imgUrl, feed: feed, log: log,
    statusClass: function (s) { return STATUS[String(s).toUpperCase()] || 'out'; },
    LEVELS: ['FBS', 'FCS', 'D-II', 'D-III', 'NAIA', 'JUCO', 'NFL'],
    STATUSES: ['HIRED', 'FIRED', 'RESIGNED', 'RETIRED', 'OUT', 'SEARCHING', 'INTERIM']
  };
  load();
})(window);
