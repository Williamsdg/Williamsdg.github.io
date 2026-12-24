/* Ward's Tours concept: Build Your Island Adventure.
   Suggests a day from the visitor's answers, lets them edit it, then prepares a message for Ward's Tours.
   It never books or takes payment: every itinerary is confirmed by Ward's Tours. */
(function () {
  var R = window.WTR, A = window.WTA, WT = window.WT, M = WT.map, $ = WT.$, $$ = WT.$$, GEO = window.WT_GEO;
  var KEY = 'wt-plan', q = new URLSearchParams(location.search);
  var st = { time: 'half', count: 2, start: 'hotel', area: 'holetown', aboard: '16:30', buffer: 90, ints: [], pace: 'relaxed', must: [], stops: [] };
  var ready = false;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function dests() { return WT.content.destinations.filter(function (d) { return !d.hidden; }); }
  function startNode() { return st.start === 'cruise' ? 'cruise-port' : st.area; }
  function km(a, b) { if (a === b) return 0; var r = GEO.routes[a + '|' + b] || GEO.routes[b + '|' + a]; if (r) return r.km; var c = WT.content, x = R.byId(c.destinations, a) || c.places[a], y = R.byId(c.destinations, b) || c.places[b]; return x && y ? Math.hypot((x.lat - y.lat) * 111, (x.lon - y.lon) * 108) * 1.4 : 30; }
  function mins(d) { var m = /(\d+)/.exec(d.visit || ''); return m ? +m[1] : 30; }
  function cap() { return ({ half: { relaxed: 2, adventurous: 3 }, full: { relaxed: 4, adventurous: 5 }, custom: { relaxed: 4, adventurous: 6 } })[st.time][st.pace]; }
  var TIME = { half: 'Half day (about 3 to 4 hours)', full: 'Full day (about 5 to 6 hours)', custom: 'Not sure yet' };
  function fmtTime(hm) { var p = hm.split(':'), h = +p[0], m = +p[1]; return ((h + 11) % 12 + 1) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' am' : ' pm'); }
  function backBy() { var p = st.aboard.split(':'), t = +p[0] * 60 + +p[1] - +st.buffer; if (t < 0) t += 1440; return fmtTime(Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60)); }

  /* Choose and order stops. Must-see places always go in; the rest are picked by interest and by how well they sit together. */
  function suggest() {
    var all = dests(), s0 = startNode(), n = cap(), picked = st.must.filter(function (id) { return R.byId(all, id); }).slice();
    var spread = st.time === 'half' ? 1.1 : st.time === 'full' ? .45 : .3;
    while (picked.length < n) {
      var best = null, bs = -1e9;
      all.forEach(function (d) {
        if (picked.indexOf(d.id) >= 0 || d.id === s0) return;
        var match = d.cats.filter(function (c) { return st.ints.indexOf(c) >= 0; }).length;
        var near = picked.length ? Math.min.apply(null, picked.map(function (p) { return km(p, d.id); })) : km(s0, d.id) * .6;
        var sc = match * 12 - near * spread - (st.time === 'half' ? mins(d) * .08 : 0) + (st.ints.length ? 0 : (d.cats.indexOf('Scenic Views') >= 0 ? 6 : 0));
        if (sc > bs) { bs = sc; best = d.id; }
      });
      if (!best) break; picked.push(best);
    }
    // order: nearest neighbour from the starting point
    var out = [], cur = s0, left = picked.slice();
    while (left.length) { left.sort(function (a, b) { return km(cur, a) - km(cur, b); }); cur = left.shift(); out.push(cur); }
    st.stops = out; save(); draw(true);
  }

  function message() {
    var c = WT.content, lines = ['Hello Ward’s Tours, I planned this day on your website and would like to check availability.', '',
      'Time: ' + TIME[st.time], 'Travellers: ' + st.count,
      'Starting from: ' + (st.start === 'cruise' ? 'Cruise terminal. All aboard ' + fmtTime(st.aboard) + ', so back by ' + backBy() : 'Hotel or villa, ' + $('#pl-area').selectedOptions[0].textContent),
      'Pace: ' + (st.pace === 'relaxed' ? 'Relaxed' : 'Adventurous')];
    if (st.ints.length) lines.push('Interests: ' + st.ints.join(', '));
    lines.push('', 'Places I would like to see:');
    st.stops.forEach(function (id, i) { lines.push((i + 1) + '. ' + R.destName(c, id)); });
    lines.push('', 'Please confirm the plan and the price. Thank you.');
    return lines.join('\n');
  }
  function shareUrl() { return location.origin + location.pathname + '?s=' + st.stops.join(',') + '&t=' + st.time + '&st=' + st.start + '&p=' + st.pace + '&n=' + st.count; }

  function draw(animate) {
    var c = WT.content, s0 = startNode(), list = $('#pl-list');
    st.stops = st.stops.filter(function (id) { var d = R.byId(c.destinations, id); return d && !d.hidden; });
    list.innerHTML = st.stops.length ? st.stops.map(function (id, i) {
      var d = R.byId(c.destinations, id), m = R.photo(c, d.photo);
      return '<li data-id="' + id + '"><span class="pl-num" aria-hidden="true">' + (i + 1) + '</span>' + (m ? '<img src="' + m.sm + '" alt="" width="64" height="64" loading="lazy">' : '') + '<div class="pl-item"><strong>' + R.esc(d.name) + '</strong><span>' + R.esc(d.parish) + ' · suggested stop ' + R.esc(d.visit) + (d.fee ? ' · admission paid on the day' : '') + '</span></div>' +
        '<div class="pl-ctl"><button type="button" data-mv="-1" aria-label="Move ' + R.esc(d.name) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>' + A.icon('up', 18) + '</button><button type="button" data-mv="1" aria-label="Move ' + R.esc(d.name) + ' later"' + (i === st.stops.length - 1 ? ' disabled' : '') + '>' + A.icon('down', 18) + '</button><button type="button" data-rm aria-label="Remove ' + R.esc(d.name) + '">' + A.icon('x', 18) + '</button></div></li>';
    }).join('') : '<li class="pl-none">No stops yet. Press “Suggest my itinerary” or add a place below.</li>';
    // add-a-stop menu
    var rest = dests().filter(function (d) { return st.stops.indexOf(d.id) < 0; });
    $('#pl-addsel').innerHTML = rest.map(function (d) { return '<option value="' + d.id + '">' + R.esc(d.name) + '</option>'; }).join(''); $('#pl-addbtn').disabled = !rest.length;
    // map
    var full = st.stops.length ? [s0].concat(st.stops, [s0]) : [];
    $('#pl-map').innerHTML = R.mapSvg(c, { id: 'plan-map', stops: st.stops, mini: true });
    var svg = $('#plan-map'), rt = full.length ? R.route(c, full) : { d: '', km: 0 };
    $('.route', svg).setAttribute('d', rt.d); $('.route-under', svg).setAttribute('d', rt.d);
    if (animate && rt.d && !WT.reduce) { $('.route', svg).classList.add('draw'); M.drive(svg, 300); }
    $('#pl-km').textContent = rt.km ? 'Roughly ' + rt.km + ' km on the road, from pickup back to drop-off. Illustrated map, not driving directions.' : 'Your route will appear here.';
    // summary + advice
    var startTxt = st.start === 'cruise' ? 'from the cruise terminal' : 'from ' + $('#pl-area').selectedOptions[0].textContent.replace(/\s*\(.*\)/, '').toLowerCase().replace('straight from the airport', 'the airport');
    $('#pl-title').textContent = st.stops.length ? (st.time === 'half' ? 'A half day' : st.time === 'full' ? 'A full day' : 'A day') + ' with ' + st.stops.length + (st.stops.length === 1 ? ' stop' : ' stops') : 'A suggested day';
    $('#pl-sum').textContent = TIME[st.time] + ' · ' + st.count + (st.count === 1 ? ' traveller' : ' travellers') + ' · ' + startTxt + ' · ' + st.pace + ' pace';
    var warn = [], tot = st.stops.reduce(function (a, id) { return a + mins(R.byId(c.destinations, id)); }, 0), budget = st.time === 'half' ? 240 : 360;
    if (st.stops.length > cap()) warn.push('That is a lot for ' + (st.time === 'half' ? 'a half day' : 'one day') + ' at a ' + st.pace + ' pace. Kevin may suggest saving a stop for next time.');
    if (st.time !== 'custom' && tot > budget * .7) warn.push('Time at these stops alone comes to about ' + (Math.round(tot / 30) / 2) + ' hours, before any driving. Consider the ' + (st.time === 'half' ? 'full day' : 'customized tour') + '.');
    if (st.start === 'cruise') warn.push('Cruise guests: we would plan to have you back at the terminal by ' + backBy() + ', which is ' + $('#pl-buffer').selectedOptions[0].textContent + ' before your ' + fmtTime(st.aboard) + ' all-aboard time.');
    var w = $('#pl-warn'); w.hidden = !warn.length; w.innerHTML = warn.map(function (x) { return '<p>' + R.esc(x) + '</p>'; }).join('');
    $('#pl-back').textContent = 'Back at the terminal by ' + backBy() + '.';
    $('#pl-count-note').textContent = st.count > 5 ? 'For larger groups, Ward’s will confirm the right vehicle when you send your plan.' : '';
    var msg = message(), s = c.settings;
    $('#pl-wa').href = s.whatsapp + '?text=' + encodeURIComponent(msg);
    $('#pl-mail').href = 'mailto:' + s.email + '?subject=' + encodeURIComponent('My Barbados day plan') + '&body=' + encodeURIComponent(msg);
    $$('#pl-result .pl-actions button, #pl-wa, #pl-mail').forEach(function (b) { b.classList.toggle('is-off', !st.stops.length); if (b.tagName === 'BUTTON') b.disabled = !st.stops.length; });
    // keep My Adventure (the map page) in step
    try { localStorage.setItem('wt-adv', JSON.stringify(st.stops)); } catch (e) {}
  }

  function syncForm() {
    $$('input[name=time]').forEach(function (i) { i.checked = i.value === st.time; });
    $$('input[name=start]').forEach(function (i) { i.checked = i.value === st.start; });
    $$('input[name=pace]').forEach(function (i) { i.checked = i.value === st.pace; });
    $$('input[name=int]').forEach(function (i) { i.checked = st.ints.indexOf(i.value) >= 0; });
    $('#pl-count').textContent = st.count; $('#pl-area').value = st.area; $('#pl-aboard').value = st.aboard; $('#pl-buffer').value = String(st.buffer);
    $('#pl-cruise').hidden = st.start !== 'cruise'; $('#pl-hotel').hidden = st.start === 'cruise';
    $('#pl-places').innerHTML = dests().map(function (d) { return '<label class="chip"><input type="checkbox" name="must" value="' + d.id + '"' + (st.must.indexOf(d.id) >= 0 ? ' checked' : '') + '><span>' + R.esc(d.name) + '</span></label>'; }).join('');
  }
  function readForm() {
    st.time = ($('input[name=time]:checked') || {}).value || 'half'; st.start = ($('input[name=start]:checked') || {}).value || 'hotel'; st.pace = ($('input[name=pace]:checked') || {}).value || 'relaxed';
    st.ints = $$('input[name=int]:checked').map(function (i) { return i.value; }); st.must = $$('input[name=must]:checked').map(function (i) { return i.value; });
    st.area = $('#pl-area').value; st.aboard = $('#pl-aboard').value || '16:30'; st.buffer = +$('#pl-buffer').value;
    $('#pl-cruise').hidden = st.start !== 'cruise'; $('#pl-hotel').hidden = st.start === 'cruise';
  }

  function init() {
    if (ready) { syncForm(); draw(false); return; } ready = true;
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) Object.assign(st, o); } catch (e) {}
    var c = WT.content, ok = function (id) { return !!R.byId(c.destinations, id); };
    if (q.get('s')) { st.stops = q.get('s').split(',').filter(ok); st.must = st.stops.slice(); if (q.get('t')) st.time = q.get('t'); if (q.get('st')) st.start = q.get('st'); if (q.get('p')) st.pace = q.get('p'); if (+q.get('n')) st.count = Math.max(1, Math.min(20, +q.get('n'))); }
    else if (q.get('from')) { var t = R.byId(c.tours, q.get('from')); if (t) { st.stops = R.tourStops(t).filter(ok); st.must = st.stops.slice(); st.time = t.kind === 'half' ? 'half' : t.kind === 'full' ? 'full' : 'custom'; } }
    else { try { var adv = JSON.parse(localStorage.getItem('wt-adv') || '[]').filter(ok); if (adv.length && !st.stops.length) { st.stops = adv; st.must = adv.slice(); } } catch (e) {} }
    if (q.get('i') && st.ints.indexOf(q.get('i')) < 0) st.ints.push(q.get('i'));
    syncForm();
    if (!st.stops.length) suggest(); else draw(true);

    $('#pl-form').addEventListener('change', function (e) { readForm(); save(); if (e.target.name === 'must') { var id = e.target.value; if (e.target.checked && st.stops.indexOf(id) < 0) st.stops.push(id); if (!e.target.checked) st.stops = st.stops.filter(function (x) { return x !== id; }); } draw(e.target.name === 'must' || e.target.name === 'start' || e.target.id === 'pl-area'); save(); });
    $('#pl-form').addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (!b) return; st.count = Math.max(1, Math.min(20, st.count + +b.dataset.step)); $('#pl-count').textContent = st.count; save(); draw(false); });
    $('#pl-suggest').addEventListener('click', function () { readForm(); suggest(); WT.toast('Here is a suggested day. Change anything you like.'); if (window.innerWidth < 1000) $('#pl-result').scrollIntoView({ behavior: WT.reduce ? 'auto' : 'smooth', block: 'start' }); });
    $('#pl-list').addEventListener('click', function (e) {
      var li = e.target.closest('li[data-id]'); if (!li) return; var i = st.stops.indexOf(li.dataset.id), mv = e.target.closest('[data-mv]');
      if (mv) { var j = i + +mv.dataset.mv; if (j < 0 || j >= st.stops.length) return; st.stops.splice(j, 0, st.stops.splice(i, 1)[0]); save(); draw(true); var again = $('li[data-id="' + li.dataset.id + '"] [data-mv="' + mv.dataset.mv + '"]'); if (again && !again.disabled) again.focus(); }
      else if (e.target.closest('[data-rm]')) { st.stops.splice(i, 1); st.must = st.must.filter(function (x) { return x !== li.dataset.id; }); save(); syncForm(); draw(true); }
    });
    $('#pl-addbtn').addEventListener('click', function () { var id = $('#pl-addsel').value; if (!id) return; st.stops.push(id); if (st.must.indexOf(id) < 0) st.must.push(id); save(); syncForm(); draw(true); });
    $('#pl-route').addEventListener('click', function () { var svg = $('#plan-map'); svg.scrollIntoView({ behavior: WT.reduce ? 'auto' : 'smooth', block: 'center' }); $('.route', svg).classList.remove('draw'); void svg.getBoundingClientRect(); if (!WT.reduce) $('.route', svg).classList.add('draw'); M.drive(svg, 500); });
    $('#pl-print').addEventListener('click', function () { window.print(); });
    $('#pl-share').addEventListener('click', function () {
      var url = shareUrl();
      if (navigator.share) navigator.share({ title: 'My Barbados day with Ward’s Tours', text: 'Here is the day I planned in Barbados.', url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { WT.toast('Link copied. Paste it into a message to share your itinerary.'); }, function () { prompt('Copy this link to share your itinerary:', url); });
      else prompt('Copy this link to share your itinerary:', url);
    });
    $('#pl-pdf').addEventListener('click', function () {
      var go = function () {
        var J = window.jspdf.jsPDF, doc = new J({ unit: 'pt', format: 'letter' }), c = WT.content, y = 64, W = 612, mx = 54;
        doc.setFillColor(8, 45, 73); doc.rect(0, 0, W, 96, 'F'); doc.setTextColor(255, 199, 44); doc.setFont('times', 'italic'); doc.setFontSize(26); doc.text('My Barbados Adventure', mx, 50);
        doc.setTextColor(255); doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text('Planned with Ward’s Tours Ltd.  |  ' + c.settings.phone + '  |  ' + c.settings.email, mx, 74);
        y = 130; doc.setTextColor(8, 45, 73); doc.setFontSize(12); doc.text(doc.splitTextToSize($('#pl-sum').textContent.replace(/·/g, '|'), W - mx * 2), mx, y); y += 34;
        st.stops.forEach(function (id, i) {
          var d = R.byId(c.destinations, id); if (y > 660) { doc.addPage(); y = 64; }
          doc.setFillColor(0, 63, 135); doc.circle(mx + 11, y - 4, 11, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(String(i + 1), mx + 11, y, { align: 'center' });
          doc.setTextColor(8, 45, 73); doc.setFont('times', 'normal'); doc.setFontSize(16); doc.text(d.name, mx + 34, y + 1);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(64, 86, 106); doc.text(d.parish + '  |  suggested stop ' + d.visit + (d.fee ? '  |  admission paid on the day' : ''), mx + 34, y + 16);
          var bl = doc.splitTextToSize(d.blurb, W - mx * 2 - 34); doc.text(bl, mx + 34, y + 31); y += 44 + bl.length * 12;
        });
        var rt = R.route(c, [startNode()].concat(st.stops, [startNode()])); if (y > 640) { doc.addPage(); y = 64; }
        doc.setDrawColor(255, 199, 44); doc.setLineWidth(2); doc.line(mx, y, W - mx, y); y += 22; doc.setTextColor(8, 45, 73); doc.setFontSize(11);
        var notes = ['Roughly ' + rt.km + ' km on the road, from pickup back to drop-off.'].concat($$('#pl-warn p').map(function (p) { return p.textContent; }), ['This itinerary is a suggestion. Ward’s Tours confirms every plan, including timing, admission fees and the price, before your day is booked.', 'To confirm: WhatsApp or call ' + c.settings.phone + ', or email ' + c.settings.email + '.']);
        notes.forEach(function (n) { var l = doc.splitTextToSize(n, W - mx * 2); doc.text(l, mx, y); y += l.length * 14 + 6; });
        doc.save('my-barbados-adventure.pdf'); WT.toast('Your itinerary PDF has been downloaded.');
      };
      if (window.jspdf) return go(); var s = document.createElement('script'); s.src = 'assets/jspdf.umd.min.js'; s.onload = go; s.onerror = function () { WT.toast('The PDF could not be made. Use Print and choose Save as PDF.'); }; document.head.appendChild(s);
    });
  }
  document.addEventListener('wt:applied', init);
  if (WT.content) init();
})();
