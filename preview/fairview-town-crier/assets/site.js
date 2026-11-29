(function () {
  var R = window.FTC_ROOT || '';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  var today = $('#today');
  if (today) { var n = new Date(); today.textContent = DAYS[n.getDay()] + ', ' + MONTHS[n.getMonth()] + ' ' + n.getDate() + ', ' + n.getFullYear(); }

  var menu = $('.menu'), links = $('#navlinks');
  if (menu) menu.addEventListener('click', function () { var o = links.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });

  var toast = $('#toast'), tt;
  function say(m) { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 4200); }
  document.querySelectorAll('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); say(f.dataset.demo + ' forms are not connected in this concept preview. Nothing was sent.'); });
  });

  /* ---------- events: snapshot in the page, refreshed from the Crier's own calendar ---------- */
  function pd(s) { var p = s.split(/[- :]/); return new Date(+p[0], p[1] - 1, +p[2], +p[3] || 0, +p[4] || 0); }
  function tm(d) { var h = d.getHours(), m = d.getMinutes(); return ((h % 12) || 12) + (m ? ':' + (m < 10 ? '0' : '') + m : '') + (h < 12 ? ' am' : ' pm'); }
  function evRow(e, big) {
    var d = pd(e.s), bits = [];
    bits.push(DAYS[d.getDay()] + (e.a ? '' : ', ' + tm(d)));
    if (e.v) bits.push(e.v);
    if (e.c) bits.push(e.c);
    return '<li><div class="ev-day"><b>' + MON[d.getMonth()] + '</b><i>' + d.getDate() + '</i></div><div><h3><a href="' + esc(e.u) + '" target="_blank" rel="noopener">' + esc(e.t) + '</a></h3><p>' + esc(bits.join(' | ')) + '</p>' +
      (big && e.d ? '<p class="ev-desc">' + esc(e.d) + '</p>' : '') + '</div></li>';
  }
  function drawEvents(list) {
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var up = list.filter(function (e) { return pd(e.e || e.s) >= now; }), past = list.filter(function (e) { return pd(e.e || e.s) < now; }).reverse();
    var empty = '<li class="ev-empty">No events are listed for the coming weeks yet. New listings appear here as soon as the Crier adds them.</li>';
    var h = $('#ev-home');
    if (h) h.innerHTML = up.length ? up.slice(0, +h.dataset.limit || 6).map(function (e) { return evRow(e); }).join('') : empty;
    var a = $('#ev-all');
    if (a) {
      var out = '', cur = '';
      up.forEach(function (e) { var d = pd(e.s), k = MONTHS[d.getMonth()] + ' ' + d.getFullYear(); if (k !== cur) { cur = k; out += '<li class="ev-month">' + k + '</li>'; } out += evRow(e, true); });
      a.innerHTML = out || empty;
      var p = $('#ev-past'); if (p) { p.innerHTML = past.slice(0, 30).map(function (e) { return evRow(e); }).join(''); p.parentNode.hidden = !past.length; }
    }
  }
  var evData = $('#ev-data');
  if (evData) {
    var snap = []; try { snap = JSON.parse(evData.textContent); } catch (e) {}
    drawEvents(snap);
    var iso = new Date().toISOString().slice(0, 10);
    fetch('https://fairviewtowncrier.com/wp-json/tribe/events/v1/events?per_page=50&start_date=' + iso).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.events || !j.events.length) return;
      var seen = {}, live = j.events.map(function (e) {
        var t = document.createElement('textarea'); var un = function (s) { t.innerHTML = s || ''; return t.value; };
        var v = e.venue && !Array.isArray(e.venue) ? e.venue : {};
        var o = { t: un(e.title), s: e.start_date, e: e.end_date, a: !!e.all_day, v: un(v.venue), c: un(e.cost), u: e.url, d: un(String(e.description || '').replace(/<[^>]+>/g, ' ')).trim().slice(0, 260) };
        seen[o.u] = 1; return o;
      });
      drawEvents(snap.filter(function (e) { return !seen[e.u]; }).concat(live).sort(function (a, b) { return a.s < b.s ? -1 : 1; }));
    }).catch(function () {});
  }

  /* ---------- stories index: section tabs + search ---------- */
  var grid = $('#grid');
  if (grid) {
    var cards = [].slice.call(grid.children), q = $('#q'), tabs = [].slice.call(document.querySelectorAll('.tab')), cur = 'all';
    var apply = function () {
      var term = q.value.trim().toLowerCase(), n = 0;
      cards.forEach(function (c) { var ok = (cur === 'all' || c.dataset.sec === cur) && (!term || c.textContent.toLowerCase().indexOf(term) > -1); c.hidden = !ok; if (ok) n++; });
      $('#count').textContent = n + (n === 1 ? ' story' : ' stories'); $('#none').hidden = n > 0;
    };
    var pick = function (f) { if (!tabs.some(function (t) { return t.dataset.f === f; })) f = 'all'; cur = f; tabs.forEach(function (t) { t.classList.toggle('on', t.dataset.f === f); t.setAttribute('aria-pressed', t.dataset.f === f); }); apply(); };
    tabs.forEach(function (t) { t.addEventListener('click', function () { history.replaceState(null, '', t.dataset.f === 'all' ? location.pathname : '#' + t.dataset.f); pick(t.dataset.f); }); });
    q.addEventListener('input', apply);
    window.addEventListener('hashchange', function () { pick(location.hash.slice(1) || 'all'); });
    pick(location.hash.slice(1) || 'all');
  }

  /* ---------- classified price: $10 for 20 words, 25 cents for each word over ---------- */
  var ad = $('#adtext');
  if (ad) {
    var calc = function () { var w = (ad.value.trim().match(/\S+/g) || []).length, price = 10 + Math.max(0, w - 20) * 0.25; $('#adwords').textContent = w + (w === 1 ? ' word' : ' words'); $('#adprice').textContent = '$' + price.toFixed(2); };
    ad.addEventListener('input', calc); calc();
  }

  /* ---------- stories published from the newsroom demo (this browser only) ---------- */
  var SEC = { community: 'Community', arts: 'Arts', outdoors: 'Outdoors', history: 'History', schools: 'Schools', business: 'Business', living: 'Living', crier: 'From the Crier' };
  var desk = null; try { desk = JSON.parse(localStorage.getItem('ftc_newsroom_v1')); } catch (e) {}
  var live = desk && desk.stories ? desk.stories.filter(function (s) { return s.stage === 'published' && !s.slug; }) : [];
  var who = function (s) { var p = (desk.people || []).filter(function (x) { return x.id === s.writer; })[0]; return p ? p.name : 'Fairview Town Crier'; };
  var fd = function (t) { var d = new Date(t); return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); };
  var slot = $('#fromdesk');
  if (slot && live.length) slot.innerHTML = live.slice(0, 3).map(function (s) {
    return '<article class="deskitem"><p class="kick">' + esc(SEC[s.section] || '') + '</p><h3><a href="' + R + 'desk-story.html?id=' + encodeURIComponent(s.id) + '">' + esc(s.title) + '</a></h3>' +
      (s.dek ? '<p class="dek">' + esc(s.dek) + '</p>' : '') + '<p class="meta"><span class="by">' + esc(who(s)) + '</span><time>' + fd(s.publishedAt || s.updated) + '</time></p></article>';
  }).join('');
  var ds = $('#ds-body');
  if (ds) {
    var id = new URLSearchParams(location.search).get('id'), st = live.filter(function (s) { return s.id === id; })[0];
    if (st) {
      document.title = st.title + ' | The Fairview Town Crier';
      $('#ds-sec').textContent = SEC[st.section] || ''; $('#ds-title').textContent = st.title;
      $('#ds-meta').innerHTML = '<span class="by">' + esc(who(st)) + '</span><time>' + fd(st.publishedAt || st.updated) + '</time>';
      var fig = st.photo && st.photo.data ? '<figure><img src="' + st.photo.data + '" alt=""><figcaption>' + esc([st.photo.caption, st.photo.credit && 'Photo: ' + st.photo.credit].filter(Boolean).join(' ')) + '</figcaption></figure>' : '';
      ds.innerHTML = fig + String(st.body || '').split(/\n\s*\n/).filter(function (p) { return p.trim(); }).map(function (p) { return '<p>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>'; }).join('');
    }
  }
})();
