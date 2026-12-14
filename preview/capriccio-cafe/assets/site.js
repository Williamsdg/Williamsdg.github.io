/* Capriccio Cafe concept: public pages. Everything here re-renders when the demo dashboard publishes a change. */
(function () {
  'use strict';
  var C = window.Cap, A = window.Art, esc = C.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.dataset.page;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var PLACE_ITEMS = {
    milano: { en: 'Milan', owner: true },
    parma: { en: 'Parma', ids: ['savory-crepes-parma', 'sandwiches-prosciutto'] },
    bologna: { en: 'Bologna', ids: ['sandwiches-mortadella-di-bologna'] },
    firenze: { en: 'Florence', ids: ['savory-crepes-firenze'] },
    roma: { en: 'Rome', ids: ['savory-crepes-the-roman'] },
    napoli: { en: 'Naples', ids: ['savory-crepes-napoli'] }
  };
  var SINGULAR = { 'savory-crepes': 'Savory crepe', 'sweet-crepes': 'Sweet crepe', sandwiches: 'Sandwich', salads: 'Salad' };
  var GALLERY_ALT = { 'img/crepe-nutella.webp': 'A crepe with Nutella and strawberries', 'img/croissant.webp': 'A croissant sandwich', 'img/crepe-mocha.webp': 'A crepe beside a coffee topped with whipped cream', 'img/storefront-wide.webp': 'The Capriccio storefront', 'img/storefront.webp': 'The Capriccio sign above the front door' };
  var GUIDE_ORDER = ['espresso', 'doppio', 'macchiato', 'conpanna', 'nutella', 'cappuccino', 'latte', 'long', 'aulait'];
  var GUIDE_FALLBACK = { espresso: 'Hot or iced.' };
  var curPlace = 'parma', curGuide = 'cappuccino';

  function setText(sel, text) { $$(sel).forEach(function (el) { el.textContent = text; }); }
  function setHref(sel, href) { $$(sel).forEach(function (el) { el.setAttribute('href', href); }); }

  /* ---------- business info, bound everywhere ---------- */
  function bindBiz(s) {
    var st = C.openStatus(s), b = s.biz;
    setText('[data-b="address"]', C.addressLine(s));
    $$('[data-b="address-2line"]').forEach(function (el) { el.innerHTML = esc(b.address) + '<br>' + esc(b.city + ', ' + b.region + ' ' + b.zip); });
    setHref('[data-b="address-link"],[data-b="directions"]', C.mapsUrl(s));
    $$('[data-b="phone"]').forEach(function (el) { el.textContent = b.phone; el.href = C.telHref(s); });
    setHref('[data-b="phone-btn"]', C.telHref(s));
    setText('[data-b="phone-text"]', b.phone);
    $$('[data-b="email"]').forEach(function (el) { el.textContent = b.email; el.href = 'mailto:' + b.email; });
    $$('[data-b="status"]').forEach(function (el) { el.textContent = st.text; el.classList.toggle('is-open', st.open); });
    setText('[data-b="status-text"]', st.text);
    setText('[data-b="kitchen"]', C.kitchenSentence(s));
    setText('[data-b="hours-sentence"]', C.hoursSentence(s));
    var rows = C.hoursRows(s), today = C.DAYS[C.nowCT().day];
    $$('[data-b="hours-rows"]').forEach(function (el) {
      el.innerHTML = rows.map(function (r) { return '<tr class="' + (r.closed ? 'closed' : '') + (r.days.indexOf(today) >= 0 ? ' today' : '') + '"><th scope="row">' + esc(r.days) + '</th><td>' + esc(r.hours) + '</td></tr>'; }).join('');
    });
    $$('[data-b="hours-list"]').forEach(function (el) { el.innerHTML = rows.map(function (r) { return '<li>' + esc(r.days) + ', ' + esc(r.closed ? 'closed' : r.hours) + '</li>'; }).join(''); });
    $$('[data-b="hours-short"]').forEach(function (el) {
      var open = rows.filter(function (r) { return !r.closed; }), closed = b.hours.map(function (h, i) { return h.closed ? C.DAYS[i] + 's' : null; }).filter(Boolean);
      var same = open.every(function (r) { return r.hours === open[0].hours; });
      el.innerHTML = same && open.length ? esc(open[0].hours) + (closed.length ? '<br>Closed ' + esc(closed.join(' and ')) : '<br>Every day')
        : open.map(function (r) { return esc(r.days + ': ' + r.hours); }).join('<br>');
    });
    $$('[data-b="holidays"]').forEach(function (el) {
      var h = C.upcomingHolidays(s);
      el.innerHTML = h.length ? '<table class="hours" style="margin-top:22px"><caption>Holiday hours</caption><tbody>' + h.map(function (x) {
        return '<tr class="' + (x.closed ? 'closed' : '') + '"><th scope="row">' + esc(x.label || 'Holiday') + ', ' + C.fmtDate(x.date, { weekday: 'short' }) + '</th><td>' + (x.closed ? 'Closed' : C.fmtTime(x.open) + ' to ' + C.fmtTime(x.close)) + '</td></tr>';
      }).join('') + '</tbody></table>' : '';
    });
    $$('[data-b="map"]').forEach(function (el) { var u = C.mapEmbed(s); if (el.getAttribute('src') !== u) el.setAttribute('src', u); });
    $$('[data-b="notice"]').forEach(function (el) { var a = C.announcement(s); el.hidden = !a; el.textContent = a ? a.text : ''; });
    $$('[data-b="today-date"]').forEach(function (el) { el.textContent = C.fmtDate(C.nowCT().date, { weekday: 'long', month: 'long', day: 'numeric' }); });
    $$('[data-clover]').forEach(function (el) { el.href = C.cloverUrl(s, el.getAttribute('data-clover') || ''); el.target = '_blank'; });
    $$('[data-social]').forEach(function (el) { var u = b.social[el.dataset.social]; if (u) { el.href = u; el.target = '_blank'; el.hidden = false; } else { el.hidden = true; } });
    $$('[data-place]').forEach(function (el) { var on = b.clover.placements[el.dataset.place] !== false; if (el.dataset.place === 'mobileBar' && page === 'order') on = false; el.hidden = !on; });
  }

  /* ---------- editable content ---------- */
  function bindContent(s) {
    var c = s.content;
    $$('[data-c]').forEach(function (el) { if (c[el.dataset.c] != null) el.textContent = c[el.dataset.c]; });
    $$('[data-c-paras]').forEach(function (el) { var a = c[el.dataset.cParas] || []; el.innerHTML = a.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); });
    $$('[data-c-img]').forEach(function (el) { var v = c[el.dataset.cImg]; if (v && el.getAttribute('src') !== v) el.setAttribute('src', v); });
    $$('[data-faqs]').forEach(function (el) {
      var open = $$('details[open]', el).map(function (d) { return d.dataset.i; });
      el.innerHTML = (c.faqs || []).map(function (f, i) { return '<details data-i="' + i + '"' + (open.indexOf(String(i)) >= 0 ? ' open' : '') + '><summary>' + esc(f.q) + '</summary><p>' + esc(C.fillTokens(s, f.a)) + '</p></details>'; }).join('');
    });
    $$('[data-gallery]').forEach(function (el) {
      var key = (c.gallery || []).join('|'); if (el.dataset.key === key) return; el.dataset.key = key;
      el.innerHTML = (c.gallery || []).map(function (p) { return '<figure><img src="' + esc(p) + '" loading="lazy" alt="' + esc(GALLERY_ALT[p] || 'Photo from Capriccio Cafe') + '"></figure>'; }).join('');
    });
    $$('[data-pills]').forEach(function (el) { el.innerHTML = String(s.flavors[el.dataset.pills] || '').split(',').map(function (x) { return '<li>' + esc(x.trim()) + '</li>'; }).join(''); });
    $$('[data-catnote]').forEach(function (el) { var cat = s.cats.filter(function (x) { return x.id === el.dataset.catnote; })[0]; el.textContent = cat ? cat.note : ''; });
  }

  /* ---------- menu lists ---------- */
  function row(s, it, compact) {
    var tags = (it.seasonal ? '<span class="tag">Seasonal</span>' : '') + (!it.available ? '<span class="tag tag--out">Sold out today</span>' : '');
    return '<li class="' + (it.available ? '' : 'out') + '"><span class="n">' + esc(it.name) + '</span>' + tags + '<span class="dots"></span><span class="p">' + C.price(it.price) + '</span>' +
      (!compact && it.desc ? '<span class="d">' + esc(it.desc) + '</span>' : '') + '</li>';
  }
  function lists(s) {
    $$('[data-list]').forEach(function (el) {
      el.innerHTML = C.itemsIn(s, el.dataset.list).map(function (it) { return row(s, it, el.hasAttribute('data-compact')); }).join('');
    });
    $$('[data-order-favs]').forEach(function (el) {
      var f = s.items.filter(function (i) { return i.featured && i.available && i.clover; });
      el.innerHTML = f.map(function (it) { return '<li><a class="n link" href="' + esc(C.cloverUrl(s, it)) + '" target="_blank" rel="noopener">' + esc(it.name) + '</a><span class="dots"></span><span class="p">' + C.price(it.price) + '</span></li>'; }).join('') || '<li>No featured items right now.</li>';
    });
    $$('[data-order-cats]').forEach(function (el) {
      el.innerHTML = s.cats.map(function (c) { return '<li><a href="menu.html#cat-' + esc(c.id) + '" style="text-decoration:none">' + esc(c.name) + '</a></li>'; }).join('');
    });
  }

  /* ---------- specials ---------- */
  function until(sp) {
    var t = C.nowCT().date;
    if (!sp.end) return '';
    if (sp.end === t) return 'Today only';
    var days = Math.round((new Date(sp.end + 'T12:00:00Z') - new Date(t + 'T12:00:00Z')) / 864e5);
    return 'Through ' + (days < 7 ? C.fmtDate(sp.end, { weekday: 'long', month: undefined, day: undefined }) : C.fmtDate(sp.end));
  }
  function chalk(s, sp, i) {
    return '<li class="chalk' + (sp.soldOut ? ' sold' : '') + '" style="--i:' + i + '">' +
      (sp.photo ? '<img src="' + esc(sp.photo) + '" alt="' + esc(sp.name) + '" loading="lazy">' : '') +
      '<span class="k">' + esc(sp.kind || 'Special') + '</span>' +
      '<h3><span>' + esc(sp.name) + '</span><span class="p">' + C.price(sp.price) + '</span></h3>' +
      (sp.desc ? '<p>' + esc(sp.desc) + '</p>' : '') +
      (sp.soldOut ? '<span class="soldtag">Sold out</span>' : '<span class="until">' + esc(until(sp)) + '</span>' +
        (s.biz.clover.placements.specials !== false ? ' &nbsp; <a href="' + esc(C.cloverUrl(s, sp.clover)) + '" target="_blank" rel="noopener">Order on Clover</a>' : '')) + '</li>';
  }
  function specials(s) {
    var act = C.activeSpecials(s), dateTxt = C.fmtDate(C.nowCT().date, { weekday: 'long', month: 'long', day: 'numeric' });
    $$('[data-specials]').forEach(function (el) {
      var mode = el.dataset.specials, list = mode === 'home' ? act.filter(function (x) { return x.home; }) : act;
      if (mode === 'strip') {
        el.hidden = !list.length;
        el.innerHTML = list.length ? '<b>On the board today:</b> ' + list.map(function (x) { return esc(x.name) + (x.soldOut ? ' (sold out)' : ''); }).join(', ') + ' &nbsp; <a href="specials.html">See the specials</a>' : '';
        return;
      }
      var demo = list.some(function (x) { return x.demo; });
      el.innerHTML = (mode === 'home' ? '<h2>Today’s specials</h2>' : '<h2 class="sr">On the board</h2>') + '<p class="sub">' + esc(dateTxt) + '</p>' +
        (list.length ? '<ul class="board-list' + (el.dataset.seen ? '' : ' pending') + '">' + list.map(function (sp, i) { return chalk(s, sp, i); }).join('') + '</ul>'
          : '<p class="empty">Nothing extra on the board right now. The full menu is on every day.</p>') +
        '<div class="board-foot"><span>' + (demo ? 'Sample specials for this preview, built from the current menu.' : '') + '</span>' +
        (mode === 'home' ? '<a class="btn btn--light btn--sm" href="specials.html">All specials</a>' : '<a class="btn btn--light btn--sm" href="menu.html">See the full menu</a>') + '</div>';
      if (!el.dataset.seen) watch(el, function () { el.dataset.seen = '1'; var ul = $('.board-list', el); if (ul && !reduce) ul.classList.add('write'); });
    });
    $$('[data-upcoming]').forEach(function (el) {
      var up = s.specials.filter(function (x) { return C.specialState(x) === 'upcoming'; }).sort(function (a, b) { return a.start < b.start ? -1 : 1; });
      var wrap = $('[data-upcoming-wrap]'); if (wrap) wrap.hidden = !up.length;
      el.innerHTML = up.map(function (x) { return '<li><span class="n">' + esc(x.name) + '</span><span class="tag">' + esc(x.kind || '') + '</span><span class="dots"></span><span class="p">from ' + C.fmtDate(x.start, { weekday: 'short' }) + '</span>' + (x.desc ? '<span class="d">' + esc(x.desc) + '</span>' : '') + '</li>'; }).join('');
    });
  }

  /* ---------- illustrations ---------- */
  function art() {
    $$('[data-art]').forEach(function (el) {
      if (el.dataset.done) return; el.dataset.done = '1';
      var k = el.dataset.art;
      if (k === 'stamp') el.outerHTML = A.stamp();
      else if (k === 'stamp-rosso') el.outerHTML = A.stamp({ fill: 'var(--rosso)', top: 'Destin', bottom: 'Florida · 32541' });
      else if (k === 'postmark') el.outerHTML = A.postmark('DESTIN FL');
      else if (k === 'bean') el.outerHTML = A.bean(-18);
      else if (k === 'cup-hero') el.innerHTML = A.cup('cappuccino', { labels: true });
      else if (k === 'italy') { el.innerHTML = A.italy(); bindMap(el); }
    });
  }
  function cups(s) {
    $$('[data-cups]').forEach(function (el) {
      var sel = el.dataset.sel || '';
      el.innerHTML = el.dataset.cups.split(',').map(function (k) {
        var it = s.items.filter(function (i) { return i.guide === k; })[0], d = A.DRINKS[k];
        return '<button class="cup-tile' + (sel === k ? ' pour' : '') + '" type="button" data-k="' + k + '" aria-pressed="' + (sel === k) + '">' + A.cup(k) + '<b>' + esc(it ? it.name : d.name) + '</b><small>' + esc((it && it.desc) || GUIDE_FALLBACK[k] || '') + '</small></button>';
      }).join('');
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.cup-tile'); if (!t) return;
    var wrap = t.parentNode; wrap.dataset.sel = t.dataset.k;
    $$('.cup-tile', wrap).forEach(function (b) { b.setAttribute('aria-pressed', b === t); b.classList.remove('pour'); });
    void t.offsetWidth; t.classList.add('pour');
  });

  function bindMap(el) {
    function pick(g) { curPlace = g.dataset.place; placeCard(C.state); }
    $$('.pin', el).forEach(function (g) {
      g.addEventListener('click', function () { pick(g); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g); } });
    });
  }
  function placeCard(s) {
    $$('.pin').forEach(function (g) { g.classList.toggle('on', g.dataset.place === curPlace); g.setAttribute('aria-pressed', g.dataset.place === curPlace); });
    var p = PLACE_ITEMS[curPlace], name = A.PLACES.filter(function (x) { return x.id === curPlace; })[0].name, html;
    if (p.owner) html = '<p>Where our owner, ' + esc(s.content.ownerName) + ', is from.</p><p><a class="link" href="story.html">Read our story</a></p>';
    else {
      var its = p.ids.map(function (id) { return s.items.filter(function (i) { return i.id === id; })[0]; }).filter(Boolean);
      html = its.length ? '<ul class="listino">' + its.map(function (it) {
        var cat = s.cats.filter(function (c) { return c.id === it.cat; })[0];
        return '<li class="' + (it.available ? '' : 'out') + '"><span class="n">' + esc(it.name) + '</span>' + (it.available ? '' : '<span class="tag tag--out">Sold out today</span>') + '<span class="dots"></span><span class="p">' + C.price(it.price) + '</span><span class="d">' + esc(SINGULAR[it.cat] || (cat ? cat.name : '')) + (it.desc ? ': ' + esc(it.desc) : '') + '</span></li>';
      }).join('') + '</ul><p style="margin-top:12px"><a class="link" href="menu.html#' + esc(its[0].id) + '">See it on the menu</a></p>' : '<p>Nothing from here is on the menu right now.</p>';
    }
    $$('[data-place-card]').forEach(function (el) { el.innerHTML = '<h3>' + esc(name) + (p.en !== name ? ' <span style="font:400 1rem var(--body);color:var(--ink-2)">' + esc(p.en) + '</span>' : '') + '</h3>' + html; });
  }

  /* ---------- coffee guide ---------- */
  function guide(s, animate) {
    var list = $('#guideList'), stage = $('#guideStage'); if (!list) return;
    list.innerHTML = GUIDE_ORDER.map(function (k) {
      var it = s.items.filter(function (i) { return i.guide === k; })[0];
      return '<button type="button" role="tab" data-k="' + k + '" aria-selected="' + (k === curGuide) + '" aria-controls="guideStage">' + esc(it ? it.name : A.DRINKS[k].name) + '<span>' + (it ? C.price(it.price) : '') + '</span></button>';
    }).join('');
    var it = s.items.filter(function (i) { return i.guide === curGuide; })[0], d = A.DRINKS[curGuide];
    stage.innerHTML = '<div class="' + (animate && !reduce ? 'pour' : '') + '">' + A.cup(curGuide, { labels: true }) + '</div><div><h3>' + esc(it ? it.name : d.name) + '</h3>' +
      '<p class="def">' + esc((it && it.desc) || GUIDE_FALLBACK[curGuide] || '') + '</p>' +
      (it && it.price != null ? '<p class="pr">' + C.price(it.price) + '</p>' : '') +
      (it && !it.available ? '<p><span class="tag tag--out" style="margin:0">Sold out today</span></p>' : '') +
      (it ? '<a class="btn btn--sm" href="' + esc(C.cloverUrl(s, it)) + '" target="_blank" rel="noopener">Order on Clover</a>' : '') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#guideList button'); if (!b) return;
    curGuide = b.dataset.k; guide(C.state, true);
    var nb = $('#guideList button[data-k="' + curGuide + '"]'); if (nb) nb.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('#guideList button'); if (!b) return;
    var i = GUIDE_ORDER.indexOf(b.dataset.k), n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : -9;
    if (n === -9) return; e.preventDefault();
    curGuide = GUIDE_ORDER[(n + GUIDE_ORDER.length) % GUIDE_ORDER.length]; guide(C.state, true);
    $('#guideList button[data-k="' + curGuide + '"]').focus();
  });

  /* ---------- nav, reveals, form ---------- */
  function watch(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { io.disconnect(); fn(); } }); }, { threshold: 0.15 });
    io.observe(el);
  }
  function chrome() {
    var btn = $('.menu-btn'), dr = $('#drawer');
    if (btn) btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open); dr.classList.toggle('open', open); dr.setAttribute('aria-hidden', !open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr && dr.classList.contains('open')) btn.click(); });
    $$('.rv').forEach(function (el) { watch(el, function () { el.classList.add('in'); }); });
    var form = $('#contactForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, first = null;
        $$('.field', form).forEach(function (f) {
          var inp = $('input,textarea', f); if (!inp || !inp.required) return;
          var bad = !inp.value.trim(); f.classList.toggle('bad', bad); inp.setAttribute('aria-invalid', bad);
          if (bad) { ok = false; first = first || inp; }
        });
        if (!ok) { first.focus(); return; }
        var d = new FormData(form);
        C.update(function (s) {
          s.inquiries.unshift({ id: C.uid('inq'), demo: true, fromForm: true, name: d.get('name').trim(), contact: d.get('contact').trim(), category: d.get('category'), message: d.get('message').trim(), date: C.nowCT().date, status: 'New', notes: '' });
        }, 'New inquiry from the contact form');
        form.hidden = true; var sent = $('#contactSent'); sent.hidden = false; sent.focus();
      });
      $('#contactAgain').addEventListener('click', function () { form.reset(); form.hidden = false; $('#contactSent').hidden = true; $('#cf-name').focus(); });
    }
  }

  function render(s) {
    bindBiz(s); bindContent(s); lists(s); specials(s); cups(s); placeCard(s); guide(s, false);
  }
  art(); chrome(); render(C.state);
  if ($('[data-place-card]')) placeCard(C.state);
  C.on(function (s) { render(s); });
  setInterval(function () { bindBiz(C.state); specials(C.state); }, 60000);
  window.CapSite = { row: row, watch: watch };
})();
