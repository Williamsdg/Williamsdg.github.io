/* Ward's Website Manager: Add / Edit a Tour (six guided steps) and the "Try It Yourself" demonstration. */
(function () {
  var AD = window.AD, R = AD.R, S = AD.S, A = AD.A, $ = AD.$, $$ = AD.$$, esc = AD.esc, ic = AD.ic, V = AD.views;
  var view = function () { return $('#view'); };
  var STEPS = ['Tell us about your tour', 'Add your photos', 'Add your stops', 'Pickup and details', 'Connect your booking link', 'Preview and publish'];
  var SHORT = ['About', 'Photos', 'Stops', 'Details', 'Booking link', 'Publish'];
  function blank() {
    var s = AD.W().settings;
    return { id: 't' + Date.now().toString(36), slug: '', name: '', kind: 'half', duration: 'About 3 to 4 hours', price: '', short: '', full: '', cover: { id: '', pos: '50% 50%', mpos: '' }, photos: [], stops: [], included: ['Private transportation in an air-conditioned vehicle', 'Local guide with island knowledge', 'Pick-up and drop-off'], excluded: ['Tip or gratuity'], bring: ['Comfortable footwear'], info: '', pickupNote: '', bookingUrl: '', inquiryOnly: false, featured: false, status: 'draft' };
  }
  function checkLink(u) {
    if (!u) return { ok: false, msg: 'Paste the booking link for this tour, or tick the box below if guests should send an inquiry instead.' };
    var x; try { x = new URL(u); } catch (e) { return { ok: false, msg: 'That does not look like a web address. It should start with https://' }; }
    if (x.protocol !== 'https:') return { ok: false, msg: 'The link should start with https:// so it is secure.' };
    if (/(^|\.)bokun\.io$/.test(x.hostname)) return { ok: true, msg: 'This looks like a link from your Bókun booking system. Press Test Link to check it opens the right tour.' };
    return { ok: true, warn: true, msg: 'This link is not from your Bókun booking system. That is fine if it is where guests should book.' };
  }
  AD.checkLink = checkLink;

  V.tour = function (arg) {
    var w = AD.W(), isNew = arg === 'new' || !arg, cur = isNew ? blank() : R.byId(w.tours, arg);
    if (!cur) { AD.go('tours'); return; }
    if (isNew) { w.tours.push(cur); history.replaceState(null, '', '#tour/' + cur.id); }
    var startJson = JSON.stringify(cur), step = 1, dev = 'desktop', published = false, wasLive = !!R.byId(AD.P().tours, cur.id) && R.byId(AD.P().tours, cur.id).status === 'published';
    var demo = AD.demo && AD.demo.tourId === cur.id ? AD.demo : null; if (demo) step = COACH[demo.step - 1].wz || 1;
    var prevUrl = function () { return 'tour.html?t=' + cur.id + '&preview=draft&embed=1'; };
    var st;
    function commit(now) {
      if (!wasLive) cur.slug = AD.uniqueSlug(R.slug(cur.name || 'new-tour'), cur.id);
      clearTimeout(st); var go = function () { AD.save().then(function () { var s = $('#wz-state'); if (s) s.textContent = cur.status === 'draft' ? 'Saved as a draft' : JSON.stringify(R.byId(AD.P().tours, cur.id)) === JSON.stringify(cur) ? 'On your website' : 'Changes saved, not published yet'; }); };
      if (now) go(); else st = setTimeout(go, 200);
      if (demo) coach();
    }
    AD.leave = function () { clearTimeout(st); if (isNew && !published && JSON.stringify(cur) === startJson) { var i = w.tours.indexOf(cur); if (i >= 0) w.tours.splice(i, 1); S.saveWorking(w, true); } else AD.save(true); $$('.coach').forEach(function (c) { c.remove(); }); };

    /* ---- step screens ---- */
    function lines(label, key, hint) { return '<label class="fl"><span>' + label + '</span><textarea rows="4" data-t="' + key + '" data-lines>' + esc((cur[key] || []).join('\n')) + '</textarea><small>' + (hint || 'One on each line.') + '</small></label>'; }
    function photoStrip() {
      if (!cur.photos.length) return '<p class="muted empty-box">No photos yet. Add one above. The first photo becomes the cover.</p>';
      return '<ul class="wzps">' + cur.photos.map(function (id, i) {
        var m = R.photo(w, id), cov = cur.cover.id === id;
        return '<li class="wzp' + (cov ? ' is-cover' : '') + '" data-pid="' + id + '">' + (m ? AD.thumb(m) : '<span class="wzp-miss"></span>') + (cov ? '<span class="wzp-badge">' + ic('star', 13) + 'Cover photo</span>' : '') + '<div class="wzp-a">' + (cov ? '' : '<button class="ab ab-primary ab-sm" data-cover>Make cover</button>') + '<button class="ab ab-icon" data-pmv="-1" aria-label="Move earlier"' + (i === 0 ? ' disabled' : '') + '>' + ic('back', 16) + '</button><button class="ab ab-icon" data-pmv="1" aria-label="Move later"' + (i === cur.photos.length - 1 ? ' disabled' : '') + '>' + ic('arrow', 16) + '</button><button class="ab ab-icon" data-pcrop aria-label="Crop this photo" title="Crop">' + ic('crop', 16) + '</button><button class="ab ab-icon" data-prep aria-label="Replace this photo" title="Replace">' + ic('photo', 16) + '</button><button class="ab ab-icon ab-danger-t" data-prm aria-label="Remove this photo" title="Remove">' + ic('trash', 16) + '</button></div></li>';
      }).join('') + '</ul>';
    }
    function stopRows() {
      if (!cur.stops.length) return '<p class="muted empty-box">No stops yet. Choose a place below and press Add a stop.</p>';
      return '<ol class="wzs">' + cur.stops.map(function (s, i) {
        var d = R.byId(w.destinations, s.dest) || { name: s.dest, parish: '' };
        return '<li class="wzs-i" data-si="' + i + '"><span class="wzs-n">' + (i + 1) + '</span><div class="wzs-f"><b>' + esc(d.name) + '</b><span class="muted">' + esc(d.parish) + '</span><label class="fl"><span>What happens here <i>optional</i></span><input data-sk="note" value="' + esc(s.note) + '" placeholder="A sentence about this stop"></label><label class="fl"><span>About how long <i>optional</i></span><input data-sk="time" value="' + esc(s.time) + '" placeholder="For example 30 minutes"></label></div><div class="wzs-a"><button class="ab ab-icon" data-smv="-1" aria-label="Move ' + esc(d.name) + ' earlier"' + (i === 0 ? ' disabled' : '') + '>' + ic('up', 18) + '</button><button class="ab ab-icon" data-smv="1" aria-label="Move ' + esc(d.name) + ' later"' + (i === cur.stops.length - 1 ? ' disabled' : '') + '>' + ic('down', 18) + '</button><button class="ab ab-icon ab-danger-t" data-srm aria-label="Remove ' + esc(d.name) + '">' + ic('trash', 18) + '</button></div></li>';
      }).join('') + '</ol>';
    }
    function stopMap() { var ids = cur.stops.map(function (s) { return s.dest; }), rt = ids.length > 1 ? R.route(w, ids) : { km: 0 }; return '<div class="wz-map">' + R.mapSvg(w, { id: 'wz-map', stops: ids, mini: true }) + '</div><p class="muted">' + (rt.km ? 'About ' + rt.km + ' km between these stops by road.' : 'Add two or more stops to see the route.') + '</p>'; }
    function body() {
      var h = '<h2 class="wz-h"><span>' + step + '</span>' + STEPS[step - 1] + '</h2>';
      if (step === 1) h += '<label class="fl fl-big"><span>Tour name</span><input id="wz-name" data-t="name" value="' + esc(cur.name) + '" placeholder="For example Half-Day East Coast Tour" autocomplete="off"></label>' +
        '<fieldset class="fl"><legend>What kind of tour is it?</legend><div class="kinds">' + [['half', 'Half day', 'About 3 to 4 hours'], ['full', 'Full day', 'About 5 to 6 hours'], ['custom', 'Custom', 'Guests choose the stops']].map(function (k) { return '<label><input type="radio" name="kind" value="' + k[0] + '"' + (cur.kind === k[0] ? ' checked' : '') + '><span><b>' + k[1] + '</b><i>' + k[2] + '</i></span></label>'; }).join('') + '</div></fieldset>' +
        '<label class="fl"><span>How long does it take?</span><input data-t="duration" value="' + esc(cur.duration) + '" placeholder="About 4 hours"></label>' +
        '<label class="fl"><span>Short description</span><textarea rows="2" data-t="short" placeholder="One or two sentences that make someone want to come.">' + esc(cur.short) + '</textarea><small>Shown on the tour card and at the top of the tour page.</small></label>' +
        '<label class="fl"><span>Full description</span><textarea rows="6" data-t="full" placeholder="Describe the day. Leave an empty line between paragraphs.">' + esc(cur.full) + '</textarea></label>' +
        '<label class="fl"><span>Price to display <i>optional</i></span><input data-t="price" value="' + esc(cur.price) + '" placeholder="For example From US$330"><small>Leave this empty to hide it. Guests always see the live price on your booking page.</small></label>';
      if (step === 2) h += AD.dropzone('Upload photos for this tour') + '<p class="wz-or"><button class="ab ab-ghost" data-pick>' + ic('photo', 18) + 'Choose from my photo library</button></p><div id="wz-photos">' + photoStrip() + '</div>' +
        (cur.cover.id ? '<div class="posbox"><h3>Position the cover photo</h3><p class="muted">If the important part is cut off, slide it into view.</p>' + posSliders(cur.cover.pos) + '</div>' : '');
      if (step === 3) h += '<div class="wz-stops"><div><div id="wz-stoplist">' + stopRows() + '</div><div class="addstop"><label class="sr-only" for="wz-dest">Choose a place</label><select id="wz-dest">' + w.destinations.filter(function (d) { return !d.hidden; }).map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + ' (' + esc(d.parish) + ')</option>'; }).join('') + '</select><button class="ab ab-primary" id="wz-addstop">' + ic('plus', 18) + 'Add a stop</button></div><p class="muted">Missing a place? Add it in <a href="#guide">Island Guide</a> and it will appear in this list.</p></div><div id="wz-mapbox">' + stopMap() + '</div></div>';
      if (step === 4) h += '<div class="infobox">' + ic('pin', 20) + '<div><b>Your standard pickup information is added to every tour automatically.</b><span>Hotels, cruise port, airport and villas. <a href="#pickup">Change pickup information</a></span></div></div>' +
        '<label class="fl"><span>Anything different about pickup for this tour? <i>optional</i></span><textarea rows="2" data-t="pickupNote" placeholder="For example: this tour starts at 9 am to be at the reserve for feeding time.">' + esc(cur.pickupNote || '') + '</textarea></label>' +
        '<div class="grid2">' + lines('What’s included', 'included') + lines('What’s not included', 'excluded') + '</div>' + lines('What guests should bring', 'bring') +
        '<label class="fl"><span>Additional information <i>optional</i></span><textarea rows="3" data-t="info" placeholder="Accessibility, age limits, cancellation and anything else guests should know.">' + esc(cur.info) + '</textarea></label>';
      if (step === 5) { var ck = checkLink(cur.bookingUrl);
        h += '<div class="infobox infobox-gold">' + ic('link', 20) + '<div><b>Paste the booking link from your existing reservation system.</b><span>When someone clicks Book Now, they will continue to your normal booking process.</span></div></div>' +
          '<label class="fl fl-big"><span>Booking link for this tour</span><input id="wz-link" type="url" inputmode="url" data-t="bookingUrl" value="' + esc(cur.bookingUrl) + '" placeholder="https://widgets.bokun.io/online-sales/…"' + (cur.inquiryOnly ? ' disabled' : '') + '></label>' +
          '<p class="linkmsg ' + (cur.inquiryOnly ? 'is-info' : ck.ok ? (ck.warn ? 'is-warn' : 'is-ok') : (cur.bookingUrl ? 'is-bad' : 'is-info')) + '" id="wz-linkmsg" role="status">' + (cur.inquiryOnly ? 'Guests will see “Ask about this tour” and can message you on WhatsApp or by email.' : esc(ck.msg)) + '</p>' +
          '<div class="btnline"><a class="ab ab-ghost' + (ck.ok && !cur.inquiryOnly ? '' : ' is-disabled') + '" id="wz-test" href="' + esc(ck.ok ? cur.bookingUrl : '#') + '" target="_blank" rel="noopener"' + (ck.ok && !cur.inquiryOnly ? '' : ' aria-disabled="true" tabindex="-1"') + '>' + ic('ext', 18) + 'Test Link</a><button class="ab ab-ghost" data-usetours>Use my main tours booking page</button></div>' +
          '<label class="ck ck-box"><input type="checkbox" id="wz-inq"' + (cur.inquiryOnly ? ' checked' : '') + '><span><b>No booking link yet</b><i>Guests send an inquiry instead. You can add the link later.</i></span></label>' +
          '<details class="howto"><summary>Where do I find the link?</summary><p>In your booking system, open the tour and look for its booking or widget link. Copy the whole address and paste it above. You only need to do this once for each tour.</p></details>'; }
      if (step === 6) { var ready = [[!!cur.name.trim(), 'It has a name'], [!!cur.cover.id, 'It has a cover photo'], [!!cur.short.trim(), 'It has a short description'], [cur.inquiryOnly || checkLink(cur.bookingUrl).ok, cur.inquiryOnly ? 'Guests can send an inquiry' : 'It has a booking link']];
        h += '<p class="muted">This is exactly how your tour will look. Change it once and it is right on every screen.</p>' + AD.deviceTabs(dev) + '<div class="pvstage wz-big" data-maxh="640">' + AD.device(prevUrl(), dev, 'wz-frame') + '</div>' +
          '<ul class="ready">' + ready.map(function (r) { return '<li class="' + (r[0] ? 'ok' : 'no') + '">' + ic(r[0] ? 'check' : 'x', 16) + r[1] + '</li>'; }).join('') + '</ul>' +
          '<label class="ck ck-box"><input type="checkbox" id="wz-feat"' + (cur.featured ? ' checked' : '') + '><span><b>Feature this tour on my homepage</b><i>It will appear in the Private island tours section.</i></span></label>' +
          '<div class="big3"><button class="ab ab-ghost ab-xl" data-later>' + ic('edit', 22) + '<span>Save for Later<i>Keep it as a draft</i></span></button><a class="ab ab-ghost ab-xl" href="tour.html?t=' + cur.id + '&preview=draft" target="_blank" rel="noopener" data-prevtour>' + ic('eye', 22) + '<span>Preview My Tour<i>Open it in a new tab</i></span></a><button class="ab ab-gold ab-xl" data-publish>' + ic('check', 22) + '<span>Publish Tour<i>Put it on my website</i></span></button></div>'; }
      h += '<div class="wz-nav">' + (step > 1 ? '<button class="ab ab-ghost" data-stepgo="' + (step - 1) + '">' + ic('back', 18) + 'Back</button>' : '<span></span>') + (step < 6 ? '<button class="ab ab-primary" data-stepgo="' + (step + 1) + '">Next: ' + SHORT[step] + ic('arrow', 18) + '</button>' : '') + '</div>';
      return h;
    }
    function posSliders(pos) { var p = (pos || '50% 50%').split(' '); return '<div class="sliders"><label>Left to right<input type="range" min="0" max="100" value="' + parseFloat(p[0]) + '" data-pos="x"></label><label>Top to bottom<input type="range" min="0" max="100" value="' + parseFloat(p[1]) + '" data-pos="y"></label></div>'; }
    function draw() {
      view().innerHTML = '<header class="vh wz-head"><div><a class="backlink" href="#tours">' + ic('back', 16) + 'My Tours</a><h1>' + (wasLive ? 'Edit: ' + esc(cur.name) : 'Add a New Tour') + '</h1></div><div class="vh-r"><span class="savestate" id="wz-state">' + (cur.status === 'draft' ? 'Saved as a draft' : 'On your website') + '</span>' + (wasLive ? '<button class="ab ab-gold" data-publish>Publish changes</button>' : '<button class="ab ab-ghost" data-later>Save for Later</button>') + '</div></header>' +
        (cur.concept ? '<p class="concept">' + ic('spark', 18) + '<span><b>Concept content.</b> This sample tour, its photos, wording and stops were written for the demonstration. It is not one of Ward’s real tours.</span></p>' : '') +
        '<ol class="wz-steps">' + SHORT.map(function (s, i) { return '<li><button data-stepgo="' + (i + 1) + '"' + (i + 1 === step ? ' aria-current="step"' : '') + '><span>' + (i + 1) + '</span>' + s + '</button></li>'; }).join('') + '</ol>' +
        '<div class="wz' + (step === 6 ? ' wz-full' : '') + '"><div class="wz-form card" id="wz-form">' + body() + '</div>' + (step === 6 ? '' : '<aside class="wz-prev" id="wz-prev"><div class="wz-prev-h"><b>Live preview</b>' + AD.deviceTabs(dev) + '<button class="ab ab-icon wz-prev-x" data-prevclose aria-label="Close preview">' + ic('x', 22) + '</button></div><div class="pvstage" data-maxh="560">' + AD.device(prevUrl(), dev, 'wz-frame') + '</div><p class="muted">Updates as you type. Nothing is public until you publish.</p></aside><button class="ab ab-primary wz-prevbtn" data-prevopen>' + ic('eye', 18) + 'Preview</button>') + '</div>';
      AD.wireDrop(view(), function (files) { AD.upload(files).then(function (ms) { ms.forEach(function (m) { cur.photos.push(m.id); if (!cur.cover.id) cur.cover = { id: m.id, pos: '50% 50%', mpos: '' }; }); commit(true); partial(); }); });
      AD.fit(); if (demo) coach(true);
    }
    function partial() { var p = $('#wz-photos'); if (p) { draw(); return; } var sl = $('#wz-stoplist'); if (sl) { sl.innerHTML = stopRows(); $('#wz-mapbox').innerHTML = stopMap(); } }
    function setStep(n) { step = Math.max(1, Math.min(6, n)); draw(); window.scrollTo(0, 0); var f = $('#wz-form'); if (f) { f.tabIndex = -1; } }
    function publish() {
      if (!cur.name.trim()) { AD.toast('Give your tour a name first.'); setStep(1); setTimeout(function () { var n = $('#wz-name'); if (n) n.focus(); }, 50); return; }
      if (!cur.cover.id) { AD.toast('Add at least one photo so the tour has a cover.'); setStep(2); return; }
      var first = !wasLive; cur.status = 'published'; clearTimeout(st);
      if (!cur.inquiryOnly && !checkLink(cur.bookingUrl).ok) cur.inquiryOnly = true;
      AD.save(true).then(function () { return S.publishTour(cur.id, (first ? 'New tour published: ' : 'Tour updated: ') + cur.name); }).then(function () {
        published = true; wasLive = true; AD.badge(); startJson = ''; $$('.coach').forEach(function (c) { c.remove(); });
        var url = R.tourUrl(cur);
        view().innerHTML = '<div class="done"><div class="done-stamp">' + A.stamp('PUBLISHED', 'WARD’S TOURS', { color: '#147D69', id: 'dn' }) + '</div><h1>' + (first ? 'Your new tour is on your website.' : 'Your changes are on your website.') + '</h1><p class="lead">“' + esc(cur.name) + '” ' + (first ? 'was published a moment ago.' : 'has been updated.') + '</p>' +
          '<ul class="done-list"><li>' + ic('check', 18) + 'A page was created for the tour</li><li>' + ic('check', 18) + 'It was added to your Private Tours page and its search</li><li>' + ic('check', 18) + (cur.stops.length ? 'Its ' + cur.stops.length + (cur.stops.length === 1 ? ' stop is' : ' stops are') + ' drawn on the island map' : 'You can add stops to draw it on the island map') + '</li><li>' + ic('check', 18) + (cur.featured ? 'It is featured on your homepage' : 'It is not featured on your homepage (you can change that in My Tours)') + '</li><li>' + ic('check', 18) + (cur.inquiryOnly ? 'Guests can send an inquiry about it' : 'Book Now takes guests to your booking system') + '</li></ul>' +
          '<div class="btnline btnline-c"><a class="ab ab-gold ab-lg" href="' + url + '" target="_blank" rel="noopener" data-viewtour>' + ic('eye', 20) + 'View My Tour</a><a class="ab ab-ghost ab-lg" href="#tours">Back to My Tours</a><a class="ab ab-ghost ab-lg" href="#add-tour">Add another tour</a></div><p class="muted">Changed your mind? Edit or remove the tour any time, or restore an earlier version of your website from My Website &amp; Backups.</p></div>';
        AD.toast('Published. Your tour is live on the preview website.', 'ok'); if (demo) { demo.published = true; coach(true); }
      });
    }

    AD.handlers.input = function (e) {
      var t = e.target, k = t.dataset.t;
      if (k) { cur[k] = t.dataset.lines != null ? t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : t.value; if (k === 'bookingUrl') { var ck = checkLink(cur.bookingUrl), m = $('#wz-linkmsg'), tb = $('#wz-test'); m.textContent = ck.msg; m.className = 'linkmsg ' + (ck.ok ? (ck.warn ? 'is-warn' : 'is-ok') : (cur.bookingUrl ? 'is-bad' : 'is-info')); tb.classList.toggle('is-disabled', !ck.ok); tb.href = ck.ok ? cur.bookingUrl : '#'; if (ck.ok) { tb.removeAttribute('aria-disabled'); tb.removeAttribute('tabindex'); } else { tb.setAttribute('aria-disabled', 'true'); tb.tabIndex = -1; } } commit(); return; }
      if (t.name === 'kind') { cur.kind = t.value; if (/^About (3 to 4|5 to 6) hours$/.test(cur.duration) || !cur.duration) { cur.duration = t.value === 'half' ? 'About 3 to 4 hours' : 'About 5 to 6 hours'; var d = $('[data-t="duration"]'); if (d) d.value = cur.duration; } commit(); return; }
      if (t.dataset.sk) { cur.stops[+t.closest('.wzs-i').dataset.si][t.dataset.sk] = t.value; commit(); return; }
      if (t.dataset.pos) { var xs = $('[data-pos="x"]').value, ys = $('[data-pos="y"]').value; cur.cover.pos = xs + '% ' + ys + '%'; commit(); return; }
      if (t.id === 'wz-inq') { cur.inquiryOnly = t.checked; commit(true); draw(); return; }
      if (t.id === 'wz-feat') { cur.featured = t.checked; commit(); }
    };
    AD.handlers.change = AD.handlers.input;
    AD.handlers.click = function (e) {
      var t = e.target, b;
      if ((b = t.closest('[data-stepgo]'))) { setStep(+b.dataset.stepgo); if (demo) coach(true); return; }
      if ((b = t.closest('[data-devbtn]'))) { dev = b.dataset.devbtn; var stage = b.closest('.wz-prev, .wz-form'); $$('[data-devbtn]', stage).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('.pvstage', stage).innerHTML = AD.device(prevUrl(), dev, 'wz-frame'); AD.fit(); if (demo) coach(); return; }
      if (t.closest('[data-prevopen]')) { $('#wz-prev').classList.add('open'); AD.fit(); return; }
      if (t.closest('[data-prevclose]')) { $('#wz-prev').classList.remove('open'); return; }
      if (t.closest('[data-later]')) { commit(true); AD.toast('Saved for later. You will find it under Saved drafts.', 'ok'); AD.leave = null; AD.go('tours'); return; }
      if (t.closest('[data-publish]')) { publish(); return; }
      if (t.closest('[data-viewtour]') && demo) { demo.viewed = true; setTimeout(function () { coach(true); }, 300); return; }
      if (t.closest('[data-usetours]')) { cur.bookingUrl = w.settings.bookTours; cur.inquiryOnly = false; commit(true); draw(); return; }
      if (t.closest('.is-disabled')) { e.preventDefault(); return; }
      if (t.closest('[data-pick]')) { AD.pickPhoto({ multi: true, title: 'Choose photos for this tour' }).then(function (ids) { if (!ids) return; ids.forEach(function (id) { if (cur.photos.indexOf(id) < 0) cur.photos.push(id); }); if (!cur.cover.id && cur.photos.length) cur.cover = { id: cur.photos[0], pos: '50% 50%', mpos: '' }; commit(true); draw(); }); return; }
      var li = t.closest('.wzp');
      if (li) { var id = li.dataset.pid, i = cur.photos.indexOf(id);
        if (t.closest('[data-cover]')) { cur.cover = { id: id, pos: (R.photo(w, id) || {}).focal || '50% 50%', mpos: '' }; cur.photos.splice(i, 1); cur.photos.unshift(id); AD.toast('Cover photo changed.', 'ok'); }
        else if ((b = t.closest('[data-pmv]'))) { var j = i + +b.dataset.pmv; if (j < 0 || j >= cur.photos.length) return; cur.photos.splice(j, 0, cur.photos.splice(i, 1)[0]); }
        else if (t.closest('[data-prm]')) { cur.photos.splice(i, 1); if (cur.cover.id === id) cur.cover = { id: cur.photos[0] || '', pos: '50% 50%', mpos: '' }; }
        else if (t.closest('[data-pcrop]')) { AD.cropPhoto(id).then(function (n) { if (!n) return; cur.photos[i] = n; if (cur.cover.id === id) cur.cover = { id: n, pos: '50% 50%', mpos: '' }; commit(true); draw(); }); return; }
        else if (t.closest('[data-prep]')) { AD.pickPhoto({ title: 'Replace this photo' }).then(function (n) { if (!n) return; cur.photos[i] = n; if (cur.cover.id === id) cur.cover = { id: n, pos: '50% 50%', mpos: '' }; commit(true); draw(); }); return; }
        else return;
        commit(true); draw(); return; }
      if (t.closest('#wz-addstop')) { var sel = $('#wz-dest'); cur.stops.push({ dest: sel.value, note: '', time: (R.byId(w.destinations, sel.value) || {}).visit || '' }); commit(true); partial(); AD.toast(R.destName(w, sel.value) + ' added.', 'ok'); return; }
      var si = t.closest('.wzs-i');
      if (si) { var k = +si.dataset.si; if ((b = t.closest('[data-smv]'))) { var n = k + +b.dataset.smv; if (n < 0 || n >= cur.stops.length) return; cur.stops.splice(n, 0, cur.stops.splice(k, 1)[0]); } else if (t.closest('[data-srm]')) cur.stops.splice(k, 1); else return; commit(true); partial(); }
    };

    /* ---- the coach for "Try It Yourself" ---- */
    function coach(redraw) {
      if (!demo) return; var cs = COACH[demo.step - 1], base = demo.base;
      var ctx = { cur: cur, base: base, dev: dev, step: step, demo: demo };
      var done = cs.done(ctx), el = $('.coach');
      if (!el) { el = document.createElement('aside'); el.className = 'coach'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); redraw = true; }
      if (redraw || el.dataset.s !== String(demo.step) || el.dataset.d !== String(done)) {
        el.dataset.s = demo.step; el.dataset.d = done;
        el.innerHTML = '<div class="coach-top"><span>Step ' + demo.step + ' of 6</span><span class="coach-dots">' + COACH.map(function (c, i) { return '<i class="' + (i + 1 < demo.step ? 'd' : i + 1 === demo.step ? 'c' : '') + '"></i>'; }).join('') + '</span><button class="coach-x" data-coach-leave aria-label="Leave the demonstration">' + ic('x', 18) + '</button></div><h3>' + (done ? ic('check', 20) + 'Done. ' : '') + cs.t + '</h3><p>' + (done ? cs.ok : cs.d) + '</p><div class="coach-b">' + (done ? '' : '<button class="ab ab-ghost ab-sm" data-coach-auto>Do it for me</button>') + (cs.wz && cs.wz !== step && !done ? '<button class="ab ab-primary ab-sm" data-coach-goto>Take me there</button>' : '') + (demo.step < 6 ? '<button class="ab ab-gold ab-sm" data-coach-next' + (done ? '' : ' disabled') + '>Next step' + ic('arrow', 16) + '</button>' : (done ? '<button class="ab ab-gold ab-sm" data-coach-finish>Finish</button>' : '')) + '</div>';
        $$('.spot').forEach(function (x) { x.classList.remove('spot'); });
        if (!done && cs.target) { var tg = $(cs.target); if (tg) { tg.classList.add('spot'); if (redraw) tg.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
      }
      el.onclick = function (e) {
        if (e.target.closest('[data-coach-leave]')) { AD.demo = null; demo = null; el.remove(); $$('.spot').forEach(function (x) { x.classList.remove('spot'); }); AD.toast('You left the demonstration. The sample tour is saved as a draft.'); return; }
        if (e.target.closest('[data-coach-goto]')) { setStep(cs.wz); return; }
        if (e.target.closest('[data-coach-auto]')) { if (cs.wz && cs.wz !== step && !published) setStep(cs.wz); cs.auto(ctx, { commit: commit, draw: draw, setDev: function (d) { dev = d; }, publish: publish }); if (!published || demo.step > 5) { if (cs.redraw !== false && !published) draw(); coach(true); } return; }
        if (e.target.closest('[data-coach-next]')) { demo.step++; var nx = COACH[demo.step - 1]; if (nx.wz && nx.wz !== step && !published) setStep(nx.wz); coach(true); return; }
        if (e.target.closest('[data-coach-finish]')) { el.remove(); finishDemo(cur); }
      };
    }
    draw();
  };

  var COACH = [
    { t: 'Change the tour name', d: 'Click the tour name and type one of your own. Anything you like.', ok: 'The preview on the right already shows your new name.', wz: 1, target: '#wz-name', done: function (c) { return !!c.cur.name.trim() && c.cur.name !== c.base.name; }, auto: function (c, f) { c.cur.name = 'West Coast Sunset Drive'; f.commit(true); } },
    { t: 'Choose a cover photograph', d: 'Press “Make cover” under any other photo.', ok: 'That photo now leads the tour page and the tour card.', wz: 2, target: '.wzp:not(.is-cover) [data-cover]', done: function (c) { return c.cur.cover.id !== c.base.cover; }, auto: function (c, f) { var id = c.cur.photos.filter(function (p) { return p !== c.cur.cover.id; })[0]; c.cur.photos.splice(c.cur.photos.indexOf(id), 1); c.cur.photos.unshift(id); c.cur.cover = { id: id, pos: '50% 50%', mpos: '' }; f.commit(true); } },
    { t: 'Add a destination', d: 'Choose a place from the list and press “Add a stop”.', ok: 'The route on the map now runs through your new stop.', wz: 3, target: '#wz-addstop', done: function (c) { return c.cur.stops.length > c.base.stops; }, auto: function (c, f) { c.cur.stops.push({ dest: 'carlisle-bay', note: 'Finish on the sand as the light turns gold.', time: '30 minutes' }); f.commit(true); } },
    { t: 'Preview the tour on your phone', d: 'Press “Mobile” above the preview to see it the way most guests will.', ok: 'Same content, laid out for a phone. You did not have to change anything twice.', wz: 6, target: '.wz-form [data-devbtn="mobile"]', done: function (c) { return c.step === 6 && c.dev === 'mobile'; }, auto: function (c, f) { f.setDev('mobile'); } },
    { t: 'Publish the tour', d: 'Press the gold “Publish Tour” button.', ok: 'It is published.', wz: 6, target: '.big3 [data-publish]', redraw: false, done: function (c) { return !!c.demo.published; }, auto: function (c, f) { f.publish(); } },
    { t: 'View the new tour on your website', d: 'Press “View My Tour” to open the page you just created.', ok: 'That page did not exist two minutes ago.', target: '[data-viewtour]', redraw: false, done: function (c) { return !!c.demo.viewed; }, auto: function (c) { c.demo.viewed = true; window.open(R.tourUrl(c.cur), '_blank', 'noopener'); } }
  ];
  function finishDemo(cur) {
    AD.demo = null; $$('.spot').forEach(function (x) { x.classList.remove('spot'); });
    var m = AD.modal('<div class="fin"><div class="done-stamp">' + A.stamp('WELL DONE', 'KEVIN', { color: '#003F87', id: 'fin' }) + '</div><h2>You just added a new tour to your website.</h2><p>You changed the name, chose a cover photo, added a stop, checked it on a phone and published it. That is everything there is to it.</p><div class="btnline btnline-c"><a class="ab ab-gold ab-lg" href="' + R.tourUrl(cur) + '" target="_blank" rel="noopener">' + ic('eye', 20) + 'View My Tour</a><button class="ab ab-ghost ab-lg" data-fin-reset>' + ic('undo', 20) + 'Reset Demo</button><button class="ab ab-ghost ab-lg" data-close>Back to the dashboard</button></div><p class="muted">Reset Demo puts everything back so the demonstration can be run again.</p></div>', { onClose: function () { AD.go('home'); } });
    m.el.addEventListener('click', function (e) { if (e.target.closest('[data-fin-reset]')) { S.reset().then(function () { m.close(); AD.toast('The demonstration has been reset.', 'ok'); AD.go('home'); AD.route(); }); } });
  }

  /* ================= TRY IT YOURSELF ================= */
  V.demo = function () {
    view().innerHTML = '<div class="demo-intro"><p class="hand">A two minute walk-through</p><h1>Let’s publish your first tour.</h1><p class="lead">We will take it one small step at a time, and you do the clicking. Nothing here can change the real Ward’s Tours website.</p>' +
      '<ol class="demo-steps">' + COACH.map(function (c, i) { return '<li><span>' + (i + 1) + '</span>' + c.t + '.</li>'; }).join('') + '</ol>' +
      '<label class="ck ck-box"><input type="checkbox" id="demo-sample" checked><span><b>Start with a sample tour: “Barbados Sunset &amp; Coastal Escape”</b><i>Photos, wording and stops are filled in for you. They are concept content written for this demonstration, not one of Ward’s real tours.</i></span></label>' +
      '<div class="btnline"><button class="ab ab-gold ab-lg" data-demo-start>' + ic('play', 20) + 'Start</button><a class="ab ab-ghost ab-lg" href="#home">Not now</a></div><p class="muted">You can stop at any point. When you finish, Reset Demo puts everything back.</p></div>';
    AD.handlers.click = function (e) {
      if (!e.target.closest('[data-demo-start]')) return;
      var w = AD.W(), s = w.settings, sample = $('#demo-sample').checked;
      var t = { id: 't' + Date.now().toString(36), slug: '', name: sample ? 'Barbados Sunset & Coastal Escape' : '', kind: 'half', duration: 'About 3 to 4 hours', price: '', concept: true,
        short: sample ? 'An unhurried afternoon along the calm west coast, ending as the sun goes down over the Caribbean.' : '',
        full: sample ? 'Leave the middle of the day to the beach, then set out in the late afternoon. Follow the coast road north through Holetown to Speightstown, with time to walk the jetty and watch the fishing boats come in, before the light turns gold over the water.\n\nSample tour written for the website demonstration. Stops and timing would be confirmed by Ward’s Tours.' : '',
        cover: { id: 'west-coast-beach', pos: '50% 60%', mpos: '' }, photos: sample ? ['west-coast-beach', 'speightstown-jetty', 'speightstown-view', 'st-james-church'] : ['west-coast-beach', 'speightstown-jetty'],
        stops: sample ? [{ dest: 'holetown', note: 'A short walk by St. James Parish Church and the shore.', time: '30 minutes' }, { dest: 'speightstown', note: 'The jetty and the waterfront as the day cools.', time: '45 minutes' }] : [],
        included: ['Private transportation in an air-conditioned vehicle', 'Local guide with island knowledge', 'Pick-up and drop-off'], excluded: ['Tip or gratuity', 'Food and drinks'], bring: ['A camera', 'Comfortable footwear'],
        info: 'Sample tour created in the website demonstration.', pickupNote: '', bookingUrl: s.bookTours, inquiryOnly: false, featured: true, status: 'draft' };
      t.slug = AD.uniqueSlug(R.slug(t.name || 'my-first-tour'), t.id); w.tours.push(t);
      AD.demo = { step: 1, tourId: t.id, base: { name: t.name, cover: t.cover.id, stops: t.stops.length } };
      AD.save(true).then(function () { AD.go('tour/' + t.id); });
    };
  };
})();
