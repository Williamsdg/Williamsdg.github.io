/* Sword and Crown — website banner editor (2026-12-20).
 *
 * Elana asked for a place to change the scrolling banner herself. The messages are
 * stored in the Supabase `settings` row with key `banner`:
 *
 *   { items: [{ text, href, words }], saved_at, saved_by }
 *
 * assets/sc.js reads that row on every page and falls back to the messages written
 * into the HTML when the row is missing or the request fails. RLS already lets anyone
 * read `settings` and only people in `public.admins` write it.
 *
 * With no credentials in sc-config.js this runs in preview mode against
 * localStorage, behind a banner that says so, exactly like admin/index.html.
 */
(function () {
  'use strict';

  var CFG = window.SC_CONFIG || {};
  var LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
  var sb = LIVE ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
  var LS_KEY = 'sc-admin-preview-v1';
  var MAX_ITEMS = 8, SOFT_LEN = 90, SPEED = 46;   // SPEED matches the site's marquee
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Pages a message can link to, named the way the site's own menus name them. */
  var PAGES = [
    ['', 'No link'],
    ['boutique.html?c=holiday', 'Holiday items'],
    ['boutique.html?c=gifts', 'Gifts'],
    ['wigs.html', 'Wigs'],
    ['boutique.html', 'Boutique'],
    ['consultation.html', 'Consultations'],
    ['styling.html', 'The Salon'],
    ['head-spa.html', 'Spa Services'],
    ['nano-brows.html', 'Restorative Artistry'],
    ['wig-alterations.html', 'Wig Alterations and Repair'],
    ['wig-maintenance.html', 'Wig Maintenance'],
    ['wig-finder.html', 'The Wig Finder'],
    ['the-daughters-crowned.html', 'The Daughters Crowned'],
    ['girl-dinner.html', 'Girl Dinner tickets'],
    ['about.html', 'About'],
    ['other', 'Another web address']
  ];
  var PAGE_SET = {};
  PAGES.forEach(function (p) { if (p[0] && p[0] !== 'other') PAGE_SET[p[0]] = 1; });

  /* What the website shows today, used only if the database has no banner row yet. */
  var STARTER = [
    { text: 'Merry Christmas! $350 off all wig purchases with code HOLIDAYHAIR', href: '', words: '' },
    { text: '45% off all holiday items, no code needed', href: 'boutique.html?c=holiday', words: 'holiday items' },
    { text: 'Now open · 2142 Tyler Road, Suite 104 · Bluff Park', href: '', words: '' },
    { text: 'Private consultations — book yours', href: 'consultation.html', words: 'book yours' },
    { text: 'Luxury human hair wigs · Expert customization', href: '', words: '' }
  ];

  var items = [], savedSig = '', savedMeta = null, uid = 0, who = '';

  /* ─────────────────────── helpers ─────────────────────── */

  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('up');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('up'); }, 3200);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // The same rule sc.js applies before it renders a link.
  function okHref(h) {
    h = String(h || '').trim();
    return /^https:\/\/[^\s"'<>]+$/i.test(h) ||
      /^[a-z0-9-]+\.html(\?[a-z0-9=&%._-]*)?(#[a-z0-9_-]*)?$/i.test(h);
  }

  function clean(list) {
    return list.map(function (it) {
      return { text: String(it.text || '').trim(), href: String(it.href || '').trim(),
               words: String(it.words || '').trim() };
    }).filter(function (it) { return it.text; });
  }

  function sig(list) { return JSON.stringify(clean(list)); }

  function when(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) + ' at ' +
      d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  /* ─────────────────────── storage ─────────────────────── */

  function load() {
    if (!LIVE) {
      var db = {};
      try { db = JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) {}
      return Promise.resolve((db.settings || {}).banner || null);
    }
    return sb.from('settings').select('value').eq('key', 'banner').maybeSingle()
      .then(function (r) { if (r.error) throw r.error; return r.data ? r.data.value : null; });
  }

  function save(value) {
    if (!LIVE) {
      var db = {};
      try { db = JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) {}
      db.settings = db.settings || {};
      db.settings.banner = value;
      localStorage.setItem(LS_KEY, JSON.stringify(db));
      return Promise.resolve();
    }
    return sb.from('settings')
      .upsert({ key: 'banner', value: value, updated_at: value.saved_at }, { onConflict: 'key' })
      .then(function (r) { if (r.error) throw r.error; });
  }

  /* ─────────────────────── the preview strip ─────────────────────── */

  function msgNode(it) {
    var p = document.createElement('span'), text = it.text, href = it.href;
    p.className = 'bn-msg';
    var link = function (t) { var a = document.createElement('u'); a.textContent = t; return a; };
    if (!href || !okHref(href)) { p.textContent = text; return p; }
    var w = it.words, at = w ? text.toLowerCase().indexOf(w.toLowerCase()) : -1;
    if (at < 0) { p.appendChild(link(text)); return p; }
    if (at) p.appendChild(document.createTextNode(text.slice(0, at)));
    p.appendChild(link(text.slice(at, at + w.length)));
    if (at + w.length < text.length) p.appendChild(document.createTextNode(text.slice(at + w.length)));
    return p;
  }

  var drawTimer;
  function drawPreview() {
    clearTimeout(drawTimer);
    drawTimer = setTimeout(function () {
      var track = $('#bnTrack'), list = clean(items);
      track.innerHTML = '';
      track.style.animation = 'none';
      if (!list.length) {
        var none = document.createElement('span');
        none.className = 'bn-msg bn-empty'; none.textContent = 'No messages yet';
        track.appendChild(none);
        return;
      }
      list.forEach(function (it) { track.appendChild(msgNode(it)); });
      if (reduce) return;
      // Two copies side by side, then slide one copy's width: a seamless loop.
      var one = track.scrollWidth, bar = $('#bnBar').clientWidth;
      var copies = Math.max(2, Math.ceil(bar * 2 / Math.max(one, 1)) + 1);
      for (var c = 1; c < copies; c++) {
        list.forEach(function (it) { track.appendChild(msgNode(it)); });
      }
      track.style.setProperty('--bn-shift', -one + 'px');
      void track.offsetWidth;
      track.style.animation = 'bnScroll ' + (one / SPEED).toFixed(2) + 's linear infinite';
    }, 120);
  }

  /* ─────────────────────── the list ─────────────────────── */

  function pageOptions(sel, href) {
    var known = !href || PAGE_SET[href];
    sel.innerHTML = PAGES.map(function (p) {
      var on = (known && p[0] === href) || (!known && p[0] === 'other');
      return '<option value="' + esc(p[0]) + '"' + (on ? ' selected' : '') + '>' + esc(p[1]) + '</option>';
    }).join('');
  }

  function render() {
    var host = $('#bnList');
    host.innerHTML = '';
    items.forEach(function (it, i) {
      var li = $('#bnRow').content.firstElementChild.cloneNode(true);
      var n = ++uid;
      li.dataset.i = i;
      $('.bn-num', li).textContent = i + 1;
      var labs = $$('.bn-lab', li), ctrls = [$('.bn-text', li), $('.bn-page', li), $('.bn-url', li), $('.bn-words', li)];
      ctrls.forEach(function (c, k) { c.id = 'bn' + n + '_' + k; labs[k].htmlFor = c.id; });
      $('.bn-text', li).value = it.text;
      pageOptions($('.bn-page', li), it.href);
      $('.bn-url', li).value = it.href && !PAGE_SET[it.href] ? it.href : '';
      $('.bn-words', li).value = it.words;
      $('.bn-up', li).disabled = i === 0;
      $('.bn-down', li).disabled = i === items.length - 1;
      $('.bn-up', li).setAttribute('aria-label', 'Move message ' + (i + 1) + ' up');
      $('.bn-down', li).setAttribute('aria-label', 'Move message ' + (i + 1) + ' down');
      $('.bn-del', li).setAttribute('aria-label', 'Remove message ' + (i + 1));
      host.appendChild(li);
      refreshRow(li);
    });
    $('#bnAdd').disabled = items.length >= MAX_ITEMS;
    $('#bnAdd').textContent = items.length >= MAX_ITEMS ? 'Eight messages is the most' : 'Add a message';
    changed();
  }

  /* Read one row back into `items` and update its hints. */
  function refreshRow(li) {
    var i = +li.dataset.i, it = items[i];
    var page = $('.bn-page', li).value;
    it.text = $('.bn-text', li).value;
    it.href = page === 'other' ? $('.bn-url', li).value.trim() : page;
    it.words = $('.bn-words', li).value;
    $('.bn-urlf', li).classList.toggle('hide', page !== 'other');
    $('.bn-wordsf', li).classList.toggle('hide', !page);

    var len = it.text.trim().length, count = $('.bn-count', li);
    count.textContent = len > SOFT_LEN
      ? len + ' characters. Shorter messages are easier to read as they scroll by.'
      : '';
    count.classList.toggle('warn', len > SOFT_LEN);

    var wh = $('.bn-wordhint', li), w = it.words.trim();
    if (!page) wh.textContent = '';
    else if (!w) wh.textContent = 'Leave empty to make the whole message the link.';
    else if (it.text.toLowerCase().indexOf(w.toLowerCase()) < 0) wh.textContent = 'Those words aren’t in the message, so the whole message will be the link.';
    else wh.textContent = '';
    wh.classList.toggle('warn', !!w && it.text.toLowerCase().indexOf(w.toLowerCase()) < 0);

    var url = $('.bn-url', li);
    url.classList.toggle('bad', page === 'other' && !!it.href && !okHref(it.href));
  }

  function changed() {
    var dirty = sig(items) !== savedSig;
    $('#bnDiscard').classList.toggle('hide', !dirty);
    var st = $('#bnStatus');
    if (dirty) { st.textContent = 'You have changes that aren’t on your website yet.'; st.className = 'bn-status warn'; }
    else if (savedMeta && savedMeta.saved_at) {
      st.textContent = 'On your website now. Last updated ' + when(savedMeta.saved_at) +
        (savedMeta.saved_by ? ' by ' + savedMeta.saved_by : '') + '.';
      st.className = 'bn-status';
    } else { st.textContent = ''; st.className = 'bn-status'; }
    drawPreview();
  }

  $('#bnList').addEventListener('input', function (e) {
    var li = e.target.closest('.bn-item'); if (!li) return;
    refreshRow(li); changed();
  });
  $('#bnList').addEventListener('change', function (e) {
    var li = e.target.closest('.bn-item'); if (!li) return;
    refreshRow(li); changed();
    if (e.target.classList.contains('bn-page') && e.target.value === 'other') $('.bn-url', li).focus();
  });

  $('#bnList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var li = b.closest('.bn-item'), i = +li.dataset.i, focusSel = null, focusAt = i;
    if (b.classList.contains('bn-up') && i > 0) {
      items.splice(i - 1, 0, items.splice(i, 1)[0]); focusAt = i - 1; focusSel = focusAt === 0 ? '.bn-down' : '.bn-up';
    } else if (b.classList.contains('bn-down') && i < items.length - 1) {
      items.splice(i + 1, 0, items.splice(i, 1)[0]); focusAt = i + 1; focusSel = focusAt === items.length - 1 ? '.bn-up' : '.bn-down';
    } else if (b.classList.contains('bn-del')) {
      items.splice(i, 1); focusAt = Math.min(i, items.length - 1); focusSel = '.bn-text';
    } else return;
    render();
    var rows = $$('.bn-item');
    if (rows[focusAt] && focusSel) $(focusSel, rows[focusAt]).focus();
    else $('#bnAdd').focus();
  });

  $('#bnAdd').addEventListener('click', function () {
    if (items.length >= MAX_ITEMS) return;
    items.push({ text: '', href: '', words: '' });
    render();
    var rows = $$('.bn-item');
    $('.bn-text', rows[rows.length - 1]).focus();
  });

  $('#bnDiscard').addEventListener('click', function () {
    items = JSON.parse(savedSig || '[]');
    if (!items.length) items = STARTER.map(function (x) { return Object.assign({}, x); });
    render();
    toast('Changes discarded.');
  });

  $('#bnForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var list = clean(items);
    if (!list.length) { toast('Add at least one message first.'); return; }
    var bad = list.filter(function (it) { return it.href && !okHref(it.href); })[0];
    if (bad) {
      toast('A web address needs to start with https://');
      var rows = $$('.bn-item'), at = items.indexOf(items.filter(function (it) { return it.href === bad.href; })[0]);
      if (rows[at]) $('.bn-url', rows[at]).focus();
      return;
    }
    var value = { items: list, saved_at: new Date().toISOString(), saved_by: who };
    var btn = $('#bnSave');
    btn.disabled = true; btn.textContent = 'Updating…';
    save(value).then(function () {
      items = list.map(function (x) { return Object.assign({}, x); });
      savedSig = sig(items); savedMeta = value;
      render();
      toast('Banner updated. It’s on your website now.');
    }).catch(function (err) {
      toast('The banner didn’t update: ' + (err.message || 'try again in a minute.'));
    }).then(function () { btn.disabled = false; btn.textContent = 'Update the banner'; });
  });

  addEventListener('beforeunload', function (e) {
    if (!$('#appView').classList.contains('hide') && sig(items) !== savedSig) { e.preventDefault(); e.returnValue = ''; }
  });

  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawPreview, 150); }, { passive: true });

  /* ─────────────────────── auth ─────────────────────── */

  function showApp(label) {
    who = label || '';
    $('#authView').classList.add('hide');
    $('#appView').classList.remove('hide');
    $('#whoLabel').innerHTML = label ? 'Signed in as <b>' + esc(label) + '</b>' : '';
    load().then(function (v) {
      savedMeta = v && v.items && v.items.length ? v : null;
      items = savedMeta ? clean(v.items) : STARTER.map(function (x) { return Object.assign({}, x); });
      savedSig = sig(items);   // with no row yet, the site is showing the starter set
      render();
    }).catch(function (err) {
      items = STARTER.map(function (x) { return Object.assign({}, x); });
      render();
      toast('Couldn’t load the current banner: ' + (err.message || 'try again in a minute.'));
    });
  }

  function showAuth(msg) {
    $('#appView').classList.add('hide');
    $('#authView').classList.remove('hide');
    $('#authMsg').innerHTML = msg ? '<div class="msg err">' + esc(msg) + '</div>' : '';
  }

  $('#authForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('#email').value.trim(), pw = $('#pw').value;
    if (!email || !pw) { showAuth('Enter your email and password.'); return; }
    if (!LIVE) { sessionStorage.setItem('sc-preview-user', email); showApp(email + ' (preview)'); return; }
    var btn = $('#signInBtn');
    btn.disabled = true; btn.textContent = 'Signing in…';
    sb.auth.signInWithPassword({ email: email, password: pw }).then(function (r) {
      btn.disabled = false; btn.textContent = 'Sign in';
      if (r.error) { showAuth(r.error.message); return; }
      return sb.from('admins').select('email').maybeSingle().then(function (a) {
        if (!a.data) {
          return sb.auth.signOut().then(function () {
            showAuth('That account exists but doesn’t have access to change the website yet.');
          });
        }
        showApp(r.data.user.email);
      });
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = 'Sign in';
      showAuth(err.message || 'Couldn’t sign in.');
    });
  });

  $('#signOut').addEventListener('click', function () {
    if (sig(items) !== savedSig && !confirm('Sign out without updating the banner? Your changes will be lost.')) return;
    savedSig = sig(items);   // no second warning from beforeunload
    if (!LIVE) { sessionStorage.removeItem('sc-preview-user'); showAuth(''); return; }
    sb.auth.signOut().then(function () { showAuth(''); });
  });

  /* ─────────────────────── boot ─────────────────────── */

  if (!LIVE) {
    $('#pmode').classList.remove('hide');
    var pv = sessionStorage.getItem('sc-preview-user');
    if (pv) showApp(pv + ' (preview)'); else showAuth('');
  } else {
    sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) { showAuth(''); return; }
      sb.from('admins').select('email').maybeSingle().then(function (a) {
        if (a.data) showApp(s.user.email);
        else sb.auth.signOut().then(function () { showAuth(''); });
      });
    });
  }
})();
