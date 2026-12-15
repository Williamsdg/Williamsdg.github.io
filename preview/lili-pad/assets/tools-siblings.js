/* Matching siblings: print families (same brand + same print name) from the catalog. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa, list = qs('[data-sib-list]'); if (!list) return;
  var fams = {};
  LP.P.forEach(function (p) { if (p.f && p.i && !p.hidden) (fams[p.f] = fams[p.f] || []).push(p); });
  var FAM = Object.keys(fams).map(function (id) {
    var items = fams[id].filter(LP.inStock), meta = LP.M.fams[id - 1];
    var girls = items.filter(function (p) { return p.g === 'g'; }).length, boys = items.filter(function (p) { return p.g === 'b'; }).length, either = items.length - girls - boys;
    var occ = {}, groups = {};
    items.forEach(function (p) { p.o.forEach(function (o) { occ[LP.OCC[o].key] = 1; }); p.s.forEach(function (s) { if (s.a) s.c.forEach(function (c) { groups[LP.LAD[c].group] = 1; }); }); });
    return { id: +id, name: meta[0], brand: meta[1], items: items, girls: girls, boys: boys, either: either, occ: occ, groups: groups };
  }).filter(function (f) { return f.items.length >= 2; })
    .sort(function (a, b) { return ((b.girls && b.boys) ? 1 : 0) - ((a.girls && a.boys) ? 1 : 0) || b.items.length - a.items.length || a.name.localeCompare(b.name); });
  var MIX = [['', 'All sets'], ['bs', 'Brother + sister'], ['ss', 'Sisters'], ['bb', 'Brothers']];
  var OCC_SHOW = ['christmas', 'gameday', 'spring', 'fall', 'birthday', 'easter', 'thanksgiving', 'valentines'].filter(function (k) { return FAM.some(function (f) { return f.occ[k]; }); });
  var st = { mix: '', occ: '', age: '', limit: 8 };
  var sel = {};   // famId -> { handle: sizeLabel }

  function mixOk(f) {
    if (st.mix === 'bs') return (f.girls && (f.boys || f.either)) || (f.boys && f.either);
    if (st.mix === 'ss') return f.girls + f.either >= 2 && f.girls >= 1;
    if (st.mix === 'bb') return f.boys + f.either >= 2 && f.boys >= 1;
    return true;
  }
  function visible() { return FAM.filter(function (f) { return mixOk(f) && (!st.occ || f.occ[st.occ]) && (!st.age || f.groups[st.age]); }); }
  function renderFilters() {
    qs('[data-sib-filters]').innerHTML = '<div class="tl-fgroup"><span class="label">Dressing</span><div class="chips">' + MIX.map(function (m) { return '<button type="button" class="chip" data-sib-mix="' + m[0] + '" aria-pressed="' + (st.mix === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="tl-fgroup"><span class="label">Occasion</span><div class="chips"><button type="button" class="chip" data-sib-occ="" aria-pressed="' + (!st.occ) + '">Any</button>' + OCC_SHOW.map(function (k) { var o = LP.OCC.filter(function (x) { return x.key === k; })[0]; return '<button type="button" class="chip" data-sib-occ="' + k + '" aria-pressed="' + (st.occ === k) + '">' + esc(o.label) + '</button>'; }).join('') + '</div></div>' +
      '<div class="tl-fgroup"><span class="label">Sizes in stock for</span><div class="chips"><button type="button" class="chip" data-sib-age="" aria-pressed="' + (!st.age) + '">Any age</button>' + LP.GROUPS.map(function (g) { return '<button type="button" class="chip" data-sib-age="' + g[0] + '" aria-pressed="' + (st.age === g[0]) + '">' + esc(g[1]) + '</button>'; }).join('') + '</div></div>';
  }
  function gLabel(p) { return p.g === 'g' ? 'Girl' : p.g === 'b' ? 'Boy' : 'Girl or boy'; }
  function sizeBtns(f, p) {
    var cur = (sel[f.id] || {})[p.h];
    return p.s.map(function (s) {
      return '<button type="button" class="sz' + (cur === s.l ? ' is-on' : '') + '" data-sib-size="' + esc(s.l) + '" aria-pressed="' + (cur === s.l) + '"' + (s.a ? '' : ' disabled aria-disabled="true"') + ' title="' + (s.a ? 'In stock' : 'Sold out') + '">' + esc(LP.disp(s)) + '</button>';
    }).join('');
  }
  function bar(f) {
    var s = sel[f.id] || {}, hs = Object.keys(s), total = hs.reduce(function (n, h) { return n + LP.byH[h].p; }, 0);
    return '<p class="tl-set-sum">' + (hs.length ? '<b>' + hs.length + ' piece' + (hs.length === 1 ? '' : 's') + '</b> chosen, ' + LP.money(total) : 'Choose a size on each piece you want') + '</p>' +
      '<button type="button" class="btn btn-primary" data-sib-addall' + (hs.length ? '' : ' disabled') + '>' + (hs.length ? 'Add ' + hs.length + ' piece' + (hs.length === 1 ? '' : 's') + ' to bag' : 'Add to bag') + '</button>';
  }
  function setHtml(f) {
    return '<section class="tl-set" id="set-' + f.id + '" data-fam="' + f.id + '" aria-labelledby="set-h-' + f.id + '"><header class="tl-set-head"><div><h2 id="set-h-' + f.id + '">' + esc(f.name) + '</h2><p class="muted">' + esc(f.brand) + ', ' + f.items.length + ' matching pieces in stock</p></div>' +
      '<a class="tlink" href="shop.html?fam=' + f.id + '">See this print in the shop</a></header><div class="tl-set-grid">' +
      f.items.map(function (p) {
        return '<article class="tl-piece" data-h="' + esc(p.h) + '"><a class="tl-piece-img" href="product.html?h=' + encodeURIComponent(p.h) + '"><img src="' + esc(LP.img(p, 500)) + '" alt="' + esc(p.t) + '" loading="lazy" width="500" height="667"></a>' +
          '<div class="tl-piece-body"><span class="tag">' + gLabel(p) + '</span><a class="pc-title" href="product.html?h=' + encodeURIComponent(p.h) + '">' + esc(p.t) + '</a>' + LP.priceHtml(p) +
          '<div class="sz-row" role="group" aria-label="Size for ' + esc(p.t) + '" data-piece-sizes>' + sizeBtns(f, p) + '</div></div></article>';
      }).join('') + '</div><div class="tl-set-bar' + (Object.keys(sel[f.id] || {}).length ? ' is-active' : '') + '" data-set-bar>' + bar(f) + '</div></section>';
  }
  function render() {
    var v = visible();
    qs('[data-sib-count]').textContent = v.length ? v.length + ' matching set' + (v.length === 1 ? '' : 's') + ' with two or more pieces in stock' : '';
    list.innerHTML = v.length ? v.slice(0, st.limit).map(setHtml).join('') : '<div class="empty-state"><h3>No sets match those choices today</h3><p>Try a different occasion or age.</p><button type="button" class="btn btn-line" data-sib-reset>Show every set</button></div>';
    qs('[data-sib-more]').hidden = v.length <= st.limit;
  }
  function updateSet(f) {
    var sec = qs('#set-' + f.id); if (!sec) return;
    qsa('.tl-piece', sec).forEach(function (el) { qs('[data-piece-sizes]', el).innerHTML = sizeBtns(f, LP.byH[el.dataset.h]); });
    var sb = qs('[data-set-bar]', sec); sb.innerHTML = bar(f); sb.classList.toggle('is-active', Object.keys(sel[f.id] || {}).length > 0);
  }
  function kidsBar() {
    var ks = LP.kids.list(), el = qs('[data-sib-kids]');
    if (!ks.length) { el.innerHTML = '<p class="tl-sib-kidhint"><button type="button" class="linkbtn" data-open="kid-sheet">Save each child\'s size</button> and we can fill in every set for you.</p>'; return; }
    var names = ks.map(function (k) { return k.name || 'my child'; });
    var txt = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
    el.innerHTML = '<div class="tl-sib-kidfill"><span class="nt-in"><b>' + esc(txt) + '</b></span><button type="button" class="btn btn-ink btn-sm" data-sib-fill>Fill in sizes for ' + esc(txt) + '</button><button type="button" class="linkbtn" data-open="kid-sheet">Edit children</button></div>';
  }
  function fill() {
    var ks = LP.kids.list(), sets = 0, pieces = 0;
    visible().forEach(function (f) {
      var used = {}, s = {};
      ks.forEach(function (k) {
        var pick = null, size = null;
        // prefer a piece cut for this child's gender, then an either piece
        [true, false].forEach(function (strict) {
          if (pick) return;
          f.items.forEach(function (p) {
            if (pick || used[p.h]) return;
            var ok = !k.g ? true : strict ? p.g === (k.g === 'girl' ? 'g' : 'b') : p.g === 'u';
            if (!ok) return;
            var fit = LP.fits(p, k.sizes, true)[0]; if (fit) { pick = p; size = fit.l; }
          });
        });
        if (pick) { used[pick.h] = 1; s[pick.h] = size; }
      });
      if (Object.keys(s).length) { sel[f.id] = s; sets++; pieces += Object.keys(s).length; }
    });
    render();
    LP.toast(pieces ? 'Filled in ' + pieces + ' piece' + (pieces === 1 ? '' : 's') + ' across ' + sets + ' set' + (sets === 1 ? '' : 's') + '. Sets with nothing in stock in those sizes were left blank.' : 'Nothing is in stock in those sizes in these sets today.');
  }
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-sib-mix]'))) { st.mix = b.getAttribute('data-sib-mix'); st.limit = 8; renderFilters(); render(); }
    else if ((b = t.closest('[data-sib-occ]'))) { st.occ = b.getAttribute('data-sib-occ'); st.limit = 8; renderFilters(); render(); }
    else if ((b = t.closest('[data-sib-age]'))) { st.age = b.getAttribute('data-sib-age'); st.limit = 8; renderFilters(); render(); }
    else if (t.closest('[data-sib-reset]')) { st.mix = st.occ = st.age = ''; renderFilters(); render(); }
    else if (t.closest('[data-sib-showmore]')) { st.limit += 8; render(); }
    else if (t.closest('[data-sib-fill]')) fill();
    else if ((b = t.closest('[data-sib-size]'))) {
      var sec = b.closest('.tl-set'), f = FAM.filter(function (x) { return x.id === +sec.dataset.fam; })[0], h = b.closest('.tl-piece').dataset.h, lab = b.getAttribute('data-sib-size');
      sel[f.id] = sel[f.id] || {};
      if (sel[f.id][h] === lab) delete sel[f.id][h]; else sel[f.id][h] = lab;
      updateSet(f);
      var again = qs('#set-' + f.id + ' .tl-piece[data-h="' + (window.CSS && CSS.escape ? CSS.escape(h) : h) + '"] [data-sib-size="' + (window.CSS && CSS.escape ? CSS.escape(lab) : lab) + '"]'); if (again) again.focus({ preventScroll: true });
    }
    else if ((b = t.closest('[data-sib-addall]'))) {
      var sec2 = b.closest('.tl-set'), f2 = FAM.filter(function (x) { return x.id === +sec2.dataset.fam; })[0], s2 = sel[f2.id] || {}, n = 0;
      Object.keys(s2).forEach(function (h) { if (LP.bag.add(h, s2[h])) n++; });
      if (n) { sel[f2.id] = {}; updateSet(f2); LP.toast(n + ' piece' + (n === 1 ? '' : 's') + ' from ' + esc(f2.name) + ' added to your bag. <a href="#" data-open="bag">View bag</a>', true); }
    }
  });
  LP.onKidChange = function () { kidsBar(); };
  LP.on(function (w) { if (w === 'kids') kidsBar(); });
  renderFilters(); kidsBar();
  // deep link from the homepage: make sure that set is on the page
  var m = /^#set-(\d+)$/.exec(location.hash);
  if (m) { var idx = visible().map(function (f) { return f.id; }).indexOf(+m[1]); if (idx >= st.limit) st.limit = idx + 1; }
  render();
  if (m) setTimeout(function () { var el = qs('#set-' + m[1]); if (el) el.scrollIntoView(); }, 60);
})();
