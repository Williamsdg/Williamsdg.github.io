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
    document.title = p.title + ' | AUREVAN';
    $('[data-p-title]').textContent = p.title;
    $('[data-p-crumb]').textContent = p.title;
    var vend = $('[data-p-vendor]'); vend.textContent = p.vendor || ''; vend.hidden = !p.vendor;
    $('[data-p-desc]').textContent = p.description;
    $('[data-p-count]').textContent = p.variants.length;
    $$('[data-sticky-title]').forEach(function (n) { n.textContent = p.shortTitle || p.title; });
    var feats = $('[data-p-features]');
    if (feats) feats.innerHTML = p.features.map(function (x) { return '<div><dt>' + esc(x) + '</dt><dd>From the product title</dd></div>'; }).join('') +
      ['Case size', 'Case material', 'Glass', 'Water resistance', 'Band width'].map(function (x) { return '<div><dt>' + x + '</dt><dd class="tbc">To be confirmed</dd></div>'; }).join('');

    /* ----- gallery ----- */
    var main = $('[data-g-main]'), mainImg = $('[data-g-img]'), thumbs = $('[data-g-thumbs]'), counter = $('[data-g-count]');
    function showImage(i) {
      current = (i + images.length) % images.length;
      var im = images[current];
      mainImg.src = im.src; mainImg.alt = im.alt; mainImg.style.objectPosition = im.pos;
      main.style.setProperty('--zoom-src', 'url("' + new URL(im.src, location.href).href + '")');
      counter.textContent = (current + 1) + ' / ' + images.length;
      $$('button', thumbs).forEach(function (b, n) {
        b.setAttribute('aria-current', n === current);
        if (n === current && b.scrollIntoView && thumbs.scrollWidth > thumbs.clientWidth) thumbs.scrollTo({ left: b.offsetLeft - 16, behavior: 'smooth' });
      });
    }
    function buildGallery() {
      images = U.imagesFor(p, sel[po.name]);
      thumbs.innerHTML = images.map(function (im, i) {
        return '<li><button type="button" data-g-thumb="' + i + '" aria-label="Show photo ' + (i + 1) + ' of ' + images.length + (im.finish ? ', ' + esc(im.finish) : '') + '"><img src="' + esc(im.thumb) + '" alt="" loading="lazy" style="object-position:' + im.pos + '"></button></li>';
      }).join('');
      showImage(0);
    }
    thumbs.addEventListener('click', function (e) { var b = e.target.closest('[data-g-thumb]'); if (b) showImage(parseInt(b.getAttribute('data-g-thumb'), 10)); });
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
