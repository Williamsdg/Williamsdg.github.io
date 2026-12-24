/* Big Game Management: Menu Management */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, ADM = window.ADM, e = BG.esc, $ = U.$, $$ = U.$$;
  var cur = 'lunch-dinner', q = '';
  function menu(d) { return (d || ADM.draft()).menus.filter(function (m) { return m.id === cur; })[0] || (d || ADM.draft()).menus[0]; }
  function locate(d, id) { var out = null; d.menus.forEach(function (m, mi) { m.sections.forEach(function (s, si) { s.items.forEach(function (it, ii) { if (it.id === id) out = { m: m, s: s, it: it, mi: mi, si: si, ii: ii }; }); }); }); return out; }
  function priceCell(it) {
    if (it.prices) return '<button type="button" class="pricemulti" data-item-edit="' + e(it.id) + '">' + it.prices.map(function (p) { return e(BG.money(p.price)); }).join(' / ') + '</button>';
    return '<span class="pricein"><i>$</i><input type="number" step="0.01" min="0" inputmode="decimal" aria-label="Price of ' + e(it.name) + '" data-price="' + e(it.id) + '" value="' + e(it.price) + '" placeholder="ask"></span>';
  }
  function row(it, where) {
    var c = ADM.draft(), sold = !!c.soldOut[it.id], feat = !!c.featured[it.id], club = it.tags.indexOf('favourite') > -1, sch = (c.schedule || []).filter(function (s) { return s.itemId === it.id; }).length;
    return '<li class="mrow' + (sold ? ' is-sold' : '') + '" data-item="' + e(it.id) + '"><button type="button" class="mrow-n" data-item-edit="' + e(it.id) + '"><b>' + e(it.name || 'Untitled dish') + '</b>' + (where ? '<small>' + e(where) + '</small>' : (it.desc ? '<small>' + e(it.desc) + '</small>' : '')) + (sch ? '<em class="tag tag-draft">' + sch + ' scheduled</em>' : '') + (club ? '<em class="tag">Club favourite</em>' : '') + '</button>' + priceCell(it) +
      '<button type="button" class="tgl' + (sold ? ' on' : '') + '" data-sold="' + e(it.id) + '" aria-pressed="' + (sold ? 'true' : 'false') + '"><i></i><span>Sold out</span></button>' +
      '<button type="button" class="tgl tgl-star' + (feat ? ' on' : '') + '" data-feat="' + e(it.id) + '" aria-pressed="' + (feat ? 'true' : 'false') + '"><i></i><span>Feature</span></button>' +
      '<button type="button" class="abtn abtn-icon" data-item-del="' + e(it.id) + '" aria-label="Remove ' + e(it.name) + '">' + A.icon('trash') + '</button></li>';
  }
  ADM.sections.menus = {
    title: 'Menu Management',
    render: function () {
      var c = ADM.draft(), m = menu(), groups = {}, order = [];
      c.menus.forEach(function (x) { if (!groups[x.group]) { groups[x.group] = []; order.push(x.group); } groups[x.group].push(x); });
      var side = order.map(function (g) { return '<p class="caps">' + e(g) + '</p>' + groups[g].map(function (x) { var n = x.sections.reduce(function (a, s) { return a + s.items.length; }, 0); return '<button type="button" class="mlist' + (x.id === m.id && !q ? ' on' : '') + '" data-menu-pick="' + x.id + '"><b>' + e(x.name) + '</b><small>' + n + ' items' + (x.season ? ' · until ' + e(BG.fmtDate(x.season, 'md')) : '') + '</small></button>'; }).join(''); }).join('');
      var main;
      if (q) {
        var t = q.toLowerCase(), hits = BG.items(c).filter(function (r) { return (r.item.name + ' ' + r.item.desc).toLowerCase().indexOf(t) > -1; }).slice(0, 60);
        main = '<div class="formhead"><div><span class="caps">Search</span><h2>' + hits.length + (hits.length === 60 ? '+' : '') + ' dishes matching “' + e(q) + '”</h2></div></div><ul class="mrows">' + hits.map(function (r) { return row(r.item, r.menu.name + ' · ' + r.section.name); }).join('') + '</ul>';
      } else {
        var mi = c.menus.indexOf(m), P = 'menus.' + mi + '.';
        main = '<div class="formhead"><div><span class="caps">' + e((c.venues[m.venue] || {}).name || '') + '</span><h2>' + e(m.name) + '</h2></div><div class="formhead-a"><button type="button" class="abtn" data-preview-go="menus.html" data-pq="m=' + m.id + '">' + A.icon('phoneFrame') + 'Preview this menu</button></div></div>' +
          '<fieldset class="fs"><legend>Menu details</legend><div class="f2">' + ADM.field('Menu name', P + 'name') + ADM.field('Serving hours', P + 'hours', { ph: 'e.g. Fridays, 6 to 9 PM' }) + '</div>' + ADM.field('Note shown at the top', P + 'note', { kind: 'textarea', rows: 2 }) +
          '<div class="f2">' + ADM.field('Seasonal: hide this menu after', P + 'season', { kind: 'date', hint: 'Leave empty for an everyday menu' }) + '<div class="fld"><span>Remove</span><button type="button" class="abtn" data-menu-remove>' + A.icon('trash') + 'Delete this whole menu</button></div></div></fieldset>' +
          m.sections.map(function (s, si) {
            return '<section class="msec"><header><input type="text" class="msec-name" aria-label="Category name" data-path="' + P + 'sections.' + si + '.name" data-kind="text" value="' + e(s.name) + '"><span class="msec-n">' + s.items.length + '</span><button type="button" class="abtn abtn-icon" data-sec-up="' + si + '" aria-label="Move ' + e(s.name) + ' up"' + (si === 0 ? ' disabled' : '') + '>' + A.icon('down', 'flip') + '</button><button type="button" class="abtn abtn-icon" data-sec-down="' + si + '" aria-label="Move ' + e(s.name) + ' down"' + (si === m.sections.length - 1 ? ' disabled' : '') + '>' + A.icon('down') + '</button><button type="button" class="abtn abtn-icon" data-sec-del="' + si + '" aria-label="Delete category ' + e(s.name) + '">' + A.icon('trash') + '</button></header>' +
              '<ul class="mrows">' + s.items.map(function (it) { return row(it); }).join('') + '</ul><button type="button" class="abtn" data-item-add="' + si + '">' + A.icon('plus') + 'Add a dish to ' + e(s.name) + '</button></section>';
          }).join('') + '<button type="button" class="abtn abtn-solid" data-sec-add>' + A.icon('plus') + 'Add a category</button>';
      }
      return '<div class="mm-grid"><aside class="mm-side"><label class="mm-search">' + A.icon('search') + '<span class="sr">Find a dish</span><input type="search" placeholder="Find a dish…" value="' + e(q) + '" data-mm-q></label>' + side + '<button type="button" class="abtn mm-new" data-menu-new>' + A.icon('plus') + 'New seasonal menu</button></aside><div class="mm-main">' + main + '</div></div>';
    },
    after: function () { ADM.previewTarget = function () { return 'menus.html'; }; ADM.previewQuery = function () { return 'm=' + cur; }; }
  };

  function itemDialog(id) {
    var c = ADM.draft(), L = locate(c, id); if (!L) return; var it = L.it, multi = !!it.prices;
    var sch = (c.schedule || []).filter(function (s) { return s.itemId === id; });
    var tags = [['seafood', 'From the sea'], ['land', 'From the land'], ['plant', 'Plant-based'], ['kids', 'Kids']];
    var d = U.dialog('<div class="dlg-body"><span class="caps">' + e(L.m.name) + ' · ' + e(L.s.name) + '</span><h2>Edit dish</h2><div class="dform">' +
      '<label class="fld"><span>Name</span><input type="text" id="it-name" value="' + e(it.name) + '"></label><label class="fld"><span>Description</span><textarea id="it-desc" rows="3">' + e(it.desc) + '</textarea></label>' +
      (multi ? '<label class="fld"><span>Sizes and prices<small>One per line, like: Medium 12″ = 28</small></span><textarea id="it-prices" rows="3">' + e(it.prices.map(function (p) { return p.label + ' = ' + p.price; }).join('\n')) + '</textarea></label>' : '<label class="fld"><span>Price<small>Leave empty to show “ask”</small></span><input type="number" step="0.01" min="0" inputmode="decimal" id="it-price" value="' + e(it.price) + '"></label>') +
      '<div class="fld"><span>Shown under</span><div class="chips">' + tags.map(function (t) { return '<label class="ck"><input type="checkbox" data-tag="' + t[0] + '"' + (it.tags.indexOf(t[0]) > -1 ? ' checked' : '') + '><span>' + t[1] + '</span></label>'; }).join('') + '</div></div>' +
      '<div class="fld"><span>Photo</span><div class="photo-row"><div class="photo-now" data-it-photo>' + (it.img ? ADM.thumb(it.img) : '<i>No photo</i>') + '</div><div class="btnrow"><button type="button" class="abtn" data-it-pick>' + A.icon('photo') + (it.img ? 'Change' : 'Add a photo') + '</button>' + (it.img ? '<button type="button" class="abtn" data-it-nophoto>Remove</button>' : '') + '</div></div></div>' +
      (multi ? '' : '<fieldset class="fs fs-in"><legend>Schedule a future price change</legend>' + (sch.length ? '<ul class="exlist">' + sch.map(function (s) { return '<li><span class="tag tag-draft">' + e(BG.fmtDate(s.date, 'short')) + '</span><span><b>' + e(BG.money(s.price)) + '</b><small>from that morning</small></span><button type="button" class="abtn abtn-icon" data-sch-del="' + e(s.id) + '" aria-label="Remove">' + A.icon('trash') + '</button></li>'; }).join('') + '</ul>' : '') + '<div class="f3"><label class="fld"><span>From date</span><input type="date" id="sch-date" min="' + BG.addDays(BG.now().key, 1) + '"></label><label class="fld"><span>New price</span><input type="number" step="0.01" min="0" id="sch-price"></label><div class="fld"><span>&nbsp;</span><button type="button" class="abtn" data-sch-add>Schedule</button></div></div></fieldset>') +
      '</div><div class="share-grid"><button class="btn btn-navy" type="button" data-ok>Save dish</button><button class="btn" type="button" data-close>Cancel</button></div></div>', { label: 'Edit dish' });
    var img = it.img;
    d.el.addEventListener('click', function (ev) {
      var t = ev.target, x;
      if (t.closest('[data-it-pick]')) { ADM.pickPhoto(img, function (v) { img = v; $('[data-it-photo]', d.el).innerHTML = ADM.thumb(v); }); return; }
      if (t.closest('[data-it-nophoto]')) { img = ''; $('[data-it-photo]', d.el).innerHTML = '<i>No photo</i>'; return; }
      if (t.closest('[data-sch-add]')) { var dt = $('#sch-date', d.el).value, pr = $('#sch-price', d.el).value; if (!dt || pr === '') { U.toast('Pick a date and a price'); return; } d.close(); ADM.edit(function (dr) { dr.schedule = dr.schedule || []; dr.schedule.push({ id: ADM.uid('sch'), itemId: id, date: dt, price: +pr }); }, { render: true, note: 'Price change scheduled for ' + BG.fmtDate(dt, 'short') }); return; }
      if ((x = t.closest('[data-sch-del]'))) { d.close(); ADM.edit(function (dr) { dr.schedule = dr.schedule.filter(function (s) { return s.id !== x.getAttribute('data-sch-del'); }); }, { render: true }); return; }
      if (t.closest('[data-ok]')) {
        var name = $('#it-name', d.el).value.trim(); if (!name) { U.toast('The dish needs a name'); return; }
        var tg = $$('[data-tag]', d.el).filter(function (n) { return n.checked; }).map(function (n) { return n.getAttribute('data-tag'); }), prices = null, price = '';
        if (multi) { prices = $('#it-prices', d.el).value.split('\n').map(function (l) { var p = l.split('='); return p.length > 1 && p[1].trim() !== '' && !isNaN(+p[1]) ? { label: p[0].trim(), price: +p[1] } : null; }).filter(Boolean); if (!prices.length) { U.toast('Add at least one size = price line'); return; } }
        else { var pv = $('#it-price', d.el).value; price = pv === '' ? '' : +pv; }
        d.close();
        ADM.edit(function (dr) { var l2 = locate(dr, id).it; l2.name = name; l2.desc = $('#it-desc', d.el).value.trim(); l2.img = img; l2.tags = l2.tags.filter(function (x2) { return ['seafood', 'land', 'plant', 'kids'].indexOf(x2) < 0; }).concat(tg); if (multi) l2.prices = prices; else l2.price = price; }, { render: true, note: 'Dish saved to your draft' });
      }
    });
  }

  document.addEventListener('click', function (ev) {
    if (ADM.route !== 'menus') return; var t = ev.target, x;
    if ((x = t.closest('[data-menu-pick]'))) { cur = x.getAttribute('data-menu-pick'); q = ''; return ADM.render(); }
    if ((x = t.closest('[data-sold]'))) { var id = x.getAttribute('data-sold'), on = !ADM.draft().soldOut[id]; return ADM.edit(function (d) { if (on) d.soldOut[id] = true; else delete d.soldOut[id]; }, { render: true, note: on ? 'Marked sold out. Publish to show guests.' : 'Back on the menu' }); }
    if ((x = t.closest('[data-feat]'))) { var fid = x.getAttribute('data-feat'), fon = !ADM.draft().featured[fid]; return ADM.edit(function (d) { if (fon) d.featured[fid] = true; else delete d.featured[fid]; }, { render: true, note: fon ? 'Featured' : 'No longer featured' }); }
    if ((x = t.closest('[data-item-edit]'))) return itemDialog(x.getAttribute('data-item-edit'));
    if ((x = t.closest('[data-item-del]'))) { var did = x.getAttribute('data-item-del'), L = locate(ADM.draft(), did); return ADM.confirm('Remove “' + L.it.name + '”?', 'It comes off the ' + L.m.name + ' menu in your draft. Undo brings it back.', 'Remove dish', function () { ADM.edit(function (d) { var l = locate(d, did); l.s.items.splice(l.ii, 1); delete d.soldOut[did]; delete d.featured[did]; }, { render: true, note: 'Removed' }); }, true); }
    if ((x = t.closest('[data-item-add]'))) { var si = +x.getAttribute('data-item-add'), nid = menu().id + '.' + ADM.uid('new'); ADM.edit(function (d) { menu(d).sections[si].items.push({ id: nid, name: 'New dish', desc: '', tags: [], img: '', price: '' }); }, { render: true }); return itemDialog(nid); }
    if ((x = t.closest('[data-sec-up]')) || (x = t.closest('[data-sec-down]'))) { var up = x.hasAttribute('data-sec-up'), i = +(x.getAttribute('data-sec-up') || x.getAttribute('data-sec-down')), j = up ? i - 1 : i + 1; return ADM.edit(function (d) { var s = menu(d).sections; if (j < 0 || j >= s.length) return; var tmp = s[i]; s[i] = s[j]; s[j] = tmp; }, { render: true }); }
    if ((x = t.closest('[data-sec-del]'))) { var k = +x.getAttribute('data-sec-del'), sec = menu().sections[k]; return ADM.confirm('Delete the “' + sec.name + '” category?', 'Its ' + sec.items.length + ' dishes go with it. Undo brings them back.', 'Delete category', function () { ADM.edit(function (d) { menu(d).sections.splice(k, 1); }, { render: true }); }, true); }
    if (t.closest('[data-sec-add]')) return ADM.edit(function (d) { var m = menu(d); m.sections.push({ id: m.id + '.' + ADM.uid('sec'), name: 'New category', note: '', items: [] }); }, { render: true });
    if (t.closest('[data-menu-new]')) { var mid = ADM.uid('seasonal'); ADM.edit(function (d) { d.menus.push({ id: mid, venue: 'seafood', name: 'New seasonal menu', hours: '', note: '', pdf: '', pdfLabel: '', group: 'Seasonal', season: BG.addDays(BG.now().key, 30), sections: [{ id: mid + '.main', name: 'Specials', note: '', items: [] }] }); }); cur = mid; return ADM.render(); }
    if (t.closest('[data-menu-remove]')) { var mm = menu(); return ADM.confirm('Delete the whole “' + mm.name + '” menu?', 'All ' + mm.sections.length + ' categories and their dishes come out of your draft. Undo brings them back.', 'Delete menu', function () { ADM.edit(function (d) { d.menus = d.menus.filter(function (z) { return z.id !== mm.id; }); }); cur = ADM.draft().menus[0].id; ADM.render(); }, true); }
    if ((x = t.closest('[data-preview-go]')) && x.getAttribute('data-pq')) { ev.stopPropagation(); return ADM.preview(x.getAttribute('data-preview-go'), x.getAttribute('data-pq')); }
  }, true);
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (ADM.route !== 'menus' || !t.getAttribute || !t.getAttribute('data-price')) return; var id = t.getAttribute('data-price'), v = t.value === '' ? '' : +t.value;
    ADM.edit(function (d) { locate(d, id).it.price = v; }, { note: 'Price updated in your draft' });
  });
  var qt; document.addEventListener('input', function (ev) { var t = ev.target; if (!t.hasAttribute || !t.hasAttribute('data-mm-q')) return; clearTimeout(qt); qt = setTimeout(function () { q = t.value.trim(); ADM.render(); var n = $('[data-mm-q]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 220); });
})();
