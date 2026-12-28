/* Bella Rose concept — shared UI: header, menus, search, product cards,
 * quick view (gallery, sizes, wishlist, complete-the-outfit), bag drawer,
 * wishlist, recently viewed, toast, fly-to-bag. */
(function () {
  'use strict';
  var BR = window.BR, C = BR.C, esc = BR.esc, qs = BR.qs, qsa = BR.qsa;

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  BR.ICON = ICON;
  var KIND = { earrings: 'Earrings', necklaces: 'Necklace', bracelets: 'Bracelet', bags: 'Bag', hats: 'Hat', hair: 'Hair', rings: 'Ring', scarves: 'Scarf', belts: 'Belt', sunglasses: 'Sunglasses', heels: 'Heels', boots: 'Boots', mules: 'Mules', flats: 'Flats', sandals: 'Sandals', sneakers: 'Sneakers', slippers: 'Slippers', shoes: 'Shoes' };
  BR.kind = function (r) { return KIND[r.sub] || ({ dress: 'Dress', top: 'Top', bottom: 'Bottom' })[r.ty] || ''; };

  /* ---------- price + card ---------- */
  BR.priceHTML = function (r, vPrice, vCompare) {
    var p = vPrice != null ? vPrice : r.p, c = vCompare != null ? vCompare : r.c;
    if (c && c > p) return '<span class="price"><span class="now-sale">' + C.fmt(p) + '</span><s aria-label="was ' + C.fmt(c) + '">' + C.fmt(c) + '</s></span>';
    return '<span class="price">' + C.fmt(p) + '</span>';
  };
  function sizesLine(r, want) {
    if (!r.sizes.length || r.sizes.length > 7 || (r.sizes.length === 1 && r.sizes[0] === 'OS')) return '';
    if (r.ty === 'shoe') { var n = r.sizes.filter(function (s) { return C.sizeAvailable(r, s); }).length; return '<span class="sizes">' + n + ' sizes</span>'; }
    return '<span class="sizes">' + r.sizes.map(function (s) {
      var ok = C.sizeAvailable(r, s);
      return '<span class="' + (ok ? '' : 'x') + '">' + (s === want && ok ? '<b>' + esc(C.sizeLabel(s)) + '</b>' : esc(C.sizeLabel(s))) + '</span>';
    }).join(' ') + '</span>';
  }
  BR.card = function (r, o) {
    o = o || {};
    if (!r) return '';
    var sizes = o.sizes || '(max-width: 700px) 68vw, (max-width: 1100px) 33vw, 25vw';
    var alt = r.img[1];
    var badge = !r.av ? '<span class="badge sold">Sold out</span>' : (r.pct >= 10 ? '<span class="badge">' + r.pct + '% off</span>' : (BR.isNew(r) && !o.noNew ? '<span class="badge">New</span>' : ''));
    var url = 'product.html?p=' + encodeURIComponent(r.h);
    var wished = BR.wish.has(r.h);
    return '<article class="card' + (o.big ? ' big' : '') + '" data-h="' + esc(r.h) + '">' +
      '<div class="ph">' +
        '<a class="open" href="' + url + '" tabindex="-1" aria-hidden="true"></a>' +
        '<img class="main' + (alt ? ' has-alt' : '') + '" src="' + C.img(r.img[0], 540) + '" srcset="' + C.srcset(r.img[0]) + '" sizes="' + sizes + '" alt="' + esc(r.t) + '" loading="' + (o.eager ? 'eager' : 'lazy') + '" decoding="async">' +
        (alt ? '<img class="alt" src="' + C.img(alt, 540) + '" srcset="' + C.srcset(alt) + '" sizes="' + sizes + '" alt="" loading="lazy" decoding="async">' : '') +
        badge + (o.rank ? '<span class="rank" aria-hidden="true">' + o.rank + '</span>' : '') +
        '<button class="heart" data-wish="' + esc(r.h) + '" aria-pressed="' + wished + '" aria-label="Save ' + esc(r.t) + ' to wishlist">' + ICON.heart + '</button>' +
        '<button class="qv-btn" data-qv="' + esc(r.h) + '" aria-label="Quick view ' + esc(r.t) + '">Quick view</button>' +
      '</div>' +
      '<div class="meta">' +
        '<div class="nm"><a href="' + url + '">' + (o.rank ? '<span class="sr">Number ' + o.rank + ': </span>' : '') + esc(r.t) + '</a></div>' +
        '<div class="sub">' + BR.priceHTML(r) + sizesLine(r, o.want) + '</div>' +
        (o.extra ? o.extra(r) : '') +
      '</div></article>';
  };

  /* ---------- toast ---------- */
  var toastT;
  BR.toast = function (msg) {
    var t = qs('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600);
  };

  /* ---------- counts ---------- */
  function setCount(el, n) {
    if (!el) return;
    var was = el.textContent;
    el.textContent = n; el.classList.toggle('on', n > 0);
    if (String(n) !== was && n > 0) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  }
  function syncCounts() {
    setCount(qs('#bagCount'), BR.bag.count());
    setCount(qs('#wishCount'), BR.wish.list().length);
    qsa('[data-n="bag"]').forEach(function (e) { e.textContent = BR.bag.count() ? '(' + BR.bag.count() + ')' : ''; });
    qsa('[data-n="wish"]').forEach(function (e) { e.textContent = BR.wish.list().length ? '(' + BR.wish.list().length + ')' : ''; });
    qsa('[data-wish]').forEach(function (b) { b.setAttribute('aria-pressed', BR.wish.has(b.getAttribute('data-wish'))); });
  }

  /* ---------- modal plumbing ---------- */
  var stack = [];
  var FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
  function openLayer(el, opts) {
    opts = opts || {};
    var prev = document.activeElement;
    stack.push({ el: el, prev: prev, onClose: opts.onClose });
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    if (opts.scrim !== false) qs('#scrim').classList.add('on');
    document.body.classList.add('lock');
    setTimeout(function () {
      var f = opts.focus ? qs(opts.focus, el) : null;
      (f || qsa(FOCUSABLE, el).filter(function (x) { return x.offsetParent !== null; })[0] || el).focus({ preventScroll: true });
    }, 60);
  }
  function closeTop() {
    var top = stack.pop(); if (!top) return;
    top.el.classList.remove('open'); top.el.setAttribute('aria-hidden', 'true');
    if (!stack.length) { qs('#scrim').classList.remove('on'); document.body.classList.remove('lock'); }
    if (top.onClose) top.onClose();
    if (top.prev && top.prev.focus) top.prev.focus({ preventScroll: true });
  }
  function closeLayer(el) { while (stack.length && stack[stack.length - 1].el !== el) closeTop(); if (stack.length) closeTop(); }
  BR.closeLayer = closeLayer;
  BR.openLayer = openLayer;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && stack.length) { e.preventDefault(); closeTop(); }
    if (e.key === 'Tab' && stack.length) {
      var el = stack[stack.length - 1].el;
      var f = qsa(FOCUSABLE, el).filter(function (x) { return x.offsetParent !== null || x === document.activeElement; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- fly to bag ---------- */
  BR.fly = function (fromImg) {
    var bag = qs('#bagBtn');
    if (!fromImg || !bag || BR.reduced) return;
    var a = fromImg.getBoundingClientRect(), b = bag.getBoundingClientRect();
    if (!a.width) return;
    var f = document.createElement('img');
    f.className = 'fly'; f.src = fromImg.currentSrc || fromImg.src; f.alt = '';
    var w = Math.min(a.width, 220), h = w * 1.5;
    f.style.cssText = 'left:' + (a.left + a.width / 2 - w / 2) + 'px;top:' + (a.top + a.height / 2 - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px;';
    document.body.appendChild(f);
    var hdr = qs('#hdr'); if (hdr) hdr.classList.remove('tuck');
    requestAnimationFrame(function () {
      var b2 = bag.getBoundingClientRect();
      var dx = (b2.left + b2.width / 2) - (a.left + a.width / 2), dy = (b2.top + b2.height / 2) - (a.top + a.height / 2);
      f.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.08) rotate(8deg)';
      f.style.opacity = '.3';
    });
    setTimeout(function () { f.remove(); }, 850);
  };

  /* ---------- add helpers ---------- */
  BR.addVariant = function (rec, variantId, srcImg, opts) {
    BR.bag.add(variantId, 1);
    BR.fly(srcImg);
    if (!(opts && opts.quiet)) BR.toast('Added to your bag: ' + rec.t);
  };

  /* ---------- quick view ---------- */
  var qv = { rec: null, color: null, size: null, idx: 0, outfit: [], picks: {}, shoeSize: {} };
  function colorsOf(r) {
    var seen = []; r.vars.forEach(function (v) { if (v[1] != null && seen.indexOf(v[1]) < 0) seen.push(v[1]); }); return seen;
  }
  function rawSizesFor(r, color) {
    var out = [];
    r.vars.forEach(function (v) { if ((color == null || v[1] === color) && v[2] != null && out.indexOf(v[2]) < 0) out.push(v[2]); });
    return out;
  }
  function variantOf(r, color, rawSize) {
    return r.vars.filter(function (v) { return (color == null || v[1] === color) && (rawSize == null || v[2] === rawSize); })[0] || null;
  }
  function firstAvailVariant(r) { return r.vars.filter(function (v) { return v[3]; })[0] || null; }
  function needsSize(r) { var s = rawSizesFor(r, null); return s.length > 1 || (s.length === 1 && !/^(one size|os|default title)$/i.test(s[0])); }
  BR.needsSize = needsSize;
  BR.firstAvailVariant = firstAvailVariant;
  BR.variantOf = variantOf;
  BR.rawSizesFor = rawSizesFor;
  BR.colorsOf = colorsOf;
  function shortSize(raw) { var n = C.normSize(raw); return n.length === 1 ? C.sizeLabel(n[0]) : raw; }
  BR.shortSize = shortSize;

  BR.sizeButtons = function (r, color, selected) {
    return rawSizesFor(r, color).map(function (raw) {
      var v = variantOf(r, color, raw); var ok = v && v[3];
      return '<button type="button" class="sz' + (ok ? '' : ' out') + '" role="radio" aria-checked="' + (selected === raw) + '" data-size="' + esc(raw) + '"' + (ok ? '' : ' aria-disabled="true"') + ' aria-label="' + esc(raw) + (ok ? '' : ', sold out') + '">' + esc(shortSize(raw)) + '</button>';
    }).join('');
  };

  function qvGallery(r) {
    var imgs = r.img.slice(0, 8);
    return '<div class="gal">' +
      '<div class="thumbs" role="tablist" aria-label="Photos">' + imgs.map(function (s, i) {
        return '<button role="tab" aria-label="Photo ' + (i + 1) + '" aria-current="' + (i === 0) + '" data-go="' + i + '"><img src="' + C.img(s, 160) + '" alt="" loading="lazy"></button>';
      }).join('') + '</div>' +
      '<div class="stage"><div class="track" id="qvTrack">' + imgs.map(function (s, i) {
        return '<img src="' + C.img(s, 900) + '" srcset="' + C.srcset(s, [540, 720, 900, 1200]) + '" sizes="(max-width: 860px) 100vw, 520px" alt="' + esc(r.t) + ', photo ' + (i + 1) + ' of ' + imgs.length + '"' + (i > 1 ? ' loading="lazy"' : '') + '>';
      }).join('') + '</div>' +
      (imgs.length > 1 ? '<button class="icon-btn nav prev" data-step="-1" aria-label="Previous photo">' + ICON.left + '</button><button class="icon-btn nav next" data-step="1" aria-label="Next photo">' + ICON.right + '</button>' : '') +
      '<div class="pager" aria-hidden="true">' + imgs.map(function (s, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div></div>';
  }
  function shoeSelect(a) {
    var color = (firstAvailVariant(a) || [])[1];
    return '<br><label class="sr" for="ss-' + a.id + '">Shoe size for ' + esc(a.t) + '</label><select class="sel" id="ss-' + a.id + '" data-shoe="' + esc(a.h) + '"><option value="">Size</option>' +
      rawSizesFor(a, color).map(function (s) { var v = variantOf(a, color, s); var ok = v && v[3]; return '<option value="' + esc(s) + '"' + (ok ? '' : ' disabled') + '>' + esc(s) + (ok ? '' : ' (sold out)') + '</option>'; }).join('') + '</select>';
  }
  function outfitHTML(r) {
    if (r.ty !== 'dress') return '';
    var picks = C.outfitFor(r, BR.pool(), 4);
    qv.outfit = picks; qv.picks = {}; qv.shoeSize = {};
    if (!picks.length) return '';
    picks.forEach(function (a) { if (a.ty !== 'shoe') qv.picks[a.h] = true; });
    return '<div class="outfit" id="qvOutfit"><h3>Complete the outfit</h3><p class="why">Picked from what’s in stock to suit this dress’s colour and occasion. Untick anything you don’t want.</p>' +
      picks.map(function (a) {
        var shoe = a.ty === 'shoe';
        return '<div class="o-row" data-oh="' + esc(a.h) + '">' +
          '<button class="check" role="checkbox" aria-checked="' + !!qv.picks[a.h] + '" data-pick="' + esc(a.h) + '" aria-label="Add ' + esc(a.t) + '">' + ICON.check + '</button>' +
          '<img src="' + C.img(a.img[0], 160) + '" alt="" loading="lazy">' +
          '<div class="nm"><small>' + esc(BR.kind(a)) + '</small><button type="button" data-qv="' + esc(a.h) + '" class="link-plain">' + esc(a.t) + '</button>' +
          (shoe ? shoeSelect(a) : '') +
          '</div>' + BR.priceHTML(a) + '</div>';
      }).join('') +
      '<div class="o-total"><span class="small muted" id="qvOutMsg"></span><button class="btn ghost" id="qvAddOutfit">Add outfit to bag</button></div></div>';
  }
  function renderQV(r, opts) {
    var colors = colorsOf(r);
    var fv = firstAvailVariant(r);
    qv.rec = r; qv.color = fv ? fv[1] : (colors[0] || null); qv.size = null; qv.idx = 0;
    var sized = needsSize(r);
    if (!sized && fv) qv.size = fv[2];
    var url = 'product.html?p=' + encodeURIComponent(r.h);
    qs('#qvPanel').innerHTML =
      '<button class="icon-btn close" data-close-qv aria-label="Close quick view">' + ICON.close + '</button>' +
      qvGallery(r) +
      '<div class="info">' +
        '<h2 id="qvTitle">' + esc(r.t) + '</h2>' +
        '<div class="pr"><span id="qvPrice">' + BR.priceHTML(r) + '</span><span class="live" id="qvLive"><i></i>Checking stock with the shop…</span></div>' +
        (r.fs ? '<p class="fsale" style="margin:-8px 0 0">Final sale: marked down 40% or more, so it can’t be returned.</p>' : '') +
        (colors.length > 1 ? '<div><div class="opt-h"><b>Colour: <span id="qvColorName">' + esc(qv.color) + '</span></b></div><div class="swatches" role="radiogroup" aria-label="Colour">' + colors.map(function (c) { return '<button type="button" class="swatch" role="radio" aria-checked="' + (c === qv.color) + '" data-color="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div></div>' : (colors[0] ? '<p class="small muted" style="margin:-6px 0 0">Colour: ' + esc(colors[0]) + '</p>' : '')) +
        (sized ? '<div><div class="opt-h"><b>Size<span id="qvSizeName"></span></b><a href="https://www.bellaroseboutique.com/pages/sizing-chart" target="_blank" rel="noopener">Sizing chart</a></div><div class="sizes-pick" id="qvSizes" role="radiogroup" aria-label="Size">' + BR.sizeButtons(r, qv.color, null) + '</div></div>' : '<p class="small muted" style="margin:0">One size</p>') +
        '<div class="buy-wrap"><div class="buy"><button class="btn" id="qvAdd"' + (r.av ? '' : ' disabled') + '>' + (r.av ? 'Add to bag' : 'Sold out') + '</button><button class="heart" data-wish="' + esc(r.h) + '" aria-pressed="' + BR.wish.has(r.h) + '" aria-label="Save to wishlist">' + ICON.heart + '</button></div><p class="msg" id="qvMsg" role="alert"></p></div>' +
        outfitHTML(r) +
        '<div class="more"><a href="' + url + '">See full details</a><a href="' + C.productUrl(r.h) + '" target="_blank" rel="noopener">View on bellaroseboutique.com</a></div>' +
      '</div>';
    bindGallery(qs('#qvPanel'));
    updateOutfitTotal();
    BR.recent.push(r.h);
    // live verification of variant availability
    var token = r.h;
    BR.live.product(r.h).then(function (res) {
      if (qv.rec !== r || token !== r.h || !qs('#qvLive')) return;
      var l = qs('#qvLive'); l.classList.add('ok');
      l.lastChild.textContent = 'Stock checked live, ' + BR.timeLabel(res.at);
      refreshSizes();
      var add = qs('#qvAdd'); if (add) { add.disabled = !r.av; add.textContent = r.av ? 'Add to bag' : 'Sold out'; }
    }).catch(function () {
      var l = qs('#qvLive'); if (!l) return;
      l.lastChild.textContent = 'Stock as of ' + BR.dateLabel(BR.snapshotAt);
    });
    if (opts && opts.outfit) setTimeout(function () { var o = qs('#qvOutfit'); if (o) o.scrollIntoView({ block: 'start', behavior: BR.reduced ? 'auto' : 'smooth' }); }, 450);
  }
  function refreshSizes() {
    var r = qv.rec; var box = qs('#qvSizes'); if (!box) return;
    box.innerHTML = BR.sizeButtons(r, qv.color, qv.size);
    var v = qv.size != null ? variantOf(r, qv.color, qv.size) : null;
    if (v && !v[3]) qv.size = null;
    qs('#qvSizeName').textContent = qv.size ? ': ' + qv.size : '';
    var pv = qv.size != null ? variantOf(r, qv.color, qv.size) : null;
    qs('#qvPrice').innerHTML = pv ? BR.priceHTML(r, pv[4], pv[5] > pv[4] ? pv[5] : 0) : BR.priceHTML(r);
  }
  function bindGallery(root) {
    var track = qs('.track', root); if (!track) return;
    var thumbs = qsa('.thumbs button', root), dots = qsa('.pager i', root);
    var go = function (i) { i = Math.max(0, Math.min(i, track.children.length - 1)); track.scrollTo({ left: i * track.clientWidth, behavior: BR.reduced ? 'auto' : 'smooth' }); };
    var t;
    track.addEventListener('scroll', function () {
      clearTimeout(t); t = setTimeout(function () {
        var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); qv.idx = i;
        thumbs.forEach(function (b, k) { b.setAttribute('aria-current', k === i); });
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      }, 60);
    }, { passive: true });
    root.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (g) go(+g.getAttribute('data-go'));
      var s = e.target.closest('[data-step]'); if (s) go(qv.idx + +s.getAttribute('data-step'));
    });
  }
  BR.openQV = function (h, opts) {
    var r = BR.get(h); if (!r) return;
    var el = qs('#qv');
    if (el.classList.contains('open')) { renderQV(r, opts); qs('#qvPanel').scrollTop = 0; var inf = qs('#qv .info'); if (inf) inf.scrollTop = 0; return; }
    renderQV(r, opts);
    openLayer(el, { focus: '.close' });
  };
  function qvClick(e) {
    var r = qv.rec; if (!r) return;
    var t;
    if ((t = e.target.closest('[data-close-qv]'))) return closeLayer(qs('#qv'));
    if ((t = e.target.closest('.swatch'))) {
      qv.color = t.getAttribute('data-color');
      qsa('.swatch', qs('#qv')).forEach(function (b) { b.setAttribute('aria-checked', b === t); });
      qs('#qvColorName').textContent = qv.color;
      // jump to that colour's photo when Shopify links one
      refreshSizes(); return;
    }
    if ((t = e.target.closest('#qvSizes .sz'))) {
      if (t.classList.contains('out')) { qs('#qvMsg').textContent = t.getAttribute('data-size') + ' is sold out in this colour.'; return; }
      qv.size = t.getAttribute('data-size'); qs('#qvMsg').textContent = '';
      refreshSizes(); updateOutfitTotal(); return;
    }
    if ((t = e.target.closest('#qvAdd'))) {
      var v = variantOf(r, qv.color, needsSize(r) ? qv.size : null);
      if (needsSize(r) && !qv.size) { qs('#qvMsg').textContent = 'Choose a size first.'; var f = qs('#qvSizes .sz:not(.out)'); if (f) f.focus(); return; }
      if (!v || !v[3]) { qs('#qvMsg').textContent = 'That combination is sold out.'; return; }
      BR.addVariant(r, v[0], qsa('#qvTrack img')[qv.idx] || qs('#qvTrack img'));
      t.textContent = 'Added'; setTimeout(function () { if (qs('#qvAdd')) qs('#qvAdd').textContent = 'Add to bag'; }, 1600);
      return;
    }
    if ((t = e.target.closest('[data-pick]'))) {
      var on = t.getAttribute('aria-checked') !== 'true';
      t.setAttribute('aria-checked', on); qv.picks[t.getAttribute('data-pick')] = on;
      updateOutfitTotal(); return;
    }
    if ((t = e.target.closest('#qvAddOutfit'))) return addOutfit();
  }
  function updateOutfitTotal() {
    var b = qs('#qvAddOutfit'); if (!b || !qv.outfit) return;
    var r = qv.rec, sum = r.p, n = 0, shoeNoSize = null;
    qv.outfit.forEach(function (a) {
      if (!qv.picks[a.h]) return;
      sum += a.p; n++;
      if (a.ty === 'shoe') { var sel = qs('[data-shoe="' + a.h + '"]'); if (sel && !sel.value) shoeNoSize = a; }
    });
    b.textContent = n ? 'Add dress + ' + n + ' piece' + (n > 1 ? 's' : '') + ', ' + C.fmt(sum) : 'Add the dress, ' + C.fmt(r.p);
    var msg = qs('#qvOutMsg'); msg.style.color = '';
    msg.textContent = needsSize(r) && !qv.size ? 'Choose the dress size above, then add.' : shoeNoSize ? 'Pick a size for the ' + BR.kind(shoeNoSize).toLowerCase() + ', or untick them.' : '';
  }
  BR.updateOutfitTotal = updateOutfitTotal;
  function addOutfit() {
    var r = qv.rec, msg = qs('#qvOutMsg');
    if (needsSize(r) && !qv.size) { msg.textContent = 'Choose the dress size first.'; msg.style.color = 'var(--rose-text)'; var s = qs('#qvSizes'); if (s) s.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var lines = [], missing = null;
    var dv = variantOf(r, qv.color, needsSize(r) ? qv.size : null);
    if (!dv || !dv[3]) { msg.textContent = 'That dress size is sold out.'; return; }
    lines.push(dv[0]);
    qv.outfit.forEach(function (a) {
      if (!qv.picks[a.h]) return;
      if (a.ty === 'shoe') {
        var sel = qs('[data-shoe="' + a.h + '"]'); var raw = sel && sel.value;
        if (!raw) { missing = a; return; }
        var sv = variantOf(a, (firstAvailVariant(a) || [])[1], raw); if (sv && sv[3]) lines.push(sv[0]);
      } else { var av = firstAvailVariant(a); if (av) lines.push(av[0]); }
    });
    if (missing) { msg.textContent = 'Pick a shoe size for ' + missing.t + '.'; msg.style.color = 'var(--rose-text)'; return; }
    lines.forEach(function (id) { BR.bag.add(id, 1); });
    BR.fly(qsa('#qvTrack img')[qv.idx] || qs('#qvTrack img'));
    msg.style.color = ''; msg.textContent = lines.length + ' pieces added to your bag.';
    BR.toast(lines.length === 1 ? 'Added to your bag: ' + r.t : 'Outfit added: ' + lines.length + ' pieces');
  }

  /* ---------- drawer: bag + wishlist ---------- */
  var drawerTab = 'bag';
  function lineHTML(l) {
    var r = BR.byVariant(l.id); if (!r) return '';
    var v = r.vars.filter(function (x) { return x[0] === l.id; })[0];
    var opt = [v[2] && needsSize(r) ? 'Size ' + v[2] : null, v[1] && colorsOf(r).length > 0 ? v[1] : null].filter(Boolean).join(', ');
    return '<div class="line" data-line="' + l.id + '">' +
      '<div class="ph"><img src="' + C.img(r.img[0], 200) + '" alt=""></div>' +
      '<div><div class="nm"><button type="button" data-qv="' + esc(r.h) + '">' + esc(r.t) + '</button></div>' +
      (opt ? '<div class="opt">' + esc(opt) + '</div>' : '') +
      (r.fs ? '<div class="fs">Final sale</div>' : '') +
      (!v[3] ? '<div class="fs">This size has just sold out</div>' : '') +
      '<div class="row"><div class="qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><span aria-live="polite">' + l.q + '</span><button type="button" data-q="1" aria-label="One more">+</button></div>' +
      BR.priceHTML(r, v[4] * l.q, v[5] > v[4] ? v[5] * l.q : 0) + '</div>' +
      '<button type="button" class="rm" data-rm>Remove</button></div></div>';
  }
  function renderDrawer() {
    var body = qs('#dBody'), foot = qs('#dFoot'); if (!body) return;
    qs('#tabBag').setAttribute('aria-selected', drawerTab === 'bag');
    qs('#tabWish').setAttribute('aria-selected', drawerTab === 'wish');
    qs('#drawer').setAttribute('aria-label', drawerTab === 'bag' ? 'Your bag' : 'Your wishlist');
    if (drawerTab === 'wish') {
      var w = BR.wish.list().map(BR.get).filter(Boolean);
      body.innerHTML = w.length ? w.map(function (r) {
        return '<div class="line"><div class="ph"><img src="' + C.img(r.img[0], 200) + '" alt=""></div><div><div class="nm"><button type="button" data-qv="' + esc(r.h) + '">' + esc(r.t) + '</button></div><div class="opt">' + (r.av ? 'In stock' : 'Sold out') + '</div><div class="row">' + BR.priceHTML(r) + '<button type="button" class="btn ghost" style="min-height:40px;padding:0 14px;font-size:.8125rem" data-qv="' + esc(r.h) + '"' + (r.av ? '' : ' disabled') + '>Choose size</button></div><button type="button" class="rm" data-unwish="' + esc(r.h) + '">Remove</button></div></div>';
      }).join('') : '<div class="empty"><h3>Nothing saved yet</h3><p>Tap the heart on anything you love and it waits here, even after you leave.</p><a class="btn ghost" href="find-your-dress.html">Find your perfect dress</a></div>';
      foot.innerHTML = '<p class="note" style="margin:0">Your wishlist is kept on this device.</p>';
      return;
    }
    var lines = BR.bag.lines();
    if (!lines.length) {
      var rec = BR.recent.list().slice(0, 3).map(BR.get).filter(Boolean);
      body.innerHTML = '<div class="empty"><h3>Your bag is empty</h3><p>Start with a dress, or let five questions do the looking.</p><div style="display:grid;gap:8px;margin-top:18px"><a class="btn" href="find-your-dress.html">Find your perfect dress</a><a class="btn ghost" href="shop.html?c=whats-new-1">Shop new arrivals</a></div></div>' +
        (rec.length ? '<div class="addons"><h4>Recently viewed</h4>' + rec.map(miniHTML).join('') + '</div>' : '');
      foot.innerHTML = '';
      return;
    }
    var html = lines.map(lineHTML).join('');
    // finish the look: from the first dress in the bag
    var dress = lines.map(function (l) { return BR.byVariant(l.id); }).filter(function (r) { return r && r.ty === 'dress'; })[0];
    if (dress) {
      var inBag = lines.map(function (l) { return BR.byVariant(l.id).h; });
      var adds = C.outfitFor(dress, BR.pool(), 4).filter(function (a) { return inBag.indexOf(a.h) < 0; }).slice(0, 3);
      if (adds.length) html += '<div class="addons"><h4>Finish the look</h4>' + adds.map(miniHTML).join('') + '</div>';
    }
    body.innerHTML = html;
    var hasSale = lines.some(function (l) { var r = BR.byVariant(l.id); return r && r.sale; });
    foot.innerHTML = '<div class="sum-row"><span>Subtotal</span><b class="price">' + C.fmt(BR.bag.subtotal()) + '</b></div>' +
      '<p class="note">Free shipping on all orders, excluding sale items' + (hasSale ? ' (your bag has some)' : '') + '. Taxes and discount codes are added at checkout.</p>' +
      '<a class="btn wide" id="checkout" href="' + esc(BR.bag.checkoutUrl()) + '" target="_blank" rel="noopener">Check out</a>' +
      '<p class="note" style="margin:10px 0 0;text-align:center">Opens your bag on bellaroseboutique.com to pay securely.</p>';
  }
  function miniHTML(r) {
    var one = !needsSize(r) && firstAvailVariant(r);
    return '<div class="mini"><img src="' + C.img(r.img[0], 120) + '" alt=""><div class="nm">' + esc(r.t) + '<br>' + BR.priceHTML(r) + '</div>' +
      (one ? '<button type="button" class="add" data-quick-add="' + esc(r.h) + '">Add</button>' : '<button type="button" class="add" data-qv="' + esc(r.h) + '">Choose</button>') + '</div>';
  }
  BR.openDrawer = function (tab) {
    drawerTab = tab || 'bag'; renderDrawer();
    var el = qs('#drawer');
    if (!el.classList.contains('open')) openLayer(el, { focus: '.tab[aria-selected="true"]' });
  };

  /* ---------- search ---------- */
  function runSearch(q) {
    var res = qs('#qRes'), hint = qs('#qHint');
    q = q.trim().toLowerCase();
    if (q.length < 2) { res.innerHTML = ''; hint.textContent = 'Try “satin”, “pearl”, “denim” or “Mardi Gras”.'; return; }
    var terms = q.split(/\s+/);
    var hits = BR.all().filter(function (r) {
      var hay = (r.t + ' ' + r.tg.join(' ') + ' ' + BR.kind(r) + ' ' + r.colors.join(' ')).toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) >= 0; });
    }).sort(function (a, b) { return b.av - a.av || b.pub - a.pub; });
    hint.innerHTML = hits.length ? hits.length + ' match' + (hits.length === 1 ? '' : 'es') + (hits.length > 12 ? '. <a class="link" href="shop.html?q=' + encodeURIComponent(q) + '">See all</a>' : '') : 'Nothing matches “' + esc(q) + '”. Try a colour, a fabric or a category.';
    res.innerHTML = hits.slice(0, 12).map(function (r) { return BR.card(r, { sizes: '(max-width: 860px) 45vw, 15vw' }); }).join('');
  }

  /* ---------- mega + mobile menu content ---------- */
  function occCounts() {
    var d = BR.dedupe(BR.dresses().filter(function (r) { return r.av; }));
    return C.OCCASIONS.map(function (o) { return { o: o, n: d.filter(function (r) { return r.occ.indexOf(o.key) >= 0; }).length }; }).filter(function (x) { return x.n >= 6; });
  }
  BR.occCounts = occCounts;
  function fillMenus() {
    var occ = occCounts();
    qsa('[data-fill="occ-links"]').forEach(function (ul) {
      ul.innerHTML = occ.map(function (x) { return '<li><a href="find-your-dress.html?occasion=' + x.o.key + '">' + esc(x.o.label) + '<span class="n">' + x.n + '</span></a></li>'; }).join('');
    });
    var shoes = BR.col('shoes').filter(function (r) { return r.av; });
    var subs = ['heels', 'boots', 'mules', 'flats', 'slippers'];
    var sl = qs('[data-fill="shoe-links"]');
    if (sl) sl.innerHTML = '<li><a href="shop.html?c=shoes">All shoes<span class="n">' + shoes.length + '</span></a></li>' + subs.map(function (s) { var n = shoes.filter(function (r) { return r.sub === s; }).length; return n ? '<li><a href="shop.html?c=shoes&amp;sub=' + s + '">' + KIND[s] + '<span class="n">' + n + '</span></a></li>' : ''; }).join('');
    var acc = BR.col('accessories').filter(function (r) { return r.av; });
    var accLink = function (s) { var n = acc.filter(function (r) { return r.sub === s.key; }).length; return n ? '<li><a href="shop.html?c=accessories&amp;sub=' + s.key + '">' + s.label + '<span class="n">' + n + '</span></a></li>' : ''; };
    var a1 = qs('[data-fill="acc-links-1"]'), a2 = qs('[data-fill="acc-links-2"]');
    if (a1) a1.innerHTML = C.ACC_SUBS.slice(0, 3).concat(C.ACC_SUBS.slice(6, 7)).map(accLink).join('');
    if (a2) a2.innerHTML = '<li><a href="shop.html?c=accessories">All accessories<span class="n">' + acc.length + '</span></a></li>' + [C.ACC_SUBS[3], C.ACC_SUBS[4], C.ACC_SUBS[5], C.ACC_SUBS[8], C.ACC_SUBS[7], C.ACC_SUBS[9]].map(accLink).join('');
    var feat = {
      'feat-dress': ['garden-glow-floral-mini-dress', 0], 'feat-new': [(BR.col('new').filter(function (r) { return r.av; })[0] || {}).h, 0],
      'feat-shoe': ['the-ledona-pearl-heels', 0], 'feat-acc': ['classic-rhinestone-hoops', 0], 'feat-occ': ['all-that-glitter-mini-halter-dress', 0]
    };
    Object.keys(feat).forEach(function (k) {
      var r = BR.get(feat[k][0]); var el = qs('[data-fill="' + k + '"]');
      if (r && el) { el.src = C.img(r.img[feat[k][1]] || r.img[0], 600); el.alt = r.t; }
    });
    // mobile menu
    var mb = qs('#mnavBody'); if (!mb) return;
    var group = function (id, label, items) {
      return '<button class="row" aria-expanded="false" aria-controls="' + id + '">' + label + '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><div class="sub" id="' + id + '"><div><ul>' + items.map(function (i) { return '<li><a href="' + i[1] + '">' + esc(i[0]) + '</a></li>'; }).join('') + '</ul></div></div>';
    };
    var fd = BR.get('garden-glow-floral-mini-dress');
    mb.innerHTML =
      '<a class="finder-cta" href="find-your-dress.html">' + (fd ? '<img src="' + C.img(fd.img[0], 200) + '" alt="">' : '') + '<span><b>Find your perfect dress</b><span class="small muted">Five questions, matched to stock in your size</span></span></a>' +
      '<a class="row" href="shop.html?c=whats-new-1">New in</a>' +
      group('mg-d', 'Dresses', [['All dresses', 'shop.html?c=dresses']].concat(occ.map(function (x) { return [x.o.label, 'find-your-dress.html?occasion=' + x.o.key]; })).concat([['Mini', 'find-your-dress.html?length=mini'], ['Midi', 'find-your-dress.html?length=midi'], ['Maxi', 'find-your-dress.html?length=maxi'], ['Bridal', 'shop.html?c=bride&title=Bridal']])) +
      group('mg-c', 'Clothing', [['All tops', 'shop.html?c=tops'], ['Blouses', 'shop.html?c=tops&tag=blouses&title=Blouses'], ['Sweaters', 'shop.html?c=tops&tag=sweaters&title=Sweaters'], ['Cardigans', 'shop.html?c=tops&tag=cardigans&title=Cardigans'], ['All bottoms', 'shop.html?c=bottoms'], ['Denim', 'shop.html?c=bottoms&tag=denim&title=Denim'], ['Skirts', 'shop.html?c=bottoms&tag=skirts&title=Skirts'], ['Two piece sets', 'shop.html?c=tops-two-piece-set&title=Two%20piece%20sets'], ['Activewear', 'shop.html?c=activewear&title=Activewear'], ['Restocks', 'shop.html?c=restocks&title=Restocks']]) +
      group('mg-s', 'Shoes', [['All shoes', 'shop.html?c=shoes']].concat(subs.map(function (s) { return [KIND[s], 'shop.html?c=shoes&sub=' + s]; }))) +
      group('mg-a', 'Accessories', [['All accessories', 'shop.html?c=accessories']].concat(C.ACC_SUBS.slice(0, 6).map(function (s) { return [s.label, 'shop.html?c=accessories&sub=' + s.key]; }))) +
      group('mg-o', 'Occasions', occ.map(function (x) { return [x.o.label, 'find-your-dress.html?occasion=' + x.o.key]; }).concat([['Mardi Gras', 'shop.html?edit=mardi-gras']])) +
      '<a class="row" href="shop.html?c=on-sale" style="color:var(--rose-text)">Sale</a>' +
      '<p class="meta">904 Washington Ave, Ocean Springs<br>Mon to Sat 10am to 6pm, Sunday 11am to 5pm<br><a href="tel:+12283345118" class="link">228-334-5118</a></p>';
  }

  /* ---------- header behaviours ---------- */
  function initHeader() {
    var hdr = qs('#hdr'); if (!hdr) return;
    var lastY = scrollY, openMega = null, hoverT;
    addEventListener('scroll', function () {
      var y = scrollY;
      hdr.classList.toggle('scrolled', y > 10);
      if (!openMega && !document.body.classList.contains('lock')) hdr.classList.toggle('tuck', y > 420 && y > lastY + 4);
      if (y < lastY - 4) hdr.classList.remove('tuck');
      lastY = y;
    }, { passive: true });
    var buttons = qsa('[data-mega]', hdr);
    function setMega(id) {
      openMega = id;
      buttons.forEach(function (b) { b.setAttribute('aria-expanded', b.getAttribute('data-mega') === id); });
      qsa('.mega', hdr).forEach(function (m) { m.classList.toggle('open', m.id === id); });
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { setMega(openMega === b.getAttribute('data-mega') ? null : b.getAttribute('data-mega')); });
      b.addEventListener('mouseenter', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { setMega(b.getAttribute('data-mega')); }, openMega ? 0 : 120); });
    });
    qsa('.mainnav > a', hdr).forEach(function (a) { a.addEventListener('mouseenter', function () { clearTimeout(hoverT); setMega(null); }); });
    hdr.addEventListener('mouseleave', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { setMega(null); }, 180); });
    hdr.addEventListener('mouseenter', function () { clearTimeout(hoverT); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openMega) { var b = qs('[data-mega="' + openMega + '"]'); setMega(null); if (b) b.focus(); } });
    document.addEventListener('click', function (e) { if (openMega && !e.target.closest('#hdr')) setMega(null); });
    // announcement rotation
    var msgs = qsa('.announce .msg'), ai = 0, at;
    var show = function (i) { ai = (i + msgs.length) % msgs.length; msgs.forEach(function (m, k) { m.classList.toggle('on', k === ai); m.setAttribute('aria-hidden', k !== ai); }); };
    var run = function () { clearInterval(at); if (!BR.reduced) at = setInterval(function () { show(ai + 1); }, 5000); };
    qsa('[data-ann]').forEach(function (b) { b.addEventListener('click', function () { show(ai + +b.getAttribute('data-ann')); run(); }); });
    var ann = qs('.announce'); if (ann) { ann.addEventListener('mouseenter', function () { clearInterval(at); }); ann.addEventListener('mouseleave', run); ann.addEventListener('focusin', function () { clearInterval(at); }); }
    show(0); run();
    // mobile menu
    var mnav = qs('#mnav');
    qs('#menuBtn').addEventListener('click', function () { qs('#menuBtn').setAttribute('aria-expanded', 'true'); openLayer(mnav, { scrim: false, onClose: function () { qs('#menuBtn').setAttribute('aria-expanded', 'false'); } }); });
    mnav.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-mnav]')) return closeLayer(mnav);
      var row = e.target.closest('button.row');
      if (row) { var sub = qs('#' + row.getAttribute('aria-controls')); var o = row.getAttribute('aria-expanded') !== 'true'; row.setAttribute('aria-expanded', o); sub.classList.toggle('open', o); }
    });
    // search
    var search = qs('#search'), input = qs('#q');
    qs('#searchBtn').addEventListener('click', function () { openLayer(search, { focus: '#q' }); });
    search.addEventListener('click', function (e) { if (e.target.closest('[data-close-search]')) closeLayer(search); });
    var st; input.addEventListener('input', function () { clearTimeout(st); st = setTimeout(function () { runSearch(input.value); }, 120); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && input.value.trim()) location.href = 'shop.html?q=' + encodeURIComponent(input.value.trim()); });
    qs('#bagBtn').addEventListener('click', function () { BR.openDrawer('bag'); });
    qs('#wishBtn').addEventListener('click', function () { BR.openDrawer('wish'); });
  }

  /* ---------- recently viewed ---------- */
  BR.renderRecent = function (exclude) {
    var sec = qs('#recent'), rail = qs('#recentRail'); if (!sec || !rail) return;
    var list = BR.recent.list().filter(function (h) { return h !== exclude; }).map(BR.get).filter(Boolean).slice(0, 12);
    sec.hidden = list.length < 1;
    rail.innerHTML = list.map(function (r) { return BR.card(r, { sizes: '(max-width: 900px) 40vw, 15vw', noNew: true }); }).join('');
  };

  /* ---------- global delegation ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-wish]'))) {
      e.preventDefault();
      var h = t.getAttribute('data-wish'); var on = BR.wish.toggle(h);
      t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
      BR.toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist');
      return;
    }
    if ((t = e.target.closest('[data-qv]'))) { e.preventDefault(); BR.openQV(t.getAttribute('data-qv'), { outfit: t.hasAttribute('data-outfit') }); return; }
    if ((t = e.target.closest('[data-quick-add]'))) {
      var r = BR.get(t.getAttribute('data-quick-add')); var v = r && firstAvailVariant(r);
      if (v) { BR.bag.add(v[0], 1); BR.toast('Added to your bag: ' + r.t); }
      return;
    }
    if ((t = e.target.closest('[data-close-drawer]'))) return closeLayer(qs('#drawer'));
    if (e.target.id === 'scrim') { if (stack.length) closeTop(); return; }
    if ((t = e.target.closest('#tabBag'))) { drawerTab = 'bag'; return renderDrawer(); }
    if ((t = e.target.closest('#tabWish'))) { drawerTab = 'wish'; return renderDrawer(); }
    if ((t = e.target.closest('[data-unwish]'))) { BR.wish.toggle(t.getAttribute('data-unwish')); return; }
    if ((t = e.target.closest('[data-line] [data-q]'))) {
      var id = +t.closest('[data-line]').getAttribute('data-line');
      var l = BR.bag.lines().filter(function (x) { return x.id === id; })[0];
      if (l) BR.bag.set(id, Math.max(0, Math.min(10, l.q + +t.getAttribute('data-q'))));
      return;
    }
    if ((t = e.target.closest('[data-line] [data-rm]'))) { BR.bag.remove(+t.closest('[data-line]').getAttribute('data-line')); return; }
    if ((t = e.target.closest('[data-clear-recent]'))) { BR.recent.clear(); return; }
    if ((t = e.target.closest('[data-chip]'))) { var o = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', o); qs('#chipNote').hidden = !o; return; }
  });

  BR.on(function (kind) {
    syncCounts();
    if (qs('#drawer') && qs('#drawer').classList.contains('open') && kind !== 'recent') renderDrawer();
    if (kind === 'recent' || kind === 'all') { if (!BR.noAutoRecent) BR.renderRecent(BR.currentHandle); }
  });

  document.addEventListener('DOMContentLoaded', function () {
    var qvEl = qs('#qv');
    if (qvEl) {
      qvEl.addEventListener('click', function (e) { if (e.target === qvEl) closeLayer(qvEl); else qvClick(e); });
      qvEl.addEventListener('change', function (e) {
        var sel = e.target.closest('[data-shoe]'); if (!sel) return;
        var h = sel.getAttribute('data-shoe'), box = qs('[data-pick="' + h + '"]', qvEl);
        qv.picks[h] = !!sel.value; if (box) box.setAttribute('aria-checked', !!sel.value);
        updateOutfitTotal();
      });
      qvEl.addEventListener('keydown', function (e) {
        if (e.target.closest('.track')) { if (e.key === 'ArrowRight') { e.preventDefault(); qsa('[data-step="1"]', qvEl)[0] && qsa('[data-step="1"]', qvEl)[0].click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); qsa('[data-step="-1"]', qvEl)[0] && qsa('[data-step="-1"]', qvEl)[0].click(); } }
      });
    }
    fillMenus(); initHeader(); syncCounts(); BR.renderRecent(BR.currentHandle);
  });
})();
