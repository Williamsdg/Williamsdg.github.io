/* Baby registry demonstration. The list lives in this browser (lp_reg_v1); the share link carries the list itself,
   so it opens on any device without a server. Products, sizes and stock are from the public catalog. */
(function () {
  'use strict';
  var LP = window.LP, esc = LP.esc, qs = LP.qs, qsa = LP.qsa, root = qs('[data-reg]'); if (!root) return;
  var q = LP.params();
  function store() { var d = LP.load('lp_reg_v1', null); return d && typeof d === 'object' ? d : { mine: null }; }
  function mine() { return store().mine; }
  function saveMine(m) { LP.save('lp_reg_v1', { mine: m }); }
  function got(id) { return (LP.load('lp_reg_got', {})[id]) || {}; }
  function addGot(id, key, n) { var g = LP.load('lp_reg_got', {}); g[id] = g[id] || {}; g[id][key] = Math.max(0, (g[id][key] || 0) + n); LP.save('lp_reg_got', g); }
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function pack(m) { return b64e(JSON.stringify({ id: m.id, t: m.title, p: m.parents, d: m.due, n: m.note, i: m.items.map(function (x) { return [x.h, x.size, x.qty]; }) })); }
  function unpack(s) {
    try { var o = JSON.parse(b64d(s)); return { id: String(o.id || 'shared'), title: String(o.t || 'Baby registry'), parents: String(o.p || ''), due: String(o.d || ''), note: String(o.n || ''), items: (o.i || []).filter(function (x) { return LP.byH[x[0]]; }).map(function (x) { return { h: x[0], size: String(x[1] || ''), qty: Math.max(1, Math.min(9, +x[2] || 1)) }; }) }; }
    catch (e) { return null; }
  }
  function shareUrl(m) { return location.origin + location.pathname + '?r=' + pack(m); }
  function sizeOf(p, label) { return p.s.filter(function (s) { return s.l === label; })[0] || null; }
  function sizeText(p, label) { var s = sizeOf(p, label); return s && s.c.length && LP.LAD[s.c[0]].key !== 'OS' ? 'Size ' + LP.disp(s) : (s && s.l && !s.c.length ? s.l : 'One size'); }
  function sample() {
    var want = ['NB', '0-3M', '3-6M'];
    var pool = LP.sortList(LP.filter({ c: ['layette', 'onepiece'], s: want, stock: 1 }), 'new').filter(function (p) { return p.i; });
    var seen = {}, items = [];
    pool.forEach(function (p) { if (items.length >= 5 || seen[p.brand + p.k]) return; var s = LP.fits(p, want, true)[0]; if (!s) return; seen[p.brand + p.k] = 1; items.push({ h: p.h, size: s.l, qty: items.length === 0 ? 2 : 1 }); });
    LP.filter({ c: ['accessories', 'books'], stock: 1 }).filter(function (p) { return p.i; }).slice(0, 2).forEach(function (p) { var s = p.s.filter(function (x) { return x.a; })[0]; items.push({ h: p.h, size: s ? s.l : '', qty: 1 }); });
    return { id: 'sample', title: 'Baby Hollis', parents: 'Anna and Reid Hollis', due: 'March 2027', note: 'Thank you for helping us welcome our little one. We are keeping the nursery soft blues and greens.', items: items, sample: true };
  }
  function monthOptions(sel) {
    var out = '<option value="">Prefer not to say</option>', d = new Date(2026, 11, 1), names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    for (var i = 0; i < 12; i++) { var v = names[d.getMonth()] + ' ' + d.getFullYear(); out += '<option' + (v === sel ? ' selected' : '') + '>' + v + '</option>'; d.setMonth(d.getMonth() + 1); }
    return out;
  }
  var HOW = '<div class="note tl-how"><span class="tag tag-demo">How this would work on the live site</span><p>Each registry would belong to a parent\'s own Shopify customer account, so only they can edit it. The list is saved to that account, family opens it from one shared link, and gifts are marked as given automatically when the order goes through Shopify checkout. In this preview the list is kept in this browser and nothing is purchased.</p></div>';

  /* ---------- landing ---------- */
  function landing() {
    var m = mine(), s = sample();
    document.title = 'Baby registry | The Lili Pad';
    root.innerHTML = '<div class="wrap"><div class="page-head"><p class="crumbs"><a href="index.html">Home</a> / Baby registry</p><h1>Baby registry</h1><p>Make a list of the pieces you love, in the sizes you want, and share one link. Family sees what you asked for and what has already been given.</p></div></div>' +
      '<div class="wrap tl-reg-land">' +
      '<section class="panel tl-reg-card"><h2>' + (m ? 'Your registry' : 'Start a registry') + '</h2>' + (m
        ? '<p><span class="nt-in"><b>' + esc(m.title) + '</b></span></p><p class="muted">' + m.items.length + ' item' + (m.items.length === 1 ? '' : 's') + ' on the list.</p><a class="btn btn-primary" href="registry.html?view=mine">Open my registry</a>'
        : '<p class="muted">It takes a minute. We only ask for a name for the list and who it belongs to.</p>' + createForm()) + '</section>' +
      '<section class="panel tl-reg-card"><h2>Find a registry</h2><p class="muted">Paste the link a family sent you, or search by the name on the list.</p>' +
      '<form data-reg-find><div class="field"><label for="reg-find">Registry link or family name</label><input class="input" id="reg-find" type="text" placeholder="For example, Hollis" autocomplete="off"></div><button class="btn btn-line" type="submit">Find registry</button></form><div data-reg-found></div></section>' +
      '<section class="tl-reg-sample gingham gingham-green"><div class="tl-reg-sample-in"><span class="tag tag-demo">Sample registry</span><h2>See how a registry looks to family</h2><p>' + esc(s.title) + ', ' + esc(s.parents) + '. ' + s.items.length + ' gifts picked from what is in the shop today.</p><a class="btn btn-ink" href="registry.html?id=sample">Open the sample registry</a></div>' +
      '<div class="tl-reg-sample-imgs">' + s.items.slice(0, 3).map(function (x) { return '<img src="' + esc(LP.img(LP.byH[x.h], 300)) + '" alt="" loading="lazy" width="300" height="400">'; }).join('') + '</div></section>' +
      HOW + '</div>';
  }
  function createForm(m) {
    m = m || { title: '', parents: '', due: '', note: '' };
    return '<form data-reg-create><div class="field"><label for="reg-title">Name for the registry</label><input id="reg-title" type="text" maxlength="40" required placeholder="For example, Baby Hollis" value="' + esc(m.title) + '"></div>' +
      '<div class="field"><label for="reg-parents">Parents\' names</label><input id="reg-parents" type="text" maxlength="60" required placeholder="For example, Anna and Reid Hollis" value="' + esc(m.parents) + '"></div>' +
      '<div class="form-grid"><div class="field"><label for="reg-due">Arriving <span class="muted">Optional</span></label><select id="reg-due">' + monthOptions(m.due) + '</select></div></div>' +
      '<div class="field"><label for="reg-note">A note for family <span class="muted">Optional</span></label><textarea id="reg-note" maxlength="240" placeholder="Colors you love, or anything family should know">' + esc(m.note) + '</textarea></div>' +
      '<p class="hint">We never ask for the baby\'s name, birthday or a photo.</p><button class="btn btn-primary" type="submit">' + (m.id ? 'Save details' : 'Create my registry') + '</button>' + (m.id ? ' <button class="btn btn-line" type="button" data-reg-cancel>Cancel</button>' : '') + '</form>';
  }

  /* ---------- parent view ---------- */
  var editing = false;
  function parent() {
    var m = mine(); if (!m) { landing(); return; }
    var g = got(m.id), given = 0, wanted = 0;
    m.items.forEach(function (x) { wanted += x.qty; given += Math.min(x.qty, g[x.h + '|' + x.size] || 0); });
    document.title = m.title + ' | My registry | The Lili Pad';
    root.innerHTML = '<div class="wrap"><div class="page-head"><p class="crumbs"><a href="index.html">Home</a> / <a href="registry.html">Baby registry</a> / My registry</p>' +
      '<div class="tl-reg-top"><div><p class="tl-reg-tape"><span class="nt-in"><b>' + esc(m.title) + '</b></span></p><h1>My registry</h1><p>' + esc(m.parents) + (m.due ? ', arriving ' + esc(m.due) : '') + '</p>' + (m.note ? '<p class="tl-reg-note">“' + esc(m.note) + '”</p>' : '') + '</div>' +
      '<div class="tl-reg-actions"><button class="btn btn-primary" type="button" data-reg-share>Copy share link</button><a class="btn btn-line" href="registry.html?r=' + pack(m) + '">See what family sees</a><button class="linkbtn" type="button" data-reg-edit>Edit details</button></div></div></div></div>' +
      '<div class="wrap tl-reg-body">' + (editing ? '<section class="panel tl-reg-edit"><h2>Registry details</h2>' + createForm(m) + '</section>' : '') +
      '<div class="tl-reg-bar"><p><b>' + m.items.length + '</b> item' + (m.items.length === 1 ? '' : 's') + ' on your list, <b>' + given + ' of ' + wanted + '</b> given so far.</p><button class="btn btn-ink" type="button" data-reg-add>Add items</button></div>' +
      (m.items.length ? '<ul class="tl-reg-items">' + m.items.map(function (x, i) { return itemRow(m, x, i, g, true); }).join('') + '</ul>'
        : '<div class="empty-state"><h3>Your list is empty</h3><p>Add footies, gowns, blankets and anything else you would love for the baby.</p><button class="btn btn-primary" type="button" data-reg-add>Add your first items</button></div>') +
      HOW + '<p class="tl-reg-foot"><button class="linkbtn" type="button" data-reg-delete>Delete this registry</button></p></div>';
  }
  function itemRow(m, x, i, g, owner) {
    var p = LP.byH[x.h], s = sizeOf(p, x.size), have = Math.min(x.qty, g[x.h + '|' + x.size] || 0), left = x.qty - have;
    var instock = s ? !!s.a : LP.inStock(p);
    var status = left <= 0 ? '<span class="tag tag-new">All given</span>' : instock ? '<span class="tl-ok">In stock in this size</span>' : '<span class="tl-no">Sold out in this size today</span>';
    var sizeSel = owner && p.s.length > 1 ? '<label class="sr" for="rs-' + i + '">Size for ' + esc(p.t) + '</label><select class="input tl-sel" id="rs-' + i + '" data-reg-size="' + i + '">' + p.s.map(function (z) { return '<option value="' + esc(z.l) + '"' + (z.l === x.size ? ' selected' : '') + '>' + esc(LP.disp(z)) + (z.a ? '' : ' (sold out today)') + '</option>'; }).join('') + '</select>' : '<span class="tl-size">' + esc(sizeText(p, x.size)) + '</span>';
    return '<li class="tl-reg-item' + (left <= 0 ? ' is-done' : '') + '"><a class="tl-reg-img" href="product.html?h=' + encodeURIComponent(p.h) + '&amp;reg=' + encodeURIComponent(m.id) + '">' + LP.media(p, 300) + '</a>' +
      '<div class="tl-reg-info"><span class="pc-brand">' + esc(p.brand) + '</span><a class="pc-title" href="product.html?h=' + encodeURIComponent(p.h) + '&amp;reg=' + encodeURIComponent(m.id) + '">' + esc(p.t) + '</a>' + LP.priceHtml(p) +
      '<div class="tl-reg-meta">' + sizeSel + '<span class="tl-want">Wants ' + x.qty + ', ' + have + ' given</span></div><p class="tl-reg-status">' + status + '</p></div>' +
      '<div class="tl-reg-do">' + (owner
        ? '<span class="qty"><button type="button" data-reg-qty="' + i + '" data-d="-1" aria-label="Want one fewer">−</button><span>' + x.qty + '</span><button type="button" data-reg-qty="' + i + '" data-d="1" aria-label="Want one more">+</button></span><button type="button" class="linkbtn" data-reg-remove="' + i + '">Remove</button>'
        : (left > 0 ? '<button class="btn btn-primary btn-sm" type="button" data-reg-buy="' + i + '"' + (instock ? '' : ' disabled') + '>Add this gift to bag</button><button class="linkbtn" type="button" data-reg-given="' + i + '">Mark as given</button>' : '<button class="linkbtn" type="button" data-reg-ungiven="' + i + '">Undo</button>')) + '</div></li>';
  }

  /* ---------- guest view ---------- */
  var guestReg = null;
  function guest(m) {
    guestReg = m;
    var g = got(m.id), given = 0, wanted = 0, own = mine() && mine().id === m.id;
    m.items.forEach(function (x) { wanted += x.qty; given += Math.min(x.qty, g[x.h + '|' + x.size] || 0); });
    document.title = m.title + ' registry | The Lili Pad';
    root.innerHTML = '<div class="tl-reg-hero"><div class="wrap">' + (m.sample ? '<p><span class="tag tag-demo">Sample registry, an invented family with real products</span></p>' : '') +
      '<p class="tl-reg-tape"><span class="nt-in"><b>' + esc(m.title) + '</b></span></p><h1>A registry for ' + esc(m.parents || m.title) + '</h1>' + (m.due ? '<p class="muted">Arriving ' + esc(m.due) + '</p>' : '') + (m.note ? '<p class="tl-reg-note">“' + esc(m.note) + '”</p>' : '') +
      '<p class="tl-reg-progress"><b>' + given + ' of ' + wanted + '</b> gifts given</p>' + (own ? '<p><a class="tlink" href="registry.html?view=mine">Back to editing my registry</a></p>' : '') + '</div></div>' +
      '<div class="wrap tl-reg-body">' + (m.items.length ? '<ul class="tl-reg-items">' + m.items.map(function (x, i) { return itemRow(m, x, i, g, false); }).join('') + '</ul>' : '<div class="empty-state"><h3>Nothing on this list yet</h3><p>Check back soon.</p></div>') +
      '<p class="hint tl-reg-ship">Gifts ship for $12 flat rate by UPS, or choose store pickup in Cahaba Heights at checkout.</p>' + HOW + '<p class="tl-reg-foot"><a class="tlink" href="registry.html">Start your own registry</a></p></div>';
  }

  /* ---------- picker ---------- */
  var pk = { q: '', c: 'layette', s: '' };
  var PK_CATS = [['layette', 'Footies & gowns'], ['onepiece', 'Bubbles & rompers'], ['pajamas', 'Pajamas'], ['sets', 'Sets'], ['accessories', 'Hats, socks & blankets'], ['books', 'Books'], ['', 'Everything']];
  var PK_SIZES = ['PRE', 'NB', '0-3M', '3-6M', '6-9M', '9-12M'];
  function pickerRender() {
    qs('[data-regp-chips]').innerHTML = PK_CATS.map(function (c) { return '<button type="button" class="chip" data-regp-c="' + c[0] + '" aria-pressed="' + (pk.c === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') +
      '<span class="tl-picker-sep" aria-hidden="true"></span>' + PK_SIZES.map(function (s) { return '<button type="button" class="chip" data-regp-s="' + s + '" aria-pressed="' + (pk.s === s) + '">' + esc(LP.LKEY[s].label) + '</button>'; }).join('');
    var f = { stock: 1 }; if (pk.c) f.c = [pk.c]; if (pk.q) f.q = pk.q;
    var unsized = pk.c === 'accessories' || pk.c === 'books';
    if (pk.s && !unsized) f.s = [pk.s]; else if (!pk.q && !unsized) f.age = ['nb', 'infant'];
    var res = LP.filter(f);
    if (!pk.c) { // "Everything": gifts without a clothing size (blankets, hats, books, bows) ignore the size chips
      var uf = { stock: 1, c: ['accessories', 'books', 'bows'] }; if (pk.q) uf.q = pk.q;
      LP.filter(uf).forEach(function (p) { if (res.indexOf(p) < 0) res.push(p); });
    }
    res = LP.sortList(res, 'new').filter(function (p) { return p.i; });
    var m = mine();
    qs('[data-regp-list]').innerHTML = res.length ? '<p class="hint">' + res.length + ' in stock' + (res.length > 30 ? ', showing the newest 30' : '') + '</p>' + res.slice(0, 30).map(function (p) {
      var pref = pk.s ? LP.fits(p, [pk.s], true)[0] : null, on = m && m.items.some(function (x) { return x.h === p.h; });
      return '<div class="tl-pick" data-h="' + esc(p.h) + '"><img src="' + esc(LP.img(p, 160)) + '" alt="" loading="lazy" width="160" height="213"><div class="tl-pick-info"><b>' + esc(p.t) + '</b><span class="muted">' + esc(p.brand) + ', ' + LP.money(p.p) + '</span>' +
        (p.s.length > 1 ? '<label class="sr" for="pk-' + esc(p.h) + '">Size</label><select class="input tl-sel" id="pk-' + esc(p.h) + '" data-regp-size>' + p.s.map(function (z) { return '<option value="' + esc(z.l) + '"' + (pref && pref.l === z.l ? ' selected' : '') + (z.a ? '' : ' disabled') + '>' + esc(LP.disp(z)) + (z.a ? '' : ' (sold out)') + '</option>'; }).join('') + '</select>' : '') +
        '</div><button type="button" class="btn btn-sm ' + (on ? 'btn-soft' : 'btn-primary') + '" data-regp-add>' + (on ? 'Add another' : 'Add') + '</button></div>';
    }).join('') : '<p class="muted">Nothing in stock matches. Try another word or category.</p>';
  }

  /* ---------- routing + events ---------- */
  function route() {
    if (q.r) { var m = unpack(q.r); if (m) return guest(m); root.innerHTML = '<div class="wrap"><div class="page-head"><h1>We couldn\'t open that registry</h1><p>The link looks incomplete. Ask the family to send it again, or <a class="tlink" href="registry.html">go to the registry page</a>.</p></div></div>'; return; }
    if (q.id === 'sample') return guest(sample());
    if (q.view === 'mine' && mine()) return parent();
    landing();
  }
  function rerender() { if (guestReg) guest(guestReg.sample ? sample() : guestReg); else if (q.view === 'mine' && mine()) parent(); else landing(); }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.matches('[data-reg-create]')) {
      e.preventDefault();
      var m = mine() || { id: 'r' + Date.now().toString(36), items: [] };
      m.title = qs('#reg-title', f).value.trim().slice(0, 40); m.parents = qs('#reg-parents', f).value.trim().slice(0, 60); m.due = qs('#reg-due', f).value; m.note = qs('#reg-note', f).value.trim().slice(0, 240);
      if (!m.title || !m.parents) { LP.toast('Add a name for the registry and the parents\' names.'); return; }
      saveMine(m); editing = false;
      if (q.view !== 'mine') { location.href = 'registry.html?view=mine'; return; }
      parent(); LP.toast('Registry details saved.');
    } else if (f.matches('[data-reg-find]')) {
      e.preventDefault();
      var v = qs('#reg-find', f).value.trim(), out = qs('[data-reg-found]');
      var mm = /[?&]r=([\w-]+)/.exec(v);
      if (mm && unpack(mm[1])) { location.href = 'registry.html?r=' + mm[1]; return; }
      if (!v) { out.innerHTML = '<p class="hint">Type a family name or paste a registry link.</p>'; return; }
      var hits = [], s = sample(), me = mine(), vl = v.toLowerCase();
      if ((s.title + ' ' + s.parents).toLowerCase().indexOf(vl) > -1) hits.push(['registry.html?id=sample', s.title, s.parents + ' <span class="tag tag-demo">Sample</span>']);
      if (me && (me.title + ' ' + me.parents).toLowerCase().indexOf(vl) > -1) hits.push(['registry.html?r=' + pack(me), esc(me.title), esc(me.parents)]);
      out.innerHTML = hits.length ? '<ul class="tl-found">' + hits.map(function (h) { return '<li><a href="' + h[0] + '"><b>' + h[1] + '</b><span>' + h[2] + '</span></a></li>'; }).join('') + '</ul>'
        : '<p class="hint">No registry by that name in this preview. On the live site this would search every registry by family name.</p>';
    } else if (f.matches('[data-regp-form]')) { e.preventDefault(); }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'regp-q') { pk.q = e.target.value.trim(); pickerRender(); } });
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-reg-size]'); if (!el) return;
    var m = mine(); m.items[+el.getAttribute('data-reg-size')].size = el.value; saveMine(m); parent();
  });
  document.addEventListener('click', function (e) {
    var t = e.target, b, m;
    if (t.closest('[data-reg-add]')) { pickerRender(); LP.open('reg-picker'); }
    else if ((b = t.closest('[data-regp-c]'))) { pk.c = b.getAttribute('data-regp-c'); pickerRender(); }
    else if ((b = t.closest('[data-regp-s]'))) { var k = b.getAttribute('data-regp-s'); pk.s = pk.s === k ? '' : k; pickerRender(); }
    else if ((b = t.closest('[data-regp-add]'))) {
      var row = b.closest('.tl-pick'), p = LP.byH[row.dataset.h], sel = qs('[data-regp-size]', row), label = sel ? sel.value : (p.s[0] ? p.s[0].l : '');
      m = mine(); var ex = m.items.filter(function (x) { return x.h === p.h && x.size === label; })[0];
      if (ex) ex.qty = Math.min(9, ex.qty + 1); else m.items.push({ h: p.h, size: label, qty: 1 });
      saveMine(m); b.textContent = 'Added'; b.className = 'btn btn-sm btn-soft'; LP.toast(p.t + ' added to your registry.'); parent();
    }
    else if ((b = t.closest('[data-reg-qty]'))) { m = mine(); var it = m.items[+b.getAttribute('data-reg-qty')]; it.qty = Math.max(1, Math.min(9, it.qty + +b.getAttribute('data-d'))); saveMine(m); parent(); }
    else if ((b = t.closest('[data-reg-remove]'))) { m = mine(); m.items.splice(+b.getAttribute('data-reg-remove'), 1); saveMine(m); parent(); LP.toast('Removed from your registry.'); }
    else if (t.closest('[data-reg-edit]')) { editing = true; parent(); var f = qs('#reg-title'); if (f) f.focus(); }
    else if (t.closest('[data-reg-cancel]')) { editing = false; parent(); }
    else if (t.closest('[data-reg-share]')) { copy(shareUrl(mine()), 'Share link copied. Send it to family.'); }
    else if (t.closest('[data-reg-delete]')) { if (window.confirm('Delete this registry from this device?')) { saveMine(null); location.href = 'registry.html'; } }
    else if ((b = t.closest('[data-reg-buy]'))) {
      var x = guestReg.items[+b.getAttribute('data-reg-buy')], pp = LP.byH[x.h];
      if (LP.bag.add(x.h, x.size, { reg: guestReg.id })) LP.toast(esc(pp.t) + ' added to your bag as a registry gift. <a href="cart.html">View bag</a>', true);
    }
    else if ((b = t.closest('[data-reg-given]'))) { var y = guestReg.items[+b.getAttribute('data-reg-given')]; addGot(guestReg.id, y.h + '|' + y.size, 1); rerender(); LP.toast('Marked as given in this preview.'); }
    else if ((b = t.closest('[data-reg-ungiven]'))) { var z = guestReg.items[+b.getAttribute('data-reg-ungiven')]; addGot(guestReg.id, z.h + '|' + z.size, -1); rerender(); }
  });
  function copy(text, msg) {
    function done() { LP.toast(msg); }
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  window.LPREG = { shareUrl: function () { return mine() ? shareUrl(mine()) : ''; } };
  route();
})();
