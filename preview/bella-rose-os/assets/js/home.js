/* Bella Rose concept — homepage */
(function () {
  'use strict';
  var BR = window.BR, C = BR.C, esc = BR.esc, qs = BR.qs, qsa = BR.qsa;
  var CUR = window.BR_CURATION;
  var S = window.BR_SNAPSHOT;

  /* ---------- hero campaign ---------- */
  function pickCampaign() {
    var want = BR.param('campaign');
    if (want && CUR.campaigns[want]) return want;
    var now = Date.now();
    var keys = Object.keys(CUR.campaigns);
    for (var i = 0; i < keys.length; i++) {
      var c = CUR.campaigns[keys[i]];
      var from = c.from ? Date.parse(c.from) : -Infinity, until = c.until ? Date.parse(c.until) : Infinity;
      if (now >= from && now <= until) return keys[i];
    }
    return null;
  }
  function splitLines(t) {
    var w = t.split(' '); var mid = Math.ceil(w.length / 2);
    // keep short words with the next one
    return [w.slice(0, mid).join(' '), w.slice(mid).join(' ')];
  }
  function heroFallback() {
    // after the dated campaigns: their newest in-stock pieces
    var fresh = BR.col('new').filter(function (r) { return r.av && r.img.length; }).slice(0, 6);
    return {
      title: 'New on Washington Avenue', dek: 'The latest arrivals from our shop in Downtown Ocean Springs.',
      cta: { label: 'Shop new arrivals', href: 'shop.html?c=whats-new-1' },
      frames: [fresh.slice(0, 3).map(function (r) { return [r.h, 0]; }), fresh.slice(3, 6).map(function (r) { return [r.h, 0]; })],
      kicker: 'New arrivals'
    };
  }
  function initHero() {
    var key = pickCampaign();
    var camp = key ? CUR.campaigns[key] : heroFallback();
    var kick = { nye: 'The New Year’s Eve edit', mardi: 'Mardi Gras 2027' }[key] || camp.kicker || '';
    qs('#heroKicker').textContent = kick;
    qs('#heroTitle').innerHTML = splitLines(camp.title).map(function (l) { return '<span class="ln"><span>' + esc(l) + '</span></span>'; }).join('');
    qs('#heroDek').textContent = camp.dek;
    qs('#heroCtas').innerHTML = '<a class="btn light" href="' + camp.cta.href + '">' + esc(camp.cta.label) + '</a><a class="btn ghost" style="color:var(--ivory);border-color:rgba(251,247,241,.7)" href="find-your-dress.html">Find your dress</a>';
    var sets = camp.frames.map(function (set) { return set.map(function (f) { var r = BR.get(f[0]); return r ? { r: r, src: r.img[f[1]] || r.img[0] } : null; }).filter(Boolean); }).filter(function (s) { return s.length; });
    var frames = qs('#heroFrames'), dots = qs('#heroDots');
    var mobile = matchMedia('(max-width: 860px)');
    var cur = 0, timer = null, visible = true;
    var slides; // array of arrays: per slot, list of {r,src}
    function build() {
      var flat = [].concat.apply([], sets);
      if (mobile.matches && flat.length > 1) flat.push(flat.shift()); // phones open on the darker second frame so the headline reads
      slides = mobile.matches ? [flat] : [0, 1, 2].map(function (i) { return sets.map(function (s) { return s[i]; }).filter(Boolean); });
      var count = mobile.matches ? flat.length : sets.length;
      frames.innerHTML = slides.map(function (list, si) {
        return '<div class="slot">' + list.map(function (it, k) {
          return '<img src="' + C.img(it.src, 900) + '" srcset="' + C.srcset(it.src, [540, 720, 900, 1200, 1600]) + '" sizes="(max-width: 860px) 100vw, 34vw" alt="' + esc(it.r.t) + '" class="' + (k === 0 ? 'on' : '') + '"' + (k === 0 && si < 3 ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
        }).join('') + list.map(function (it, k) {
          return '<p class="cr' + (k === 0 ? ' on' : '') + '"><button type="button" data-qv="' + esc(it.r.h) + '">' + esc(it.r.t) + ', ' + C.fmt(it.r.p) + '</button></p>';
        }).join('') + '</div>';
      }).join('');
      dots.innerHTML = Array.apply(null, Array(count)).map(function (_, i) { return '<button aria-label="Look ' + (i + 1) + ' of ' + count + '" aria-current="' + (i === 0) + '" data-look="' + i + '"></button>'; }).join('');
      cur = 0;
    }
    function show(i) {
      var count = qsa('button', dots).length; if (!count) return;
      cur = (i + count) % count;
      qsa('.slot', frames).forEach(function (slot) {
        var imgs = qsa('img', slot), crs = qsa('.cr', slot);
        var k = cur % imgs.length;
        imgs.forEach(function (im, j) { if (j === k) { im.loading = 'eager'; } im.classList.toggle('on', j === k); });
        crs.forEach(function (c, j) { c.classList.toggle('on', j === k); });
      });
      qsa('button', dots).forEach(function (b, j) { b.setAttribute('aria-current', j === cur); });
    }
    function play() { clearInterval(timer); if (BR.reduced || !visible || document.hidden) return; timer = setInterval(function () { show(cur + 1); }, mobile.matches ? 4800 : 6500); }
    build();
    dots.addEventListener('click', function (e) { var b = e.target.closest('[data-look]'); if (b) { show(+b.getAttribute('data-look')); play(); } });
    mobile.addEventListener ? mobile.addEventListener('change', function () { build(); play(); }) : mobile.addListener(function () { build(); play(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? play() : clearInterval(timer); }).observe(qs('#hero'));
    document.addEventListener('visibilitychange', play);
    var hero = qs('#hero');
    var go = function () { hero.classList.add('ready'); play(); };
    var first = qs('.slot img', frames);
    if (first && !first.complete) { first.addEventListener('load', go, { once: true }); setTimeout(go, 1400); } else requestAnimationFrame(go);
  }

  /* ---------- new arrivals ---------- */
  function initArrivals() {
    var list = BR.dedupe(BR.col('new').filter(function (r) { return r.av && r.img.length; }));
    var since = Date.now() - 30 * 864e5;
    var monthCount = BR.all().filter(function (r) { return r.pub > since; }).length;
    qs('#arrLede').textContent = monthCount + ' new pieces have landed in the last 30 days. These are the latest.';
    var lead = list[0];
    qs('#arrLead').innerHTML = BR.card(lead, { big: true, noNew: true, sizes: '(max-width: 900px) 90vw, 38vw' }) + '<p class="count-line">Newest in the shop</p>';
    qs('#arrRail').innerHTML = list.slice(1, 13).map(function (r) { return BR.card(r, { noNew: true, sizes: '(max-width: 900px) 68vw, 18vw' }); }).join('');
  }

  /* ---------- occasions ---------- */
  function initOccasions() {
    var occ = BR.occCounts();
    var used = {};
    var bestOrder = (S.best.dresses || []);
    var rank = function (r) { var i = bestOrder.indexOf(r.h); return i < 0 ? 999 : i; };
    var reps = occ.map(function (x) {
      var cands = BR.dresses().filter(function (r) { return r.av && r.occ.indexOf(x.o.key) >= 0 && !used[r.h]; }).sort(function (a, b) { return rank(a) - rank(b); });
      var pref = { nye: 'all-that-glitter-mini-halter-dress' }[x.o.key];
      var pick = pref && BR.get(pref) && BR.get(pref).av && BR.get(pref).occ.indexOf(x.o.key) >= 0 ? BR.get(pref) : cands[0];
      if (!pick || used[pick.h]) pick = cands[0];
      if (pick) used[pick.h] = 1;
      return { x: x, r: pick };
    });
    qs('#occList').innerHTML = reps.map(function (o, i) {
      return '<li><a href="find-your-dress.html?occasion=' + o.x.o.key + '" data-i="' + i + '"><span class="nm">' + esc(o.x.o.label) + '</span><span class="nt">' + esc(o.x.o.note) + '</span><span class="ct">' + o.x.n + ' dresses</span></a></li>';
    }).join('');
    qs('#occCards').innerHTML = reps.map(function (o) {
      return '<a href="find-your-dress.html?occasion=' + o.x.o.key + '"><div class="ph">' + (o.r ? '<img src="' + C.img(o.r.img[0], 600) + '" alt="" loading="lazy">' : '') + '</div><b>' + esc(o.x.o.label) + '</b><span>' + o.x.n + ' dresses in stock</span></a>';
    }).join('');
    var fl = qs('#occFloat');
    fl.innerHTML = reps.map(function (o, i) { return o.r ? '<img src="' + C.img(o.r.img[0], 500) + '" alt="" data-i="' + i + '" style="opacity:0" loading="lazy">' : ''; }).join('');
    if (!matchMedia('(hover: hover)').matches) return;
    var list = qs('#occList'), raf;
    list.addEventListener('mousemove', function (e) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { fl.style.left = (e.clientX + 150) + 'px'; fl.style.top = e.clientY + 'px'; });
      var a = e.target.closest('a[data-i]'); if (!a) return;
      var i = a.getAttribute('data-i');
      qsa('img', fl).forEach(function (im) { im.style.opacity = im.getAttribute('data-i') === i ? 1 : 0; });
      fl.classList.add('on');
    });
    list.addEventListener('mouseleave', function () { fl.classList.remove('on'); });
  }

  /* ---------- dress edit ---------- */
  function initEdit() {
    var picks = CUR.featuredDresses.map(BR.get).filter(Boolean);
    var big = picks[0];
    var note = (S.notes || {})[big.h] || '';
    qs('#editBig').innerHTML =
      '<div class="ph"><img src="' + C.img(big.img[0], 1000) + '" srcset="' + C.srcset(big.img[0], [540, 720, 960, 1280]) + '" sizes="(max-width: 900px) 92vw, 45vw" alt="' + esc(big.t) + '" loading="lazy">' +
      '<button class="heart" style="position:absolute;top:8px;right:8px" data-wish="' + esc(big.h) + '" aria-pressed="' + BR.wish.has(big.h) + '" aria-label="Save ' + esc(big.t) + ' to wishlist">' + BR.ICON.heart + '</button></div>' +
      '<div class="story"><h3>' + esc(big.t) + '</h3>' + BR.priceHTML(big) + (note ? '<p>' + esc(note) + '</p>' : '') +
      '<div class="act"><button class="btn" data-qv="' + esc(big.h) + '">Quick view</button><button class="btn ghost" data-qv="' + esc(big.h) + '" data-outfit>Style this dress</button></div></div>';
    qs('#editGrid').innerHTML = picks.slice(1).map(function (r) { return BR.card(r, { sizes: '(max-width: 900px) 46vw, 22vw' }); }).join('');
    var n = BR.dedupe(BR.dresses().filter(function (r) { return r.av; })).length;
    qs('#editAll').textContent = 'Shop all ' + n + ' dresses';
  }

  /* ---------- finder band ---------- */
  function initFinderBand() {
    var d = BR.dresses().filter(function (r) { return r.av; });
    qs('#fbSizes').innerHTML = ['XS', 'S', 'M', 'L'].map(function (s) {
      var n = d.filter(function (r) { return C.sizeAvailable(r, s); }).length;
      return n ? '<a class="size-pill" style="display:inline-grid;place-items:center" href="find-your-dress.html?size=' + s + '" aria-label="Size ' + s + ', ' + n + ' dresses">' + s + '</a>' : '';
    }).join('');
    var a = BR.get('grand-entrance-midi-dress'), b = BR.get('pretty-as-a-petal-mini-dress');
    qs('#fbStack').innerHTML = [a, b].filter(Boolean).map(function (r) { return '<div class="ph"><img src="' + C.img(r.img[0], 600) + '" alt="" loading="lazy"></div>'; }).join('');
  }

  /* ---------- complete the look ---------- */
  function initLook() {
    var L = CUR.look;
    var hero = BR.get(L.hero[0]);
    qs('#lookPh').innerHTML = '<img src="' + C.img(hero.img[L.hero[1]], 1000) + '" srcset="' + C.srcset(hero.img[L.hero[1]], [540, 720, 960, 1280]) + '" sizes="(max-width: 860px) 92vw, 40vw" alt="' + esc(L.title) + ': ' + esc(hero.t) + '" loading="lazy">';
    qs('#lookNote').textContent = L.note;
    var pieces = L.pieces.map(BR.get).filter(Boolean);
    var on = {}; pieces.forEach(function (r) { on[r.h] = r.av ? true : false; });
    qs('#lookPieces').innerHTML = pieces.map(function (r) {
      var sized = BR.needsSize(r);
      var color = (BR.firstAvailVariant(r) || [])[1];
      var sel = sized ? '<label class="sr" for="ls-' + r.id + '">Size for ' + esc(r.t) + '</label><select class="sel" id="ls-' + r.id + '" data-lsize="' + esc(r.h) + '"><option value="">Choose size</option>' + BR.rawSizesFor(r, color).map(function (s) { var v = BR.variantOf(r, color, s); return '<option value="' + esc(s) + '"' + (v && v[3] ? '' : ' disabled') + '>' + esc(s) + (v && v[3] ? '' : ' (sold out)') + '</option>'; }).join('') + '</select>' : '<span class="small muted" style="display:block;margin-top:6px">One size</span>';
      return '<li class="piece" data-lh="' + esc(r.h) + '">' +
        '<button class="check" role="checkbox" aria-checked="' + on[r.h] + '" data-ltoggle="' + esc(r.h) + '" aria-label="Include ' + esc(r.t) + '">' + BR.ICON.check + '</button>' +
        '<div class="ph"><img src="' + C.img(r.img[0], 200) + '" alt="" loading="lazy"></div>' +
        '<div class="nm"><span class="kind">' + esc(BR.kind(r)) + '</span><button type="button" data-qv="' + esc(r.h) + '">' + esc(r.t) + '</button>' + sel + '</div>' +
        '<div class="pr">' + BR.priceHTML(r) + '</div></li>';
    }).join('');
    function total() {
      var sum = 0, n = 0;
      pieces.forEach(function (r) { if (on[r.h]) { sum += r.p; n++; } });
      qs('#lookSum').innerHTML = C.fmt(sum) + '<small>' + n + ' of ' + pieces.length + ' pieces</small>';
      qs('#lookAdd').disabled = !n;
      qsa('#lookPieces .piece').forEach(function (li) { li.classList.toggle('off', !on[li.getAttribute('data-lh')]); });
    }
    total();
    qs('#lookPieces').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ltoggle]'); if (!b) return;
      var h = b.getAttribute('data-ltoggle'); on[h] = !on[h]; b.setAttribute('aria-checked', on[h]); total();
    });
    qs('#lookAdd').addEventListener('click', function () {
      var ids = [], miss = null;
      pieces.forEach(function (r) {
        if (!on[r.h]) return;
        var color = (BR.firstAvailVariant(r) || [])[1];
        if (BR.needsSize(r)) {
          var s = qs('[data-lsize="' + r.h + '"]').value;
          if (!s) { miss = miss || r; return; }
          var v = BR.variantOf(r, color, s); if (v && v[3]) ids.push(v[0]);
        } else { var fv = BR.firstAvailVariant(r); if (fv) ids.push(fv[0]); }
      });
      var msg = qs('#lookMsg');
      if (miss) { msg.style.color = 'var(--rose-text)'; msg.textContent = 'Choose a size for the ' + BR.kind(miss).toLowerCase() + ' first.'; qs('[data-lsize="' + miss.h + '"]').focus(); return; }
      ids.forEach(function (id) { BR.bag.add(id, 1); });
      BR.fly(qs('#lookPh img'));
      msg.style.color = ''; msg.textContent = ids.length + ' pieces added to your bag.';
      BR.toast('The look is in your bag: ' + ids.length + ' pieces');
    });
  }

  /* ---------- best sellers ---------- */
  function initBest() {
    var grid = qs('#bestGrid');
    function render(key) {
      var list = BR.dedupe(BR.best(key).filter(function (r) { return r.av; })).slice(0, 8);
      grid.innerHTML = list.map(function (r, i) { return BR.card(r, { rank: i + 1, sizes: '(max-width: 700px) 46vw, (max-width: 1100px) 31vw, 23vw' }); }).join('');
    }
    qsa('[data-best]').forEach(function (b) {
      b.addEventListener('click', function () {
        qsa('[data-best]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        render(b.getAttribute('data-best'));
      });
    });
    render('dresses');
  }

  /* ---------- accessories ---------- */
  function initAcc() {
    var acc = BR.col('accessories').filter(function (r) { return r.av; });
    qs('#accCats').innerHTML = CUR.accCats.map(function (c) {
      var r = BR.get(c[1]); var sub = C.ACC_SUBS.filter(function (s) { return s.key === c[0]; })[0];
      var n = acc.filter(function (x) { return x.sub === c[0]; }).length;
      return '<a class="cat" href="shop.html?c=accessories&amp;sub=' + c[0] + '"><div class="ph"><img src="' + C.img(r.img[0], 500) + '" alt="" loading="lazy"></div><b>' + sub.label + '</b><span>' + n + ' in stock</span></a>';
    }).join('');
    var fresh = acc.filter(function (r) { return r.sub !== 'other' && !r.theme; }).sort(function (a, b) { return b.pub - a.pub; }).slice(0, 12);
    qs('#accRail').innerHTML = fresh.map(function (r) { return BR.card(r, { noNew: true, sizes: '(max-width: 700px) 68vw, 25vw' }); }).join('');
  }

  /* ---------- storefront ---------- */
  function initStore() {
    var HOURS = [[11, 17], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18]]; // Sun..Sat, Central time
    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    var mins = (+get('hour') % 24) * 60 + +get('minute');
    var h12 = function (h) { return (h > 12 ? h - 12 : h) + (h >= 12 ? 'pm' : 'am'); };
    var today = HOURS[day], open = mins >= today[0] * 60 && mins < today[1] * 60;
    var st = qs('#openStatus');
    if (open) st.lastChild.textContent = 'Open now until ' + h12(today[1]);
    else {
      st.classList.add('closed');
      var next = mins < today[0] * 60 ? 'today at ' + h12(today[0]) : (day === 6 ? 'tomorrow at ' + h12(HOURS[0][0]) : 'tomorrow at ' + h12(HOURS[(day + 1) % 7][0]));
      st.lastChild.textContent = 'Closed now. Opens ' + next;
    }
    qs('#hours').innerHTML = '<span' + (day >= 1 && day <= 6 ? ' class="today"' : '') + '>Monday to Saturday</span><span' + (day >= 1 && day <= 6 ? ' class="today"' : '') + '>10am to 6pm</span><span' + (day === 0 ? ' class="today"' : '') + '>Sunday</span><span' + (day === 0 ? ' class="today"' : '') + '>11am to 5pm</span>';
    qs('#loadMap').addEventListener('click', function () {
      var m = qs('#map');
      var f = document.createElement('iframe');
      f.title = 'Map of Bella Rose Boutique, 904 Washington Ave, Ocean Springs';
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('Bella Rose Boutique, 904 Washington Ave, Ocean Springs, MS 39564') + '&z=16&output=embed';
      qs('.load', m).replaceWith(f);
    });
  }

  /* ---------- social gallery ---------- */
  function initGallery() {
    qs('#wall').innerHTML = CUR.gallery.map(function (g) {
      var r = BR.get(g[0]); if (!r) return '';
      return '<button class="tile" type="button" data-qv="' + esc(r.h) + '" aria-label="Shop this look: ' + esc(r.t) + '"><img src="' + C.img(r.img[g[1]], 600) + '" srcset="' + C.srcset(r.img[g[1]], [360, 540, 720]) + '" sizes="(max-width: 700px) 46vw, 24vw" alt="" loading="lazy" width="600" height="' + Math.round(600 * (r.ar || 1.5)) + '"><span class="tag"><span class="nm">' + esc(r.t) + '</span><span class="pr">' + C.fmt(r.p) + '</span></span></button>';
    }).join('');
  }

  /* ---------- newsletter ---------- */
  function initNews() {
    var f = qs('#newsForm');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = qs('#email').value.trim();
      var fine = qs('#newsFine');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { fine.style.color = 'var(--rose-text)'; fine.textContent = 'Enter an email address like name@example.com.'; qs('#email').focus(); return; }
      f.innerHTML = '<p class="done">You’re on the list.</p><p class="fine">Your 20% code would arrive by email. This is a concept preview, so nothing was sent.</p>';
    });
  }

  /* ---------- rail arrows ---------- */
  function initArrows() {
    qsa('.arrows[data-for]').forEach(function (a) {
      var rail = qs('#' + a.getAttribute('data-for')); if (!rail) return;
      var b = qsa('button', a);
      b[0].innerHTML = BR.ICON.left; b[1].innerHTML = BR.ICON.right;
      var upd = function () { b[0].disabled = rail.scrollLeft < 4; b[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4; };
      b[0].addEventListener('click', function () { rail.scrollBy({ left: -rail.clientWidth * .9, behavior: 'smooth' }); });
      b[1].addEventListener('click', function () { rail.scrollBy({ left: rail.clientWidth * .9, behavior: 'smooth' }); });
      rail.addEventListener('scroll', upd, { passive: true }); setTimeout(upd, 300);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHero(); initArrivals(); initOccasions(); initEdit(); initFinderBand(); initLook(); initBest(); initAcc(); initStore(); initGallery(); initNews(); initArrows();
  });
})();
