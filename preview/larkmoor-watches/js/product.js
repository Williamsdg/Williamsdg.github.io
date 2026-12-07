/* Product page: gallery, zoom, options, quantity, bag, related and recently viewed. */
(function () {
  var C = window.Commerce, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc;
  var root = $('[data-product]'); if (!root) return;
  var params = new URLSearchParams(location.search);
  var handle = root.getAttribute('data-product') || params.get('handle');

  C.getProduct(handle).then(function (p) {
    if (!p) {
      root.innerHTML = '<div class="empty empty--wide"><p class="empty__title">That watch could not be found</p><a class="btn btn--dark" href="' + U.BASE + 'shop/">Shop all watches</a></div>';
      return;
    }
    var po = U.primaryOption(p);

    /* Starting selection: ?variant=, then ?finish=, then the first valid one. */
    var sel = null, vParam = params.get('variant'), fParam = params.get('finish');
    if (vParam) { var hit = p.variants.filter(function (v) { return v.id === vParam; })[0]; if (hit) sel = JSON.parse(JSON.stringify(hit.selectedOptions)); }
    if (!sel) {
      var f = po.values.filter(function (v) { return U.finishKey(v.name) === fParam; })[0];
      sel = U.defaultSelection(p, f && f.name);
    }
    var qty = 1, images = [], current = 0;

    /* ----- text ----- */
    document.title = p.title + ' | Larkmoor';
    $('[data-p-title]').textContent = p.title;
    $('[data-p-crumb]').textContent = p.title;
    var vend = $('[data-p-vendor]'); vend.textContent = p.vendor || ''; vend.hidden = !p.vendor;
    $('[data-p-desc]').textContent = p.description;
    $('[data-p-count]').textContent = p.variants.length;
    $$('[data-sticky-title]').forEach(function (n) { n.textContent = p.shortTitle || p.title; });
    var feats = $('[data-p-features]');
    if (feats) feats.innerHTML = (p.specs || []).map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') ||
      p.features.map(function (x) { return '<div><dt>' + esc(x) + '</dt><dd>Yes</dd></div>'; }).join('');

    /* ----- gallery ----- */
    var main = $('[data-g-main]'), mainImg = $('[data-g-img]'), thumbs = $('[data-g-thumbs]'), counter = $('[data-g-count]');
    /* 3D view: sits over the photographs and follows the chosen options */
    var host3d = $('[data-g-3d]'), spin = $('[data-g-spin]'), viewer = null, in3d = false;
    var can3d = !!(host3d && spin && U.watchConfig(p, sel));
    function flat() { in3d = false; main.classList.remove('is-3d'); host3d.hidden = true; if (viewer) viewer.stop(); }
    function show3d(on) {
      if (!can3d) return;
      if (!on) { flat(); spin.setAttribute('aria-pressed', false); $('span', spin).textContent = 'View in 3D'; showImage(current); return; }
      in3d = true; main.classList.add('is-3d'); host3d.hidden = false;
      spin.setAttribute('aria-pressed', true); $('span', spin).textContent = 'Back to photos';
      $$('[data-g-thumb]', thumbs).forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-g-thumb') === '3d'); });
      U.watch3d(host3d, { config: U.watchConfig(p, sel), pose: 'rest' }).then(function (w) {
        viewer = w; w.set(U.watchConfig(p, sel)); if (in3d) w.start().render();
      }).catch(function () { can3d = false; spin.hidden = true; flat(); buildGallery(); });
    }
    if (can3d) { spin.hidden = false; spin.addEventListener('click', function () { show3d(!in3d); }); }

    function showImage(i) {
      current = (i + images.length) % images.length;
      var im = images[current];
      mainImg.src = im.src; mainImg.alt = im.alt; mainImg.style.objectPosition = im.pos;
      main.style.setProperty('--zoom-src', 'url("' + new URL(im.src, location.href).href + '")');
      counter.textContent = (current + 1) + ' / ' + images.length;
      $$('[data-g-thumb]', thumbs).forEach(function (b) {
        /* note: parseInt('3d') is 3, so the 3D thumb is told apart by name, not by number */
        var raw = b.getAttribute('data-g-thumb'), is3d = raw === '3d', n = is3d ? -1 : parseInt(raw, 10);
        b.setAttribute('aria-current', in3d ? is3d : n === current);
        /* on phones the thumbs are a sideways strip: keep the current one in view, and the 3D thumb with the first photo */
        if ((in3d ? is3d : n === current) && thumbs.scrollTo && thumbs.scrollWidth > thumbs.clientWidth) thumbs.scrollTo({ left: n <= 0 ? 0 : b.offsetLeft - 16, behavior: 'smooth' });
      });
    }
    function buildGallery() {
      images = U.imagesFor(p, sel[po.name]);
      thumbs.innerHTML = (can3d ? '<li><button type="button" class="gallery__t3d" data-g-thumb="3d" aria-current="' + in3d + '" aria-label="View in 3D">3D</button></li>' : '') + images.map(function (im, i) {
        return '<li><button type="button" data-g-thumb="' + i + '" aria-label="Show photo ' + (i + 1) + ' of ' + images.length + (im.finish ? ', ' + esc(im.finish) : '') + '"><img src="' + esc(im.thumb) + '" alt="" loading="lazy" style="object-position:' + im.pos + '"></button></li>';
      }).join('');
      showImage(0);
    }
    thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g-thumb]'); if (!b) return;
      if (b.getAttribute('data-g-thumb') === '3d') { show3d(true); return; }
      current = parseInt(b.getAttribute('data-g-thumb'), 10);
      if (in3d) show3d(false); else showImage(current);
    });
    $('[data-g-prev]').addEventListener('click', function () { showImage(current - 1); });
    $('[data-g-next]').addEventListener('click', function () { showImage(current + 1); });

    /* hover zoom (mouse) and a full-screen view (click or tap) */
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      main.addEventListener('mousemove', function (e) {
        var r = main.getBoundingClientRect();
        main.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        main.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        main.classList.add('is-zooming');
      });
      main.addEventListener('mouseleave', function () { main.classList.remove('is-zooming'); });
    }
    $('[data-g-open]').addEventListener('click', function () {
      var im = images[current], lb = $('[data-lightbox-img]');
      lb.src = im.src; lb.alt = im.alt;
      U.openDialog('lightbox');
    });
    var touchX = null;
    main.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    main.addEventListener('touchend', function (e) {
      if (touchX == null) return;
      var dx = e.changedTouches[0].clientX - touchX; touchX = null;
      if (Math.abs(dx) > 45) showImage(current + (dx < 0 ? 1 : -1));
    });

    /* ----- options, price, actions ----- */
    function sync(changedName) {
      var v = U.findVariant(p, sel);
      $$('[data-p-price]').forEach(function (n) { n.innerHTML = U.priceHTML(p, v ? v.price.amount : null); });
      $$('[data-p-variant]').forEach(function (n) { n.textContent = v ? v.title : 'Choose your options'; });
      $$('[data-add],[data-buy]').forEach(function (b) { b.disabled = !v; });
      if (!changedName || changedName === po.name) buildGallery();
      if (viewer && in3d) viewer.set(U.watchConfig(p, sel));
      if (v) {
        var q = new URLSearchParams(location.search); q.delete('finish'); q.set('variant', v.id);
        history.replaceState(null, '', location.pathname + '?' + q.toString());
      }
      $$('[data-combo]').forEach(function (b) { b.setAttribute('aria-current', !!v && b.getAttribute('data-combo') === v.id); });
    }
    var picker = U.optionPicker($('[data-p-options]'), p, sel, function (s, name) { sync(name); });

    /* every combination, grouped by finish, for people who want the whole list */
    $('[data-combos]').innerHTML = po.values.map(function (val) {
      var vs = p.variants.filter(function (v) { return v.selectedOptions[po.name] === val.name; });
      if (!vs.length) return '';
      return '<div class="combos__group"><h3><span class="swatch swatch--static"' + (val.swatch ? ' style="--sw:' + esc(val.swatch) + '"' : '') + '></span>' + esc(val.name) + '</h3><ul>' + vs.map(function (v) {
        var rest = p.options.filter(function (o) { return o.name !== po.name; }).map(function (o) { return v.selectedOptions[o.name]; }).join(' / ');
        return '<li><button type="button" data-combo="' + esc(v.id) + '">' + esc(rest || v.title) + '</button></li>';
      }).join('') + '</ul></div>';
    }).join('');
    $('[data-combos]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-combo]'); if (!b) return;
      var v = p.variants.filter(function (x) { return x.id === b.getAttribute('data-combo'); })[0];
      Object.keys(v.selectedOptions).forEach(function (k) { sel[k] = v.selectedOptions[k]; });
      picker.redraw(); sync(); U.closeDialog('combos');
    });

    var qtyOut = $('[data-qty-value]'), qMinus = $('[data-qty-minus]'), qPlus = $('[data-qty-plus]');
    function setQty(n) { qty = Math.max(1, Math.min(10, n)); qtyOut.textContent = qty; qMinus.disabled = qty <= 1; qPlus.disabled = qty >= 10; }
    qMinus.addEventListener('click', function () { setQty(qty - 1); });
    qPlus.addEventListener('click', function () { setQty(qty + 1); });
    setQty(1);

    root.addEventListener('click', function (e) {
      var v = U.findVariant(p, sel); if (!v) return;
      if (e.target.closest('[data-add]')) { U.addToBag(v.id, qty); }
      else if (e.target.closest('[data-buy]')) {
        U.addToBag(v.id, qty, true).then(function () { return C.checkout(); }).then(function (url) { if (!url) U.openDialog('checkout-demo'); });
      }
    });

    /* sticky bar on phones: appears once the main button has scrolled away */
    var bar = $('[data-sticky]'), anchor = $('[data-add]');
    if (bar && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var gone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
        bar.classList.toggle('is-on', gone);
        document.documentElement.classList.toggle('has-sticky', gone);
      }).observe(anchor);
    }

    sync();
    if (can3d && params.get('view') === '3d') show3d(true);

    /* ----- related and recently viewed ----- */
    C.getProducts({}).then(function (all) {
      var others = all.filter(function (x) { return x.handle !== p.handle; });
      var rel = $('[data-related]');
      if (others.length) rel.innerHTML = others.slice(0, 3).map(function (x) { return U.productCard(x, {}); }).join('');
      else rel.closest('section').hidden = true;

      var seen = C.recent.all().filter(function (h) { return h !== p.handle; });
      var rec = $('[data-recent]'), recList = seen.map(function (h) { return all.filter(function (x) { return x.handle === h; })[0]; }).filter(Boolean);
      if (recList.length) {
        rec.closest('section').hidden = false;
        rec.innerHTML = recList.slice(0, 4).map(function (x) {
          var im = x.images[0];
          return '<a class="mini mini--row" href="' + esc(x.url) + '"><img src="' + esc(im.thumb) + '" alt="" loading="lazy" style="object-position:' + im.pos + '"><span class="mini__t">' + esc(x.title) + '</span><span class="mini__f">' + U.priceHTML(x) + '</span></a>';
        }).join('');
      }
      C.recent.add(p.handle);
    });
  }).catch(function (err) {
    console.error(err);
    root.innerHTML = '<p class="load-fail">This watch could not be loaded. Please refresh the page.</p>';
  });
})();
