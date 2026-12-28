/* Cold Mil Fleet Dolphin Cruises: site behaviour. No framework, no tracking. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } } };

  /* ---------- header ---------- */
  var hdr = $('[data-hdr]');
  function onScroll() { if (hdr) hdr.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- mobile menu ---------- */
  var menu = $('[data-menu]'), menuBtn = $('[data-menu-open]');
  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open; menuBtn && menuBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) { var c = $('[data-menu-close]', menu); c && c.focus(); } else if (menuBtn) menuBtn.focus();
    updateBar();
  }
  menuBtn && menuBtn.addEventListener('click', function () { setMenu(true); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  menu && menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  menu && $$('a[href^="#"], a[href$=".html"]', menu).forEach(function (a) { a.addEventListener('click', function () { if (!menu.hidden) { menu.hidden = true; document.documentElement.style.overflow = ''; } }); });

  /* ---------- booking sheet ---------- */
  var sheet = $('#book-sheet');
  var canDialog = sheet && typeof sheet.showModal === 'function';
  $$('[data-book-open]').forEach(function (a) {
    // keep FareHarbor's lightframe from grabbing this link: the sheet asks which cruise first
    a.setAttribute('data-href', a.getAttribute('href'));
    if (canDialog) { a.setAttribute('href', '#book'); a.removeAttribute('data-fh'); a.setAttribute('aria-haspopup', 'dialog'); }
    a.addEventListener('click', function (e) {
      if (!canDialog) return;
      e.preventDefault();
      if (menu && !menu.hidden) { menu.hidden = true; document.documentElement.style.overflow = ''; }
      sheet.showModal();
    });
  });
  if (sheet) {
    $$('[data-sheet-close]', sheet).forEach(function (b) { b.addEventListener('click', function () { sheet.close(); }); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
    $$('a', sheet).forEach(function (a) { a.addEventListener('click', function () { setTimeout(function () { if (sheet.open) sheet.close(); }, 50); }); });
  }

  /* ---------- hero: daytime / sunset ---------- */
  var hero = $('.hero');
  var calcSet = null; // set by the calculator
  function setMode(mode, user) {
    if (!hero || (mode !== 'day' && mode !== 'sunset')) return;
    var changed = hero.getAttribute('data-mode') !== mode;
    hero.setAttribute('data-mode', mode);
    $$('.sky [role="radio"]', hero).forEach(function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1;
    });
    $$('[data-face]', hero).forEach(function (f) {
      var on = f.getAttribute('data-face') === mode; f.hidden = !on;
      if (on && changed && !reduce) { f.classList.remove('is-in'); void f.offsetWidth; f.classList.add('is-in'); }
    });
    $$('[data-line]', hero).forEach(function (l) { l.hidden = l.getAttribute('data-line') !== mode; });
    if (mode === 'sunset') { var img = $('.hero__pic--sunset img', hero); if (img && img.loading === 'lazy') img.loading = 'eager'; }
    if (user) { store.set('cm-mode', mode); if (calcSet) calcSet(mode); }
  }
  if (hero) {
    var radios = $$('.sky [role="radio"]', hero);
    radios.forEach(function (b, i) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode'), true); });
      b.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
        e.preventDefault(); var n = radios[(i + 1) % radios.length]; n.focus(); n.click();
      });
    });
    var q = new URLSearchParams(location.search).get('mode');
    setMode(q === 'sunset' || q === 'day' ? q : (store.get('cm-mode') || 'day'), false);
    // warm the sunset photo once the page has settled so the first switch is instant
    window.addEventListener('load', function () { setTimeout(function () { var i = $('.hero__pic--sunset img', hero); if (i) i.loading = 'eager'; }, 1200); });
    var dayImg = $('.hero__pic--day img', hero);
    var ready = function () { hero.classList.add('is-ready'); };
    if (dayImg && !dayImg.complete) { dayImg.addEventListener('load', ready); dayImg.addEventListener('error', ready); } else ready();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { hero.classList.toggle('is-off', !es[0].isIntersecting); }).observe(hero);
  }

  /* ---------- calculator ---------- */
  var calc = $('[data-calc]');
  if (calc) {
    var P = {
      day: +calc.dataset.priceDay, sunset: +calc.dataset.priceSunset,
      small: +calc.dataset.smallPrice, smallMax: +calc.dataset.smallMax,
      large: +calc.dataset.largeFrom, largeMax: +calc.dataset.largeMax, grat: +calc.dataset.gratuity,
    };
    var FH = {};
    $$('.tk [data-fh]').forEach(function (a) { var f = a.closest('[data-face]'); if (f) FH[f.getAttribute('data-face')] = a.getAttribute('href'); });
    var input = $('#party', calc), range = $('.calc__range', calc), out = function (k) { return $('[data-out="' + k + '"]', calc); };
    var bookA = $('[data-book]', calc);
    if (!FH.day && bookA) FH.day = bookA.getAttribute('href');
    if (!FH.sunset) { var s = document.querySelector('a[href*="/items/27556/"]'); if (s) FH.sunset = s.getAttribute('href'); }
    var sel = function () { var r = $('input[name="cruise"]:checked', calc); return r ? r.value : 'day'; };
    var party = function () { var n = parseInt(input.value, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(99, n)); };
    var rowsEl = out('rows');
    var ROWS = [
      { k: 'day', name: 'Daytime cruise', sub: money(P.day) + ' a guest' },
      { k: 'sunset', name: 'Sunset cruise', sub: money(P.sunset) + ' a guest' },
      { k: 'small', name: "Captain Philip's private sunset hour", sub: 'Up to ' + P.smallMax + ' guests, flat ' + money(P.small) },
      { k: 'large', name: 'Private 50-foot boat', sub: 'Up to ' + P.largeMax + ' guests, from ' + money(P.large) + ' plus 15% gratuity' },
    ];
    rowsEl.innerHTML = ROWS.map(function (r) {
      return '<li data-k="' + r.k + '"><span class="cmp__name">' + r.name + '<small>' + r.sub + '</small></span><span class="cmp__tot"></span><span class="cmp__bar"><i></i></span></li>';
    }).join('');
    var render = function () {
      var n = party(), c = sel(), price = P[c];
      var t = { day: n * P.day, sunset: n * P.sunset, small: n <= P.smallMax ? P.small : null, large: n <= P.largeMax ? Math.round(P.large * (1 + P.grat)) : null };
      var max = Math.max(t.day, t.sunset, t.small || 0, t.large || 0);
      var guests = n === 1 ? '1 guest' : n + ' guests';
      out('label').textContent = (c === 'day' ? 'Daytime' : 'Sunset') + ' cruise for ' + guests;
      out('total').textContent = money(n * price);
      out('math').textContent = guests + ' × ' + money(price) + ', before tax and fees';
      if (bookA && FH[c]) { bookA.setAttribute('href', FH[c]); bookA.textContent = 'Book the ' + (c === 'day' ? 'daytime' : 'sunset') + ' cruise'; }
      ROWS.forEach(function (r) {
        var li = $('[data-k="' + r.k + '"]', rowsEl), v = t[r.k], tot = $('.cmp__tot', li), bar = $('.cmp__bar i', li);
        li.classList.toggle('is-sel', r.k === c);
        li.classList.toggle('is-off', v === null);
        if (v === null) {
          tot.innerHTML = '<span class="sr">Not available for ' + guests + '. </span>Over ' + (r.k === 'small' ? P.smallMax : P.largeMax) + '<small>guests</small>';
          bar.style.width = '100%';
        } else {
          tot.innerHTML = (r.k === 'large' ? '<span class="cmp__from">from </span>' : '') + money(v) + '<small>' + (n > 1 ? 'about ' + money(v / n) + ' a guest' : 'for 1 guest') + '</small>';
          bar.style.width = Math.max(3, (v / max) * 100).toFixed(1) + '%';
        }
      });
      var ins = '', sunsetTot = n * P.sunset;
      if (n <= P.smallMax) {
        var d = P.small - sunsetTot;
        ins = d > 0 ? 'For ' + guests + ', a private sunset hour with Captain Philip costs ' + money(d) + ' more than ' + guests + ' on the sunset cruise. You get the boat to yourselves. Call to book it.'
          : d === 0 ? 'For ' + guests + ', a private sunset hour with Captain Philip costs the same as the sunset cruise. Call to book it.'
          : 'For ' + guests + ', a private sunset hour with Captain Philip costs ' + money(-d) + ' less than ' + guests + ' on the sunset cruise. Call to book it.';
      } else if (n > P.largeMax) {
        ins = 'Bringing more than ' + P.largeMax + ' people? Call (251) 943-3510 and the crew will help you plan it.';
      } else if (n >= 30) {
        var L = t.large, dd = L - sunsetTot;
        ins = 'A private 50-foot boat starts at ' + money(L) + ' with the 15% gratuity. ' + (dd > 0 ? 'That is ' + money(dd) + ' more than ' + guests + ' on the sunset cruise.' : dd === 0 ? 'That is the same as ' + guests + ' on the sunset cruise.' : 'That is ' + money(-dd) + ' less than ' + guests + ' on the sunset cruise.') + ' Call for exact private pricing.';
      } else {
        ins = 'Every guest pays the same price, from babies to grandparents.';
      }
      out('insight').textContent = ins;
      $$('[data-inq-link]').forEach(function (l) { l.setAttribute('href', 'private-cruises.html?guests=' + n + '#inquiry'); });
      if (range && +range.value !== Math.min(n, 60)) range.value = Math.min(n, 60);
    };
    calcSet = function (mode) { var r = $('input[name="cruise"][value="' + mode + '"]', calc); if (r) { r.checked = true; render(); } };
    $$('input[name="cruise"]', calc).forEach(function (r) { r.addEventListener('change', render); });
    input.addEventListener('input', function () { if (input.value !== '') render(); });
    input.addEventListener('change', function () { input.value = party(); render(); });
    input.addEventListener('blur', function () { input.value = party(); render(); });
    range && range.addEventListener('input', function () { input.value = range.value; render(); });
    $$('[data-step]', calc).forEach(function (b) { b.addEventListener('click', function () { input.value = Math.max(1, Math.min(99, party() + +b.dataset.step)); render(); }); });
    $$('[data-compare]').forEach(function (a) { a.addEventListener('click', function () { calcSet(a.getAttribute('data-compare')); }); });
    var m0 = store.get('cm-mode'); if (m0) calcSet(m0); else render();
  }

  /* ---------- gallery lightbox ---------- */
  var lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var list = [], idx = 0, lbImg = $('.lb__img', lb), cap = $('.lb__cap', lb), count = $('.lb__count', lb);
    var show = function (i) {
      idx = (i + list.length) % list.length; var it = list[idx];
      lbImg.src = it.getAttribute('data-full'); lbImg.alt = it.getAttribute('data-alt');
      cap.textContent = it.getAttribute('data-alt'); count.textContent = (idx + 1) + ' of ' + list.length;
    };
    $$('[data-gallery]').forEach(function (g) {
      var items = $$('.gal__item', g);
      items.forEach(function (it, i) { it.addEventListener('click', function () { list = items; show(i); lb.showModal(); }); });
    });
    $$('[data-lb]', lb).forEach(function (b) { b.addEventListener('click', function () { show(idx + +b.getAttribute('data-lb')); }); });
    $('[data-lb-close]', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__fig')) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'ArrowLeft') show(idx - 1); });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- chart ping when it scrolls into view ---------- */
  var chart = $('.chart');
  if (chart && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { chart.classList.add('is-seen'); co.disconnect(); } }, { threshold: 0.45 });
    co.observe(chart);
  }

  /* ---------- mobile booking bar: hidden while another booking button is on screen ---------- */
  var bar = $('[data-mbar]'), blockers = $$('.tk, .sec--book, .ftr, .calc__cta');
  var onScreen = new Set();
  function updateBar() { if (bar) bar.classList.toggle('is-hidden', onScreen.size > 0 || (menu && !menu.hidden)); }
  if (bar && 'IntersectionObserver' in window) {
    var bo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) onScreen.add(e.target); else onScreen.delete(e.target); }); updateBar(); }, { threshold: 0.2 });
    blockers.forEach(function (b) { bo.observe(b); });
  }

  /* ---------- private cruise inquiry: writes an email, sends nothing by itself ---------- */
  var form = $('[data-inquiry]');
  if (form) {
    var qg = parseInt(new URLSearchParams(location.search).get('guests'), 10);
    if (qg >= 1 && qg <= 49 && form.elements.size) form.elements.size.value = qg;
    var done = $('[data-done]'), err = $('[data-err]', form), text = $('[data-text]');
    var EMAIL = 'coldmilfleet@yahoo.com';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, miss = [];
      [['name', 'your name'], ['phone', 'a phone number'], ['size', 'your group size']].forEach(function (p) {
        var el = f[p[0]], ok = el.value.trim() !== '' && el.checkValidity();
        el.setAttribute('aria-invalid', String(!ok)); if (!ok) miss.push(p[1]);
      });
      var size = parseInt(f.size.value, 10);
      if (f.email.value.trim() && !f.email.checkValidity()) { f.email.setAttribute('aria-invalid', 'true'); miss.push('a valid email address'); } else f.email.removeAttribute('aria-invalid');
      if (miss.length) { err.hidden = false; err.textContent = 'Add ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' so the crew can get back to you.'; var first = form.querySelector('[aria-invalid="true"]'); first && first.focus(); return; }
      err.hidden = true;
      var occ = (form.querySelector('input[name="occasion"]:checked') || {}).value || 'Not given';
      var body = [
        'Hello Cold Mil Fleet,', '', 'I would like to ask about a private dolphin cruise.', '',
        'Name: ' + f.name.value.trim(), 'Phone: ' + f.phone.value.trim(), 'Email: ' + (f.email.value.trim() || 'Not given'),
        'Group size: ' + size, 'Date in mind: ' + (f.date.value || 'Flexible'), 'Boat: ' + (f.boat.value || 'Not sure yet'), 'Occasion: ' + occ,
        '', f.notes.value.trim() ? 'Notes: ' + f.notes.value.trim() : '', '', 'Thank you!'
      ].filter(function (l, i, a) { return !(l === '' && a[i - 1] === ''); }).join('\n');
      var subject = 'Private cruise inquiry: ' + size + ' guests' + (occ !== 'Not given' ? ', ' + occ.toLowerCase() : '');
      text.textContent = 'To: ' + EMAIL + '\nSubject: ' + subject + '\n\n' + body;
      form.hidden = true; done.hidden = false; done.focus();
      var a = document.createElement('a'); a.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); a.rel = 'noopener';
      try { a.click(); } catch (x) { /* no mail app */ }
    });
    $('[data-again]').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
    $('[data-copy]').addEventListener('click', function () {
      var b = this, t = text.textContent;
      var ok = function () { var s = $('span', b); s.textContent = 'Copied'; setTimeout(function () { s.textContent = 'Copy the text'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () {}); else { var r = document.createRange(); r.selectNodeContents(text); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); ok(); }
    });
  }

  /* ---------- back to top ---------- */
  $$('[data-top]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); var m = $('#main'); }); });
})();
