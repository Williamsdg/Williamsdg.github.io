/* Design YOUR Perfect Day: planner logic. Demonstration only: nothing is sent anywhere. */
(function () {
  var A = window.AYP, Art = window.AYPArt, Store = window.AYPStore, root = document.getElementById('planner'); if (!root || !A) return;
  var $ = function (s, r) { return (r || root).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var esc = Store.esc, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SKEY = 'ayp-plan-v1', LAST = 7;
  var def = { step: 1, party: '', adults: 2, kids: 0, ages: [], occasion: '', pace: '', interests: [], duration: '', customHours: 5, date: '', start: 540, pickup: '', hub: '', ship: '', arrive: '', aboard: '', hotel: '', address: '', walking: '', dietary: '', access: '', tour: '', must: [], ids: null, removed: [], dwell: {}, transport: false, name: '', email: '', phone: '', contact: 'Email', requests: '' };
  var S = JSON.parse(JSON.stringify(def));
  try { var saved = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); if (saved) for (var k in saved) S[k] = saved[k]; } catch (e) {}

  /* ----- entry points: ?tour= ?pace= ?interests= ?stops= ?p=(shared day) ----- */
  var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[a[0]] = decodeURIComponent((a[1] || '').replace(/\+/g, ' ')); });
  var sharedView = false;
  if (q.p) { try { var sh = JSON.parse(decodeURIComponent(escape(atob(q.p.replace(/-/g, '+').replace(/_/g, '/'))))); S = JSON.parse(JSON.stringify(def)); for (var k2 in sh) S[k2] = sh[k2]; S.step = 6; sharedView = true; } catch (e) {} }
  else if (q.tour || q.pace || q.interests || q.stops) {
    var fresh = JSON.parse(JSON.stringify(def));
    if (q.tour && A.byId(A.TOURS, q.tour)) { fresh.tour = q.tour; var T = A.byId(A.TOURS, q.tour); fresh.interests = T.interests.filter(function (i) { return A.byId(A.INTERESTS, i); }); if (T.stops.length) { fresh.duration = q.pace === 'adventurous' ? 'full' : 'half'; } }
    if (q.pace && A.PACES[q.pace]) fresh.pace = q.pace;
    if (q.interests) q.interests.split(',').forEach(function (i) { if (A.byId(A.INTERESTS, i) && fresh.interests.indexOf(i) < 0) fresh.interests.push(i); });
    if (q.stops) fresh.must = q.stops.split(',').filter(function (i) { return A.stop(i); });
    S = fresh;
  }
  var TOUR = S.tour ? A.byId(A.TOURS, S.tour) : null;

  var chart = new window.AYPChart(document.getElementById('pl-side'), { dimOthers: true, onSelect: function (id) { var s = A.stop(id); if (!s) return; var inDay = current().ids.indexOf(id) > -1; window.aypDialog(s.name, window.aypStopCard(s, inDay).replace('<h3>' + s.name + '</h3>', '')); var d = document.getElementById('ayp-dialog'); d.querySelector('[data-add]').onclick = function () { if (inDay) removeStop(id); else addStop(id); d.classList.remove('open'); }; } });

  function persist() { try { sessionStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
  function hubId() { if (S.pickup === 'cruise') return 'port'; return S.hub || (S.pickup ? A.byId(A.PICKUPS, S.pickup).hub : 'port'); }
  function avail() { return S.duration === 'custom' ? S.customHours * 60 : (A.DURATIONS[S.duration || 'half'].min); }
  function state() { return { pace: S.pace || 'balanced', duration: S.duration || 'half', customHours: S.customHours, interests: S.interests, hub: hubId(), tour: S.tour, must: S.must, removed: S.removed, kids: S.kids }; }
  /* the day as it stands: auto-suggested until the guest edits it by hand */
  function current() {
    var st = state(), sug = A.suggest(st), ids = S.ids ? S.ids.filter(function (i) { return A.stop(i); }) : sug.ids;
    var sch = A.schedule(ids, { pace: st.pace, hub: st.hub, start: +S.start, dwell: S.dwell });
    var pool = A.STOPS.map(function (s) { return s.id; }).filter(function (i) { return ids.indexOf(i) < 0; });
    var ranked = sug.pool.filter(function (i) { return ids.indexOf(i) < 0; }).concat(S.ids ? sug.ids.filter(function (i) { return ids.indexOf(i) < 0; }) : []);
    pool.sort(function (a, b) { var ia = ranked.indexOf(a), ib = ranked.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    return { ids: ids, sch: sch, pool: pool, notes: S.ids ? [] : sug.notes, avail: sug.avail, st: st, name: A.nameDay(st, ids) };
  }
  function limits(c) { // impossible-schedule checks
    var out = [], hm = function (v) { var a = (v || '').split(':'); return a.length === 2 ? (+a[0]) * 60 + (+a[1]) : null; };
    if (c.sch.total > c.avail + 15) out.push({ t: 'This day runs about ' + A.fmtDur(c.sch.total) + ', longer than the ' + A.fmtDur(c.avail) + ' you have.', fix: 'trim' });
    if (S.pickup === 'cruise') {
      var ar = hm(S.arrive), ab = hm(S.aboard);
      if (ar != null && +S.start < ar + 30) out.push({ t: 'Your start time is before you can comfortably be off the ship (' + A.fmtClock(ar) + ' arrival). We suggest starting from ' + A.fmtClock(ar + 45) + '.', fix: 'start', v: Math.ceil((ar + 45) / 30) * 30 });
      if (ab != null && c.sch.end > ab - 60) out.push({ t: 'This day would return you at about ' + A.fmtClock(c.sch.end) + ', inside the one-hour buffer before all aboard (' + A.fmtClock(ab) + ').', fix: 'trim', until: ab - 60 });
      if (ar != null && ab != null && ab - ar < 180) out.push({ t: 'Your time in port is very short. Anthea will advise what is realistic.' });
    }
    return out;
  }

  /* ----- generic bindings ----- */
  function setChoice(key, v) {
    S[key] = v;
    if (key === 'party') { var p = A.byId(A.PARTY, v); S.adults = p.adults; S.kids = p.kids; }
    if (key === 'pickup') { S.hub = v === 'cruise' ? 'port' : (S.hub && S.hub !== 'port' ? S.hub : A.byId(A.PICKUPS, v).hub); }
    if (key === 'pace' || key === 'duration') { if (!S.ids) S.removed = []; S.dwell = {}; }
    sync();
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-set]'); if (b) { setChoice(b.getAttribute('data-set'), b.getAttribute('data-v')); return; }
    var m = e.target.closest('[data-multi] button'); if (m) { var key = m.parentNode.getAttribute('data-multi'), v = m.getAttribute('data-v'), arr = S[key], i = arr.indexOf(v); if (i > -1) arr.splice(i, 1); else arr.push(v); if (key === 'interests' && !S.ids) S.removed = []; sync(); return; }
    var st = e.target.closest('[data-step]'); if (st) { var id = st.getAttribute('data-for'), o = document.getElementById(id), nv = Math.max(+o.getAttribute('data-min'), Math.min(+o.getAttribute('data-max'), (+S[id]) + (+st.getAttribute('data-step')))); S[id] = nv; sync(); return; }
  });
  root.addEventListener('input', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-bind'); if (!k) return; S[k] = k === 'start' ? +e.target.value : e.target.value; if (e.target.tagName === 'SELECT' || e.target.type === 'date' || e.target.type === 'time') sync(e.target); else { persist(); if (S.step === 7) drawSummary(); } });

  /* ----- itinerary edits ----- */
  function pin() { if (!S.ids) S.ids = current().ids.slice(); }
  function removeStop(id) { pin(); S.ids = S.ids.filter(function (i) { return i !== id; }); if (S.removed.indexOf(id) < 0) S.removed.push(id); sync(); }
  function addStop(id) { pin(); if (S.ids.indexOf(id) < 0) { S.ids.push(id); S.ids = A.orderStops(S.ids, A.byId(A.HUBS, hubId())); } S.removed = S.removed.filter(function (i) { return i !== id; }); sync(); window.aypToast(A.stop(id).short + ' added. The route has been redrawn.'); }
  function moveStop(id, dir) { pin(); var i = S.ids.indexOf(id), j = i + dir; if (j < 0 || j >= S.ids.length) return; S.ids.splice(j, 0, S.ids.splice(i, 1)[0]); sync(); var b = $('.tl li[data-id="' + id + '"] [data-mv="' + dir + '"]'); b && b.focus(); }
  function trim(until) { pin(); var guard = 0; while (guard++ < 8 && S.ids.length > 1) { var c = current(); if (c.sch.total <= c.avail + 15 && (until == null || c.sch.end <= until)) break; var cand = S.ids.filter(function (i) { return S.must.indexOf(i) < 0 && !A.stop(i).lunch; }); var drop = cand[cand.length - 1] || S.ids[S.ids.length - 1]; S.ids = S.ids.filter(function (i) { return i !== drop; }); } sync(); window.aypToast('Trimmed to fit your time.'); }

  /* ----- rendering ----- */
  function sync(skipEl) {
    persist();
    // choices
    $$('[data-set]').forEach(function (b) { b.setAttribute('aria-checked', String(S[b.getAttribute('data-set')]) === b.getAttribute('data-v')); });
    $$('[data-multi]').forEach(function (g) { var arr = S[g.getAttribute('data-multi')]; $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', arr.indexOf(b.getAttribute('data-v')) > -1); }); });
    ['adults', 'kids', 'customHours'].forEach(function (id) { var o = document.getElementById(id); if (o) o.textContent = S[id]; });
    $$('[data-bind]').forEach(function (i) { if (i === skipEl || i === document.activeElement) return; var v = S[i.getAttribute('data-bind')]; if (v != null && String(i.value) !== String(v)) i.value = v; });
    var gh = $('#group-hint'), total = S.adults + S.kids; gh.hidden = total <= A.BIZ.groupMax; gh.textContent = 'A group of ' + total + ': Anthea’s published tours are for 1 to ' + A.BIZ.groupMax + ' guests, with a larger vehicle available on request. She will confirm how best to host you.';
    $('#custom-row').hidden = S.duration !== 'custom';
    $$('.cond').forEach(function (c) { c.hidden = c.getAttribute('data-when').split(' ').indexOf(S.pickup) < 0; });
    var d = document.getElementById('date'); if (d) d.min = Store.today(); var d2 = document.getElementById('arriveDate'); if (d2) d2.min = Store.today();
    // pace explanation
    var pe = $('.pace-explain'); if (pe) { var P = A.PACES[S.pace]; pe.innerHTML = P ? '<div><b>' + P.stops.half + ' stops</b><span>suggested for a half day (' + P.stops.full + ' for a full day)</span></div><div><b>' + P.walkLabel.split(':')[0] + '</b><span>' + P.walkLabel.split(': ')[1] + '</span></div><div><b>' + P.breath + '</b><span>You can still change every stop later</span></div>' : ''; }
    drawSide(); drawProgress(); if (S.step === 6) drawDay(); if (S.step === 7) drawSummary();
  }
  function ready(n) { return n === 1 ? !!S.party : n === 2 ? !!S.pace : n === 3 ? true : n === 4 ? !!S.duration : n === 5 ? !!S.pickup : true; }
  function drawProgress() {
    var lis = $$('#pl-progress li', document), maxOk = 1; for (var n = 1; n <= LAST; n++) { if (ready(n)) maxOk = n + 1; else break; }
    lis.forEach(function (li, i) { var n = i + 1; li.classList.toggle('cur', n === S.step); li.classList.toggle('done', n < S.step); var b = li.querySelector('button'); b.disabled = S.step > LAST || n > Math.min(maxOk, LAST); if (n === S.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    document.querySelector('.pl-bar b').style.width = (Math.min(S.step, LAST) / LAST * 100) + '%';
    var next = document.getElementById('next'), back = document.getElementById('back');
    back.hidden = S.step === 1 || S.step > LAST; next.hidden = S.step >= LAST;
    next.textContent = S.step === 5 ? 'See my day' : S.step === 6 ? 'Continue to send' : 'Continue';
    next.disabled = !ready(S.step); next.style.opacity = next.disabled ? 0.45 : 1;
    document.querySelector('.pl-nav').hidden = S.step > LAST;
  }
  function drawSide() {
    var prev = document.getElementById('preview'), c = current(), started = S.pace || S.interests.length || S.tour || S.must.length;
    if (!started) { chart.set([], null); chart.view('island'); prev.innerHTML = '<p class="empty">Your island day will appear here as you answer. Tap any marker to meet a place.</p>'; document.getElementById('peek-s').textContent = 'Answer a few questions to begin'; document.getElementById('peek-t').textContent = 'Your day so far'; return; }
    chart.set(c.ids, hubId()); chart.fit();
    var P = A.PACES[c.st.pace];
    prev.innerHTML = '<h3>' + esc(c.name) + '</h3><div class="pm"><span><b>' + c.ids.length + '</b> stops</span><span><b>About ' + A.fmtDur(c.sch.total) + '</b></span><span>' + P.walkLabel.split(':')[0] + ' walking</span></div><ol>' + c.sch.rows.map(function (r, i) { return '<li style="animation-delay:' + i * 50 + 'ms">' + esc(r.stop.short) + '<span>' + r.dwell + ' min</span></li>'; }).join('') + '</ol>';
    document.getElementById('peek-t').textContent = c.name; document.getElementById('peek-s').textContent = c.ids.length + ' stops · about ' + A.fmtDur(c.sch.total) + ' · tap to see the map';
  }
  function whoLine() { var p = A.byId(A.PARTY, S.party); return (p ? p.label + ': ' : '') + S.adults + ' adult' + (S.adults > 1 ? 's' : '') + (S.kids ? ', ' + S.kids + ' child' + (S.kids > 1 ? 'ren' : '') : ''); }
  function pickupLine() {
    if (S.pickup === 'cruise') return 'Cruise ship' + (S.ship ? ': ' + S.ship : '') + (S.arrive ? ', in port ' + Store.fmtTime(S.arrive) : '') + (S.aboard ? ', all aboard ' + Store.fmtTime(S.aboard) : '');
    if (S.pickup === 'hotel') return 'Hotel or resort' + (S.hotel ? ': ' + S.hotel : '') + ' (' + (A.byId(A.HUBS, hubId()) || {}).name + ')';
    var p = A.byId(A.PICKUPS, S.pickup); return p ? p.label + (S.address ? ': ' + S.address : '') : 'To be arranged';
  }
  function drawDay() {
    var c = current(), el = document.getElementById('day'), P = A.PACES[c.st.pace], lim = limits(c), hub = A.byId(A.HUBS, hubId());
    var fees = c.ids.map(A.stop).filter(function (s) { return /\$|Admission applies|Ask/.test(s.fee); });
    var h = '';
    if (sharedView) h += '<p class="demo-note" style="margin-bottom:18px">You are viewing a shared day. Change anything you like, then send it to Anthea.</p>';
    h += '<div class="day-head"><div class="day-name"><small>' + (S.ids ? 'Your edited itinerary' : 'Suggested for you') + (TOUR ? ' · based on the ' + esc(TOUR.name) : '') + '</small>' + esc(c.name) + '</div>' + (S.ids ? '<button type="button" class="tlink" data-act="reset" style="background:none;border:0;border-bottom:1px solid;cursor:pointer">Back to the suggestion</button>' : '') + '</div>';
    h += '<div class="day-tags"><span>' + esc(whoLine()) + '</span>' + (S.occasion ? '<span>' + esc(S.occasion) + '</span>' : '') + (S.date ? '<span>' + Store.fmtDate(S.date) + '</span>' : '') + c.st.interests.map(function (i) { return '<span>' + A.byId(A.INTERESTS, i).label + '</span>'; }).join('') + '</div>';
    h += '<div class="day-ctrl"><div><span class="label">Pace</span><div class="seg" role="group" aria-label="Change pace">' + Object.keys(A.PACES).map(function (p) { return '<button type="button" data-set="pace" data-v="' + p + '" aria-pressed="' + (c.st.pace === p) + '">' + A.PACES[p].label + '</button>'; }).join('') + '</div></div><div><span class="label">Time</span><div class="seg" role="group" aria-label="Adjust duration">' + ['few', 'half', 'full'].map(function (d) { return '<button type="button" data-set="duration" data-v="' + d + '" aria-pressed="' + (c.st.duration === d) + '">' + A.DURATIONS[d].label + '</button>'; }).join('') + '</div></div></div>';
    h += '<dl class="day-stats"><div><dt>Stops</dt><dd>' + c.ids.length + '</dd></div><div><dt>Estimated total</dt><dd>' + A.fmtDur(c.sch.total) + '</dd></div><div><dt>Walking</dt><dd>' + P.walkLabel.split(':')[0] + '</dd></div><div><dt>Back by about</dt><dd>' + A.fmtClock(c.sch.end) + '</dd></div></dl>';
    lim.forEach(function (w) { h += '<div class="warn" role="alert"><span>' + w.t + '</span>' + (w.fix === 'trim' ? '<button type="button" class="btn navy plain" data-act="trim" data-until="' + (w.until || '') + '">Trim to fit</button>' : w.fix === 'start' ? '<button type="button" class="btn navy plain" data-act="start" data-v="' + w.v + '">Start at ' + A.fmtClock(w.v) + '</button>' : '') + '</div>'; });
    c.notes.forEach(function (n) { h += '<p class="pl-hint" style="margin-bottom:12px">' + esc(n) + '</p>'; });
    h += '<ol class="tl"><li class="fixed"><div class="t">' + A.fmtClock(c.sch.start) + '</div><div class="n">Private pickup<small>' + esc(pickupLine()) + '</small></div></li>';
    c.sch.rows.forEach(function (r, i) {
      h += '<li draggable="true" data-id="' + r.id + '" style="animation-delay:' + i * 45 + 'ms"><div class="t">' + A.fmtClock(r.arrive) + '<small>' + r.drive + ' min drive</small></div><div class="n">' + esc(r.stop.name) + '<small>' + r.stop.kind + ' · about ' + r.dwell + ' min · ' + esc(r.stop.fee) + '</small></div><div class="a"><span class="grip" aria-hidden="true" title="Drag to reorder">⋮⋮</span><button type="button" data-mv="-1" aria-label="Move ' + esc(r.stop.short) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-mv="1" aria-label="Move ' + esc(r.stop.short) + ' later"' + (i === c.sch.rows.length - 1 ? ' disabled' : '') + '>↓</button><button type="button" class="rm" data-rm aria-label="Remove ' + esc(r.stop.short) + '">×</button></div></li>';
    });
    h += '<li class="fixed"><div class="t">' + A.fmtClock(c.sch.end) + '<small>' + c.sch.back + ' min drive</small></div><div class="n">Return journey<small>Back to ' + esc(hub.name) + '</small></div></li></ol>';
    h += '<div class="addbox"><h4>Add a suggested stop</h4><div class="chips">' + c.pool.slice(0, 8).map(function (i) { return '<button type="button" class="chip" data-addstop="' + i + '">+ ' + esc(A.stop(i).short) + '</button>'; }).join('') + '</div></div>';
    h += '<label class="check"><input type="checkbox" id="tr-int"' + (S.transport ? ' checked' : '') + '><span>I am also interested in private transportation, such as an airport or cruise port transfer. <em class="opt-l" style="margin:0">A proposed future service</em></span></label>';
    h += '<div class="day-actions"><button type="button" class="btn line plain sm" data-act="print">Print itinerary</button><button type="button" class="btn line plain sm" data-act="pdf">Download PDF</button><button type="button" class="btn line plain sm" data-act="share">Share this day</button></div>';
    h += '<div class="day-fees"><b>Important admission information.</b> Admission fees are not included and are paid at each site.' + (fees.length ? '<ul>' + fees.map(function (s) { return '<li>' + esc(s.name) + ': ' + esc(s.fee) + '</li>'; }).join('') + '</ul>' : ' None of the stops in this day charges admission.') + '<p style="margin-top:10px">This itinerary is a suggestion, subject to Anthea’s confirmation. Times are estimates, availability is not guaranteed, and no price is shown until she replies with a personal quote.</p></div>';
    el.innerHTML = h;
  }
  document.getElementById('day').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-id]'), id = li && li.getAttribute('data-id');
    if (e.target.closest('[data-rm]')) return removeStop(id);
    var mv = e.target.closest('[data-mv]'); if (mv) return moveStop(id, +mv.getAttribute('data-mv'));
    var ad = e.target.closest('[data-addstop]'); if (ad) return addStop(ad.getAttribute('data-addstop'));
    var act = e.target.closest('[data-act]'); if (!act) return; var a = act.getAttribute('data-act');
    if (a === 'reset') { S.ids = null; S.removed = []; S.dwell = {}; sync(); }
    if (a === 'trim') trim(act.getAttribute('data-until') ? +act.getAttribute('data-until') : null);
    if (a === 'start') { S.start = +act.getAttribute('data-v'); sync(); }
    if (a === 'print') { fillPrint(); window.print(); }
    if (a === 'pdf') makePdf(act);
    if (a === 'share') share();
  });
  document.getElementById('day').addEventListener('change', function (e) { if (e.target.id === 'tr-int') { S.transport = e.target.checked; persist(); } });
  /* drag to reorder (pointer devices); the arrow buttons do the same job everywhere */
  (function () { var day = document.getElementById('day'), drag = null;
    day.addEventListener('dragstart', function (e) { var li = e.target.closest('li[data-id]'); if (!li) return; drag = li.getAttribute('data-id'); li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', drag); } catch (x) {} });
    day.addEventListener('dragover', function (e) { var li = e.target.closest('li[data-id]'); if (!drag || !li) return; e.preventDefault(); $$('.tl li.over').forEach(function (n) { n.classList.remove('over'); }); li.classList.add('over'); });
    day.addEventListener('drop', function (e) { var li = e.target.closest('li[data-id]'); if (!drag || !li) return; e.preventDefault(); var to = li.getAttribute('data-id'); if (to !== drag) { pin(); var i = S.ids.indexOf(drag); S.ids.splice(i, 1); S.ids.splice(S.ids.indexOf(to), 0, drag); } drag = null; sync(); });
    day.addEventListener('dragend', function () { drag = null; $$('.tl li').forEach(function (n) { n.classList.remove('dragging', 'over'); }); });
  })();

  function summaryRows() {
    var c = current(), P = A.PACES[c.st.pace];
    return [['Guest', S.name || 'Your name'], ['Contact', [S.email, S.phone].filter(Boolean).join(' · ') + ' (prefers ' + S.contact + ')'], ['Group', whoLine() + (S.ages.length ? ' · ages: ' + S.ages.join(', ') : '')], ['Occasion', S.occasion], ['Preferred date', S.date ? Store.fmtDate(S.date, 'long') : 'Flexible'], ['Pace', P.label + ': ' + P.walkLabel.toLowerCase()], ['Interests', c.st.interests.map(function (i) { return A.byId(A.INTERESTS, i).label; }).join(', ') || 'Open to suggestions'], ['Time available', (S.duration === 'custom' ? S.customHours + ' hours' : A.DURATIONS[c.st.duration].label) + ', starting ' + A.fmtClock(+S.start)], ['Pickup', pickupLine()], ['Suggested stops', c.sch.rows.map(function (r, i) { return (i + 1) + '. ' + r.stop.short + ' (' + r.dwell + ' min)'; }).join('  ')], ['Estimated total', A.fmtDur(c.sch.total) + ', back about ' + A.fmtClock(c.sch.end)], ['Walking', S.walking], ['Dietary', S.dietary], ['Accessibility', S.access], ['Transportation', S.transport ? 'Interested in private transportation' : ''], ['Additional requests', S.requests]].filter(function (r) { return r[1]; });
  }
  function drawSummary() { var c = current(); document.getElementById('summary').innerHTML = '<dl><div class="sum-h">' + esc(c.name) + '</div>' + summaryRows().map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>'; }

  /* ----- print / PDF / share ----- */
  function fillPrint() {
    var c = current(), svg = chart.svg.cloneNode(true); svg.removeAttribute('id'); svg.setAttribute('viewBox', '0 0 1200 561'); var t = svg.querySelector('[id$=travel]'); if (t) t.innerHTML = '';
    document.getElementById('print-sheet').innerHTML = '<div class="ph"><span>At YOUR Pace Private Tours · Nassau, The Bahamas</span><span>Suggested itinerary</span></div><h1>' + esc(c.name) + '</h1><p>' + esc(whoLine()) + (S.date ? ' · ' + Store.fmtDate(S.date, 'long') : '') + ' · ' + A.PACES[c.st.pace].label + ' pace · about ' + A.fmtDur(c.sch.total) + '</p>' + svg.outerHTML + '<table><thead><tr><th>Time</th><th>Stop</th><th>About</th><th>Admission</th></tr></thead><tbody><tr><td>' + A.fmtClock(c.sch.start) + '</td><td>Private pickup: ' + esc(pickupLine()) + '</td><td></td><td></td></tr>' + c.sch.rows.map(function (r) { return '<tr><td>' + A.fmtClock(r.arrive) + '</td><td><b>' + esc(r.stop.name) + '</b><br>' + esc(r.stop.kind) + '</td><td>' + r.dwell + ' min</td><td>' + esc(r.stop.fee) + '</td></tr>'; }).join('') + '<tr><td>' + A.fmtClock(c.sch.end) + '</td><td>Return journey</td><td></td><td></td></tr></tbody></table><p class="pf">This itinerary is a suggestion, subject to Anthea’s confirmation. Times are estimates. Admission fees are not included. ' + A.BIZ.phone + ' · ' + A.BIZ.email + '</p>';
  }
  function loadScript(src) { return new Promise(function (ok, no) { if (window.jspdf) return ok(); var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function mapImage() { // rasterise the chart for the PDF; resolves null if the browser refuses
    return new Promise(function (ok) { try {
      var svg = chart.svg.cloneNode(true); svg.setAttribute('viewBox', '0 0 1200 561'); svg.setAttribute('width', 1200); svg.setAttribute('height', 561); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); var t = svg.querySelector('[id$=travel]'); if (t) t.innerHTML = '';
      Array.prototype.forEach.call(svg.querySelectorAll('.pin-art'), function (n) { n.setAttribute('opacity', n.parentNode.classList.contains('on') ? 1 : 0); });
      Array.prototype.forEach.call(svg.querySelectorAll('.pin.on .pin-drop'), function (n) { n.setAttribute('fill', '#EF806C'); });
      Array.prototype.forEach.call(svg.querySelectorAll('.pin.dim'), function (n) { n.setAttribute('opacity', .45); });
      Array.prototype.forEach.call(svg.querySelectorAll('.route-under'), function (n) { n.setAttribute('stroke', '#FAF7EF'); n.setAttribute('stroke-width', 6); n.setAttribute('fill', 'none'); n.removeAttribute('style'); });
      Array.prototype.forEach.call(svg.querySelectorAll('.route-line'), function (n) { n.setAttribute('stroke', '#EF806C'); n.setAttribute('stroke-width', 2.6); n.setAttribute('stroke-dasharray', '1 8'); n.setAttribute('stroke-linecap', 'round'); n.setAttribute('fill', 'none'); n.removeAttribute('style'); });
      var img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      img.onload = function () { try { var cv = document.createElement('canvas'); cv.width = 1500; cv.height = 701; cv.getContext('2d').drawImage(img, 0, 0, 1500, 701); ok(cv.toDataURL('image/jpeg', 0.86)); } catch (e) { ok(null); } };
      img.onerror = function () { ok(null); }; img.src = url; setTimeout(function () { ok(null); }, 4000);
    } catch (e) { ok(null); } });
  }
  function makePdf(btn) {
    var c = current(), label = btn.textContent; btn.textContent = 'Preparing…'; btn.disabled = true;
    Promise.all([loadScript('assets/jspdf.umd.min.js'), mapImage()]).then(function (res) {
      var doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }), W = 612, M = 48, y = 0, navy = [8, 45, 59], gold = [128, 96, 42], mute = [77, 102, 112];
      doc.setFillColor(8, 45, 59); doc.rect(0, 0, W, 92, 'F'); doc.setFillColor(201, 166, 107); doc.rect(0, 92, W, 3, 'F');
      doc.setTextColor(250, 247, 239); doc.setFont('times', 'normal'); doc.setFontSize(22); doc.text('At YOUR Pace Private Tours', M, 46);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(201, 166, 107); doc.text('NASSAU, NEW PROVIDENCE, THE BAHAMAS', M, 64, { charSpace: 1.6 }); doc.text('SUGGESTED ITINERARY', W - M, 64, { align: 'right', charSpace: 1.6 });
      y = 136; doc.setTextColor.apply(doc, navy); doc.setFont('times', 'normal'); doc.setFontSize(27); doc.text(c.name.replace(/’/g, "'"), M, y);
      y += 20; doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor.apply(doc, mute);
      doc.text([whoLine(), S.date ? Store.fmtDate(S.date, 'long') : 'Date to be confirmed', A.PACES[c.st.pace].label + ' pace', 'About ' + A.fmtDur(c.sch.total)].join('   |   '), M, y);
      y += 16; if (res[1]) { var ih = (W - 2 * M) * 561 / 1200; doc.addImage(res[1], 'JPEG', M, y, W - 2 * M, ih); doc.setDrawColor.apply(doc, navy); doc.setLineWidth(.8); doc.rect(M, y, W - 2 * M, ih); y += ih + 22; } else y += 10;
      var row = function (time, title, sub, right) { if (y > 700) { doc.addPage(); y = 60; } doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(10, 110, 106); doc.text(time, M, y); doc.setFont('times', 'normal'); doc.setFontSize(14.5); doc.setTextColor.apply(doc, navy); doc.text(title, M + 70, y); if (right) { doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, mute); doc.text(right, W - M, y, { align: 'right' }); } if (sub) { doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, mute); var lines = doc.splitTextToSize(sub, W - 2 * M - 70); doc.text(lines, M + 70, y + 13); y += 13 * lines.length; } y += 10; doc.setDrawColor(210, 205, 190); doc.setLineWidth(.5); doc.line(M, y, W - M, y); y += 17; };
      row(A.fmtClock(c.sch.start), 'Private pickup', pickupLine(), '');
      c.sch.rows.forEach(function (r, i) { row(A.fmtClock(r.arrive), (i + 1) + '.  ' + r.stop.name.replace(/’/g, "'"), r.stop.kind + '. Admission: ' + r.stop.fee, 'about ' + r.dwell + ' min'); });
      row(A.fmtClock(c.sch.end), 'Return journey', 'Back to ' + c.sch.hub.name, '');
      if (y > 660) { doc.addPage(); y = 60; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, gold); doc.text('PLEASE NOTE', M, y, { charSpace: 1.4 }); y += 14;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, mute);
      var note = doc.splitTextToSize('This itinerary is a suggestion, subject to confirmation by Anthea Lewis. Times and drive times are estimates, availability is not guaranteed and no price is implied. Admission fees are not included and are paid at each site. The route shown is an illustration, not navigation.', W - 2 * M); doc.text(note, M, y); y += 13 * note.length + 10;
      doc.setTextColor.apply(doc, navy); doc.text(A.BIZ.phone + '   |   ' + A.BIZ.email, M, y);
      doc.setFontSize(8); doc.setTextColor(150, 150, 150); doc.text('Concept demonstration prepared by Williams Digital', M, 764);
      doc.save('at-your-pace-' + c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.pdf'); window.aypToast('Your itinerary PDF has been downloaded.');
    }).catch(function () { fillPrint(); window.print(); }).then(function () { btn.textContent = label; btn.disabled = false; });
  }
  function share() {
    var c = current(), pack = { party: S.party, adults: S.adults, kids: S.kids, pace: c.st.pace, interests: S.interests, duration: c.st.duration, customHours: S.customHours, start: S.start, pickup: S.pickup, hub: S.hub, tour: S.tour, ids: c.ids };
    var url = location.origin + location.pathname + '?p=' + btoa(unescape(encodeURIComponent(JSON.stringify(pack)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    var done = function () { window.aypToast('Link copied. Anyone with it can open this day.'); };
    if (navigator.share && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent)) navigator.share({ title: c.name + ' | At YOUR Pace Private Tours', text: 'A day in Nassau I am planning', url: url }).catch(function () {});
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.aypDialog('Share this day', '<p>Copy this link:</p><div class="field"><input readonly value="' + url + '" onfocus="this.select()"></div>'); });
    else window.aypDialog('Share this day', '<p>Copy this link:</p><div class="field"><input readonly value="' + url + '" onfocus="this.select()"></div>');
  }

  /* ----- steps ----- */
  function go(n, quiet) {
    S.step = n; $$('.pl-step').forEach(function (p) { p.hidden = +p.getAttribute('data-s') !== n; });
    sync();
    if (!quiet) { var top = document.getElementById('pl-progress').getBoundingClientRect().top + window.scrollY - 70; window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); var h = $('.pl-step:not([hidden]) h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }
  document.getElementById('next').addEventListener('click', function () { if (ready(S.step)) go(Math.min(LAST, S.step + 1)); });
  document.getElementById('back').addEventListener('click', function () { go(Math.max(1, S.step - 1)); });
  $$('#pl-progress [data-goto]', document).forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) go(+b.getAttribute('data-goto')); }); });
  var side = document.getElementById('pl-side'), peek = document.getElementById('peek');
  peek.addEventListener('click', function () { var o = side.classList.toggle('open'); peek.setAttribute('aria-expanded', o); });

  /* ----- send (simulated) ----- */
  document.getElementById('send').addEventListener('submit', function (e) {
    e.preventDefault(); var ok = true;
    [['name', function (v) { return v.trim().length > 1; }, 'Please tell Anthea your name.'], ['email', function (v) { return /^\S+@\S+\.\S+$/.test(v); }, 'Please enter a valid email address.']].forEach(function (r) { var i = document.getElementById(r[0]), f = i.closest('.field'), bad = !r[1](i.value), m = f.querySelector('.msg'); f.classList.toggle('err', bad); if (bad && !m) f.insertAdjacentHTML('beforeend', '<span class="msg">' + r[2] + '</span>'); if (!bad && m) m.remove(); if (bad && ok) { ok = false; i.focus(); } });
    if (!ok) return;
    var c = current(), pk = { type: S.pickup }; if (S.pickup === 'cruise') { pk.ship = S.ship; pk.arrive = S.arrive; pk.aboard = S.aboard; } else if (S.pickup === 'hotel') { pk.hotel = S.hotel; pk.time = ''; } else pk.address = S.address;
    var enq = Store.addEnquiry({ guest: { name: S.name.trim(), email: S.email.trim(), phone: S.phone.trim(), contact: S.contact }, party: { type: S.party, adults: S.adults, kids: S.kids, ages: S.ages.join(', '), occasion: S.occasion }, pace: c.st.pace, interests: c.st.interests.slice(), duration: c.st.duration, customHours: S.customHours, date: S.date, pickup: pk, hub: hubId(), prefs: { walking: S.walking, dietary: S.dietary, access: S.access, requests: S.requests }, transportInterest: !!S.transport, tour: S.tour, itinerary: { name: c.name, ids: c.ids.slice(), start: +S.start, dwell: S.dwell }, demo: true, source: 'planner' });
    var first = S.name.trim().split(' ')[0];
    document.getElementById('done').innerHTML = '<div class="done-card">' + Art.stamp('REQUEST RECEIVED', 'Thank you', 'AT YOUR PACE · NASSAU', { color: '#0A6E6A', rot: 10, size: 104 }) + '<p class="pl-count" style="margin-bottom:0">Request sent</p><h2>Thank you, ' + esc(first) + '.</h2><div class="ref">' + enq.id + '</div><p>Anthea will personally review <b style="color:var(--navy)">' + esc(c.name) + '</b> and reply by ' + esc(S.contact.toLowerCase()) + ' with a confirmed itinerary and a quote. Nothing is booked until you both agree the day.</p><p class="demo-note" style="text-align:left;margin-top:22px">Demonstration: no email was sent. Your sample enquiry was saved in this browser so you can see exactly what Anthea would receive.</p><div class="btns"><a class="btn" href="admin.html#enquiries">See it arrive in the dashboard</a><a class="btn line" href="booking.html?id=' + enq.id + '">Preview what happens next</a><button type="button" class="btn line plain" id="again">Plan another day</button></div></div>';
    try { sessionStorage.removeItem(SKEY); sessionStorage.removeItem('ayp-myday'); } catch (x) {}
    go(8); document.getElementById('again').onclick = function () { S = JSON.parse(JSON.stringify(def)); TOUR = null; sharedView = false; history.replaceState(null, '', location.pathname); go(1); };
  });

  /* ----- start ----- */
  var startAt = sharedView ? 6 : (q.request && TOUR && TOUR.stops.length ? 1 : (S.step > LAST ? 1 : S.step));
  if (!sharedView && (q.tour || q.pace || q.interests || q.stops)) startAt = 1;
  if (TOUR && !sharedView) { var sub = $('.pl-step[data-s="1"] .pl-sub'); if (sub) sub.insertAdjacentHTML('afterend', '<p class="pl-hint" style="margin:-10px 0 22px">Starting from the <b>' + esc(TOUR.name) + '</b>. Answer the questions and make it yours.</p>'); }
  if (S.must.length && !sharedView) { var sub2 = $('.pl-step[data-s="1"] .pl-sub'); if (sub2) sub2.insertAdjacentHTML('afterend', '<p class="pl-hint" style="margin:-10px 0 22px">Your picks from the map are saved: ' + S.must.map(function (i) { return esc(A.stop(i).short); }).join(', ') + '.</p>'); }
  go(startAt, true);
})();
