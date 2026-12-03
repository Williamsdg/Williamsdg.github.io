/* Klarencio MC concept — public site behaviour. No framework; KMC data comes from assets/data.js */
(function () {
  'use strict';
  var K = window.KMC, D = document, root = D.body.dataset.root || '', page = D.body.dataset.page;
  var $ = function (s, c) { return (c || D).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || D).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('kmc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('kmc.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var lang = function () { return D.documentElement.classList.contains('lang-en') ? 'en' : 'es'; };
  var L = function (es, en) { return '<span class="es">' + es + '</span><span class="en">' + en + '</span>'; };
  var pick = function (es, en) { return lang() === 'en' ? en : es; };
  var byId = {}; K.videos.forEach(function (v) { byId[v.id] = v; });
  var seriesByKey = {}; K.series.forEach(function (s) { seriesByKey[s.key] = s; });
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], MEN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dur(s) { var m = Math.floor(s / 60), x = s % 60, h = Math.floor(m / 60); return (h ? h + ':' + ('0' + (m % 60)).slice(-2) : m) + ':' + ('0' + x).slice(-2); }
  function date(d) { var p = d.split('-'), m = +p[1] - 1; return L(+p[2] + ' ' + MES[m] + ' ' + p[0], MEN[m] + ' ' + +p[2] + ', ' + p[0]); }
  function views(n) { var es, en; if (n >= 1e6) { var m = (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, ''); es = m.replace('.', ',') + ' M'; en = m + 'M'; } else { var k = Math.round(n / 1e3); es = k + ' K'; en = k + 'K'; } return L(es + ' vistas', en + ' views'); }
  function money(n) { return '$' + n.toFixed(2); }
  function thumb(v, big) { return 'https://i.ytimg.com/vi/' + v.id + '/' + (v.k === 's' ? 'oar2' : big ? 'maxresdefault' : 'mqdefault') + '.jpg'; }
  function watchUrl(v, sKey) { return root + 'videos/?v=' + v.id + (sKey ? '&s=' + sKey : ''); }
  function chTag(v) { return '<span class="tag tag-' + v.ch + '">' + K.channels[v.ch].name + '</span>'; }
  var ICON = { heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>' };

  /* ---------- watch state ---------- */
  var progress = store.get('progress', {}), favs = store.get('favs', []), seen = store.get('seen', []);
  function isSeen(id) { return seen.indexOf(id) > -1; }
  function setSeen(id, on) { var i = seen.indexOf(id); if (on && i < 0) seen.push(id); if (!on && i > -1) seen.splice(i, 1); store.set('seen', seen); }
  function toggleFav(id) { var i = favs.indexOf(id); if (i < 0) favs.unshift(id); else favs.splice(i, 1); store.set('favs', favs); return i < 0; }
  function pct(v) { var p = progress[v.id]; return isSeen(v.id) ? 100 : p ? Math.min(100, Math.round(p.t / v.d * 100)) : 0; }
  function continueList() { return Object.keys(progress).filter(function (id) { return byId[id] && !isSeen(id) && progress[id].t > 5; }).sort(function (a, b) { return progress[b].ts - progress[a].ts; }).map(function (id) { return byId[id]; }); }

  function vcard(v, o) {
    o = o || {}; var p = pct(v);
    var tall = o.tall && v.k === 's';
    return '<div class="vcard-w"><a class="vcard' + (tall ? ' short' : '') + '" href="' + watchUrl(v, o.s) + '">' +
      '<div class="thumb"><img src="' + (tall ? thumb(v) : 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg') + '" alt="" loading="lazy" decoding="async" width="320" height="180">' +
      (o.noTag ? '' : chTag(v)) + (v.k === 's' && !tall ? '<span class="tag tag-short">Short</span>' : '') + '<span class="dur">' + dur(v.d) + '</span><span class="play"><i></i></span>' +
      (isSeen(v.id) ? '<span class="seen" title="Visto">✓</span>' : '') + (p > 0 && p < 100 ? '<span class="prog"><i style="width:' + p + '%"></i></span>' : '') + '</div>' +
      '<div class="vmeta"><h3>' + L(esc(v.es), esc(v.en)) + '</h3><p>' + date(v.date) + ' · ' + views(v.views) + '</p></div></a>' +
      (o.noFav ? '' : '<button class="fav-btn" data-fav="' + v.id + '" aria-pressed="' + (favs.indexOf(v.id) > -1) + '" aria-label="' + pick('Guardar en favoritos', 'Save to favorites') + '">' + ICON.heart + '</button>') + '</div>';
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fav]'); if (!b) return; e.preventDefault();
    var on = toggleFav(b.dataset.fav); $$('[data-fav="' + b.dataset.fav + '"]').forEach(function (x) { x.setAttribute('aria-pressed', on); });
    toast(on ? L('Guardado en favoritos', 'Saved to favorites') : L('Quitado de favoritos', 'Removed from favorites'));
    D.dispatchEvent(new CustomEvent('kmc:favs'));
  });

  /* ---------- toast ---------- */
  var toastEl, toastT;
  function toast(html) { if (!toastEl) { toastEl = D.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); D.body.appendChild(toastEl); }
    toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400); }

  /* ---------- language ---------- */
  function setLang(l) { D.documentElement.classList.toggle('lang-en', l === 'en'); D.documentElement.lang = l; store.set('lang', l);
    $$('[data-ph-es]').forEach(function (i) { i.placeholder = i.dataset['ph' + (l === 'en' ? 'En' : 'Es')]; });
    $$('[data-al-es]').forEach(function (i) { i.setAttribute('aria-label', i.dataset['al' + (l === 'en' ? 'En' : 'Es')]); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l); });
    D.dispatchEvent(new CustomEvent('kmc:lang')); }
  D.addEventListener('click', function (e) { var b = e.target.closest('.lang button'); if (b) setLang(b.dataset.lang); });
  setLang(store.get('lang', 'es') === 'en' ? 'en' : 'es');

  /* ---------- drawers ---------- */
  var scrim = $('.scrim'), openD = null, lastFocus = null;
  function openDrawer(el) { closeDrawer(); openD = el; lastFocus = D.activeElement; el.classList.add('on'); scrim.classList.add('on'); el.setAttribute('aria-hidden', 'false'); D.body.style.overflow = 'hidden';
    var f = $('button,a,input', el); if (f) f.focus(); }
  function closeDrawer() { if (!openD) return; openD.classList.remove('on'); openD.setAttribute('aria-hidden', 'true'); scrim.classList.remove('on'); D.body.style.overflow = ''; openD = null; if (lastFocus) lastFocus.focus(); }
  scrim.addEventListener('click', closeDrawer);
  D.addEventListener('keydown', function (e) {
    if (!openD) return; if (e.key === 'Escape') return closeDrawer();
    if (e.key === 'Tab') { var f = $$('a[href],button:not([disabled]),input,select', openD).filter(function (x) { return x.offsetParent; }); if (!f.length) return;
      if (e.shiftKey && D.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && D.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });
  D.addEventListener('click', function (e) {
    if (e.target.closest('[data-open=menu]')) openDrawer($('#menu-drawer'));
    if (e.target.closest('[data-open=cart]')) { renderCart(); openDrawer($('#cart-drawer')); }
    if (e.target.closest('[data-close]')) closeDrawer();
  });

  /* ---------- cart (adapter boundary: swap these functions for Shopify Storefront cart mutations) ---------- */
  var cart = store.get('cart', []), promo = store.get('promo', '');
  var prodBy = {}; K.products.forEach(function (p) { prodBy[p.handle] = p; });
  function codes() { return store.get('codes', K.defaultCodes); }
  function saveCart() { store.set('cart', cart); store.set('promo', promo); paintCount(); D.dispatchEvent(new CustomEvent('kmc:cart')); }
  function paintCount() { var n = cart.reduce(function (a, i) { return a + i.q; }, 0); $$('.cart-n').forEach(function (e) { e.textContent = n || ''; e.dataset.n = n; }); }
  function addToCart(handle, color, size, q) { var key = handle + '|' + color + '|' + (size || ''); var it = cart.filter(function (i) { return i.key === key; })[0];
    if (it) it.q = Math.min(10, it.q + q); else cart.push({ key: key, handle: handle, color: color, size: size || '', q: q }); saveCart(); }
  function totals() { var sub = cart.reduce(function (a, i) { return a + prodBy[i.handle].price * i.q; }, 0), c = codes().filter(function (x) { return x.active && x.code === promo; })[0], disc = 0;
    if (c && sub) disc = c.type === 'pct' ? sub * c.value / 100 : Math.min(sub, c.value); return { sub: sub, disc: disc, code: c, total: sub - disc }; }
  function cartLines(editable) {
    return cart.map(function (i) { var p = prodBy[i.handle], c = p.colors.filter(function (x) { return x.id === i.color; })[0] || p.colors[0];
      return '<div class="citem"><div class="pic">' + K.art(p.art, c.hex, 0) + '</div><div><b>' + L(p.es.name, p.en.name) + '</b><small>' + (p.colors.length > 1 ? L(c.es, c.en) : '') + (i.size ? (p.colors.length > 1 ? ' · ' : '') + i.size : '') + '</small>' +
        (editable ? '<span class="qty"><button data-q="-1" data-key="' + i.key + '" aria-label="' + pick('Quitar uno', 'Remove one') + '">–</button><output>' + i.q + '</output><button data-q="1" data-key="' + i.key + '" aria-label="' + pick('Agregar uno', 'Add one') + '">+</button></span>' : '<small>× ' + i.q + '</small>') +
        '</div><div style="text-align:right"><span class="price">' + money(p.price * i.q) + '</span>' + (editable ? '<button class="rm" data-rm="' + i.key + '">' + L('Quitar', 'Remove') + '</button>' : '') + '</div></div>'; }).join('');
  }
  function totalsHtml() { var t = totals();
    return '<div class="totals"><div><span>' + L('Subtotal', 'Subtotal') + '</span><span>' + money(t.sub) + '</span></div>' +
      (t.disc ? '<div class="disc"><span>' + L('Código', 'Code') + ' ' + esc(t.code.code) + '</span><span>–' + money(t.disc) + '</span></div>' : '') +
      '<div><span>' + L('Envío', 'Shipping') + '</span><span>' + L('Se calcula al pagar', 'Calculated at checkout') + '</span></div>' +
      '<div class="grand"><span>Total</span><span>' + money(t.total) + ' USD</span></div></div>'; }
  function promoHtml() { return '<form class="promo" data-promo><label class="sr" for="promo-in">' + pick('Código promocional', 'Promo code') + '</label><input id="promo-in" class="input" name="code" autocomplete="off" value="' + esc(promo) + '" placeholder="' + pick('Código promocional', 'Promo code') + '"><button class="btn btn-dark btn-sm" type="submit">' + L('Aplicar', 'Apply') + '</button></form>' +
      '<p class="promo-msg ' + (promo ? (totals().code ? 'ok' : 'bad') : '') + '" role="status">' + (promo ? (totals().code ? L('Código aplicado.', 'Code applied.') : L('Ese código no existe.', 'That code doesn’t exist.')) : L('Prueba ALDEANO10 en esta demostración.', 'Try ALDEANO10 in this demo.')) + '</p>'; }
  function renderCart() {
    var b = $('#cart-body'), f = $('#cart-foot'); if (!b) return;
    if (!cart.length) { b.innerHTML = '<div class="empty"><b>' + L('Tu carrito está vacío', 'Your cart is empty') + '</b>' + L('Agrega algo de la tienda para empezar.', 'Add something from the shop to get started.') + '</div>'; f.innerHTML = '<a class="btn btn-gold btn-block" href="' + root + 'tienda/">' + L('Ir a la tienda', 'Go to the shop') + '</a>'; return; }
    b.innerHTML = cartLines(true);
    f.innerHTML = promoHtml() + totalsHtml() + '<a class="btn btn-gold btn-block" href="' + root + 'tienda/checkout/">' + L('Ver el pago (vista previa)', 'Preview checkout') + '</a><p class="mute" style="font-size:.78rem;margin:10px 0 0;text-align:center">' + L('Tienda conceptual. No se procesan pagos.', 'Concept store. No payments are processed.') + '</p>';
  }
  D.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
    if (q) { var it = cart.filter(function (i) { return i.key === q.dataset.key; })[0]; it.q += +q.dataset.q; if (it.q < 1) cart.splice(cart.indexOf(it), 1); if (it.q > 10) it.q = 10; saveCart(); renderCart(); }
    if (r) { cart = cart.filter(function (i) { return i.key !== r.dataset.rm; }); saveCart(); renderCart(); }
  });
  D.addEventListener('submit', function (e) { var f = e.target.closest('[data-promo]'); if (!f) return; e.preventDefault(); promo = f.code.value.trim().toUpperCase(); saveCart(); renderCart(); });
  cart = cart.filter(function (i) { return prodBy[i.handle]; }); paintCount();

  function pcard(p) { var c = p.colors[0], badge = { 'new': L('Nuevo', 'New'), top: L('Favorito', 'Fan favorite'), ltd: L('Edición limitada', 'Limited edition') }[p.badge];
    return '<a class="pcard" href="' + root + 'tienda/' + p.handle + '/"><div class="pimg">' + K.art(p.art, c.hex, 0) + (badge ? '<span class="tag' + (p.badge === 'ltd' ? ' tag-main' : '') + '">' + badge + '</span>' : '') + '</div>' +
      '<div class="pinfo"><div><h3>' + L(p.es.name, p.en.name) + '</h3>' + (p.colors.length > 1 ? '<div class="swatches">' + p.colors.map(function (x) { return '<i style="background:' + x.hex + '"></i>'; }).join('') + '</div>' : '<small>' + L('Concepto', 'Concept') + '</small>') + '</div><span class="price">' + money(p.price) + '</span></div></a>'; }

  /* ---------- site overrides written by the dashboard demo ---------- */
  var site = store.get('site', {});
  if (site.banner && site.banner.on && (site.banner.es || site.banner.en)) { var bn = D.createElement('div'); bn.className = 'banner-top'; bn.innerHTML = L(esc(site.banner.es || site.banner.en), esc(site.banner.en || site.banner.es)); D.body.insertBefore(bn, D.body.firstChild); }

  /* ---------- reveal ---------- */
  function reveal() { if (!('IntersectionObserver' in window)) return $$('.reveal').forEach(function (e) { e.classList.add('in'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal:not(.in)').forEach(function (e) { io.observe(e); }); }

  /* ---------- YouTube player (official IFrame API; nothing is downloaded or rehosted) ---------- */
  var ytReady = null;
  function loadYT() { if (ytReady) return ytReady; ytReady = new Promise(function (res, rej) { if (window.YT && YT.Player) return res();
      var prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(); };
      var s = D.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = rej; D.head.appendChild(s); setTimeout(rej, 6000); }); return ytReady; }
  function plainFrame(box, v, start, auto) { box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.id + '?rel=0&playsinline=1' + (auto ? '&autoplay=1' : '') + (start ? '&start=' + start : '') + '" title="' + esc(pick(v.es, v.en)) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'; }
  function mountPlayer(box, v, auto, onEnd) {
    var p = progress[v.id], start = p && !isSeen(v.id) && p.t < v.d - 15 ? Math.floor(p.t) : 0, timer;
    box.innerHTML = '<div id="yt-' + v.id + '"></div>';
    loadYT().then(function () {
      var pl = new YT.Player('yt-' + v.id, { videoId: v.id, host: 'https://www.youtube-nocookie.com', playerVars: { rel: 0, playsinline: 1, autoplay: auto ? 1 : 0, start: start, hl: lang() },
        events: { onStateChange: function (e) {
          clearInterval(timer);
          if (e.data === 1) timer = setInterval(function () { var t = pl.getCurrentTime ? pl.getCurrentTime() : 0; if (t > 3) { progress[v.id] = { t: Math.round(t), ts: Date.now() }; store.set('progress', progress); if (t > v.d * .92) setSeen(v.id, true); } }, 3000);
          if (e.data === 0) { setSeen(v.id, true); delete progress[v.id]; store.set('progress', progress); if (onEnd) onEnd(); }
        } } });
    }).catch(function () { plainFrame(box, v, start, auto); });
  }
  function facade(v, label) { return '<button class="facade" data-play="' + v.id + '" aria-label="' + esc((label || pick('Reproducir', 'Play')) + ': ' + pick(v.es, v.en)) + '"><img src="' + thumb(v, true) + '" alt="" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg\'"><span class="big-play"></span></button>'; }
  D.addEventListener('click', function (e) { var b = e.target.closest('[data-play]'); if (b) mountPlayer(b.parentNode, byId[b.dataset.play], true); });

  /* ================= pages ================= */
  var longs = K.videos.filter(function (v) { return v.k === 'v'; });
  var init = {};

  init.home = function () {
    if (site.tagline && (site.tagline.es || site.tagline.en)) $('#hero-tag').innerHTML = L(esc(site.tagline.es || site.tagline.en), esc(site.tagline.en || site.tagline.es));
    if (site.intro && (site.intro.es || site.intro.en)) $('#hero-intro').innerHTML = L(esc(site.intro.es || site.intro.en), esc(site.intro.en || site.intro.es));
    var feat = byId[site.featuredVideo] || longs.filter(function (v) { return v.ch === 'main'; })[0];
    $('#feat-player').innerHTML = facade(feat);
    $('#feat-info').innerHTML = chTag(feat) + ' <span class="tag">' + L('Lo más reciente', 'Latest') + '</span><h3>' + L(esc(feat.es), esc(feat.en)) + '</h3><p class="mute">' + date(feat.date) + ' · ' + dur(feat.d) + ' · ' + views(feat.views) + '</p>' +
      '<div class="row"><button class="btn btn-gold" data-play-feat>' + L('Reproducir aquí', 'Play here') + '</button><a class="btn btn-dark" href="' + watchUrl(feat) + '">' + L('Abrir en la biblioteca', 'Open in library') + '</a></div>';
    $('[data-play-feat]').addEventListener('click', function () { mountPlayer($('#feat-player'), feat, true); $('#feat-player').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    $('#recent').innerHTML = K.videos.filter(function (v) { return v.id !== feat.id; }).slice(0, 10).map(function (v) { return vcard(v); }).join('');
    var cont = continueList(); if (cont.length) { $('#home-continue').hidden = false; $('#home-continue-rail').innerHTML = cont.slice(0, 8).map(function (v) { return vcard(v); }).join(''); }
    ['main', 'sec'].forEach(function (c) { $('#mini-' + c).innerHTML = longs.filter(function (v) { return v.ch === c; }).slice(0, 3).map(function (v) { return vcard(v, { noTag: true, noFav: true }); }).join(''); });
    var fp = (site.featuredProducts && site.featuredProducts.length ? site.featuredProducts.map(function (h) { return prodBy[h]; }).filter(Boolean) : ['sudadera-corona', 'camiseta-corona', 'peluche-klarencio', 'gorra-corona', 'stickers-universo', 'corona-coleccionable'].map(function (h) { return prodBy[h]; }));
    $('#home-products').innerHTML = fp.slice(0, 6).map(pcard).join('');
    scene();
  };

  /* hero scene: procedural block landscape on three parallax canvases + particles */
  function scene() {
    var host = $('.scene'); if (!host) return; var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var layers = $$('canvas[data-layer]', host), U = 4;
    function noise(x, a, b, c) { return Math.sin(x * a) * 1 + Math.sin(x * b + 1.7) * .6 + Math.sin(x * c + 4.1) * .35; }
    function draw() {
      var W = host.clientWidth * 1.08, H = host.clientHeight, rows = 64, bs = Math.max(9, Math.ceil(H / rows)), cols = Math.ceil(W / bs) + 1; rows = Math.ceil(H / bs);
      layers.forEach(function (cv) {
        seed = 7 + cv.dataset.layer.length * 13; cv.width = cols * U; cv.height = rows * U; cv.style.width = cols * bs + 'px'; cv.style.height = rows * bs + 'px';
        var g = cv.getContext('2d'), kind = cv.dataset.layer;
        function blk(x, y, cs, top) { if (y < 0 || y >= rows) return; g.fillStyle = cs[(rnd() * cs.length) | 0]; g.fillRect(x * U, y * U, U, U); if (top) { g.fillStyle = top; g.fillRect(x * U, y * U, U, 1); } }
        function tree(x, gy, leaf, trunk, h) { for (var i = 1; i <= h; i++) blk(x, gy - i, trunk); for (var dy = 0; dy < 3; dy++) for (var dx = -2 + (dy === 2 ? 1 : 0); dx <= 2 - (dy === 2 ? 1 : 0); dx++) blk(x + dx, gy - h - 1 - dy, leaf, dy === 2 ? leaf[0] : null); }
        var hts = [], x, y;
        if (kind === 'far') { for (x = 0; x < cols; x++) { var h = Math.round(rows * .40 + noise(x, .07, .19, .031) * rows * .075 + (Math.abs(Math.sin(x * .11)) > .93 ? 2 : 0)); hts[x] = h; for (y = rows - h; y < rows; y++) { var dd = y - (rows - h); blk(x, y, dd < 1 ? ['#8fd0a0', '#a3dbae'] : dd < 3 ? ['#4fa88a', '#58b292'] : ['#2a7a6c', '#2f8474', '#277265'], null); } } }
        if (kind === 'mid') { for (x = 0; x < cols; x++) { h = Math.round(rows * .27 + noise(x + 40, .06, .15, .027) * rows * .05); hts[x] = h; for (y = rows - h; y < rows; y++) blk(x, y, y === rows - h ? ['#3aa35a', '#44b166'] : ['#1a5f38', '#1d6a3e', '#175633'], y === rows - h ? '#6fd07e' : null); }
          for (x = 3; x < cols - 3; x += 5 + ((rnd() * 6) | 0)) tree(x, rows - hts[x], ['#1f7a45', '#249050', '#1a6a3c'], ['#3d2817'], 2 + ((rnd() * 2) | 0)); }
        if (kind === 'near') { for (x = 0; x < cols; x++) { h = Math.round(rows * .15 + noise(x + 90, .05, .13, .3) * 1.6); var vx = x / cols; if (vx > .5 && vx < .93) h = Math.round(rows * .15); hts[x] = h;
            for (y = rows - h; y < rows; y++) { var dpt = y - (rows - h); blk(x, y, dpt === 0 ? ['#2f9d4f', '#38ab59', '#2a9148'] : dpt < 5 ? ['#6b4a2b', '#5f4126', '#74522f'] : ['#3d4346', '#454c50', '#363b3e'], dpt === 0 ? '#7be08a' : null); } }
          var gy = rows - Math.round(rows * .15);
          function house(x0, w, hgt, roof, wall) { for (var i = 0; i < w; i++) for (var j = 1; j <= hgt; j++) blk(x0 + i, gy - j, wall);
            for (var r = 0; r <= Math.ceil(w / 2); r++) for (i = r - 1; i < w + 1 - r; i++) blk(x0 + i, gy - hgt - 1 - r, roof, r === 0 ? null : null);
            g.fillStyle = '#3d2817'; g.fillRect((x0 + (w >> 1)) * U, (gy - 2) * U, U, U * 2);
            g.fillStyle = '#ffd86b'; g.fillRect((x0 + 1) * U, (gy - hgt + 1) * U, U, U); if (w > 5) g.fillRect((x0 + w - 2) * U, (gy - hgt + 1) * U, U, U); }
          var c0 = Math.round(cols * .54);
          house(c0, 5, 4, ['#7a2f25', '#8a372b'], ['#b08347', '#a67a40', '#bb8d50']);
          house(c0 + 9, 7, 5, ['#2c3a40', '#34444b'], ['#c9b28a', '#bfa67c', '#d2bd96']);
          house(c0 + 21, 5, 4, ['#7a2f25', '#8a372b'], ['#b08347', '#a67a40']);
          // watchtower with the gold crown banner
          var tx = c0 + 30; for (var j = 1; j <= 11; j++) for (var i = 0; i < 3; i++) blk(tx + i, gy - j, ['#8b9296', '#7d8488', '#989fa3']); for (i = -1; i < 4; i++) blk(tx + i, gy - 12, ['#5c6266']); blk(tx - 1, gy - 13, ['#5c6266']); blk(tx + 1, gy - 13, ['#5c6266']); blk(tx + 3, gy - 13, ['#5c6266']);
          for (j = 14; j <= 18; j++) blk(tx + 1, gy - j, ['#3d2817']); for (j = 16; j <= 18; j++) for (i = 2; i <= 4; i++) blk(tx + i, gy - j, ['#f2bd3d', '#ffd86b']);
          g.fillStyle = '#ffd86b'; g.fillRect((tx + 1) * U, (gy - 7) * U, U, U);
          tree(c0 - 5, gy, ['#1b6b3c', '#218049'], ['#3d2817'], 3); tree(c0 + 40, gy, ['#1b6b3c', '#218049'], ['#3d2817'], 4); tree(Math.round(cols * .08), rows - hts[Math.round(cols * .08)], ['#1b6b3c', '#218049'], ['#3d2817'], 4); }
      });
    }
    draw(); var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 180); });
    // stars
    var st = ''; for (var i = 0; i < 46; i++) st += (i ? ',' : '') + Math.round(rnd() * 2400) + 'px ' + Math.round(rnd() * 300) + 'px 0 ' + (rnd() > .7 ? 1 : 0) + 'px rgba(255,246,222,' + (.35 + rnd() * .6).toFixed(2) + ')';
    var s = D.createElement('i'); s.style.cssText = 'position:absolute;left:0;top:0;width:3px;height:3px;box-shadow:' + st; $('.sky', host).appendChild(s);
    if (reduce) return;
    var sy = 0, mx = 0, tick = false, mult = { far: [.22, 6], mid: [.13, 14], near: [.05, 24] };
    function apply() { tick = false; layers.forEach(function (c) { var m = mult[c.dataset.layer]; c.style.transform = 'translate3d(' + (-mx * m[1]).toFixed(1) + 'px,' + (sy * m[0]).toFixed(1) + 'px,0)'; }); $('.sun', host).style.transform = 'translate3d(' + (-mx * 3).toFixed(1) + 'px,' + (sy * .3).toFixed(1) + 'px,0)'; }
    addEventListener('scroll', function () { sy = Math.min(scrollY, 1000); if (!tick) { tick = true; requestAnimationFrame(apply); } }, { passive: true });
    host.parentNode.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth - .5; if (!tick) { tick = true; requestAnimationFrame(apply); } });
    // drifting embers / fireflies
    var pc = $('canvas[data-fx]', host), g = pc.getContext('2d'), P = [], on = true, n = innerWidth < 700 ? 22 : 44;
    function size() { pc.width = host.clientWidth; pc.height = host.clientHeight; } size(); addEventListener('resize', size);
    for (i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), s: 2 + ((Math.random() * 3) | 0), v: .0004 + Math.random() * .0009, p: Math.random() * 6.3, c: Math.random() > .5 ? '255,216,107' : '79,227,155' });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) requestAnimationFrame(fx); }).observe(host);
    function fx(t) { if (!on) return; g.clearRect(0, 0, pc.width, pc.height);
      P.forEach(function (p) { p.y -= p.v; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } var a = .35 + .6 * Math.abs(Math.sin(t / 900 + p.p)); g.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(2) + ')'; var x = (p.x + Math.sin(t / 2200 + p.p) * .012) * pc.width; g.fillRect(Math.round(x), Math.round(p.y * pc.height), p.s, p.s); });
      requestAnimationFrame(fx); }
    requestAnimationFrame(fx);
  }

  /* ---------- video library + watch ---------- */
  init.videos = function () {
    var q = new URLSearchParams(location.search), st = { q: q.get('q') || '', ch: q.get('ch') || 'all', t: q.get('t') || 'all', s: q.get('serie') || 'all', sort: q.get('sort') || 'new', tab: q.get('tab') || 'all', n: 24 };
    var vid = byId[q.get('v')], ctxKey = q.get('s');
    if (vid) watch(vid, ctxKey);
    var cont = continueList().filter(function (v) { return !vid || v.id !== vid.id; });
    if (cont.length) { $('#cont-sec').hidden = false; $('#cont-rail').innerHTML = cont.slice(0, 10).map(function (v) { return vcard(v); }).join(''); }
    $('#feat-rail').innerHTML = longs.slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 8).map(function (v) { return vcard(v); }).join('');
    var sel = $('#f-serie'); sel.innerHTML = '<option value="all">' + pick('Todas las series', 'All series') + '</option>' + K.series.map(function (s) { return '<option value="' + s.key + '">' + esc(pick(s.es.name, s.en.name)) + '</option>'; }).join(''); sel.value = st.s;
    var inp = $('#f-q'); inp.value = st.q; $('#f-sort').value = st.sort;
    function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function list() { var nq = norm(st.q), r = K.videos.filter(function (v) {
        return (st.ch === 'all' || v.ch === st.ch) && (st.t === 'all' || v.k === st.t) && (st.s === 'all' || v.s.indexOf(st.s) > -1) && (st.tab !== 'fav' || favs.indexOf(v.id) > -1) && (!nq || norm(v.es + ' ' + v.en).indexOf(nq) > -1); });
      if (st.sort === 'old') r = r.slice().reverse(); if (st.sort === 'top') r = r.slice().sort(function (a, b) { return b.views - a.views; }); return r; }
    function paint() {
      $$('[data-f]').forEach(function (b) { b.setAttribute('aria-pressed', st[b.dataset.f] === b.dataset.v); });
      var r = list(), shortsOnly = st.t === 's';
      $('#lib-count').innerHTML = L(r.length + (r.length === 1 ? ' resultado' : ' resultados'), r.length + (r.length === 1 ? ' result' : ' results'));
      var grid = $('#lib-grid'); grid.className = 'vgrid' + (shortsOnly ? ' shorts' : '');
      grid.innerHTML = r.length ? r.slice(0, st.n).map(function (v) { return vcard(v, { tall: shortsOnly }); }).join('') : '';
      $('#lib-empty').hidden = !!r.length;
      $('#lib-empty').innerHTML = st.tab === 'fav' && !favs.length ? '<b>' + L('Aún no tienes favoritos', 'No favorites yet') + '</b>' + L('Toca el corazón en cualquier video para guardarlo aquí.', 'Tap the heart on any video to save it here.') : '<b>' + L('Sin resultados', 'No results') + '</b>' + L('Prueba con otra búsqueda o quita algún filtro.', 'Try another search or clear a filter.');
      $('#lib-more').hidden = r.length <= st.n;
      var u = new URLSearchParams(); if (vid) { u.set('v', vid.id); if (ctxKey) u.set('s', ctxKey); } if (st.q) u.set('q', st.q); if (st.ch !== 'all') u.set('ch', st.ch); if (st.t !== 'all') u.set('t', st.t); if (st.s !== 'all') u.set('serie', st.s); if (st.sort !== 'new') u.set('sort', st.sort); if (st.tab !== 'all') u.set('tab', st.tab);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
    }
    D.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { st[b.dataset.f] = b.dataset.v; st.n = 24; paint(); } });
    var deb; inp.addEventListener('input', function () { clearTimeout(deb); deb = setTimeout(function () { st.q = inp.value.trim(); st.n = 24; paint(); }, 140); });
    sel.addEventListener('change', function () { st.s = sel.value; st.n = 24; paint(); });
    $('#f-sort').addEventListener('change', function () { st.sort = this.value; paint(); });
    $('#lib-more').addEventListener('click', function () { st.n += 24; paint(); });
    $('#f-clear').addEventListener('click', function () { st.q = ''; inp.value = ''; st.ch = st.t = st.s = st.tab = 'all'; sel.value = 'all'; st.sort = 'new'; $('#f-sort').value = 'new'; paint(); });
    D.addEventListener('kmc:favs', function () { if (st.tab === 'fav') paint(); });
    D.addEventListener('kmc:lang', function () { var o = sel.value; sel.innerHTML = '<option value="all">' + pick('Todas las series', 'All series') + '</option>' + K.series.map(function (s) { return '<option value="' + s.key + '">' + esc(pick(s.es.name, s.en.name)) + '</option>'; }).join(''); sel.value = o; });
    paint();
  };
  function seriesEps(key) { return K.videos.filter(function (v) { return v.s.indexOf(key) > -1; }).reverse(); }
  function watch(v, ctxKey) {
    var sec = $('#watch'); sec.hidden = false; D.title = pick(v.es, v.en) + ' · Klarencio MC';
    var key = ctxKey && v.s.indexOf(ctxKey) > -1 ? ctxKey : v.s[0], ctx, sObj = seriesByKey[key];
    if (sObj) ctx = seriesEps(key); else ctx = K.videos.filter(function (x) { return x.ch === v.ch && x.k === v.k; }).slice(0, 40).reverse();
    var i = ctx.indexOf(v), prev = ctx[i - 1], next = ctx[i + 1];
    var box = $('#watch-player'); box.className = 'player' + (v.k === 's' ? ' v9' : '');
    mountPlayer(box, v, false, function () { if (next) toast(L('Siguiente: ', 'Up next: ') + L(esc(next.es), esc(next.en))); });
    $('#watch-info').innerHTML = chTag(v) + (sObj ? ' <a class="tag" href="' + root + 'series/' + sObj.slug + '/">' + L(sObj.es.name, sObj.en.name) + (i > -1 ? ' · ' + (i + 1) + '/' + ctx.length : '') + '</a>' : '') +
      '<h1>' + L(esc(v.es), esc(v.en)) + '</h1><p class="mute">' + date(v.date) + ' · ' + dur(v.d) + ' · ' + views(v.views) + '</p>' +
      '<div class="watch-bar">' + (prev ? '<a class="btn btn-dark btn-sm" href="' + watchUrl(prev, sObj && key) + '">← ' + L('Anterior', 'Previous') + '</a>' : '') + (next ? '<a class="btn btn-gold btn-sm" href="' + watchUrl(next, sObj && key) + '">' + L('Siguiente', 'Next') + ' →</a>' : '') +
      '<span class="sp"></span><button class="btn btn-dark btn-sm" data-fav="' + v.id + '" aria-pressed="' + (favs.indexOf(v.id) > -1) + '">' + ICON.heart + L('Favorito', 'Favorite') + '</button><a class="btn btn-yt btn-sm" href="https://www.youtube.com/watch?v=' + v.id + '" target="_blank" rel="noopener">' + L('Ver en YouTube', 'Watch on YouTube') + '</a></div>';
    $('#upnext').innerHTML = '<h2>' + (sObj ? L('Episodios de la serie', 'Series episodes') : L('Relacionados', 'Related')) + '</h2>' + ctx.map(function (x, n) {
      return '<a class="row-v" href="' + watchUrl(x, sObj && key) + '"' + (x === v ? ' aria-current="true"' : '') + '><div class="thumb"><img src="' + thumb(x).replace('oar2', 'mqdefault') + '" alt="" loading="lazy"><span class="dur">' + dur(x.d) + '</span>' + (isSeen(x.id) ? '<span class="seen">✓</span>' : '') + '</div><div>' + (sObj ? '<span class="num">EP ' + (n + 1) + '</span>' : '') + '<h3>' + L(esc(x.es), esc(x.en)) + '</h3><p>' + date(x.date) + '</p></div></a>'; }).join('');
    var cur = $('#upnext [aria-current]'); if (cur) $('#upnext').scrollTop = cur.offsetTop - 60;
  }

  /* ---------- series ---------- */
  function seriesCard(s, wide) { var eps = seriesEps(s.key), nv = eps.filter(function (v) { return v.k === 'v'; }).length, done = eps.filter(function (v) { return isSeen(v.id); }).length;
    return '<a class="scard' + (wide ? ' wide' : '') + '" href="' + root + 'series/' + s.slug + '/"><img src="https://i.ytimg.com/vi/' + s.cover + '/' + (byId[s.cover].k === 's' ? 'oar2' : 'maxresdefault') + '.jpg" alt="" loading="lazy"><div class="scard-in"><span class="n">' + L(eps.length + ' episodios', eps.length + ' episodes') + (nv && nv < eps.length ? ' · ' + L(nv + ' videos', nv + ' videos') : '') + (done ? ' · ' + L(done + ' vistos', done + ' watched') : '') + '</span><h3>' + L(s.es.name, s.en.name) + '</h3><p>' + L(s.es.desc, s.en.desc) + '</p><span class="go">' + L('Ver la serie', 'View series') + ' →</span></div></a>'; }
  init.series = function () { $('#series-grid').innerHTML = K.series.map(function (s, i) { return seriesCard(s, i === 0 || i === 3 || i === 6); }).join(''); };
  init.serie = function () {
    var s = seriesByKey[D.body.dataset.series], eps = seriesEps(s.key), host = $('#eps');
    function paint() {
      var done = eps.filter(function (v) { return isSeen(v.id); }).length, nextUp = eps.filter(function (v) { return !isSeen(v.id); })[0], started = done > 0 || eps.some(function (v) { return progress[v.id]; });
      $('#s-progress').innerHTML = '<span class="px gold">' + L(done + ' de ' + eps.length + ' vistos', done + ' of ' + eps.length + ' watched') + '</span><div class="meter"><i style="width:' + (done / eps.length * 100) + '%"></i></div>';
      $('#s-cta').innerHTML = '<a class="btn btn-gold" href="' + watchUrl(eps[0], s.key) + '">' + L('Empezar desde el episodio 1', 'Start from episode 1') + '</a>' + (started && nextUp && nextUp !== eps[0] ? '<a class="btn btn-cream" href="' + watchUrl(nextUp, s.key) + '">' + L('Continuar · Ep ', 'Continue · Ep ') + (eps.indexOf(nextUp) + 1) + '</a>' : '') + (done === eps.length ? '<span class="tag tag-main">' + L('Serie completada', 'Series complete') + '</span>' : '');
      host.innerHTML = eps.map(function (v, n) { var p = pct(v);
        return '<div class="ep"><span class="num">' + (n + 1) + '</span><a class="thumb" href="' + watchUrl(v, s.key) + '" tabindex="-1" aria-hidden="true"><img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" loading="lazy"><span class="dur">' + dur(v.d) + '</span>' + (p > 0 && p < 100 ? '<span class="prog"><i style="width:' + p + '%"></i></span>' : '') + '</a><a href="' + watchUrl(v, s.key) + '"><h3>' + L(esc(v.es), esc(v.en)) + '</h3><p>' + (v.k === 's' ? 'Short · ' : '') + date(v.date) + ' · ' + views(v.views) + '</p></a>' +
          '<button class="check" data-seen="' + v.id + '" aria-pressed="' + isSeen(v.id) + '" aria-label="' + esc(pick('Marcar como visto: ', 'Mark as watched: ') + pick(v.es, v.en)) + '">✓</button></div>'; }).join('');
    }
    host.addEventListener('click', function (e) { var b = e.target.closest('[data-seen]'); if (!b) return; setSeen(b.dataset.seen, !isSeen(b.dataset.seen)); paint(); $('[data-seen="' + b.dataset.seen + '"]').focus(); });
    paint();
    var top = eps.slice().sort(function (a, b) { return (b.k === 'v') - (a.k === 'v') || b.views - a.views; })[0];
    $('#s-feat-player').innerHTML = facade(top); $('#s-feat-player').className = 'player';
    $('#s-feat-info').innerHTML = '<span class="tag tag-main">' + L('Episodio destacado', 'Featured episode') + '</span><h3>' + L(esc(top.es), esc(top.en)) + '</h3><p class="mute">' + L('El más visto de la serie', 'The most watched in the series') + ' · ' + views(top.views) + ' · ' + dur(top.d) + '</p><div class="row"><a class="btn btn-dark" href="' + watchUrl(top, s.key) + '">' + L('Abrir episodio', 'Open episode') + '</a></div>';
    var rel = K.series.filter(function (x) { return x !== s; }).map(function (x) { var o = seriesEps(x.key).filter(function (v) { return v.s.indexOf(s.key) > -1; }).length; return { x: x, o: o }; }).sort(function (a, b) { return b.o - a.o; }).slice(0, 3);
    $('#s-related').innerHTML = rel.map(function (r) { return seriesCard(r.x); }).join('');
  };

  /* ---------- shop ---------- */
  init.shop = function () {
    var q = new URLSearchParams(location.search), st = { cat: q.get('cat') || 'all', coll: q.get('coll') || 'all', q: '', sort: 'feat', max: 100, color: '' };
    function list() { var r = K.products.filter(function (p) { return (st.cat === 'all' || p.cat === st.cat) && (st.coll === 'all' || p.coll === st.coll) && p.price <= st.max && (!st.color || p.colors.some(function (c) { return c.id === st.color; })) && (!st.q || (p.es.name + p.en.name + p.es.desc + p.en.desc).toLowerCase().indexOf(st.q.toLowerCase()) > -1); });
      if (st.sort === 'lo') r.sort(function (a, b) { return a.price - b.price; }); if (st.sort === 'hi') r.sort(function (a, b) { return b.price - a.price; }); return r; }
    function paint() { var r = list();
      $('#cats').innerHTML = [{ id: 'all', es: 'Todo', en: 'All' }].concat(K.categories).map(function (c) { var n = c.id === 'all' ? K.products.length : K.products.filter(function (p) { return p.cat === c.id; }).length; return '<li><button data-cat="' + c.id + '" aria-pressed="' + (st.cat === c.id) + '">' + L(c.es, c.en) + '<small>' + n + '</small></button></li>'; }).join('');
      $('#shop-grid').innerHTML = r.map(pcard).join(''); $('#shop-empty').hidden = !!r.length;
      $('#shop-count').innerHTML = L(r.length + ' productos', r.length + ' products') + (st.coll !== 'all' ? ' · <button class="link" data-coll="all">' + L('Quitar colección', 'Clear collection') + '</button>' : '');
      $$('[data-color]').forEach(function (b) { b.setAttribute('aria-pressed', st.color === b.dataset.color); }); }
    D.addEventListener('click', function (e) { var c = e.target.closest('[data-cat]'), k = e.target.closest('[data-coll]'), col = e.target.closest('[data-color]');
      if (c) { st.cat = c.dataset.cat; paint(); } if (k) { e.preventDefault(); st.coll = k.dataset.coll; paint(); if (st.coll !== 'all') $('#catalog').scrollIntoView({ behavior: 'smooth' }); } if (col) { st.color = st.color === col.dataset.color ? '' : col.dataset.color; paint(); }
      if (e.target.closest('.filters-toggle')) $('.shop aside').classList.toggle('open'); });
    $('#shop-q').addEventListener('input', function () { st.q = this.value.trim(); paint(); });
    $('#shop-sort').addEventListener('change', function () { st.sort = this.value; paint(); });
    $('#shop-max').addEventListener('input', function () { st.max = +this.value; $('#shop-max-out').textContent = '$' + this.value; paint(); });
    $('#colls').innerHTML = K.collections.map(function (c) { return '<a href="#catalog" data-coll="' + c.id + '" style="background:' + c.bg + ';color:' + c.fg + '">' + K.art(c.art, c.id === 'ejercito' ? '#23292c' : '#f2bd3d', 0) + '<h3>' + L(c.es.name, c.en.name) + '</h3><p>' + L(c.es.desc, c.en.desc) + '</p></a>'; }).join('');
    paint();
  };
  init.product = function () {
    var p = prodBy[D.body.dataset.product], st = { color: p.colors[0], size: p.sizes ? (p.sizes.indexOf('M') > -1 ? 'M' : p.sizes[1]) : '', q: 1, view: 0 };
    var views4 = [L('Frente', 'Front'), p.sizes ? L('Espalda', 'Back') : L('Ángulo', 'Angle'), L('Detalle', 'Detail'), L('Empaque', 'Packaging')], names = [['Frente', 'Front'], [p.sizes ? 'Espalda' : 'Ángulo', p.sizes ? 'Back' : 'Angle'], ['Detalle', 'Detail'], ['Empaque', 'Packaging']];
    function paint() {
      $('#gal-main').innerHTML = K.art(p.art, st.color.hex, st.view) + '<span class="tag tag-demo" style="position:absolute;left:12px;top:12px">' + L('Maqueta conceptual', 'Concept mockup') + '</span>';
      $('#gal-thumbs').innerHTML = [0, 1, 2, 3].map(function (i) { return '<button aria-pressed="' + (st.view === i) + '" data-view="' + i + '" aria-label="' + pick(names[i][0], names[i][1]) + '">' + K.art(p.art, st.color.hex, i) + '</button>'; }).join('');
      $('#opt-color').innerHTML = p.colors.length > 1 ? '<div class="label">Color <span>' + L(st.color.es, st.color.en) + '</span></div><div class="opt-row">' + p.colors.map(function (c) { return '<button class="color" style="background:' + c.hex + '" data-c="' + c.id + '" aria-pressed="' + (c === st.color) + '" aria-label="' + pick(c.es, c.en) + '"></button>'; }).join('') + '</div>' : '';
      $('#opt-size').innerHTML = p.sizes ? '<div class="label">' + L('Talla', 'Size') + ' <span>' + st.size + '</span></div><div class="opt-row">' + p.sizes.map(function (s) { return '<button class="size" data-s="' + s + '" aria-pressed="' + (s === st.size) + '">' + s + '</button>'; }).join('') + '</div>' : '';
      $('#qty-out').textContent = st.q;
    }
    D.addEventListener('click', function (e) { var t = e.target, v = t.closest('[data-view]'), c = t.closest('[data-c]'), s = t.closest('[data-s]'), qd = t.closest('[data-qd]'), foc;
      if (v) { st.view = +v.dataset.view; foc = '[data-view="' + st.view + '"]'; } if (c) { st.color = p.colors.filter(function (x) { return x.id === c.dataset.c; })[0]; foc = '[data-c="' + st.color.id + '"]'; } if (s) { st.size = s.dataset.s; foc = '[data-s="' + st.size + '"]'; } if (qd) st.q = Math.max(1, Math.min(10, st.q + +qd.dataset.qd));
      if (v || c || s || qd) { paint(); if (foc) $(foc).focus(); }
      if (t.closest('#add')) { addToCart(p.handle, st.color.id, st.size, st.q); renderCart(); openDrawer($('#cart-drawer')); } });
    paint();
    var rel = K.products.filter(function (x) { return x !== p && (x.coll === p.coll || x.cat === p.cat); }).slice(0, 4);
    $('#related').innerHTML = rel.map(pcard).join('');
  };
  init.checkout = function () {
    function paint() { var s = $('#co-summary'); if (!cart.length) { $('#co-wrap').innerHTML = '<div class="empty"><b>' + L('No hay nada en tu carrito', 'There’s nothing in your cart') + '</b><p>' + L('Agrega un producto para ver la vista previa del pago.', 'Add a product to preview the checkout.') + '</p><a class="btn btn-gold" href="' + root + 'tienda/">' + L('Ir a la tienda', 'Go to the shop') + '</a></div>'; return; }
      s.innerHTML = cartLines(false) + '<div style="margin-top:14px">' + promoHtml() + '</div>' + totalsHtml(); }
    D.addEventListener('kmc:cart', function () { if ($('#co-summary')) paint(); }); paint();
    var f = $('#co-form'); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var n = 'KMC-DEMO-' + String(Date.now()).slice(-5);
      $('#co-wrap').innerHTML = '<div class="panel" style="text-align:center;max-width:640px;margin:0 auto"><span class="tag tag-demo">' + L('Demostración', 'Demonstration') + '</span><h2 class="h-lg" style="margin:16px 0 10px">' + L('¡Pedido simulado!', 'Simulated order!') + '</h2><p class="mute">' + L('Así se vería la confirmación. No se cobró nada ni se guardaron tus datos: este pedido (' + n + ') no existe fuera de tu navegador.', 'This is what the confirmation would look like. Nothing was charged and none of your details were stored: this order (' + n + ') does not exist outside your browser.') + '</p><a class="btn btn-gold" href="' + root + 'tienda/">' + L('Volver a la tienda', 'Back to the shop') + '</a></div>';
      cart = []; promo = ''; saveCart(); scrollTo({ top: 0, behavior: 'smooth' }); });
  };

  /* ---------- about ---------- */
  init.about = function () {
    var a = ['e2NdXa0wvFg', 'hztrCOLcQG8', 'KXcQroY1MoI', '7lqBlDP5Gh4'].map(function (id) { return byId[id]; }).filter(Boolean);
    $('#about-vids').innerHTML = a.map(function (v) { return vcard(v); }).join('');
    $('#top-shorts').innerHTML = K.videos.filter(function (v) { return v.k === 's'; }).sort(function (x, y) { return y.views - x.views; }).slice(0, 6).map(function (v) { return vcard(v, { tall: true }); }).join('');
  };

  /* ---------- community ---------- */
  init.community = function () {
    $$('[data-poll]').forEach(function (box) { var id = box.dataset.poll, base = JSON.parse(box.dataset.base), vote = store.get('poll.' + id, null), btns = $$('button', box);
      function paint() { var c = base.map(function (n, i) { return n + (vote === i ? 1 : 0); }), tot = c.reduce(function (a, b) { return a + b; }, 0);
        btns.forEach(function (b, i) { var p = Math.round(c[i] / tot * 100); b.setAttribute('aria-pressed', vote === i); $('i', b).style.width = vote == null ? '0' : p + '%'; b.lastElementChild.textContent = vote == null ? '' : p + '%'; }); }
      btns.forEach(function (b, i) { b.addEventListener('click', function () { vote = vote === i ? null : i; store.set('poll.' + id, vote); paint(); }); }); paint(); });
    $('#com-latest').innerHTML = K.videos.slice(0, 4).map(function (v) { return vcard(v); }).join('');
    var ch = store.get('challenges', []); $$('[data-join]').forEach(function (b) { function p() { var on = ch.indexOf(b.dataset.join) > -1; b.setAttribute('aria-pressed', on); b.innerHTML = on ? L('✓ Estás dentro', '✓ You’re in') : L('Unirme al reto', 'Join the challenge'); }
      b.addEventListener('click', function () { var i = ch.indexOf(b.dataset.join); if (i < 0) ch.push(b.dataset.join); else ch.splice(i, 1); store.set('challenges', ch); p(); }); p(); });
  };
  init.contact = function () {
    var f = $('#contact-form'); f.addEventListener('submit', function (e) { e.preventDefault(); if (!f.reportValidity()) return;
      $('#contact-done').hidden = false; f.hidden = true; $('#contact-done').focus(); });
  };

  if (init[page]) init[page]();
  reveal();
  window.KMCUI = { toast: toast };
})();
