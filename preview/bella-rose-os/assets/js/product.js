/* Bella Rose concept — product page */
(function () {
  'use strict';
  var BR = window.BR, C = BR.C, esc = BR.esc, qs = BR.qs, qsa = BR.qsa;
  var h = BR.param('p');
  var st = { rec: null, color: null, size: null, picks: {}, outfit: [] };
  var CRUMB = { dress: ['Dresses', 'shop.html?c=dresses'], acc: ['Accessories', 'shop.html?c=accessories'], shoe: ['Shoes', 'shop.html?c=shoes'], top: ['Tops', 'shop.html?c=tops'], bottom: ['Bottoms', 'shop.html?c=bottoms'] };

  function sizeBlock(r) {
    if (!BR.needsSize(r)) return '<p class="small muted" style="margin:0">One size</p>';
    return '<div><div class="opt-h"><b>Size<span id="pSizeName"></span></b><a href="https://www.bellaroseboutique.com/pages/sizing-chart" target="_blank" rel="noopener">Sizing chart</a></div><div class="sizes-pick" id="pSizes" role="radiogroup" aria-label="Size">' + BR.sizeButtons(r, st.color, st.size) + '</div></div>';
  }
  function outfitBlock(r) {
    if (r.ty !== 'dress') return '';
    st.outfit = C.outfitFor(r, BR.pool(), 4); st.picks = {};
    if (!st.outfit.length) return '';
    st.outfit.forEach(function (a) { if (a.ty !== 'shoe') st.picks[a.h] = true; });
    return '<div class="outfit" id="pOutfit"><h3>Complete the outfit</h3><p class="why">Picked from what’s in stock to suit this dress’s colour and occasion. Untick anything you don’t want.</p>' +
      st.outfit.map(function (a) {
        var color = (BR.firstAvailVariant(a) || [])[1];
        var shoe = a.ty === 'shoe';
        return '<div class="o-row"><button class="check" role="checkbox" aria-checked="' + !!st.picks[a.h] + '" data-ppick="' + esc(a.h) + '" aria-label="Add ' + esc(a.t) + '">' + BR.ICON.check + '</button>' +
          '<img src="' + C.img(a.img[0], 160) + '" alt="" loading="lazy">' +
          '<div class="nm"><small>' + esc(BR.kind(a)) + '</small><a href="product.html?p=' + encodeURIComponent(a.h) + '">' + esc(a.t) + '</a>' +
          (shoe ? '<br><label class="sr" for="ps-' + a.id + '">Shoe size</label><select class="sel" id="ps-' + a.id + '" data-pshoe="' + esc(a.h) + '"><option value="">Size</option>' + BR.rawSizesFor(a, color).map(function (s) { var v = BR.variantOf(a, color, s); return '<option value="' + esc(s) + '"' + (v && v[3] ? '' : ' disabled') + '>' + esc(s) + (v && v[3] ? '' : ' (sold out)') + '</option>'; }).join('') + '</select>' : '') +
          '</div>' + BR.priceHTML(a) + '</div>';
      }).join('') + '<div class="o-total"><span class="small muted" id="pOutMsg"></span><button class="btn ghost" id="pAddOutfit">Add outfit to bag</button></div></div>';
  }
  function render(r, desc) {
    st.rec = r;
    var fv = BR.firstAvailVariant(r);
    st.color = fv ? fv[1] : (BR.colorsOf(r)[0] || null);
    st.size = BR.needsSize(r) ? null : (fv ? fv[2] : null);
    document.title = r.t + ' – Bella Rose Boutique (concept)';
    var cr = CRUMB[r.ty];
    qs('#pdpCrumbs').innerHTML = '<a href="index.html">Home</a> / ' + (cr ? '<a href="' + cr[1] + '">' + cr[0] + '</a> / ' : '') + '<span>' + esc(r.t) + '</span>';
    var colors = BR.colorsOf(r);
    qs('#pdp').innerHTML =
      '<div class="stack" id="pStack">' + r.img.map(function (s, i) {
        return '<button type="button" data-zoom="' + i + '" aria-label="Zoom photo ' + (i + 1) + '"><img src="' + C.img(s, i ? 700 : 1100) + '" srcset="' + C.srcset(s, [540, 720, 960, 1280, 1600]) + '" sizes="(max-width: 900px) 86vw, ' + (i ? '28vw' : '56vw') + '" alt="' + esc(r.t) + ', photo ' + (i + 1) + '"' + (i > 1 ? ' loading="lazy"' : '') + '></button>';
      }).join('') + '</div>' +
      '<div class="buybox">' +
        '<h1>' + esc(r.t) + '</h1>' +
        '<div class="pr"><span id="pPrice">' + BR.priceHTML(r) + '</span><span class="live" id="pLive"><i></i><span>Checking stock with the shop…</span></span></div>' +
        (r.fs ? '<p class="small" style="color:var(--rose-text);margin:-8px 0 0">Final sale: marked down 40% or more, so it can’t be returned.</p>' : '') +
        (colors.length > 1 ? '<div><div class="opt-h"><b>Colour: <span id="pColorName">' + esc(st.color) + '</span></b></div><div class="swatches" role="radiogroup" aria-label="Colour">' + colors.map(function (c) { return '<button type="button" class="swatch" role="radio" aria-checked="' + (c === st.color) + '" data-pcolor="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div></div>' : (colors[0] ? '<p class="small muted" style="margin:-6px 0 0">Colour: ' + esc(colors[0]) + '</p>' : '')) +
        sizeBlock(r) +
        '<div class="sticky-buy"><div class="buy"><button class="btn" id="pAdd"' + (r.av ? '' : ' disabled') + '>' + (r.av ? 'Add to bag' : 'Sold out') + '</button><button class="heart" data-wish="' + esc(r.h) + '" aria-pressed="' + BR.wish.has(r.h) + '" aria-label="Save to wishlist">' + BR.ICON.heart + '</button></div><p class="small" id="pMsg" role="alert" style="color:var(--rose-text);margin:8px 0 0;min-height:1.2em"></p></div>' +
        outfitBlock(r) +
        '<div>' +
          (desc ? '<details open><summary>Details</summary><div class="c">' + esc(desc) + '</div></details>' : '') +
          '<details><summary>Size and fit</summary><div class="c">Check the <a class="link" href="https://www.bellaroseboutique.com/pages/sizing-chart" target="_blank" rel="noopener">Bella Rose sizing chart</a> for measurements, or call the shop at <a class="link" href="tel:+12283345118">228-334-5118</a> and we’ll help you choose.</div></details>' +
          '<details><summary>Shipping and returns</summary><div class="c">Read the <a class="link" href="https://www.bellaroseboutique.com/pages/shipping" target="_blank" rel="noopener">shipping FAQs</a> and the <a class="link" href="https://www.bellaroseboutique.com/pages/return-policy" target="_blank" rel="noopener">return policy</a>.' + (r.fs ? ' This piece is final sale.' : '') + '</div></details>' +
        '</div>' +
        '<p class="small"><a class="link" href="' + C.productUrl(r.h) + '" target="_blank" rel="noopener">View this piece on bellaroseboutique.com</a></p>' +
      '</div>';
    outfitTotal();
    BR.recent.push(r.h);
    renderLike(r);
  }
  function refreshSizes() {
    var r = st.rec, box = qs('#pSizes');
    if (box) {
      var v = st.size != null ? BR.variantOf(r, st.color, st.size) : null; if (v && !v[3]) st.size = null;
      box.innerHTML = BR.sizeButtons(r, st.color, st.size);
      qs('#pSizeName').textContent = st.size ? ': ' + st.size : '';
    }
    var pv = st.size != null ? BR.variantOf(r, st.color, st.size) : null;
    qs('#pPrice').innerHTML = pv ? BR.priceHTML(r, pv[4], pv[5] > pv[4] ? pv[5] : 0) : BR.priceHTML(r);
    var add = qs('#pAdd'); add.disabled = !r.av; add.textContent = r.av ? 'Add to bag' : 'Sold out';
  }
  function renderLike(r) {
    var pool = BR.all().filter(function (x) { return x.av && x.h !== r.h && x.ty === r.ty && (r.ty === 'acc' || r.ty === 'shoe' ? x.sub === r.sub : true); });
    var score = function (x) {
      var s = 0;
      x.occ.forEach(function (o) { if (r.occ.indexOf(o) >= 0) s += 3; });
      x.len.forEach(function (o) { if (r.len.indexOf(o) >= 0) s += 2; });
      x.fam.forEach(function (o) { if (r.fam.indexOf(o) >= 0) s += 1; });
      return s + (C.hash(x.h) % 10) / 20;
    };
    var list = pool.sort(function (a, b) { return score(b) - score(a); }).slice(0, 10);
    qs('#likeSec').hidden = !list.length;
    qs('#likeRail').innerHTML = list.map(function (x) { return BR.card(x, { sizes: '(max-width: 700px) 68vw, 25vw' }); }).join('');
  }

  function outfitTotal() {
    var b = qs('#pAddOutfit'); if (!b || !st.outfit) return;
    var r = st.rec, sum = r.p, n = 0, shoeNoSize = null;
    st.outfit.forEach(function (a) {
      if (!st.picks[a.h]) return;
      sum += a.p; n++;
      if (a.ty === 'shoe') { var sel = qs('[data-pshoe="' + a.h + '"]'); if (sel && !sel.value) shoeNoSize = a; }
    });
    b.textContent = n ? 'Add dress + ' + n + ' piece' + (n > 1 ? 's' : '') + ', ' + C.fmt(sum) : 'Add the dress, ' + C.fmt(r.p);
    var msg = qs('#pOutMsg'); msg.style.color = '';
    msg.textContent = BR.needsSize(r) && !st.size ? 'Choose the dress size, then add.' : shoeNoSize ? 'Pick a size for the ' + BR.kind(shoeNoSize).toLowerCase() + ', or untick them.' : '';
  }
  function addOutfit() {
    var r = st.rec, msg = qs('#pOutMsg');
    if (BR.needsSize(r) && !st.size) { msg.style.color = 'var(--rose-text)'; msg.textContent = 'Choose the dress size first.'; qs('#pSizes').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var dv = BR.variantOf(r, st.color, BR.needsSize(r) ? st.size : null);
    if (!dv || !dv[3]) { msg.textContent = 'That dress size is sold out.'; return; }
    var ids = [dv[0]], miss = null;
    st.outfit.forEach(function (a) {
      if (!st.picks[a.h]) return;
      if (a.ty === 'shoe') { var s = qs('[data-pshoe="' + a.h + '"]').value; if (!s) { miss = a; return; } var sv = BR.variantOf(a, (BR.firstAvailVariant(a) || [])[1], s); if (sv && sv[3]) ids.push(sv[0]); }
      else { var av = BR.firstAvailVariant(a); if (av) ids.push(av[0]); }
    });
    if (miss) { msg.style.color = 'var(--rose-text)'; msg.textContent = 'Pick a shoe size for ' + miss.t + '.'; return; }
    ids.forEach(function (id) { BR.bag.add(id, 1); });
    BR.fly(qs('#pStack img'));
    msg.style.color = ''; msg.textContent = ids.length + ' pieces added to your bag.';
    BR.toast('Outfit added: ' + ids.length + ' pieces');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var r = BR.get(h);
    var desc = (window.BR_DESC || {})[h] || '';
    if (r) render(r, desc);
    else qs('#pdp').innerHTML = '<p class="muted">Loading from the shop…</p>';
    BR.live.product(h).then(function (res) {
      if (!st.rec) render(res.rec, res.desc || desc);
      else if (res.desc && !desc) { /* keep the page stable; description shows on next visit */ }
      var l = qs('#pLive'); l.classList.add('ok'); l.lastChild.textContent = 'Stock checked live, ' + BR.timeLabel(res.at);
      refreshSizes();
    }).catch(function () {
      if (!st.rec) { qs('#pdp').innerHTML = '<div class="fy-empty"><h3>This piece isn’t in the preview</h3><p class="muted"><a class="link" href="' + C.productUrl(h || '') + '" target="_blank" rel="noopener">Look for it on bellaroseboutique.com</a></p></div>'; return; }
      var l = qs('#pLive'); if (l) l.lastChild.textContent = 'Stock as of ' + BR.dateLabel(BR.snapshotAt);
    });

    document.addEventListener('change', function (e) {
      var sel = e.target.closest('[data-pshoe]'); if (!sel || !st.rec) return;
      var hh = sel.getAttribute('data-pshoe'), box = qs('[data-ppick="' + hh + '"]');
      st.picks[hh] = !!sel.value; if (box) box.setAttribute('aria-checked', !!sel.value);
      outfitTotal();
    });
    document.addEventListener('click', function (e) {
      var t, r = st.rec; if (!r) return;
      if ((t = e.target.closest('[data-pcolor]'))) {
        st.color = t.getAttribute('data-pcolor');
        qsa('[data-pcolor]').forEach(function (b) { b.setAttribute('aria-checked', b === t); });
        qs('#pColorName').textContent = st.color; refreshSizes(); return;
      }
      if ((t = e.target.closest('#pSizes .sz'))) {
        if (t.classList.contains('out')) { qs('#pMsg').textContent = t.getAttribute('data-size') + ' is sold out.'; return; }
        st.size = t.getAttribute('data-size'); qs('#pMsg').textContent = ''; refreshSizes(); outfitTotal(); return;
      }
      if ((t = e.target.closest('#pAdd'))) {
        if (BR.needsSize(r) && !st.size) { qs('#pMsg').textContent = 'Choose a size first.'; var f = qs('#pSizes .sz:not(.out)'); if (f) f.focus(); return; }
        var v = BR.variantOf(r, st.color, BR.needsSize(r) ? st.size : null);
        if (!v || !v[3]) { qs('#pMsg').textContent = 'That combination is sold out.'; return; }
        BR.addVariant(r, v[0], qs('#pStack img'));
        return;
      }
      if ((t = e.target.closest('[data-ppick]'))) {
        var on = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', on); st.picks[t.getAttribute('data-ppick')] = on;
        outfitTotal(); return;
      }
      if (e.target.closest('#pAddOutfit')) return addOutfit();
      if ((t = e.target.closest('[data-zoom]'))) {
        var z = qs('#zoom'); var i = +t.getAttribute('data-zoom');
        z.innerHTML = r.img.map(function (s, k) { return '<img src="' + C.img(s, 1600) + '" alt="' + esc(r.t) + ', photo ' + (k + 1) + '" id="z' + k + '">'; }).join('');
        BR.openLayer(z, { scrim: false });
        setTimeout(function () { var el = qs('#z' + i); if (el) z.scrollTop = el.offsetTop; }, 30);
        return;
      }
      if (e.target.closest('#zoom')) { BR.closeLayer(qs('#zoom')); }
    });
  });
})();
