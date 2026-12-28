/* Fill a Gift Bag: budget, shelves, the illustrated bag, swaps, pairings and the final list.
   State lives in localStorage (lf_giftbag_v1) through LF.gb, so it survives a refresh and a trip to a product page. */
(function () {
  'use strict';
  var $ = LF.$, $$ = LF.$$, esc = LF.esc, P = LF.P, D = LF.D;
  var BUDGETS = [2500, 5000, 7500, 10000, 15000];
  var PAGE = 24;
  var GIFTCARD = 'the-local-findery-gift-card';
  var mql = window.matchMedia('(max-width: 900px)');

  function uid() { return Math.random().toString(36).slice(2, 10); }
  var st = LF.gb.get();
  st.items.forEach(function (it) { if (!it.key) it.key = uid(); });
  var view = { cat: 'all', q: '', sort: 'feat', fits: true, shown: PAGE };

  /* ---------- url: shared lists, budget, recipient, add ---------- */
  (function readUrl() {
    var q = new URLSearchParams(location.search), touched = false;
    var b = parseFloat(q.get('budget'));
    if (b > 0) { st.budget = Math.round(Math.min(2000, Math.max(5, b)) * 100); touched = true; }
    var f = q.get('for');
    if (f !== null) { st.rec = LF.REC[f] ? f : ''; touched = true; }
    var shared = q.get('i');
    if (shared) {
      var items = shared.split(',').map(function (x) {
        var parts = x.split(':'), pv = LF.byV[+parts[1]];
        return pv && pv[0].h === parts[0] && pv[1][4] ? { h: parts[0], v: +parts[1], key: uid() } : null;
      }).filter(Boolean);
      st.items = items;
      touched = true;
      setTimeout(function () { LF.toast(LF.icon('gift') + '<span>Opened a shared gift bag with ' + LF.plural(items.length, 'item') + '</span>'); }, 400);
    }
    var add = q.get('add');
    if (add) {
      var pa = add.split(':'), pv2 = LF.byV[+pa[1]];
      if (pv2 && pv2[1][4]) {
        st.items.push({ h: pv2[0].h, v: pv2[1][0], key: uid() });
        var t = total();
        if (t > st.budget) st.budget = nextBudget(t);
        setTimeout(function () { LF.toast(LF.icon('check') + '<span>Added ' + esc(pv2[0].t) + ' to your gift bag</span>'); }, 400);
      }
      touched = true;
    }
    if (touched) { save(); history.replaceState(null, '', location.pathname); }
  })();

  function total() { return st.items.reduce(function (t, i) { var pv = LF.byV[i.v]; return t + (pv ? pv[1][2] : 0); }, 0); }
  function left() { return st.budget - total(); }
  function save() { LF.gb.set({ budget: st.budget, rec: st.rec, items: st.items }); }
  function full() { return st.items.map(function (i) { var pv = LF.byV[i.v]; return { p: pv[0], v: pv[1], key: i.key, h: i.h }; }); }
  function inBag(h) { return st.items.filter(function (i) { return i.h === h; }).length; }
  function nextBudget(t) {
    for (var i = 0; i < BUDGETS.length; i++) if (BUDGETS[i] >= t) return BUDGETS[i];
    return Math.ceil(t / 2500) * 2500;
  }
  function announce(msg) { var a = $('[data-announce]'); a.textContent = ''; setTimeout(function () { a.textContent = msg; }, 30); }

  /* ---------- setup: budget + recipient ---------- */
  var recBox = $('[data-recs]');
  recBox.innerHTML = '<button class="chip" type="button" data-rec="" aria-pressed="false">Anyone</button>' +
    D.recs.map(function (r) { return '<button class="chip" type="button" data-rec="' + r.key + '" aria-pressed="false">' + esc(r.label.replace(/^For /, '').replace(/^./, function (c) { return c.toUpperCase(); })) + '</button>'; }).join('');
  function renderSetup() {
    var preset = BUDGETS.indexOf(st.budget) > -1;
    $$('[data-budget]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-budget') === st.budget); });
    var other = $('[data-budget-other]');
    other.closest('.gb-other').classList.toggle('is-on', !preset);
    if (!preset && document.activeElement !== other) other.value = (st.budget / 100).toFixed(st.budget % 100 ? 2 : 0);
    if (preset && document.activeElement !== other) other.value = '';
    $$('[data-rec]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-rec') === (st.rec || '')); });
  }
  function setBudget(c) {
    c = Math.round(Math.min(200000, Math.max(500, c)));
    st.budget = c; save(); view.shown = PAGE;
    renderAll();
    if (left() < 0) LF.toast('You are ' + LF.money(-left()) + ' over the new budget. Remove or swap something to get back under.', 4200);
    announce('Budget set to ' + LF.money0(c) + '. ' + (left() >= 0 ? LF.money(left()) + ' left to spend.' : LF.money(-left()) + ' over.'));
  }
  $('[data-budgets]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-budget]');
    if (b) setBudget(+b.getAttribute('data-budget'));
  });
  var otherT;
  $('[data-budget-other]').addEventListener('input', function (e) {
    clearTimeout(otherT);
    var v = parseFloat(e.target.value);
    if (!(v >= 5)) return;
    otherT = setTimeout(function () { setBudget(Math.round(v * 100)); }, 450);
  });
  $('[data-budget-other]').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var v = parseFloat(e.target.value); if (v >= 5) { clearTimeout(otherT); setBudget(Math.round(v * 100)); } }
  });
  recBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rec]');
    if (!b) return;
    st.rec = b.getAttribute('data-rec'); save(); view.shown = PAGE;
    renderSetup(); renderTabs(); renderGrid(); renderPairs();
  });

  /* ---------- shelves ---------- */
  function shelfFilter(cat) {
    var f = { q: view.q || null };
    if (cat && cat !== 'all') f.c = [cat];
    if (st.rec) f.r = [st.rec];
    return LF.filter(f);
  }
  var TAB_ICON = { jewelry: 'jewelry', bath: 'bath', candles: 'candles', treats: 'treats', kids: 'kids', home: 'home', wear: 'wear', paper: 'paper', giftcard: 'giftcard' };
  var TAB_LABEL = { jewelry: 'Jewelry', bath: 'Bath & self-care', candles: 'Candles & scents', treats: 'Sweet treats', kids: 'Kids & toys', home: 'Home & hosting', wear: 'Clothing', paper: 'Books & cards', giftcard: 'Gift cards' };
  function renderTabs() {
    var tabs = [{ key: 'all', label: 'Everything' }].concat(D.cats.map(function (c) { return { key: c.key, label: TAB_LABEL[c.key] || c.label }; }));
    $('[data-tabs]').innerHTML = tabs.map(function (t) {
      var n = shelfFilter(t.key).length;
      if (!n && t.key !== 'all' && t.key !== view.cat) return '';
      return '<button class="gb-tab' + (t.key === 'all' ? ' gb-tab--all' : '') + '" type="button" role="tab" id="tab-' + t.key + '" aria-controls="gb-grid" aria-selected="' + (view.cat === t.key) + '" tabindex="' + (view.cat === t.key ? 0 : -1) + '" data-tab="' + t.key + '">' +
        (TAB_ICON[t.key] ? LF.il(TAB_ICON[t.key]) : '') + esc(t.label) + ' <span class="n">' + n + '</span></button>';
    }).join('');
  }
  var tabsEl = $('[data-tabs]');
  tabsEl.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab]');
    if (!t) return;
    view.cat = t.getAttribute('data-tab'); view.shown = PAGE;
    renderTabs(); renderGrid();
    var cur = $('#tab-' + view.cat); if (cur) cur.focus({ preventScroll: true });
  });
  tabsEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var all = $$('[data-tab]', tabsEl), i = all.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    var n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
    n.click();
  });

  function ordered(list) {
    if (view.sort !== 'feat') return LF.sort(list, view.sort);
    var good = list.filter(LF.giftable), rest = list.filter(function (p) { return !LF.giftable(p); });
    if (view.cat === 'all') {
      var groups = {}, keys = [], out = [];
      good.forEach(function (p) { if (!groups[p.k]) { groups[p.k] = []; keys.push(p.k); } groups[p.k].push(p); });
      for (var r = 0; out.length < good.length; r++) keys.forEach(function (k) { if (groups[k][r]) out.push(groups[k][r]); });
      good = out;
    }
    /* a bag is several things: pieces that leave room for more come first */
    var roomy = st.budget * 0.6;
    good = good.filter(function (p) { return p.p <= roomy; }).concat(good.filter(function (p) { return p.p > roomy; }));
    return good.concat(rest);
  }
  function cardHtml(p) {
    var lf = left(), v = LF.defaultV(p), over = v[2] > lf, n = inBag(p.h);
    var media = p.im.length ? '<img src="' + LF.pimg(p, 400) + '" alt="" loading="lazy" decoding="async" width="400" height="400">' : LF.noimg;
    var brand = LF.brand(p);
    return '<article class="gbc' + (over ? ' is-over' : '') + '" data-h="' + esc(p.h) + '">' +
      '<button class="gbc-media" type="button" data-gbinfo="' + esc(p.h) + '" aria-label="Details for ' + esc(p.t) + '">' + media + '</button>' +
      (n ? '<span class="badge badge--note gbc-in">In your bag' + (n > 1 ? ' ×' + n : '') + '</span>' : '') +
      '<div class="gbc-body">' + (brand ? '<span class="pc-brand">' + esc(brand) + '</span>' : '') +
      '<span class="gbc-t">' + esc(p.t) + '</span>' +
      '<div class="gbc-foot"><span class="gbc-p price">' + LF.priceHtml(p) + '</span>' +
      '<button class="btn btn--sm gbc-add" type="button" data-gbadd="' + esc(p.h) + '" aria-label="' + (LF.multi(p) ? 'Choose an option and add ' : 'Add ') + esc(p.t) + ' to your gift bag">' + LF.icon('bagplus') + (LF.multi(p) ? 'Choose' : 'Add') + '</button></div>' +
      (over ? '<span class="gbc-over">' + LF.money(v[2] - lf) + ' more than you have left</span>' : '') +
      '</div></article>';
  }
  function renderGrid() {
    var base = shelfFilter(view.cat);
    var lf = left();
    var list = view.fits ? base.filter(function (p) { return p.p <= lf; }) : base;
    list = ordered(list);
    var grid = $('[data-grid]');
    grid.id = 'gb-grid';
    grid.setAttribute('role', 'tabpanel');
    grid.setAttribute('aria-labelledby', 'tab-' + view.cat);
    var shown = list.slice(0, view.shown);
    if (!shown.length) {
      var msg = lf <= 0
        ? '<p class="h3">Your bag is full.</p><p class="muted">You have used the whole ' + LF.money0(st.budget) + '. Raise the budget or swap something out to keep going.</p><button class="btn btn--coral" type="button" data-raise="' + nextBudget(st.budget + 1) + '">Raise it to ' + LF.money0(nextBudget(st.budget + 1)) + '</button>'
        : (view.fits && base.length
          ? '<p class="h3">Nothing on this shelf fits the ' + LF.money(lf) + ' you have left.</p><p class="muted">Try another shelf, or turn off "Only what still fits" to see everything.</p><button class="btn btn--ghost" type="button" data-showall>Show everything on this shelf</button>'
          : '<p class="h3">No matches.</p><p class="muted">Try a different word, or look on another shelf.</p>');
      grid.innerHTML = '<div class="gb-empty">' + msg + '</div>';
    } else {
      grid.innerHTML = shown.map(cardHtml).join('');
    }
    var more = $('[data-more]');
    more.hidden = list.length <= view.shown;
    more.textContent = 'Show ' + Math.min(PAGE, list.length - view.shown) + ' more';
    var shelf = view.cat === 'all' ? 'every shelf' : (TAB_LABEL[view.cat] || '').toLowerCase();
    var who = st.rec ? ' ' + LF.REC[st.rec].label.toLowerCase() : '';
    $('[data-gbcount]').hidden = !list.length;
    $('[data-gbcount]').innerHTML = view.fits
      ? (lf > 0 ? '<b>' + list.length.toLocaleString('en-US') + ' gifts' + esc(who) + '</b> on ' + esc(shelf) + ' fit the <b>' + LF.money(lf) + '</b> you have left.' : 'Your budget is used up.')
      : '<b>' + list.length.toLocaleString('en-US') + ' gifts' + esc(who) + '</b> on ' + esc(shelf) + '. Anything over what you have left is marked.';
  }
  var qT;
  $('[data-q]').addEventListener('input', function (e) { clearTimeout(qT); qT = setTimeout(function () { view.q = e.target.value.trim(); view.shown = PAGE; renderTabs(); renderGrid(); }, 160); });
  $('[data-sort]').addEventListener('change', function (e) { view.sort = e.target.value; view.shown = PAGE; renderGrid(); });
  $('[data-fits]').addEventListener('change', function (e) { view.fits = e.target.checked; view.shown = PAGE; renderGrid(); });
  $('[data-more]').addEventListener('click', function () { view.shown += PAGE; renderGrid(); });

  /* ---------- the bag panel ---------- */
  var bagRoot = $('[data-bag]'), bag = LF.Bag(bagRoot);
  var lastNew = null;
  function renderPanel(o) {
    o = o || {};
    var items = full(), t = total(), lf = left();
    bag.render(items, { quiet: o.quiet });
    if (!items.length) bag.label([{ t: 'Your ' + LF.money0(st.budget), size: 24 }, { t: 'gift bag', size: 24, hand: true }]);
    else if (lf >= 0) bag.label([{ t: LF.money(lf), size: lf >= 100000 ? 22 : 27 }, { t: 'left to spend', size: 21, hand: true }]);
    else bag.label([{ t: LF.money(-lf), size: 27, color: '#F6B1AC' }, { t: 'over budget', size: 21, hand: true, color: '#F6B1AC' }]);
    var pct = Math.min(100, Math.round(t / st.budget * 100));
    $('[data-meter]').innerHTML = '<div class="gb-meter-row"><span>Spent <b>' + LF.money(t) + '</b> of ' + LF.money0(st.budget) + '</span>' +
      (lf >= 0 ? '<span class="left">' + LF.money(lf) + ' left</span>' : '<span class="over">' + LF.money(-lf) + ' over</span>') + '</div>' +
      '<div class="gb-ribbon' + (lf < 0 ? ' is-over' : '') + '" role="progressbar" aria-label="Budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>';
    var list = $('[data-items]');
    if (!items.length) {
      list.innerHTML = '<li class="gb-hint">Your bag is empty. Add something from the shelves and it drops in here.</li>';
    } else {
      list.innerHTML = items.map(function (it) {
        var p = it.p, v = it.v;
        return '<li class="gb-item' + (it.key === lastNew ? ' is-new' : '') + '" data-key="' + it.key + '">' +
          '<span class="gb-item-img">' + (p.im.length ? '<img src="' + LF.pimg(p, 140, v[5] || 0) + '" alt="">' : LF.noimg) + '</span>' +
          '<span><span class="gb-item-t">' + esc(p.t) + '</span>' + (v[1] ? '<span class="gb-item-v">' + esc(v[1]) + '</span>' : '') + '</span>' +
          '<span class="gb-item-p">' + LF.money(v[2]) + '</span>' +
          '<span class="gb-item-tools"><button type="button" data-swap="' + it.key + '" aria-label="Swap ' + esc(p.t) + ' for something else">' + LF.icon('swap') + 'Swap</button><button type="button" data-remove="' + it.key + '" aria-label="Remove ' + esc(p.t) + '">' + LF.icon('trash') + 'Remove</button></span></li>';
      }).join('');
    }
    $('[data-show-list]').disabled = !items.length;
    $('[data-reset]').hidden = !items.length;
    renderPairs();
    renderBar(o.popKey);
    lastNew = null;
  }
  function renderPairs() {
    var box = $('[data-pairs]'), lf = left();
    if (lf < 100) { box.innerHTML = ''; return; }
    var items = full();
    var cats = [];
    items.forEach(function (i) { if (cats.indexOf(i.p.k) < 0) cats.push(i.p.k); });
    var ex = {}; items.forEach(function (i) { ex[i.h] = 1; });
    var picks;
    if (items.length) picks = LF.pairs({ cats: cats, exclude: ex, max: lf, rec: st.rec, n: 3 });
    else {
      var pool = (st.rec ? LF.filter({ r: [st.rec], max: lf }) : LF.filter({ max: lf })).filter(LF.giftable);
      var seen = {}; picks = [];
      pool.forEach(function (p) { if (picks.length < 3 && !seen[p.k]) { seen[p.k] = 1; picks.push(p); } });
    }
    var html = picks.length ? '<h3>' + (items.length ? 'Goes well with what is in your bag' : 'Good places to start') + ' <span>(fits your ' + LF.money(lf) + ')</span></h3><div class="gb-pair-list">' + picks.map(function (p) {
      var v = LF.defaultV(p);
      return '<div class="gb-pair">' + (p.im.length ? '<img src="' + LF.pimg(p, 120) + '" alt="">' : '<span></span>') +
        '<span class="gb-pair-t">' + esc(p.t) + '<span>' + LF.priceHtml(p) + '</span></span>' +
        '<button type="button" data-gbadd="' + esc(p.h) + '" aria-label="Add ' + esc(p.t) + ' to your gift bag">' + LF.icon('plus') + '</button></div>';
    }).join('') + '</div>' : '';
    var gc = LF.byH[GIFTCARD];
    if (gc && items.length) {
      var fit = LF.avail(gc).filter(function (v) { return v[2] <= lf; }).sort(function (a, b) { return b[2] - a[2]; })[0];
      if (fit) html += '<div class="gb-topup">' + LF.il('giftcard') + '<span>Round it out with a <b>' + LF.money0(fit[2]) + ' Local Findery gift card</b>.</span><button class="btn btn--sm btn--light" type="button" data-gbadd="' + GIFTCARD + '" data-v="' + fit[0] + '">Add</button></div>';
    }
    box.innerHTML = html;
  }
  function renderBar(popKey) {
    var items = full(), lf = left();
    var last = items.slice(-3);
    $('[data-bar-stack]').innerHTML = last.length ? last.map(function (i) {
      return '<span' + (i.key === popKey ? ' class="pop"' : '') + '>' + (i.p.im.length ? '<img src="' + LF.pimg(i.p, 100, i.v[5] || 0) + '" alt="">' : LF.il('box')) + '</span>';
    }).join('') : '<span>' + LF.il('box') + '</span>';
    $('[data-bar-txt]').innerHTML = '<b>' + LF.money(total()) + ' of ' + LF.money0(st.budget) + '</b>' +
      (lf >= 0 ? '<span class="left">' + LF.money(lf) + ' left</span>' : '<span class="over">' + LF.money(-lf) + ' over</span>') +
      '<span class="n">' + LF.plural(items.length, 'item') + '</span>';
    $('[data-panel-open]').textContent = 'View bag';
  }
  function renderAll(o) { renderSetup(); renderTabs(); renderGrid(); renderPanel(o); }

  /* ---------- add, remove, swap ---------- */
  function addItem(p, v, fromEl) {
    if (!v || !v[4]) return false;
    var lf = left();
    if (v[2] > lf) {
      var nb = nextBudget(total() + v[2]);
      LF.toast('<span>' + esc(p.t) + ' is ' + LF.money(v[2] - lf) + ' more than you have left.</span><button type="button" data-raise="' + nb + '" data-then="' + esc(p.h) + ':' + v[0] + '">Raise budget to ' + LF.money0(nb) + '</button>', 5200);
      return false;
    }
    var key = uid();
    st.items.push({ h: p.h, v: v[0], key: key });
    save();
    lastNew = key;
    flyToBag(fromEl, p, v);
    renderPanel({ popKey: key });
    renderTabs(); renderGrid();
    bag.jiggle();
    var lf2 = left();
    announce('Added ' + p.t + '. ' + (lf2 > 0 ? LF.money(lf2) + ' left to spend.' : 'Right on budget.'));
    LF.toast(LF.icon('check') + '<span>' + esc(p.t) + ' is in the bag. ' + (lf2 > 0 ? LF.money(lf2) + ' left.' : 'Right on budget.') + '</span>' + (mql.matches ? '<button type="button" data-panel-open>View bag</button>' : ''), 2600);
    return true;
  }
  function flyToBag(fromEl, p, v) {
    if (!fromEl || LF.reduced() || !p.im.length) return;
    var target = mql.matches ? $('[data-bar-stack]') : bagRoot;
    var a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width || b.bottom < 0 || b.top > innerHeight) return;
    var f = document.createElement('div');
    f.className = 'fly';
    f.innerHTML = '<img alt="" src="' + LF.pimg(p, 160, v[5] || 0) + '">';
    var s = Math.min(a.width, 110);
    f.style.width = f.style.height = s + 'px';
    f.style.left = (a.left + a.width / 2 - s / 2) + 'px';
    f.style.top = (a.top + a.height / 2 - s / 2) + 'px';
    document.body.appendChild(f);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * (mql.matches ? .5 : .3) - (a.top + a.height / 2);
    requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.3) rotate(10deg)'; f.style.opacity = '0'; }); });
    setTimeout(function () { f.remove(); }, 740);
  }
  var undo = null;
  function removeItem(key) {
    var i = st.items.map(function (x) { return x.key; }).indexOf(key);
    if (i < 0) return;
    var it = st.items[i], p = LF.byV[it.v][0];
    st.items.splice(i, 1);
    undo = { item: it, index: i };
    save(); renderPanel(); renderTabs(); renderGrid();
    announce('Removed ' + p.t + '. ' + LF.money(left()) + ' left to spend.');
    LF.toast('<span>Removed ' + esc(p.t) + '</span><button type="button" data-undo>Undo</button>', 4200);
  }
  function openSwap(key, from) {
    var i = st.items.map(function (x) { return x.key; }).indexOf(key);
    if (i < 0) return;
    var it = st.items[i], pv = LF.byV[it.v], cur = pv[0], cv = pv[1];
    var allow = left() + cv[2];
    var ex = {}; st.items.forEach(function (x) { ex[x.h] = 1; });
    var base = function (p) { return !ex[p.h] && p.im.length && p.p <= allow && p.k !== 'giftcard'; };
    var same = P.filter(function (p) { return base(p) && p.k === cur.k && (!st.rec || p.r.indexOf(st.rec) > -1); });
    if (same.length < 8) same = same.concat(P.filter(function (p) { return base(p) && p.k === cur.k && same.indexOf(p) < 0; }));
    var near = same.sort(function (a, b) { return Math.abs(a.p - cv[2]) - Math.abs(b.p - cv[2]) || a._i - b._i; }).slice(0, 12);
    var others = near.length < 8 ? LF.pairs({ cats: [cur.k], exclude: ex, max: allow, n: 8 - near.length }) : [];
    var list = near.concat(others);
    var box = $('[data-swapbox]');
    box.innerHTML = '<h2 class="h3" id="swap-h">Swap something in</h2>' +
      '<div class="sw-cur">' + (cur.im.length ? '<img src="' + LF.pimg(cur, 140, cv[5] || 0) + '" alt="">' : '') + '<div><div class="small muted">Taking out</div><b>' + esc(cur.t) + '</b><div class="price">' + LF.money(cv[2]) + '</div></div></div>' +
      '<p class="small muted" style="margin:0 0 14px">Similar pieces that fit your budget once it comes out (up to ' + LF.money(allow) + '), closest in price first.</p>' +
      (list.length ? '<div class="sw-grid">' + list.map(function (p) {
        var d = p.p - cv[2];
        return '<button class="sw-card" type="button" data-swapin="' + esc(p.h) + '" data-key="' + key + '" aria-label="Swap in ' + esc(p.t) + ', ' + LF.money(p.p) + '">' +
          (p.im.length ? '<img src="' + LF.pimg(p, 300) + '" alt="" loading="lazy">' : LF.noimg) +
          '<span class="sw-t">' + esc(p.t) + '</span><span class="sw-p price">' + LF.priceHtml(p) + ' <em>' + (d === 0 ? 'same price' : (d > 0 ? LF.money(d) + ' more' : LF.money(-d) + ' less')) + '</em></span>' +
          '<span class="sw-go">' + LF.icon('swap') + 'Swap in</span></button>';
      }).join('') + '</div>' : '<p>Nothing similar fits right now. Raise your budget to see more options.</p>');
    LF.open('gb-swap', from);
  }
  function doSwap(key, h) {
    var i = st.items.map(function (x) { return x.key; }).indexOf(key);
    var p = LF.byH[h];
    if (i < 0 || !p) return;
    var oldP = LF.byV[st.items[i].v][0];
    var v = LF.defaultV(p);
    var allow = left() + LF.byV[st.items[i].v][1][2];
    if (v[2] > allow) { LF.toast('That one no longer fits. Pick another.'); return; }
    var nk = uid();
    st.items[i] = { h: p.h, v: v[0], key: nk };
    lastNew = nk;
    save();
    LF.close(true);
    renderPanel(); renderTabs(); renderGrid();
    bag.jiggle();
    announce('Swapped ' + oldP.t + ' for ' + p.t + '. ' + LF.money(left()) + ' left.');
    LF.toast(LF.icon('swap') + '<span>Swapped in ' + esc(p.t) + (LF.multi(p) ? ' (' + esc(v[1]) + ')' : '') + '</span>');
  }

  /* ---------- details + option chooser ---------- */
  function showDetails(h, from) {
    var p = LF.byH[h];
    if (!p) return;
    var v = LF.defaultV(p), box = $('[data-varbox]');
    function draw() {
      var lf = left(), over = v[2] > lf;
      box.innerHTML = '<div class="sw-cur" style="margin-top:0">' + (p.im.length ? '<img src="' + LF.pimg(p, 300, v[5] || 0) + '" alt="" style="width:110px;height:110px">' : '') +
        '<div><span class="pc-brand">' + esc(LF.brand(p)) + '</span><h2 class="h3" id="var-h" style="font-size:24px">' + esc(p.t) + '</h2><div class="price" style="font-weight:700;font-size:18px">' + LF.priceHtml(p, v) + '</div></div></div>' +
        LF.optionsHtml(p, v, 'data-gbopt') +
        '<p class="small" style="margin:14px 0 10px">' + (over ? '<b style="color:var(--coral-ink)">' + LF.money(v[2] - lf) + ' more than the ' + LF.money(lf) + ' you have left.</b>' : '<span style="color:var(--sage-ink);font-weight:700">Fits. You would have ' + LF.money(lf - v[2]) + ' left.</span>') + '</p>' +
        '<div class="buy-row">' + (over ? '<button class="btn btn--coral" type="button" data-raise="' + nextBudget(total() + v[2]) + '" data-then="' + esc(p.h) + ':' + v[0] + '">Raise budget to ' + LF.money0(nextBudget(total() + v[2])) + ' and add</button>'
          : '<button class="btn" type="button" data-varadd ' + (v[4] ? '' : 'disabled') + '>' + LF.icon('bagplus') + (v[4] ? 'Add to gift bag' : 'Sold out') + '</button>') + '</div>' +
        '<div style="margin-top:16px">' + LF.factsHtml(p) + '</div><p class="desc" data-vardesc style="margin-top:14px"></p>' +
        '<a class="link" href="product.html?h=' + encodeURIComponent(p.h) + '&v=' + v[0] + '">See full details</a>';
      LF.details(p.h).then(function (d) { var el = $('[data-vardesc]'); if (el && d && d.d) el.textContent = d.d.length > 360 ? d.d.slice(0, 360).replace(/\s+\S*$/, '') + '…' : d.d; });
    }
    draw();
    box.onclick = function (e) {
      var t;
      if ((t = e.target.closest('[data-gbopt]'))) {
        var sel = (v[1] || '').split(' / ');
        sel[+t.getAttribute('data-gbopt')] = t.getAttribute('data-val');
        var nv = LF.findV(p, sel);
        if (nv) v = nv;
        draw(); return;
      }
      if (e.target.closest('[data-varadd]')) {
        var img = box.querySelector('img');
        if (addItem(p, v, img)) LF.close(true);
      }
    };
    LF.open('gb-var', from);
  }

  /* ---------- final list ---------- */
  function shareUrl() {
    var u = new URL(location.href);
    u.search = '';
    u.searchParams.set('budget', (st.budget / 100).toFixed(st.budget % 100 ? 2 : 0));
    if (st.rec) u.searchParams.set('for', st.rec);
    u.searchParams.set('i', st.items.map(function (i) { return i.h + ':' + i.v; }).join(','));
    return u.toString();
  }
  function renderList() {
    var items = full(), t = total(), lf = left();
    var box = $('[data-listbox]');
    if (!items.length) {
      box.innerHTML = '<h2 class="h2" id="list-h">Your gift bag list</h2><p class="lede">Nothing in the bag yet.</p><button class="btn" type="button" data-close>Keep shopping</button>';
      return;
    }
    var D0 = new Date(LF.D.asof + 'T12:00:00');
    box.innerHTML = '<div class="gl-head"><div><h2 class="h2" id="list-h">Your gift bag list</h2><div class="gl-meta"><span class="badge badge--note">Budget ' + LF.money0(st.budget) + '</span>' +
      (st.rec ? '<span class="badge badge--note">' + esc(LF.REC[st.rec].label) + '</span>' : '') + '<span class="badge badge--note">' + LF.plural(items.length, 'item') + '</span></div></div></div>' +
      '<ol class="gl-list">' + items.map(function (it, i) {
        return '<li><span class="gl-n">' + (i + 1) + '</span>' + (it.p.im.length ? '<img src="' + LF.pimg(it.p, 160, it.v[5] || 0) + '" alt="">' : '<span></span>') +
          '<span><a class="gl-t" href="product.html?h=' + encodeURIComponent(it.p.h) + '&v=' + it.v[0] + '">' + esc(it.p.t) + '</a>' + (it.v[1] ? '<div class="gl-v">' + esc(it.v[1]) + '</div>' : '') + '</span>' +
          '<span class="gl-p">' + LF.money(it.v[2]) + '</span></li>';
      }).join('') + '</ol>' +
      '<div class="gl-sum"><div class="sum-row"><span>Budget</span><span class="price">' + LF.money(st.budget) + '</span></div>' +
      '<div class="sum-row total"><span>Gift bag total</span><span class="price">' + LF.money(t) + '</span></div>' +
      '<div class="sum-row" style="color:' + (lf >= 0 ? 'var(--sage-ink)' : 'var(--coral-ink)') + ';font-weight:700"><span>' + (lf >= 0 ? 'Left over' : 'Over budget') + '</span><span class="price">' + LF.money(Math.abs(lf)) + '</span></div></div>' +
      '<div class="gl-actions"><button class="btn" type="button" data-tocart>' + LF.icon('bag') + 'Add everything to my bag</button><button class="btn btn--ghost" type="button" data-print>' + LF.icon('print') + 'Print list</button><button class="btn btn--ghost" type="button" data-share>' + LF.icon('link') + 'Copy a link to this bag</button></div>' +
      '<p class="fine" style="margin-top:16px">Prices are the shop\'s prices on ' + D0.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' and can change. Orders of $99 or more ship free. Taxes and shipping are worked out at checkout. All sales are final.</p>';
  }

  /* ---------- mobile panel ---------- */
  var panel = $('[data-panel]'), pscrim = $('.gb-scrim');
  var panelOpener = null;
  function openPanel(from) {
    if (!mql.matches) { panel.scrollIntoView({ behavior: LF.reduced() ? 'auto' : 'smooth', block: 'start' }); return; }
    panelOpener = from || document.activeElement;
    panel.classList.add('on'); pscrim.classList.add('on');
    var tst = $('#toast'); if (tst) tst.classList.remove('on');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { $('[data-panel-close]', panel).focus({ preventScroll: true }); }, 60);
  }
  function closePanel() {
    if (!panel.classList.contains('on')) return;
    panel.classList.remove('on'); pscrim.classList.remove('on');
    panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
    if (!LF.isOpen()) document.documentElement.style.overflow = '';
    if (panelOpener && panelOpener.focus) panelOpener.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !LF.isOpen()) closePanel(); });
  mql.addEventListener && mql.addEventListener('change', function () { if (!mql.matches) closePanel(); });

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-gbadd]'))) {
      var p = LF.byH[t.getAttribute('data-gbadd')];
      if (!p) return;
      var vid = t.getAttribute('data-v');
      if (vid) { addItem(p, LF.byV[+vid][1], t); return; }
      if (LF.multi(p)) { showDetails(p.h, t); return; }
      var card = t.closest('.gbc');
      addItem(p, LF.defaultV(p), card ? card.querySelector('.gbc-media') : t.closest('.gb-pair') || t);
      return;
    }
    if ((t = e.target.closest('[data-gbinfo]'))) { showDetails(t.getAttribute('data-gbinfo'), t); return; }
    if ((t = e.target.closest('[data-remove]'))) { removeItem(t.getAttribute('data-remove')); return; }
    if ((t = e.target.closest('[data-swap]'))) { openSwap(t.getAttribute('data-swap'), t); return; }
    if ((t = e.target.closest('[data-swapin]'))) { doSwap(t.getAttribute('data-key'), t.getAttribute('data-swapin')); return; }
    if ((t = e.target.closest('[data-undo]'))) {
      if (undo) { st.items.splice(Math.min(undo.index, st.items.length), 0, undo.item); lastNew = undo.item.key; undo = null; save(); renderPanel(); renderTabs(); renderGrid(); LF.toast('Put back in the bag'); }
      return;
    }
    if ((t = e.target.closest('[data-raise]'))) {
      var nb = +t.getAttribute('data-raise'), then = t.getAttribute('data-then');
      LF.close(true);
      setBudget(nb);
      if (then) { var pp = then.split(':'), pv = LF.byV[+pp[1]]; if (pv) addItem(pv[0], pv[1], null); }
      return;
    }
    if (e.target.closest('[data-showall]')) { view.fits = false; $('[data-fits]').checked = false; renderGrid(); return; }
    if ((t = e.target.closest('[data-show-list]'))) { renderList(); closePanel(); LF.open('gb-list', t); return; }
    if (e.target.closest('[data-reset]')) {
      if (!st.items.length) return;
      var old = st.items.slice();
      st.items = []; save(); renderPanel(); renderTabs(); renderGrid();
      undo = null;
      LF.toast('<span>Started a fresh bag</span><button type="button" data-restore>Undo</button>', 4500);
      document.addEventListener('click', function once(ev) {
        if (ev.target.closest('[data-restore]')) { st.items = old; save(); renderAll(); LF.toast('Your bag is back'); }
        document.removeEventListener('click', once, true);
      }, true);
      return;
    }
    if (e.target.closest('[data-tocart]')) {
      full().forEach(function (it) { LF.cart.add(it.v[0], 1); });
      LF.close(true);
      LF.bump();
      LF.toast(LF.icon('check') + '<span>Added ' + LF.plural(st.items.length, 'item') + ' to your shopping bag</span><button type="button" data-open="cart">View bag</button>', 4200);
      return;
    }
    if (e.target.closest('[data-print]')) { window.print(); return; }
    if (e.target.closest('[data-share]')) {
      var url = shareUrl();
      var done = function () { LF.toast(LF.icon('link') + '<span>Link copied. Anyone who opens it sees this bag.</span>'); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () { prompt('Copy this link', url); });
      else prompt('Copy this link', url);
      return;
    }
    if ((t = e.target.closest('[data-panel-open]'))) { LF.close(true); openPanel(t); return; }
    if (e.target.closest('[data-panel-close]')) { closePanel(); return; }
  });

  /* other tabs or pages can change the bag (e.g. "Put it in a gift bag" on a product) */
  LF.on(function (what) {
    if (what !== 'lf_giftbag_v1') return;
    var s = LF.gb.get();
    if (JSON.stringify(s.items.map(function (i) { return i.key; })) !== JSON.stringify(st.items.map(function (i) { return i.key; })) || s.budget !== st.budget || s.rec !== st.rec) {
      s.items.forEach(function (it) { if (!it.key) it.key = uid(); });
      st = s; renderAll({ quiet: true });
    }
  });

  renderAll({ quiet: true });
  if (st.items.length && !LF.reduced()) {
    /* first paint: let the saved items drop in */
    bag.render([], { quiet: true });
    setTimeout(function () { bag.render(full(), { stagger: 0.09, delay: 0.1 }); }, 150);
  }
})();
