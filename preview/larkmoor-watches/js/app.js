/* LARKMOOR shared interface: header, drawers, search, quick view, product cards.
 * Talks only to window.Commerce. */
(function () {
  var C = window.Commerce;
  var BASE = document.documentElement.getAttribute('data-base') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.600-7.500 10.200-7.500 10.200z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>'
  };

  /* ---------- product helpers ---------- */
  function primaryOption(p) {
    return p.options.filter(function (o) { return /colou?r|finish/i.test(o.name); })[0] || p.options[0];
  }
  function findVariant(p, sel) {
    return p.variants.filter(function (v) {
      return p.options.every(function (o) { return v.selectedOptions[o.name] === sel[o.name]; });
    })[0] || null;
  }
  /* Is `value` of option `name` offered, given the options chosen BEFORE it? */
  function offered(p, sel, name, value) {
    var idx = p.options.map(function (o) { return o.name; }).indexOf(name);
    return p.variants.some(function (v) {
      if (!v.availableForSale || v.selectedOptions[name] !== value) return false;
      return p.options.slice(0, idx).every(function (o) { return v.selectedOptions[o.name] === sel[o.name]; });
    });
  }
  /* Make a selection valid by walking the options in order. */
  function settle(p, sel) {
    var out = {};
    p.options.forEach(function (o) {
      var want = sel[o.name];
      var ok = o.values.filter(function (v) { return offered(p, out, o.name, v.name); });
      out[o.name] = ok.some(function (v) { return v.name === want; }) ? want : (ok[0] ? ok[0].name : o.values[0].name);
    });
    return out;
  }
  function defaultSelection(p, finish) {
    var sel = {}, po = primaryOption(p), look = p.looks && p.looks[finish || po.values[0].name];
    /* open each finish on the dial and strap it is photographed in */
    if (look) p.options.forEach(function (o) { if (look[o.name]) sel[o.name] = look[o.name]; });
    if (finish) sel[po.name] = finish;
    return settle(p, sel);
  }
  /* Option names -> settings for the 3D watch (js/watch3d.js). Null when a product has no model. */
  function watchConfig(p, sel) {
    var m = p.model; if (!m) return null;
    var c = { size: m.size, feature: m.feature, indices: m.indices, name: m.name };
    Object.keys(sel || {}).forEach(function (k) {
      var v = String(sel[k]), word = v.split(' ')[0].toLowerCase();
      if (/colou?r|finish/i.test(k)) c.finish = word;
      else if (/dial/i.test(k)) c.dial = word;
      else if (/band|strap/i.test(k)) c.strap = word;
    });
    return c;
  }
  /* Load the 3D viewer only when a page asks for it. Resolves to the viewer, or rejects
     (old browser, no WebGL) and the still image underneath simply stays. */
  var w3dModule = null;
  function watch3d(host, opts) {
    if (host.__watch) return host.__watch;
    host.__watch = new Promise(function (resolve, reject) {
      var canvas = $('canvas', host);
      if (!canvas || !window.Promise || !('noModule' in document.createElement('script'))) return reject(new Error('unsupported'));
      try { w3dModule = w3dModule || new Function('u', 'return import(u)')(new URL(BASE + 'js/watch3d.js', location.href).href); }
      catch (e) { return reject(e); }
      w3dModule.then(function (m) {
        if (!m.supported()) throw new Error('no webgl');
        var w = m.createWatch(canvas, opts || {});
        canvas.addEventListener('watch3d:painted', function () { host.classList.add('is-live'); });
        w.start(); resolve(w);
      }).catch(reject);
    });
    host.__watch.catch(function () { host.classList.add('is-flat'); });
    return host.__watch;
  }
  function imagesFor(p, finish) {
    var own = p.images.filter(function (i) { return i.finish === finish; });
    var life = p.images.filter(function (i) { return !i.finish; });
    var rest = p.images.filter(function (i) { return i.finish && i.finish !== finish; });
    return own.concat(life, rest);
  }
  function materialOf(value) { return /leather/i.test(value) ? 'leather' : 'metal'; }
  function finishKey(name) { return String(name).toLowerCase().replace(/\s+/g, '-'); }

  /* One entry per product x finish: what the shop grid shows. */
  function colourways(products) {
    var out = [];
    products.forEach(function (p) {
      var po = primaryOption(p);
      po.values.forEach(function (val, i) {
        var vs = p.variants.filter(function (v) { return v.selectedOptions[po.name] === val.name && v.availableForSale; });
        if (!vs.length) return;
        var mats = {};
        vs.forEach(function (v) {
          Object.keys(v.selectedOptions).forEach(function (k) {
            if (/band|strap/i.test(k)) mats[materialOf(v.selectedOptions[k])] = true;
          });
        });
        if (!Object.keys(mats).length) p.materials.forEach(function (m) { mats[m] = true; });
        out.push({
          product: p, finish: val.name, order: out.length, index: i,
          materials: Object.keys(mats), variantCount: vs.length,
          price: vs.reduce(function (m, v) { return Math.min(m, v.price.amount); }, Infinity),
          currency: vs[0].price.currencyCode
        });
      });
    });
    return out;
  }

  function priceHTML(p, amount) {
    var a = amount != null ? amount : p.variants.reduce(function (m, v) { return Math.min(m, v.price.amount); }, Infinity);
    var cur = p.variants[0].price.currencyCode;
    return '<span class="price">' + esc(C.formatMoney({ amount: a, currencyCode: cur })) + '</span>' +
      (p.priceIsPlaceholder ? ' <span class="demo-tag">Demo price</span>' : '');
  }

  function swatchStyle(v) { return v.swatch ? ' style="--sw:' + esc(v.swatch) + '"' : ''; }

  /* ---------- product card ---------- */
  function productCard(p, opts) {
    opts = opts || {};
    var po = primaryOption(p);
    var finish = opts.finish || po.values[0].name;
    var imgs = imagesFor(p, finish);
    var url = p.url + (opts.finish ? (p.url.indexOf('?') > -1 ? '&' : '?') + 'finish=' + encodeURIComponent(finishKey(finish)) : '');
    var wished = C.wishlist.has(p.handle);
    var sizes = opts.sizes || '(min-width: 900px) 33vw, 50vw';
    return '' +
      '<article class="pcard' + (opts.large ? ' pcard--large' : '') + '" data-card data-handle="' + esc(p.handle) + '" data-finish="' + esc(finish) + '">' +
        '<div class="pcard__media">' +
          '<a href="' + esc(url) + '" class="pcard__link" data-card-link tabindex="-1" aria-hidden="true">' +
            '<img class="pcard__img" data-card-img src="' + esc(imgs[0].thumb) + '" srcset="' + esc(imgs[0].thumb) + ' 800w, ' + esc(imgs[0].src) + ' 1600w" sizes="' + sizes + '" alt="' + esc(imgs[0].alt) + '" loading="lazy" decoding="async" style="object-position:' + imgs[0].pos + '">' +
            (imgs[1] ? '<img class="pcard__img pcard__img--alt" data-card-alt src="' + esc(imgs[1].thumb) + '" alt="" loading="lazy" decoding="async" style="object-position:' + imgs[1].pos + '">' : '') +
          '</a>' +
          '<button class="icon-btn pcard__wish" type="button" data-wish="' + esc(p.handle) + '" aria-pressed="' + wished + '" aria-label="' + (wished ? 'Remove ' : 'Save ') + esc(p.title) + (wished ? ' from' : ' to') + ' wishlist">' + ICON.heart + '</button>' +
          '<button class="pcard__quick" type="button" data-quick="' + esc(p.handle) + '">Quick view</button>' +
        '</div>' +
        '<div class="pcard__body">' +
          '<h3 class="pcard__title"><a href="' + esc(url) + '" data-card-link>' + esc(p.title) + '</a></h3>' +
          '<p class="pcard__meta"><span data-card-finish>' + esc(finish) + '</span><span class="pcard__price">' + priceHTML(p, opts.price) + '</span></p>' +
          '<div class="pcard__foot">' +
            '<div class="swatches" role="group" aria-label="' + esc(po.name) + '">' +
              po.values.map(function (v) {
                return '<button type="button" class="swatch" data-card-swatch="' + esc(v.name) + '" aria-pressed="' + (v.name === finish) + '" aria-label="' + esc(v.name) + '" title="' + esc(v.name) + '"' + swatchStyle(v) + '></button>';
              }).join('') +
            '</div>' +
            '<a class="link-u" href="' + esc(url) + '" data-card-link>View product</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  var productCache = {};
  function getProduct(handle) {
    if (!productCache[handle]) productCache[handle] = C.getProduct(handle);
    return productCache[handle];
  }

  /* Card swatches: change the photo and the link without leaving the grid. */
  document.addEventListener('click', function (e) {
    var sw = e.target.closest('[data-card-swatch]');
    if (!sw) return;
    var card = sw.closest('[data-card]'), finish = sw.getAttribute('data-card-swatch');
    getProduct(card.getAttribute('data-handle')).then(function (p) {
      var imgs = imagesFor(p, finish);
      var im = $('[data-card-img]', card), alt = $('[data-card-alt]', card);
      im.src = imgs[0].thumb; im.srcset = imgs[0].thumb + ' 800w, ' + imgs[0].src + ' 1600w'; im.alt = imgs[0].alt; im.style.objectPosition = imgs[0].pos;
      if (alt && imgs[1]) { alt.src = imgs[1].thumb; alt.style.objectPosition = imgs[1].pos; }
      card.setAttribute('data-finish', finish);
      $('[data-card-finish]', card).textContent = finish;
      $$('[data-card-swatch]', card).forEach(function (b) { b.setAttribute('aria-pressed', b === sw); });
      $$('[data-card-link]', card).forEach(function (a) {
        a.href = p.url + (p.url.indexOf('?') > -1 ? '&' : '?') + 'finish=' + encodeURIComponent(finishKey(finish));
      });
    });
  });

  /* ---------- dialogs (drawers, overlays, modals) ---------- */
  var openStack = [], lastFocus = null;
  function openDialog(name) {
    var el = $('[data-dialog="' + name + '"]');
    if (!el || el.classList.contains('is-open')) return el;
    openStack.slice().forEach(function (n) { if (n !== name) closeDialog(n, true); });
    lastFocus = lastFocus || document.activeElement;
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('is-open');
    document.documentElement.classList.add('has-dialog');
    openStack.push(name);
    var focusEl = $('[data-autofocus]', el);
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var panel = $('.dialog__panel', el);
    if (focusEl && (!coarse || name === 'search')) focusEl.focus(); else if (panel) panel.focus();
    return el;
  }
  function closeDialog(name, keepFocus) {
    var el = $('[data-dialog="' + name + '"]');
    if (!el || !el.classList.contains('is-open')) return;
    el.classList.remove('is-open');
    openStack = openStack.filter(function (n) { return n !== name; });
    setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, 380);
    if (!openStack.length) {
      document.documentElement.classList.remove('has-dialog');
      if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
      if (!keepFocus) lastFocus = null;
    }
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openDialog(o.getAttribute('data-open')); return; }
    var c = e.target.closest('[data-close]');
    if (c) { e.preventDefault(); var d = c.closest('[data-dialog]'); if (d) closeDialog(d.getAttribute('data-dialog')); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openStack.length) closeDialog(openStack[openStack.length - 1]);
    if (e.key === 'Tab' && openStack.length) {
      var el = $('[data-dialog="' + openStack[openStack.length - 1] + '"]');
      var f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]', el).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || !el.contains(document.activeElement))) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('[data-toast]'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  /* ---------- header ---------- */
  function initHeader() {
    var h = $('[data-header]'); if (!h) return;
    var onScroll = function () { h.classList.toggle('is-solid', window.scrollY > 24); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- bag ---------- */
  function renderBag(cart) {
    $$('[data-bag-count]').forEach(function (n) {
      n.textContent = cart.totalQuantity; n.hidden = !cart.totalQuantity;
    });
    $$('[data-bag-label]').forEach(function (n) {
      n.setAttribute('aria-label', 'Shopping bag, ' + cart.totalQuantity + (cart.totalQuantity === 1 ? ' item' : ' items'));
    });
    var body = $('[data-bag-body]'), foot = $('[data-bag-foot]'); if (!body) return;
    if (!cart.lines.length) {
      body.innerHTML = '<div class="empty"><p class="empty__title">Your bag is empty</p><p>Choose a watch and it will wait here for you.</p><a class="btn btn--dark" href="' + BASE + 'shop/">Shop all watches</a></div>';
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = '<ul class="lines">' + cart.lines.map(function (l) {
      return '<li class="line">' +
        '<a class="line__img" href="' + esc(l.url) + '">' + (l.image ? '<img src="' + esc(l.image.thumb) + '" alt="" style="object-position:' + l.image.pos + '">' : '') + '</a>' +
        '<div class="line__info">' +
          '<a class="line__title" href="' + esc(l.url) + '">' + esc(l.title) + '</a>' +
          '<p class="line__variant">' + esc(l.variantTitle) + '</p>' +
          '<div class="line__row">' +
            '<div class="qty qty--sm" role="group" aria-label="Quantity for ' + esc(l.title) + '">' +
              '<button type="button" data-line-qty="' + esc(l.id) + '" data-q="' + (l.quantity - 1) + '" aria-label="Decrease quantity"' + (l.quantity <= 1 ? ' disabled' : '') + '>' + ICON.minus + '</button>' +
              '<span aria-live="polite">' + l.quantity + '</span>' +
              '<button type="button" data-line-qty="' + esc(l.id) + '" data-q="' + (l.quantity + 1) + '" aria-label="Increase quantity"' + (l.quantity >= 10 ? ' disabled' : '') + '>' + ICON.plus + '</button>' +
            '</div>' +
            '<span class="line__price">' + esc(C.formatMoney(l.lineTotal)) + '</span>' +
          '</div>' +
          '<button type="button" class="link-u line__remove" data-line-remove="' + esc(l.id) + '">Remove</button>' +
        '</div></li>';
    }).join('') + '</ul>';
    $('[data-bag-subtotal]').textContent = C.formatMoney(cart.subtotal);
  }
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-line-qty]');
    if (q) { C.updateLine(q.getAttribute('data-line-qty'), parseInt(q.getAttribute('data-q'), 10)); return; }
    var r = e.target.closest('[data-line-remove]');
    if (r) { C.removeLine(r.getAttribute('data-line-remove')).then(function () { toast('Removed from bag'); }); return; }
    if (e.target.closest('[data-checkout]')) {
      C.checkout().then(function (url) { if (!url) openDialog('checkout-demo'); });
    }
  });

  function addToBag(variantId, qty, quiet) {
    return C.addToCart(variantId, qty).then(function (cart) {
      if (!quiet) openDialog('bag');
      return cart;
    });
  }

  /* ---------- wishlist ---------- */
  function renderWishlist() {
    var list = C.wishlist.all();
    $$('[data-wish-count]').forEach(function (n) { n.textContent = list.length; n.hidden = !list.length; });
    $$('[data-wish]').forEach(function (b) {
      var on = list.indexOf(b.getAttribute('data-wish')) > -1;
      b.setAttribute('aria-pressed', on);
    });
    var body = $('[data-wishlist-body]'); if (!body) return;
    if (!list.length) {
      body.innerHTML = '<div class="empty"><p class="empty__title">Nothing saved yet</p><p>Tap the heart on any watch to keep it here.</p><a class="btn btn--dark" href="' + BASE + 'shop/">Shop all watches</a></div>';
      return;
    }
    Promise.all(list.map(getProduct)).then(function (ps) {
      body.innerHTML = '<ul class="lines">' + ps.filter(Boolean).map(function (p) {
        var im = p.images[0];
        return '<li class="line">' +
          '<a class="line__img" href="' + esc(p.url) + '"><img src="' + esc(im.thumb) + '" alt="" style="object-position:' + im.pos + '"></a>' +
          '<div class="line__info"><a class="line__title" href="' + esc(p.url) + '">' + esc(p.title) + '</a>' +
          '<p class="line__variant">' + priceHTML(p) + '</p>' +
          '<div class="line__row"><a class="link-u" href="' + esc(p.url) + '">Choose options</a>' +
          '<button type="button" class="link-u line__remove" data-wish="' + esc(p.handle) + '" aria-pressed="true">Remove</button></div></div></li>';
      }).join('') + '</ul>';
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wish]'); if (!b) return;
    e.preventDefault();
    var added = C.wishlist.toggle(b.getAttribute('data-wish'));
    toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
  });

  /* ---------- search ---------- */
  var PAGES = [
    { t: 'Shop all watches', u: 'shop/', k: 'shop all watches collection' },
    { t: 'Men’s watches', u: 'men/', k: "men's mens him" },
    { t: 'Women’s watches', u: 'women/', k: "women's womens her" },
    { t: 'About', u: 'about/', k: 'about brand story' },
    { t: 'Contact', u: 'contact/', k: 'contact email help' },
    { t: 'Questions and answers', u: 'faq/', k: 'faq questions help' },
    { t: 'Shipping and returns', u: 'shipping-returns/', k: 'shipping delivery returns refund' }
  ];
  function initSearch() {
    var input = $('[data-search-input]'), out = $('[data-search-results]'); if (!input) return;
    var run = function () {
      var q = input.value.trim();
      if (!q) { out.innerHTML = $('[data-search-suggest]').innerHTML; return; }
      C.search(q).then(function (ps) {
        var ways = colourways(ps), ql = q.toLowerCase();
        var narrowed = ways.filter(function (w) { return w.finish.toLowerCase().indexOf(ql) > -1; });
        if (!narrowed.length) narrowed = ways.filter(function (w) { return ql.split(/\s+/).some(function (x) { return x.length > 2 && w.finish.toLowerCase().split(/[\s-]+/).indexOf(x) > -1; }); });
        var show = narrowed.length ? narrowed : ps.map(function (p) { return { product: p, finish: null }; });
        var pages = PAGES.filter(function (p) { return (p.t + ' ' + p.k).toLowerCase().indexOf(ql) > -1; });
        if (!show.length && !pages.length) {
          out.innerHTML = '<p class="search__none">No matches for “' + esc(q) + '”. Try a finish such as gold, or a strap such as leather.</p>';
          return;
        }
        out.innerHTML =
          (show.length ? '<p class="search__label">Watches</p><ul class="search__list">' + show.slice(0, 6).map(function (w) {
            var p = w.product, im = imagesFor(p, w.finish || primaryOption(p).values[0].name)[0];
            var url = p.url + (w.finish ? (p.url.indexOf('?') > -1 ? '&' : '?') + 'finish=' + finishKey(w.finish) : '');
            return '<li><a class="search__hit" href="' + esc(url) + '"><img src="' + esc(im.thumb) + '" alt="" style="object-position:' + im.pos + '"><span><strong>' + esc(p.title) + '</strong><em>' + esc(w.finish ? w.finish : p.variants.length + ' options') + '</em></span></a></li>';
          }).join('') + '</ul>' : '') +
          (pages.length ? '<p class="search__label">Pages</p><ul class="search__pages">' + pages.map(function (p) { return '<li><a class="link-u" href="' + BASE + p.u + '">' + esc(p.t) + '</a></li>'; }).join('') + '</ul>' : '');
      });
    };
    input.addEventListener('input', run);
    $('[data-search-form]').addEventListener('submit', function (e) { e.preventDefault(); var a = $('.search__hit', out); if (a) a.click(); });
    document.addEventListener('click', function (e) {
      var s = e.target.closest('[data-search-term]'); if (!s) return;
      input.value = s.getAttribute('data-search-term'); run(); input.focus();
    });
    run();
  }

  /* ---------- option picker (shared by quick view and the product page) ---------- */
  function optionPicker(root, p, sel, onChange) {
    function draw() {
      root.innerHTML = p.options.map(function (o, oi) {
        var isSwatch = o.values.some(function (v) { return v.swatch; });
        return '<fieldset class="opt">' +
          '<legend class="opt__legend"><span>' + esc(o.name) + '</span><strong>' + esc(sel[o.name]) + '</strong></legend>' +
          '<div class="opt__values' + (isSwatch ? ' opt__values--swatch' : '') + '">' +
          o.values.map(function (v) {
            var ok = oi === 0 || offered(p, sel, o.name, v.name);
            var on = sel[o.name] === v.name;
            return '<button type="button" class="' + (isSwatch ? 'swatch swatch--lg' : 'chip') + (ok ? '' : ' is-out') + '" data-opt="' + esc(o.name) + '" data-val="' + esc(v.name) + '" aria-pressed="' + on + '"' +
              (ok ? '' : ' aria-disabled="true" title="Not offered with ' + esc(sel[p.options[0].name]) + '"') +
              (isSwatch ? ' aria-label="' + esc(v.name) + (ok ? '' : ', not offered with this ' + esc(p.options[0].name.toLowerCase())) + '"' + swatchStyle(v) : '') + '>' +
              (isSwatch ? '' : esc(v.name)) + '</button>';
          }).join('') + '</div></fieldset>';
      }).join('');
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-opt]'); if (!b) return;
      if (b.getAttribute('aria-disabled') === 'true') { toast(b.getAttribute('data-val') + ' is not offered with ' + sel[p.options[0].name]); return; }
      var name = b.getAttribute('data-opt'), before = JSON.stringify(sel);
      sel[name] = b.getAttribute('data-val');
      var fixed = settle(p, sel), changed = [];
      p.options.forEach(function (o) { if (o.name !== name && fixed[o.name] !== sel[o.name]) changed.push(o.name.toLowerCase() + ' changed to ' + fixed[o.name]); sel[o.name] = fixed[o.name]; });
      if (changed.length) toast('Not offered together, so ' + changed.join(' and '));
      if (JSON.stringify(sel) !== before) {
        draw();
        var again = $('[data-opt="' + name.replace(/"/g, '\\"') + '"][aria-pressed="true"]', root); if (again) again.focus();
        onChange(sel, name);
      }
    });
    draw();
    return { redraw: draw };
  }

  /* ---------- quick view ---------- */
  function quickView(handle, finish) {
    getProduct(handle).then(function (p) {
      if (!p) return;
      var el = $('[data-quick-body]'), sel = defaultSelection(p, finish), po = primaryOption(p);
      el.innerHTML =
        '<div class="quick__media"><img data-quick-img alt=""></div>' +
        '<div class="quick__info">' +
          (p.vendor ? '<p class="quick__vendor">' + esc(p.vendor) + '</p>' : '') +
          '<h2 class="quick__title" id="quick-title">' + esc(p.title) + '</h2>' +
          '<p class="quick__price" data-quick-price></p>' +
          '<div data-quick-opts></div>' +
          '<div class="quick__actions"><button type="button" class="btn btn--dark btn--block" data-quick-add>Add to bag</button>' +
          '<a class="link-u" data-quick-link href="' + esc(p.url) + '">See full details</a></div>' +
        '</div>';
      function sync() {
        var v = findVariant(p, sel), im = imagesFor(p, sel[po.name])[0], img = $('[data-quick-img]', el);
        img.src = im.thumb; img.alt = im.alt; img.style.objectPosition = im.pos;
        $('[data-quick-price]', el).innerHTML = priceHTML(p, v ? v.price.amount : null);
        $('[data-quick-link]', el).href = p.url + (p.url.indexOf('?') > -1 ? '&' : '?') + (v ? 'variant=' + encodeURIComponent(v.id) : '');
        $('[data-quick-add]', el).disabled = !v;
      }
      optionPicker($('[data-quick-opts]', el), p, sel, sync);
      sync();
      $('[data-quick-add]', el).addEventListener('click', function () {
        var v = findVariant(p, sel); if (!v) return;
        closeDialog('quick', true); addToBag(v.id, 1);
      });
      openDialog('quick');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quick]'); if (!b) return;
    var card = b.closest('[data-card]');
    quickView(b.getAttribute('data-quick'), card ? card.getAttribute('data-finish') : null);
  });

  /* ---------- image reveals ---------- */
  function initReveals() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (e) { e.classList.add('is-in'); }); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- demo forms ---------- */
  function initForms() {
    $$('[data-demo-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var done = $('[data-form-done]', f.parentNode);
        f.hidden = true; if (done) { done.hidden = false; done.focus(); }
      });
    });
  }

  function init() {
    initHeader(); initSearch(); initReveals(); initForms();
    C.getCart().then(renderBag);
    C.onCartChange(renderBag);
    renderWishlist(); C.wishlist.onChange(renderWishlist);
    var ann = $('[data-announcement]');
    if (ann && window.LARKMOOR_CONFIG.announcement) ann.textContent = window.LARKMOOR_CONFIG.announcement;
    if (location.hash === '#bag') openDialog('bag');
  }

  window.UI = {
    $: $, $$: $$, esc: esc, ICON: ICON, BASE: BASE,
    primaryOption: primaryOption, findVariant: findVariant, offered: offered, settle: settle,
    defaultSelection: defaultSelection, watchConfig: watchConfig, watch3d: watch3d, imagesFor: imagesFor, colourways: colourways, finishKey: finishKey,
    priceHTML: priceHTML, productCard: productCard, optionPicker: optionPicker, getProduct: getProduct,
    openDialog: openDialog, closeDialog: closeDialog, toast: toast, addToBag: addToBag, refreshWishlist: renderWishlist
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
