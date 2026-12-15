/* Gift finder. Every option maps to real catalog data: tags, sizes, prices and stock from the public feed. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa;
  var root = qs('[data-gf]'); if (!root) return;
  var OCCS = [['shower', 'Baby shower', 'Layette, bubbles, blankets and books for a baby on the way'], ['birthday', 'Birthday', 'Birthday outfits first, then favorites for every day'],
    ['holiday', 'Holiday', 'Christmas outfits and pajamas'], ['newborn', 'Newborn essentials', 'Footies, gowns and the first-weeks basics'], ['any', 'Just because', 'Anything in the shop']];
  var BUD = [['u25', 'Under $25', 0, 24.99], ['25-50', '$25 to $50', 25, 50], ['50-75', '$50 to $75', 50, 75], ['75', '$75 and up', 75, 0], ['any', 'Any budget', 0, 0]];
  var STY = [['smocked', 'Smocked', function (p) { return !!p.sm; }], ['pajamas', 'Pajamas & loungewear', function (p) { return p.k === 'pajamas'; }],
    ['dresses', 'Dresses & bubbles', function (p) { return p.k === 'dresses' || p.k === 'onepiece'; }],
    ['gameday', 'Game day', function (p) { return hasOcc(p, ['gameday']); }], ['heirloom', 'Heirloom', function (p) { return hasOcc(p, ['heirloom', 'church']); }], ['any', 'No preference', null]];
  var UNSIZED = ['books', 'bows', 'accessories'];
  var BABY_CATS = { shower: ['layette', 'onepiece', 'accessories', 'books'], newborn: ['layette', 'onepiece', 'accessories'] };
  var TYPE_ORDER = ['layette', 'onepiece', 'dresses', 'sets', 'tops', 'bottoms', 'sweaters', 'pajamas', 'outerwear', 'shoes', 'bows', 'accessories', 'books'];
  var STEPS = ['occ', 'who', 'type', 'bud', 'sty'];
  var STEP_LABEL = { occ: 'Occasion', who: 'Who it\'s for', type: 'Type of gift', bud: 'Budget', sty: 'Style' };

  function hasOcc(p, keys) { return p.o.some(function (i) { return keys.indexOf(LP.OCC[i].key) > -1; }); }
  var q = LP.params();
  var st = { occ: q.occ || '', g: q.g || '', age: q.age || '', s: q.s || '', nosize: q.nosize === '1', who: q.who === '1', type: q.t || '', bud: q.bud || '', sty: q.st || '', edit: '' };
  if (!OCCS.some(function (o) { return o[0] === st.occ; })) st.occ = '';

  function url() {
    var p = [];
    if (st.occ) p.push('occ=' + st.occ);
    if (st.who) { p.push('who=1'); if (st.g) p.push('g=' + st.g); if (st.nosize) p.push('nosize=1'); else { if (st.age) p.push('age=' + st.age); if (st.s) p.push('s=' + encodeURIComponent(st.s)); } }
    if (st.type) p.push('t=' + st.type);
    if (st.bud) p.push('bud=' + encodeURIComponent(st.bud));
    if (st.sty) p.push('st=' + st.sty);
    try { history.replaceState(null, '', 'gift-finder.html' + (p.length ? '?' + p.join('&') : '')); } catch (e) {}
  }
  function current() {
    if (st.edit) return st.edit;
    if (!st.occ) return 'occ';
    if (!st.who) return 'who';
    if (!st.type) return 'type';
    if (!st.bud) return 'bud';
    if (!st.sty) return 'sty';
    return 'done';
  }
  function sizeKeys() {
    if (st.nosize) return [];
    if (st.s) return [st.s];
    if (st.age) return LP.LAD.filter(function (l) { return l.group === st.age; }).map(function (l) { return l.key; });
    if (st.occ === 'shower') return LP.LAD.filter(function (l) { return l.group === 'nb' || l.group === 'infant'; }).map(function (l) { return l.key; });
    if (st.occ === 'newborn') return ['PRE', 'NB', '0-3M'];
    return [];
  }
  function allowedCats() { return BABY_CATS[st.occ] || null; }
  /* run the real filter; sized clothing respects the size, unsized gifts (books, bows, blankets) ignore it */
  function run(opt) {
    opt = opt || {};
    var keys = sizeKeys(), allow = allowedCats();
    var f = { stock: 1 }; if (st.g === 'girl' || st.g === 'boy') f.g = st.g;
    var b = BUD.filter(function (x) { return x[0] === st.bud; })[0];
    if (b && !opt.noBud) { if (b[2]) f.pmin = b[2]; if (b[3]) f.pmax = b[3]; }
    if (st.occ === 'holiday') f.o = ['christmas'];
    if (opt.occ) f.o = opt.occ;
    var cats = null;
    if (st.type && st.type !== 'any' && !opt.noType) cats = [st.type]; else if (allow) cats = allow.slice();
    var out = [];
    var sized = Object.assign({}, f), un = Object.assign({}, f);
    if (cats) { sized.c = cats.filter(function (c) { return UNSIZED.indexOf(c) < 0; }); un.c = cats.filter(function (c) { return UNSIZED.indexOf(c) > -1; }); }
    else { un.c = UNSIZED.slice(); }
    if (!cats || sized.c.length) {
      if (keys.length) sized.s = keys;
      out = LP.filter(sized).filter(function (p) { return UNSIZED.indexOf(p.k) < 0; });
    }
    if (un.c.length) {
      var extra = LP.filter(un).filter(function (p) { return !(st.g === 'boy' && p.k === 'bows'); });
      out = out.concat(extra.filter(function (p) { return out.indexOf(p) < 0; }));
    }
    var sty = STY.filter(function (x) { return x[0] === st.sty; })[0];
    if (sty && sty[2] && !opt.noSty) out = out.filter(sty[2]);
    return out.filter(function (p) { return p.i; });
  }
  function order(a) {
    return a.slice().sort(function (x, y) { return (y.n - x.n) || ((x.bs || 999) - (y.bs || 999)) || (x.d - y.d); });
  }
  function ansText(k) {
    if (k === 'occ') return (OCCS.filter(function (o) { return o[0] === st.occ; })[0] || [])[1];
    if (k === 'who') {
      if (!st.who) return '';
      var g = st.g === 'girl' ? 'Girl' : st.g === 'boy' ? 'Boy' : 'Girl or boy';
      var s = st.nosize ? 'size unknown' : st.s ? 'size ' + LP.LKEY[st.s].label : st.age ? (LP.GROUPS.filter(function (x) { return x[0] === st.age; })[0] || [])[1].toLowerCase() : 'any age';
      return g + ', ' + s;
    }
    if (k === 'type') return st.type === 'any' ? 'Any type' : LP.CAT[st.type];
    if (k === 'bud') return (BUD.filter(function (b) { return b[0] === st.bud; })[0] || [])[1];
    if (k === 'sty') return (STY.filter(function (s) { return s[0] === st.sty; })[0] || [])[1];
  }
  function answered(k) { return k === 'who' ? st.who : !!st[k]; }

  function renderSteps() {
    var cur = current();
    qs('[data-gf-steps]').innerHTML = STEPS.map(function (k, i) {
      var done = answered(k), on = cur === k;
      return '<li class="' + (on ? 'is-on' : done ? 'is-done' : '') + '">' + (done && !on
        ? '<button type="button" data-gf-edit="' + k + '" aria-label="Change ' + esc(STEP_LABEL[k]) + ': ' + esc(ansText(k)) + '"><span class="tl-step-n">' + LP.IC.check + '</span><span class="tl-step-t"><small>' + esc(STEP_LABEL[k]) + '</small>' + esc(ansText(k)) + '</span></button>'
        : '<span class="tl-step-in"' + (on ? ' aria-current="step"' : '') + '><span class="tl-step-n">' + (i + 1) + '</span><span class="tl-step-t"><small>' + esc(STEP_LABEL[k]) + '</small>' + (on ? 'Choosing now' : 'Up next') + '</span></span>') + '</li>';
    }).join('');
  }
  function opt(attr, val, label, sub, on, off) {
    return '<button type="button" class="tl-opt' + (on ? ' is-on' : '') + '" ' + attr + '="' + esc(val) + '" aria-pressed="' + !!on + '"' + (off ? ' disabled' : '') + '><b>' + esc(label) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</button>';
  }
  function nav(k) {
    var i = STEPS.indexOf(k);
    return '<div class="tl-q-nav">' + (i > 0 ? '<button type="button" class="btn btn-line btn-sm" data-gf-back>Back</button>' : '<span></span>') +
      (k === 'who' ? '<button type="button" class="btn btn-primary" data-gf-who-next>Continue</button>' : '') + '</div>';
  }
  function renderQ() {
    var cur = current(), el = qs('[data-gf-q]'), res = qs('[data-gf-results]');
    renderSteps(); url();
    if (cur === 'done') { el.hidden = true; res.hidden = false; renderResults(); return; }
    el.hidden = false; res.hidden = true;
    var h = '';
    if (cur === 'occ') {
      h = '<h2>What\'s the occasion?</h2><div class="tl-opts">' + OCCS.map(function (o) { return opt('data-gf-occ', o[0], o[1], o[2], st.occ === o[0]); }).join('') + '</div>' + nav('occ');
    } else if (cur === 'who') {
      var groups = LP.GROUPS.slice();
      if (st.occ === 'shower' || st.occ === 'newborn') groups = groups.filter(function (g) { return g[0] === 'nb' || g[0] === 'infant'; });
      var counts = {}; LP.P.forEach(function (p) { p.s.forEach(function (s) { if (s.a) s.c.forEach(function (c) { counts[LP.LAD[c].key] = 1; }); }); });
      var sizes = st.age && !st.nosize ? LP.LAD.filter(function (l) { return l.group === st.age && counts[l.key]; }) : [];
      h = '<h2>Who is it for?</h2><div class="tl-field"><span class="label">The gift is for a</span><div class="chips">' +
        [['girl', 'Girl'], ['boy', 'Boy'], ['', 'Not sure']].map(function (o) { return '<button type="button" class="chip" data-gf-g="' + o[0] + '" aria-pressed="' + (st.g === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="tl-field"><span class="label">How old?</span><div class="chips">' + groups.map(function (g) { return '<button type="button" class="chip" data-gf-age="' + g[0] + '" aria-pressed="' + (!st.nosize && st.age === g[0]) + '">' + esc(g[1]) + '</button>'; }).join('') +
        '<button type="button" class="chip" data-gf-nosize aria-pressed="' + st.nosize + '">I don\'t know the size</button></div></div>' +
        (sizes.length ? '<div class="tl-field"><span class="label">Know the exact size? <span class="muted">Optional</span></span><div class="chips">' + sizes.map(function (l) { return '<button type="button" class="chip" data-gf-s="' + l.key + '" aria-pressed="' + (st.s === l.key) + '">' + esc(l.label) + '</button>'; }).join('') + '</div></div>' : '') +
        (st.nosize ? '<p class="hint">No problem. We\'ll show gifts in every size, plus books, bows, blankets and gift cards that don\'t need one.</p>' : '') + nav('who');
    } else if (cur === 'type') {
      var save = st.type; st.type = '';
      var pool = run({ noBud: true, noSty: true }), cc = {};
      st.type = save;
      pool.forEach(function (p) { cc[p.k] = (cc[p.k] || 0) + 1; });
      var cats = TYPE_ORDER.filter(function (c) { return cc[c]; });
      h = '<h2>What kind of gift?</h2><div class="tl-opts tl-opts-sm">' + cats.map(function (c) { return opt('data-gf-type', c, LP.CAT[c], cc[c] + ' in stock', st.type === c); }).join('') + opt('data-gf-type', 'any', 'Anything', pool.length + ' in stock', st.type === 'any') + '</div>' + nav('type');
    } else if (cur === 'bud') {
      h = '<h2>What would you like to spend?</h2><div class="tl-opts tl-opts-sm">' + BUD.map(function (b) {
        var save = st.bud; st.bud = b[0]; var n = run({ noSty: true }).length; st.bud = save;
        return opt('data-gf-bud', b[0], b[1], n ? n + ' in stock' : 'Nothing in stock at this price', st.bud === b[0], !n && b[0] !== 'any');
      }).join('') + '</div>' + nav('bud');
    } else if (cur === 'sty') {
      h = '<h2>Any style in mind?</h2><div class="tl-opts tl-opts-sm">' + STY.map(function (s) {
        var save = st.sty; st.sty = s[0]; var n = run().length; st.sty = save;
        return s[0] !== 'any' && !n ? '' : opt('data-gf-sty', s[0], s[1], n + ' in stock', st.sty === s[0]);
      }).join('') + '</div>' + nav('sty');
    }
    el.innerHTML = h;
    var hd = qs('h2', el); if (hd) { hd.setAttribute('tabindex', '-1'); }
  }
  function grid(items, n) { return '<div class="grid">' + items.slice(0, n).map(function (p) { return LP.card(p); }).join('') + '</div>'; }
  function shopLink() {
    var p = ['stock=1']; if (st.g) p.push('g=' + st.g);
    var keys = sizeKeys(); if (st.s) p.push('s=' + encodeURIComponent(st.s)); else if (st.age && !st.nosize) p.push('age=' + st.age); else if (keys.length) p.push('s=' + keys.map(encodeURIComponent).join(','));
    if (st.type && st.type !== 'any') p.push('c=' + st.type); else if (allowedCats()) p.push('c=' + allowedCats().filter(function (c) { return UNSIZED.indexOf(c) < 0; }).join(','));
    var b = BUD.filter(function (x) { return x[0] === st.bud; })[0]; if (b) { if (b[2]) p.push('pmin=' + b[2]); if (b[3]) p.push('pmax=' + b[3]); }
    if (st.occ === 'holiday') p.push('o=christmas');
    return 'shop.html?' + p.join('&');
  }
  var shown = 12;
  function renderResults() {
    var res = qs('[data-gf-results]'), keys = sizeKeys();
    LP.ctxSizes = keys.length ? keys : null;
    var strict = order(run()), sections = [], note = '';
    if (st.occ === 'birthday') {
      var bd = order(run({ occ: ['birthday'] }));
      if (bd.length) { sections.push(['Birthday outfits', bd]); strict = strict.filter(function (p) { return bd.indexOf(p) < 0; }); }
      if (strict.length) sections.push([bd.length ? 'More gifts that fit your answers' : 'Gifts that fit your answers', strict]);
    } else if (strict.length) sections.push(['Gifts that fit your answers', strict]);
    var total = sections.reduce(function (n, s) { return n + s[1].length; }, 0);
    if (total < 4) {
      var have = sections.reduce(function (a, s) { return a.concat(s[1]); }, []);
      var r1 = st.sty && st.sty !== 'any' ? order(run({ noSty: true })).filter(function (p) { return have.indexOf(p) < 0; }) : [];
      if (r1.length) { sections.push(['More ideas in any style', r1]); have = have.concat(r1); note = 'Only ' + total + ' matched every answer, so we also looked at any style.'; }
      if (have.length < 4 && st.type && st.type !== 'any') {
        var r2 = order(run({ noSty: true, noType: true })).filter(function (p) { return have.indexOf(p) < 0; });
        if (r2.length) { sections.push(['More ideas in any type of gift', r2]); note = 'Only ' + total + ' matched every answer, so we also looked at any style and any type of gift.'; have = have.concat(r2); }
      }
      total = have.length;
    }
    var chips = STEPS.map(function (k) { return '<button type="button" class="chip chip-x" data-gf-edit="' + k + '" aria-label="Change ' + esc(STEP_LABEL[k]) + '">' + esc(ansText(k)) + '<span class="tl-chip-edit">Change</span></button>'; }).join('');
    var h = '<div class="tl-res-head"><div><h2 tabindex="-1">' + (total ? total + ' gift' + (total === 1 ? '' : 's') + ' in stock' : 'Nothing in stock matches yet') + '</h2><div class="chips">' + chips + '</div></div>' +
      '<div class="tl-res-actions"><button type="button" class="btn btn-line btn-sm" data-gf-restart>Start over</button><button type="button" class="btn btn-soft btn-sm" data-gf-copy>Copy a link to these results</button></div></div>';
    if (note) h += '<p class="note">' + esc(note) + '</p>';
    if (!total) h += '<div class="empty-state"><h3>Try loosening one answer</h3><p>Change the budget or the type of gift above, or let them choose with a gift card.</p><a class="btn btn-primary" href="gift-cards.html">See gift cards</a></div>';
    var left = shown;
    sections.forEach(function (s) {
      if (left <= 0) return;
      h += '<h3 class="tl-res-sub">' + esc(s[0]) + ' <span class="muted">' + s[1].length + '</span></h3>' + grid(s[1], left); left -= Math.min(left, s[1].length);
    });
    if (total > shown) h += '<p class="tl-more"><button type="button" class="btn btn-line" data-gf-more>Show more gifts</button> <a class="tlink" href="' + esc(shopLink()) + '">Open these in the shop with every filter</a></p>';
    if (st.nosize || !total) {
      var un = order(LP.filter({ stock: 1, c: UNSIZED }).filter(function (p) { return p.i && !(st.g === 'boy' && p.k === 'bows'); })).slice(0, 4);
      h += '<section class="tl-nosize"><div class="tl-nosize-card gingham gingham-pink"><div class="tl-nosize-in"><h3>Not sure of the size? A gift card always fits</h3><p>Gift cards come in $10, $25, $50 and $100.</p><a class="btn btn-primary" href="gift-cards.html">Choose a gift card</a></div></div>' +
        (un.length ? '<div><h3 class="tl-res-sub">Gifts that don\'t need a size</h3>' + grid(un, 4) + '<p class="tl-more"><a class="tlink" href="shop.html?c=books,bows,accessories&amp;stock=1">See all books, bows and blankets</a></p></div>' : '') + '</section>';
    }
    res.innerHTML = h;
  }
  function focusQ() { var h = qs('[data-gf-q]:not([hidden]) h2') || qs('[data-gf-results]:not([hidden]) h2'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) {} var r = root.getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: window.scrollY + r.top - 150 }); } }
  function advance() { st.edit = ''; shown = 12; renderQ(); focusQ(); }

  root.addEventListener('click', function (e) {
    var b, t = e.target;
    if ((b = t.closest('[data-gf-occ]'))) { st.occ = b.getAttribute('data-gf-occ'); if ((st.occ === 'shower' || st.occ === 'newborn') && ['toddler', 'child', 'youth'].indexOf(st.age) > -1) { st.age = ''; st.s = ''; } if (st.type && st.type !== 'any' && allowedCats() && allowedCats().indexOf(st.type) < 0) st.type = ''; advance(); }
    else if ((b = t.closest('[data-gf-g]'))) { st.g = b.getAttribute('data-gf-g'); renderQ(); }
    else if ((b = t.closest('[data-gf-age]'))) { st.nosize = false; var a = b.getAttribute('data-gf-age'); if (st.age !== a) st.s = ''; st.age = a; renderQ(); }
    else if ((b = t.closest('[data-gf-nosize]'))) { st.nosize = !st.nosize; if (st.nosize) { st.s = ''; } renderQ(); }
    else if ((b = t.closest('[data-gf-s]'))) { var k = b.getAttribute('data-gf-s'); st.s = st.s === k ? '' : k; renderQ(); }
    else if (t.closest('[data-gf-who-next]')) { st.who = true; advance(); }
    else if ((b = t.closest('[data-gf-type]'))) { st.type = b.getAttribute('data-gf-type'); advance(); }
    else if ((b = t.closest('[data-gf-bud]'))) { st.bud = b.getAttribute('data-gf-bud'); advance(); }
    else if ((b = t.closest('[data-gf-sty]'))) { st.sty = b.getAttribute('data-gf-sty'); advance(); }
    else if ((b = t.closest('[data-gf-edit]'))) { st.edit = b.getAttribute('data-gf-edit'); renderQ(); focusQ(); }
    else if (t.closest('[data-gf-back]')) { var i = STEPS.indexOf(current()); st.edit = STEPS[Math.max(0, i - 1)]; renderQ(); focusQ(); }
    else if (t.closest('[data-gf-restart]')) { st = { occ: '', g: '', age: '', s: '', nosize: false, who: false, type: '', bud: '', sty: '', edit: '' }; advance(); }
    else if (t.closest('[data-gf-more]')) { shown += 12; renderResults(); }
    else if (t.closest('[data-gf-copy]')) { copy(location.href, 'Link copied. Anyone who opens it sees these results.'); }
  });
  function copy(text, msg) {
    function done() { LP.toast(msg); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(); }); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
  }
  LP.onKidChange = function () { if (current() === 'done') renderResults(); };
  LP.on(function (w) { if (w === 'wish') return; });
  renderQ();
})();
