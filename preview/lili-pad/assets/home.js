/* Homepage: everything here is driven by the catalog and by the settings staff edit in the dashboard. */
(function () {
  'use strict';
  var LP = window.LP, P = LP.P, esc = LP.esc, qs = LP.qs, qsa = LP.qsa, S = LP.SITE;
  var PHOTOS = {
    'boy-running': ['A little boy in a white collared shirt and pale blue shorts running barefoot down a garden path', 1400, 2031],
    'girl-heirloom': ['A girl in a long pale blue heirloom gown with a white bow in her hair', 1400, 1958],
    'boy-tree': ['A toddler boy in a white smocked shirt and red shorts leaning on a tree', 1400, 2258],
    'girl-gazebo': ['A girl in a pale blue dress laughing beside a white gazebo', 1400, 933],
    'girls-bench': ['Three girls in play dresses and big white bows laughing together on a bench', 1400, 928],
    'girl-garden': ['A little girl in a blue dress laughing on a garden bench', 1400, 933]
  };

  /* hero (editable in the dashboard) */
  var h = S.hero || {};
  if (h.headline) qs('[data-hero-headline]').textContent = h.headline;
  if (h.sub) qs('[data-hero-sub]').textContent = h.sub;
  var cta = qs('[data-hero-cta]'); if (h.cta) cta.textContent = h.cta; if (h.ctaLink) cta.setAttribute('href', h.ctaLink);
  if (h.photo && PHOTOS[h.photo] && h.photo !== 'boy-running') {
    var im = qs('[data-hero-photo]'), ph = PHOTOS[h.photo];
    im.src = 'img/' + h.photo + '.webp'; im.alt = ph[0]; im.width = ph[1]; im.height = ph[2];
    var wide = ph[1] > ph[2];
    qs('[data-hero-art]').classList.toggle('is-wide', wide);
    im.closest('.frame').classList.toggle('frame-arch', !wide);
    if (h.photo === 'girl-garden') qs('.hero-photo-2 img').src = 'img/girls-hug-sm.webp', qs('.hero-photo-2 img').alt = 'Two girls in blue and white dresses hugging by a garden gate', qs('.hero-photo-2 img').height = 846;
  }
  if (S.picksTitle) qs('[data-picks-title]').textContent = S.picksTitle;

  /* size picker */
  var st = { group: 'toddler', sizes: [], g: '' };
  var k = LP.kids.active();
  if (k) { st.sizes = k.sizes.slice(); st.g = k.g || ''; st.group = LP.LKEY[k.sizes[0]].group; }
  var counts = {};
  P.forEach(function (p) { if (p.hidden) return; p.s.forEach(function (s) { if (s.a) s.c.forEach(function (c) { counts[LP.LAD[c].key] = (counts[LP.LAD[c].key] || 0) + 1; }); }); });
  var tabs = qs('[data-picker-tabs]'), sizesEl = qs('[data-picker-sizes]'), go = qs('[data-picker-go]');
  function pickerRender() {
    tabs.innerHTML = LP.GROUPS.map(function (g) { return '<button type="button" role="tab" aria-selected="' + (st.group === g[0]) + '" data-pg="' + g[0] + '">' + esc(g[1]) + '</button>'; }).join('');
    sizesEl.innerHTML = LP.LAD.filter(function (l) { return l.group === st.group && counts[l.key]; }).map(function (l) {
      return '<button type="button" class="chip" data-ps="' + l.key + '" aria-pressed="' + (st.sizes.indexOf(l.key) > -1) + '">' + esc(l.label) + '</button>';
    }).join('');
    qsa('[data-picker-g]').forEach(function (b) { b.setAttribute('aria-pressed', st.g === b.getAttribute('data-picker-g')); });
    var f = { stock: 1 }; if (st.sizes.length) f.s = st.sizes; else f.age = [st.group]; if (st.g) f.g = st.g;
    var n = LP.filter(f).length;
    var q = []; if (st.sizes.length) q.push('s=' + st.sizes.map(encodeURIComponent).join(',')); else q.push('age=' + st.group); if (st.g) q.push('g=' + st.g); q.push('stock=1');
    go.href = 'shop.html?' + q.join('&');
    var label = st.sizes.length ? st.sizes.map(function (s) { return LP.SHORT[s] || LP.LKEY[s].label; }).join(' and ') : LP.GROUPS.filter(function (g) { return g[0] === st.group; })[0][1].toLowerCase() + ' sizes';
    go.textContent = 'See ' + n + ' styles in stock in ' + label;
  }
  qs('#picker').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-pg]'))) { st.group = b.getAttribute('data-pg'); st.sizes = st.sizes.filter(function (s) { return LP.LKEY[s].group === st.group; }); pickerRender(); qs('[data-pg="' + st.group + '"]').focus(); }
    else if ((b = e.target.closest('[data-ps]'))) { var key = b.getAttribute('data-ps'), i = st.sizes.indexOf(key); if (i > -1) st.sizes.splice(i, 1); else st.sizes.push(key); pickerRender(); qs('[data-ps="' + key + '"]').focus(); }
    else if ((b = e.target.closest('[data-picker-g]'))) { var g = b.getAttribute('data-picker-g'); st.g = st.g === g ? '' : g; pickerRender(); }
  });
  pickerRender();

  /* counts on the girl / boy panels */
  qsa('[data-count-g]').forEach(function (el) { el.textContent = LP.filter({ g: el.getAttribute('data-count-g'), stock: 1 }).length + ' styles in stock'; });

  /* shop by age */
  var AGE_NOTE = { nb: 'Preemie and newborn', infant: '0 to 24 months', toddler: '2T to 4T', child: '4 to 6X', youth: '7 to 16' };
  var AGE_COL = ['pink', 'blue', 'green', 'butter', 'coral'];
  qs('[data-ages]').innerHTML = LP.GROUPS.map(function (g, i) {
    var n = LP.filter({ age: [g[0]], stock: 1 }).length;
    return '<a class="age age-' + AGE_COL[i] + '" href="shop.html?age=' + g[0] + '&amp;stock=1"><span class="age-medal"><span>' + esc(i === 0 ? 'Newborn' : g[1]) + '</span></span><span class="age-note">' + AGE_NOTE[g[0]] + '</span><span class="age-count">' + n + ' in stock</span></a>';
  }).join('');

  /* rails */
  function withPhoto(a) { return a.filter(function (p) { return p.i; }); }
  var news = withPhoto(LP.sortList(LP.filter({ 'new': 1, stock: 1 }), 'new'));
  LP.rail(qs('[data-rail="new"]'), news.slice(0, 12));
  qs('[data-new-sub]').textContent = LP.filter({ 'new': 1 }).length + ' pieces have come in over the last few weeks.';
  var picks = (S.picks || []).map(function (hh) { return LP.byH[hh]; }).filter(Boolean);
  if (!picks.length) picks = withPhoto(LP.sortList(LP.filter({ best: 1, stock: 1 }), 'best')).slice(0, 12);
  LP.rail(qs('[data-rail="best"]'), picks);
  var baby = withPhoto(LP.sortList(LP.filter({ c: ['layette'], s: ['PRE', 'NB', '0-3M', '3-6M', '6-9M'], stock: 1 }), 'new'));
  LP.rail(qs('[data-rail="baby"]'), baby.slice(0, 9));
  qs('[data-baby-sizes]').innerHTML = ['PRE', 'NB', '0-3M', '3-6M', '6-9M'].map(function (s) { return '<a class="chip" href="shop.html?s=' + encodeURIComponent(s) + '&amp;c=layette,onepiece,pajamas&amp;stock=1">' + esc(LP.LKEY[s].label) + '</a>'; }).join('');
  var heir = withPhoto(LP.sortList(LP.filter({ o: ['heirloom', 'church', 'wedding'], stock: 1 }), 'feat'));
  qs('[data-rail="heirloom"]').innerHTML = heir.slice(0, 3).map(function (p) { return LP.card(p); }).join('');

  /* seasonal collections (chosen in the dashboard) */
  var TINT = ['pink', 'blue', 'green', 'butter'];
  qs('[data-seasons]').innerHTML = (S.featured || []).map(function (key, i) {
    var o = LP.OCC.filter(function (x) { return x.key === key; })[0]; if (!o) return '';
    var items = withPhoto(LP.sortList(LP.filter({ o: [key], stock: 1 }), 'feat')), all = LP.filter({ o: [key] }).length;
    if (!items.length) return '';
    return '<a class="season season-' + TINT[i % 4] + '" href="shop.html?o=' + key + '"><span class="season-imgs">' + items.slice(0, 3).map(function (p) { return '<img src="' + esc(LP.img(p, 360)) + '" alt="" loading="lazy" width="360" height="480">'; }).join('') + '</span><span class="season-label"><b>' + esc(o.label) + '</b><span>' + all + ' styles</span></span></a>';
  }).join('');

  /* matching siblings: print families that come in both a girl and a boy cut */
  var fams = {};
  P.forEach(function (p) { if (p.f && p.i && !p.hidden) (fams[p.f] = fams[p.f] || []).push(p); });
  var sib = Object.keys(fams).map(function (id) { return { id: +id, name: LP.M.fams[id - 1][0], brand: LP.M.fams[id - 1][1], items: fams[id] }; })
    .filter(function (f) { var g = {}; f.items.forEach(function (p) { g[p.g] = 1; }); return g.g && g.b && f.items.filter(LP.inStock).length >= 2; })
    .sort(function (a, b) { return b.items.length - a.items.length; }).slice(0, 3);
  qs('[data-sibs]').innerHTML = sib.map(function (f) {
    var girl = f.items.filter(function (p) { return p.g === 'g' && LP.inStock(p); })[0], boy = f.items.filter(function (p) { return p.g === 'b' && LP.inStock(p); })[0];
    var two = [girl, boy].filter(Boolean); if (two.length < 2) two = f.items.filter(LP.inStock).slice(0, 2);
    return '<a class="sib" href="siblings.html#set-' + f.id + '"><span class="sib-imgs">' + two.map(function (p) { return '<img src="' + esc(LP.img(p, 400)) + '" alt="' + esc(p.t) + '" loading="lazy" width="400" height="533">'; }).join('') + '</span><span class="sib-label"><b>' + esc(f.name) + '</b><span>' + esc(f.brand) + ' · ' + f.items.length + ' matching pieces</span></span></a>';
  }).join('');

  /* shop the photograph */
  var LOOKS = [
    { title: 'Collared shirts and shorts for little boys', f: { g: 'boy', c: ['tops', 'bottoms', 'sets'], age: ['infant', 'toddler'], stock: 1 }, q: 'g=boy&c=tops,bottoms,sets&age=infant,toddler&stock=1' },
    { title: 'Play dresses and bows', f: { g: 'girl', c: ['dresses', 'bows'], age: ['child', 'youth'], stock: 1 }, q: 'g=girl&c=dresses,bows&stock=1' },
    { title: 'Blue and white dresses', f: { g: 'girl', c: ['dresses'], col: ['blue', 'white'], stock: 1 }, q: 'g=girl&c=dresses&col=blue,white&stock=1' }
  ];
  function look(i) {
    var L = LOOKS[i];
    qsa('[data-look]').forEach(function (b) { b.setAttribute('aria-selected', +b.getAttribute('data-look') === i); });
    qs('[data-look-title]').textContent = L.title;
    var items = withPhoto(LP.sortList(LP.filter(L.f), 'new'));
    qs('[data-look-grid]').innerHTML = items.slice(0, 3).map(function (p) { return LP.card(p); }).join('');
    qs('[data-look-more]').href = 'shop.html?' + L.q;
  }
  qs('[data-looks]').addEventListener('click', function (e) { var b = e.target.closest('[data-look]'); if (b) look(+b.getAttribute('data-look')); });
  look(0);

  /* brands */
  var bc = {}; P.forEach(function (p) { bc[p.brand] = (bc[p.brand] || 0) + 1; });
  qs('[data-brandwall]').innerHTML = Object.keys(bc).filter(function (b) { return b !== 'The Lili Pad' && b !== 'Set'; }).sort(function (a, b) { return bc[b] - bc[a]; }).slice(0, 14).map(function (b) {
    return '<li><a href="shop.html?b=' + esc(LP.slug(b)) + '">' + esc(b) + '</a></li>';
  }).join('');

  var on = LP.openNow(), el = qs('[data-open-now]');
  if (on && el) { el.textContent = on.text; el.classList.toggle('is-open', on.open); }
  LP.onKidChange = function () { location.reload(); };
})();
