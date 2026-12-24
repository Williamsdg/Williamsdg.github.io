/* Your Weekend at Big Game */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, M = window.BGM, e = BG.esc, $ = U.$, $$ = U.$$;
  var night = 'fri', dates = {}, pcT;
  function recs() { var c = BG.content(); return { fri: BG.featureOn(c, dates.fri), sat: BG.featureOn(c, dates.sat) }; }
  function special(f) { var m = (f.menu || []).filter(function (x) { return x.p !== '' && x.p != null; }); return m.map(function (x) { return x.n + ' ' + BG.money(x.p); }).join(' · '); }
  function line(rec) { var f = rec.f; return BG.fmtDate(rec.key, 'short') + ': ' + f.name + ', ' + BG.timeLabel(f); }
  function planKeys() { var g = BG.guest().plan.filter(function (k) { return k === dates.fri || k === dates.sat; }); return g.length ? g : [dates.fri, dates.sat].sort(); }
  function planUrl() { return U.abs('weekend.html') + '?plan=' + planKeys().join(','); }
  function planText() {
    var r = recs(), keys = planKeys(), L = ['Our weekend at Bimini Big Game Club:'];
    keys.forEach(function (k) { var rec = k === dates.fri ? r.fri : r.sat; L.push(line(rec) + (special(rec.f) ? ' (' + special(rec.f) + ')' : '')); });
    L.push(BG.content().venues.seafood.name + ', upstairs over the marina. ' + D.biz.phone); return L.join('\n');
  }

  function panel() {
    var c = BG.content(), r = recs(), rec = r[night], f = rec.f, v = c.venues[f.venue] || c.venues.seafood, saved = BG.hasPlan(rec.key), custom = !rec.flag && U.changed(rec.dayId);
    var facts = [['When', BG.timeLabel(f), 'clock', BG.fmtDate(rec.key)], ['Where', v.name, 'pin', v.where], ['Music', f.entertainment || 'Not published for this night', 'music'], ['Price', f.price || 'Not published', 'star', f.priceNote]]
      .map(function (x) { return '<div><dt>' + A.icon(x[2]) + x[0] + '</dt><dd>' + e(x[1]) + (x[3] ? '<small>' + e(x[3]) + '</small>' : '') + '</dd></div>'; }).join('');
    var menu = (f.menu || []).map(function (m) { return '<li><span class="sp-n">' + e(m.n) + (m.d ? '<small>' + e(m.d) + '</small>' : '') + '</span><b>' + (m.p === '' || m.p == null ? '' : e(BG.money(m.p))) + '</b></li>'; }).join('');
    var perks = (f.perks || []).map(function (p) { return '<li>' + A.icon('check') + '<span>' + e(p) + '</span></li>'; }).join('');
    $('[data-panel]').innerHTML = '<div class="wrap wn-grid">' +
      '<div class="wn-text">' +
      '<p class="caps wn-day">' + e(BG.fmtDate(rec.key)) + (rec.key === BG.now().key ? ' · Tonight' : '') + '</p>' +
      '<h2 class="wn-name">' + e(f.name) + '</h2>' + (f.tagline ? '<p class="hand wn-tag">' + e(f.tagline) + '</p>' : '') +
      (rec.flag === 'cancel' ? '<p class="wn-alert">' + A.icon('info') + '<span><b>Not running on this date.</b> ' + e(f.changeNote || '') + '</span></p>' : '') +
      (rec.flag === 'special' || rec.flag === 'change' ? '<p class="wn-alert">' + A.icon('info') + '<span><b>Change for this date.</b> ' + e(f.note || f.changeNote || '') + '</span></p>' : '') +
      '<p class="wn-desc">' + e(f.desc) + '</p>' +
      '<dl class="wn-facts">' + facts + '</dl>' +
      (f.regularMenu === 'no' ? '<p class="wn-alert">' + A.icon('info') + '<span><b>Good to know:</b> the regular dinner menu is not available on ' + e(f.day) + 's. The fish fry menu below is what the kitchen is serving.</span></p>' : '') +
      (perks ? '<ul class="wn-perks">' + perks + '</ul>' : '') +
      '<div class="wn-actions">' +
      '<button class="btn btn-accent' + (saved ? ' is-on' : '') + '" type="button" data-act="save" aria-pressed="' + (saved ? 'true' : 'false') + '">' + A.icon(saved ? 'check' : 'plus') + '<span>' + (saved ? 'Saved to my itinerary' : 'Save to my itinerary') + '</span></button>' +
      '<button class="btn" type="button" data-act="wa">' + A.icon('wa') + 'WhatsApp</button>' +
      '<button class="btn" type="button" data-act="copy">' + A.icon('copy') + 'Copy link</button>' +
      '<button class="btn" type="button" data-act="ics">' + A.icon('cal') + 'Add to calendar</button>' +
      '<a class="btn" href="map.html?to=' + e(f.venue || 'seafood') + '">' + A.icon('map') + 'Where is it?</a>' +
      '<a class="btn" href="#wkd-menu-h">' + A.icon('fork') + 'Browse the menu</a>' +
      '<a class="btn" href="tel:' + D.biz.phoneHref + '">' + A.icon('phone') + 'Call the resort</a>' +
      '</div>' +
      '<p class="src-line">' + (custom ? '<span class="badge badge-demo">Demo edit</span><span>Changed in the demonstration dashboard on this device. Not real restaurant information.</span>' : '<span class="badge badge-ok">' + A.icon('check') + 'Published by the club</span>' + (f.src && f.src.url ? '<span>Source: <a href="' + e(f.src.url) + '" target="_blank" rel="noopener">' + e(f.src.label) + '</a></span>' : '')) + '</p>' +
      '</div>' +
      '<div class="wn-side">' +
      '<div class="wn-photo">' + U.pic(f.img, f.name + ' at Bimini Big Game Club', { sizes: '(max-width: 900px) 100vw, 42vw', eager: true }) + '<div class="wn-stamp">' + A.stamp('BIG GAME CLUB', night === 'fri' ? 'FRI' : 'SAT', (f.from ? BG.fmtTime(f.from).replace(':00', '') : 'BIMINI') + ' · ALICE TOWN') + '</div></div>' +
      (menu ? '<div class="wn-special"><span class="hand">' + e(f.menuTitle || 'The special') + '</span><ul>' + menu + '</ul><i class="wn-special-art">' + A.line(f.art || 'fish') + '</i></div>' : '') +
      '</div></div>';
  }

  function menu() {
    var c = BG.content(), rec = recs()[night], f = rec.f, m = c.menus.filter(function (x) { return x.id === f.menuRef; })[0];
    $('[data-menu-kicker]').textContent = night === 'fri' ? 'Fried, grilled and fresh off the boat' : 'Cooked to perfection';
    $('[data-menu-title]').innerHTML = e(night === 'fri' ? 'Friday’s' : 'Saturday’s') + ' <em>menu</em>';
    if (!m) { $('[data-menu]').innerHTML = '<p class="wkd-nomenu">The club has not published a separate menu for this night. <a class="link" href="menus.html">See all menus ' + A.icon('chev') + '</a></p>'; $('[data-menu-note]').innerHTML = ''; return; }
    $('[data-menu-note]').innerHTML = e(m.note) + (m.pdf ? ' <a href="' + e(m.pdf) + '" target="_blank" rel="noopener">Original menu (PDF)</a>' : '');
    $('[data-menu]').innerHTML = m.sections.map(function (s, i) { return M.section(m, s).replace('<section class="ms"', '<section class="ms' + (i > 1 ? ' ms-more' : '') + '"'); }).join('') + (m.sections.length > 2 ? '<button class="btn wkd-more" type="button" data-more>Show the full menu (' + m.sections.slice(2).reduce(function (a, x) { return a + x.items.length; }, 0) + ' more)</button>' : '');
    $('[data-menu]').classList.remove('is-all');
  }

  function plan() {
    var r = recs(), g = BG.guest().plan;
    $('[data-stubs]').innerHTML = ['fri', 'sat'].map(function (k) {
      var rec = r[k], on = g.indexOf(rec.key) > -1, f = rec.f;
      return '<div class="stub stub-' + k + (on ? ' is-on' : '') + '"><span class="stub-d"><i>' + (k === 'fri' ? 'FRI' : 'SAT') + '</i><b>' + BG.parseKey(rec.key).d + '</b></span><span class="stub-t"><strong>' + e(f.name) + '</strong><span>' + e(BG.timeLabel(f)) + '</span><span>' + e(special(f) || f.priceNote || '') + '</span></span>' +
        '<button type="button" class="stub-b" data-stub="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + A.icon(on ? 'check' : 'plus') + '<span>' + (on ? 'Saved' : 'Save') + '</span></button></div>';
    }).join('') + (g.length ? '' : '<p class="plan-hint hand">Save a night and it lands here. Until then, the postcard shows both.</p>');
    clearTimeout(pcT); pcT = setTimeout(postcard, 60);
  }

  /* ---------- the postcard ---------- */
  var photo = null, photoReady = false;
  function fit(ctx, text, max, size, font) { do { ctx.font = font.replace('%', size); if (ctx.measureText(text).width <= max) break; size -= 2; } while (size > 14); return size; }
  function wrapText(ctx, text, x, y, max, lh, maxLines) { var words = String(text).split(' '), ln = '', n = 0; for (var i = 0; i < words.length; i++) { var t = ln ? ln + ' ' + words[i] : words[i]; if (ctx.measureText(t).width > max && ln) { ctx.fillText(ln, x, y); y += lh; n++; ln = words[i]; if (maxLines && n >= maxLines - 1) { var rest = words.slice(i).join(' '); while (ctx.measureText(rest + '…').width > max && rest.length > 4) rest = rest.slice(0, -2); ctx.fillText(rest + (rest.length < words.slice(i).join(' ').length ? '…' : ''), x, y); return y + lh; } } else ln = t; } if (ln) { ctx.fillText(ln, x, y); y += lh; } return y; }
  function arcText(ctx, text, cx, cy, r, start, dir) { var a = start; ctx.save(); for (var i = 0; i < text.length; i++) { var w = ctx.measureText(text[i]).width, da = (w + 5) / r * dir; ctx.save(); ctx.translate(cx + Math.cos(a + da / 2) * r, cy + Math.sin(a + da / 2) * r); ctx.rotate(a + da / 2 + (dir > 0 ? Math.PI / 2 : -Math.PI / 2)); ctx.fillText(text[i], -w / 2, 0); ctx.restore(); a += da; } ctx.restore(); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function postcard() {
    var cv = $('[data-postcard]'); if (!cv) return; var ctx = cv.getContext('2d'), W = 1800, H = 1200, r = recs(), keys = planKeys();
    var SER = "'Fraunces', Georgia, serif", SAN = "'Instrument Sans', Arial, sans-serif", HAND = "'Yellowtail', cursive";
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#F5EBD7'; ctx.fillRect(0, 0, W, H);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 2600; i++) { ctx.fillStyle = 'rgba(126,95,34,' + (rnd() * .08).toFixed(3) + ')'; ctx.fillRect(rnd() * W, rnd() * H, 2, 2); }
    ctx.strokeStyle = '#082D3A'; ctx.lineWidth = 8; ctx.strokeRect(34, 34, W - 68, H - 68); ctx.strokeStyle = '#C49A51'; ctx.lineWidth = 2.500; ctx.strokeRect(50, 50, W - 100, H - 100);
    // left: the photograph with big-letter title
    var px = 84, py = 84, pw = 900, ph = H - 168;
    ctx.save(); rr(ctx, px, py, pw, ph, 10); ctx.clip();
    if (photoReady) { var s = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight), dw = photo.naturalWidth * s, dh = photo.naturalHeight * s; ctx.drawImage(photo, px + (pw - dw) * .62, py + (ph - dh) / 2, dw, dh); } else { ctx.fillStyle = '#0E3D4E'; ctx.fillRect(px, py, pw, ph); }
    var g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, 'rgba(5,33,43,.55)'); g.addColorStop(.42, 'rgba(5,33,43,.05)'); g.addColorStop(1, 'rgba(5,33,43,.86)'); ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
    ctx.restore();
    ctx.save(); ctx.translate(px + 60, py + 150); ctx.rotate(-.070); ctx.fillStyle = '#E4C98F'; ctx.font = '104px ' + HAND; ctx.fillText('Greetings from', 0, 0); ctx.restore();
    ctx.textBaseline = 'alphabetic'; ctx.font = '900 250px ' + SER; var tw = ctx.measureText('BIMINI').width, sc = Math.min(1, (pw - 110) / tw);
    ctx.save(); ctx.translate(px + 52, py + 410); ctx.scale(sc, 1); ctx.fillStyle = '#082D3A'; ctx.fillText('BIMINI', 9, 9); ctx.fillStyle = '#EF7656'; ctx.fillText('BIMINI', 4, 4); ctx.fillStyle = '#FFFCF5'; ctx.fillText('BIMINI', 0, 0); ctx.restore();
    ctx.fillStyle = '#FFFCF5'; try { ctx.letterSpacing = '5px'; } catch (er) { } var cs = fit(ctx, 'BIG GAME CLUB  ·  ALICE TOWN  ·  THE BAHAMAS', pw - 130, 30, '700 %px ' + SAN); ctx.font = '700 ' + cs + 'px ' + SAN; ctx.fillText('BIG GAME CLUB  ·  ALICE TOWN  ·  THE BAHAMAS', px + 60, py + ph - 64); try { ctx.letterSpacing = '0px'; } catch (er) { }
    ctx.fillStyle = '#E4C98F'; ctx.font = '36px ' + HAND; ctx.fillText('Dock here. Dine here. Stay awhile.', px + 60, py + ph - 112);
    // right: the message side
    var x0 = 1040, xr = W - 96, y = 150;
    ctx.strokeStyle = 'rgba(8,45,58,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1008, 110); ctx.lineTo(1008, H - 110); ctx.stroke();
    // stamp
    var sx = xr - 170, sy = 96, sw = 170, sh = 210; ctx.fillStyle = '#16B8B0'; ctx.fillRect(sx, sy, sw, sh); ctx.fillStyle = '#F5EBD7';
    for (i = 0; i <= sw; i += 17) { ctx.beginPath(); ctx.arc(sx + i, sy, 6, 0, 7); ctx.arc(sx + i, sy + sh, 6, 0, 7); ctx.fill(); } for (i = 0; i <= sh; i += 17.500) { ctx.beginPath(); ctx.arc(sx, sy + i, 6, 0, 7); ctx.arc(sx + sw, sy + i, 6, 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(sx + sw / 2, sy + 98); ctx.fillStyle = '#082D3A'; for (i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(11, 0); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill(); } ctx.rotate(Math.PI / 4); ctx.fillStyle = '#FFFCF5'; for (i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.fillStyle = '#082D3A'; ctx.textAlign = 'center'; ctx.font = '700 21px ' + SAN; ctx.fillText('BIG GAME CLUB', sx + sw / 2, sy + 34); ctx.font = '600 18px ' + SAN; ctx.fillText('25°43′N 79°17′W', sx + sw / 2, sy + sh - 20);
    // postmark
    var cx = sx + 6, cy = sy + sh + 16; ctx.strokeStyle = 'rgba(184,67,31,.85)'; ctx.fillStyle = 'rgba(184,67,31,.9)'; ctx.lineWidth = 3.500; ctx.beginPath(); ctx.arc(cx, cy, 86, 0, 7); ctx.stroke(); ctx.lineWidth = 1.500; ctx.beginPath(); ctx.arc(cx, cy, 60, 0, 7); ctx.stroke();
    ctx.font = '700 17px ' + SAN; ctx.textAlign = 'left'; arcText(ctx, 'ALICE TOWN · NORTH BIMINI', cx, cy, 68, Math.PI * 1.030, 1);
    var k0 = BG.parseKey(keys[0]), mon = BG.fmtDate(keys[0], 'md').split(' ')[0].toUpperCase(); ctx.textAlign = 'center'; ctx.font = '800 21px ' + SER; ctx.fillText(mon + ' ' + keys.map(function (k) { return BG.parseKey(k).d; }).join('–'), cx, cy + 2); ctx.font = '700 17px ' + SAN; ctx.fillText(String(k0.y), cx, cy + 26);
    ctx.lineWidth = 3; for (i = 0; i < 4; i++) { ctx.beginPath(); for (var xx = 0; xx <= 130; xx += 6) { var yy = cy - 30 + i * 20 + Math.sin(xx / 12) * 5; if (xx === 0) ctx.moveTo(cx - 246 + xx, yy); else ctx.lineTo(cx - 246 + xx, yy); } ctx.stroke(); }
    // heading
    ctx.textAlign = 'left'; ctx.fillStyle = '#B8431F'; ctx.font = '92px ' + HAND; ctx.fillText('My weekend', x0, y + 60); ctx.fillStyle = '#082D3A'; ctx.font = '500 58px ' + SER; ctx.fillText('at Big Game', x0, y + 132);
    y = 404;
    keys.forEach(function (k) {
      var rec = k === dates.fri ? r.fri : r.sat, f = rec.f, max = xr - x0;
      ctx.fillStyle = '#0A7872'; ctx.font = '700 25px ' + SAN; try { ctx.letterSpacing = '5px'; } catch (er) { } ctx.fillText(BG.fmtDate(k).toUpperCase(), x0, y); try { ctx.letterSpacing = '0px'; } catch (er) { }
      ctx.fillStyle = '#082D3A'; var fs = fit(ctx, f.name, max, 68, '600 %px ' + SER); ctx.font = '600 ' + fs + 'px ' + SER; ctx.fillText(f.name, x0, y + 70);
      ctx.font = '500 29px ' + SAN; ctx.fillStyle = '#0A2A36'; var yy2 = wrapText(ctx, BG.timeLabel(f) + (f.entertainment ? '  ·  ' + f.entertainment : ''), x0, y + 116, max, 38, 2);
      var sp = special(f); if (sp) { ctx.font = '700 28px ' + SAN; ctx.fillStyle = '#B8431F'; yy2 = wrapText(ctx, sp, x0, yy2 + 4, max, 37, 2); }
      ctx.strokeStyle = 'rgba(8,45,58,.3)'; ctx.lineWidth = 2; ctx.setLineDash([3, 8]); ctx.beginPath(); ctx.moveTo(x0, yy2 + 6); ctx.lineTo(xr, yy2 + 6); ctx.stroke(); ctx.setLineDash([]);
      y = yy2 + 52;
    });
    var v = BG.content().venues.seafood; ctx.fillStyle = '#082D3A'; ctx.font = '600 29px ' + SER; var fy = H - 190; fit(ctx, v.name, xr - x0, 29, '600 %px ' + SER); ctx.fillText(v.name, x0, fy);
    ctx.font = '500 24px ' + SAN; ctx.fillText('Upstairs, overlooking the marina  ·  ' + D.biz.phone, x0, fy + 36);
    ctx.font = '400 18px ' + SAN; ctx.fillStyle = 'rgba(10,42,54,.72)'; ctx.fillText('Concept preview. Please confirm times and prices with the restaurant.', x0, fy + 76);
    cv.setAttribute('data-drawn', keys.join(','));
  }
  function loadPhoto() { photo = new Image(); photo.onload = function () { photoReady = true; postcard(); }; photo.src = 'img/hero.webp'; if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("900 250px 'Fraunces'"), document.fonts.load("104px 'Yellowtail'"), document.fonts.load("700 30px 'Instrument Sans'")]).then(postcard, postcard); }

  function setNight(n, focus) {
    night = n === 'sat' ? 'sat' : 'fri'; document.body.setAttribute('data-night', night);
    $$('[data-night-tab]').forEach(function (b) { var on = b.getAttribute('data-night-tab') === night; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    var mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.setAttribute('content', night === 'sat' ? '#05212B' : '#16B8B0');
    try { history.replaceState(null, '', '#' + night); } catch (er) { }
    panel(); menu(); M.syncPicks();
  }
  function act(a) {
    var r = recs(), rec = r[night], c = BG.content();
    if (a === 'save') { var on = BG.togglePlan(rec.key); U.toast(on ? rec.f.name + ' saved to your itinerary' : 'Removed from your itinerary'); }
    if (a === 'wa') { var t = line(rec) + ' at Bimini Big Game Club. ' + (special(rec.f) ? special(rec.f) + '. ' : '') + U.abs('weekend.html#' + night); window.__lastShare = { wa: 'https://wa.me/?text=' + encodeURIComponent(t) }; window.open(window.__lastShare.wa, '_blank', 'noopener'); }
    if (a === 'copy') U.copy(U.abs('weekend.html#' + night)).then(function () { window.__lastCopied = U.abs('weekend.html#' + night); U.toast('Link copied'); });
    if (a === 'ics') { U.download('big-game-' + night + '-' + rec.key + '.ics', BG.icsFor(c, [rec.key]), 'text/calendar'); U.toast('Calendar file saved for ' + BG.fmtDate(rec.key, 'short')); }
  }
  function planAct(a) {
    var keys = planKeys(), c = BG.content();
    if (a === 'wa') { var t = planText() + '\n' + planUrl(); window.__lastShare = { wa: 'https://wa.me/?text=' + encodeURIComponent(t), text: t }; window.open(window.__lastShare.wa, '_blank', 'noopener'); }
    if (a === 'copy') U.copy(planUrl()).then(function () { window.__lastCopied = planUrl(); U.toast('Weekend link copied. Send it to your crew.'); });
    if (a === 'ics') { U.download('my-weekend-at-big-game.ics', BG.icsFor(c, keys), 'text/calendar'); U.toast(keys.length + (keys.length === 1 ? ' event' : ' events') + ' saved to a calendar file'); }
    if (a === 'postcard') { postcard(); var cv = $('[data-postcard]'); cv.toBlob(function (b) { if (!b) { U.toast('Your browser could not create the image.'); return; } U.download('my-weekend-at-big-game.png', b); U.toast('Postcard saved'); }, 'image/png'); }
  }
  function shared() {
    var q = U.qs.get('plan'), el = $('[data-shared]'); if (!q || !el) return;
    var keys = q.split(',').filter(function (k) { return /^\d{4}-\d\d-\d\d$/.test(k); }); if (!keys.length) return;
    var c = BG.content(), names = keys.map(function (k) { var rec = BG.featureOn(c, k); return BG.fmtDate(k, 'short') + ': ' + rec.f.name; });
    el.hidden = false; el.innerHTML = '<div class="wrap">' + A.icon('send') + '<span><b>A weekend plan was shared with you.</b> ' + e(names.join(' · ')) + '</span><button class="btn btn-s btn-navy" type="button" data-take>Save to my itinerary</button></div>';
    el.addEventListener('click', function (ev) { if (ev.target.closest('[data-take]')) { var g = BG.guest().plan.slice(); keys.forEach(function (k) { if (g.indexOf(k) < 0) g.push(k); }); BG.setPlan(g); U.toast('Saved to your itinerary'); el.hidden = true; } });
  }

  window.BGPAGE = {
    init: function () {
      var now = BG.now(); dates = { fri: BG.nextDow(now, 5), sat: BG.nextDow(now, 6) };
      var h = (window.location.hash || '').replace('#', ''); night = h === 'sat' ? 'sat' : (h === 'fri' ? 'fri' : (now.dow === 6 ? 'sat' : 'fri'));
      document.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-night-tab]'); if (t) { setNight(t.getAttribute('data-night-tab')); return; }
        var a = ev.target.closest('[data-act]'); if (a) { act(a.getAttribute('data-act')); return; }
        var p = ev.target.closest('[data-plan]'); if (p) { planAct(p.getAttribute('data-plan')); return; }
        if (ev.target.closest('[data-more]')) { $('[data-menu]').classList.add('is-all'); return; }
        var s = ev.target.closest('[data-stub]'); if (s) { var k = dates[s.getAttribute('data-stub')]; var on = BG.togglePlan(k); U.toast(on ? 'Saved to your itinerary' : 'Removed from your itinerary'); }
      });
      $('.wkd-toggle').addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); setNight(night === 'fri' ? 'sat' : 'fri', true); } });
      window.addEventListener('hashchange', function () { var hh = window.location.hash.replace('#', ''); if ((hh === 'fri' || hh === 'sat') && hh !== night) setNight(hh); });
      M.bind(document); shared(); loadPhoto();
    },
    render: function () {
      var r = recs(); ['fri', 'sat'].forEach(function (k) { $('[data-date="' + k + '"]').textContent = BG.fmtDate(r[k].key, 'md'); $('[data-name="' + k + '"]').textContent = r[k].f.name; });
      setNight(night); plan();
    },
    guest: function () { panel(); plan(); M.syncPicks(); }
  };
})();
