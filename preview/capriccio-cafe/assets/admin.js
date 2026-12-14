/* Capriccio Cafe concept: demonstration dashboard.
   Menu and coffee edits collect in a draft (preview, then publish). Everything else publishes on save.
   All of it writes to the same localStorage record the public pages and the in-store display read. */
(function () {
  'use strict';
  var C = window.Cap, A = window.Art, esc = C.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var ROUTES = [['overview', 'Overview'], ['counter', 'Counter mode'], null, ['menu', 'Menu'], ['coffee', 'Coffee'], ['specials', 'Specials'], null, ['business', 'Business info'], ['inquiries', 'Inquiries'], ['content', 'Website content'], null, ['qr', 'QR codes'], ['clover', 'Clover ordering']];
  var TITLES = { overview: 'Overview', counter: 'Counter mode', menu: 'Menu manager', coffee: 'Coffee manager', specials: 'Daily specials', business: 'Business information', inquiries: 'Customer inquiries', content: 'Website content', qr: 'QR codes and table signs', clover: 'Clover ordering' };
  var PHOTOS = ['img/crepe-nutella-800.webp', 'img/crepe-mocha-700.webp', 'img/croissant-750.webp', 'img/storefront.webp', 'img/storefront-wide.webp'];
  var KINDS = ['Featured coffee', 'Featured crepe', 'Breakfast special', 'Lunch special', 'Seasonal beverage', 'Limited time', 'Holiday promotion', 'Menu change'];
  var STATUSES = ['New', 'Reviewing', 'Responded', 'Completed', 'Archived'];
  var QR = [
    { id: 'menu', label: 'Complete menu', head: 'Scan for our menu', path: 'menu.html' },
    { id: 'coffee', label: 'Coffee menu', head: 'Scan for the coffee menu', path: 'coffee.html' },
    { id: 'crepes', label: 'Crepe menu', head: 'Scan for our crepes', path: 'crepes.html' },
    { id: 'specials', label: 'Today’s specials', head: 'Scan for today’s specials', path: 'specials.html' },
    { id: 'order', label: 'Online ordering', head: 'Scan to order ahead', clover: true }
  ];
  var CONFIRM = [
    ['address', 'Street address. The website footer, the Clover page and the number on the door say 810 Hwy 98 E. The “Our Location” page says 826 Hwy 98 E. This concept shows 810.'],
    ['phone', 'Phone number. The website says (850) 460-7050. The Clover page says (850) 460-9770. This concept shows the website number.'],
    ['dinner', 'Dinner. The current homepage says “breakfast, lunch, or dinner” but the café closes at 2:30 PM. This concept says breakfast and lunch only.'],
    ['prices', 'Drink prices. The website lists no drink prices. This concept uses the prices on Clover and leaves the rest blank until confirmed.'],
    ['clover-gap', 'Not on Clover. The Destin, Gulf and Runner salads and the Grilled Tuna sandwich are on the website menu but not on the Clover menu. Still served?'],
    ['speck', 'Croissant sandwich with speck. The website says $9.00, Clover says $9.50. This concept shows the Clover price.'],
    ['form', 'Contact form. The current site says the form is not checked much. This concept routes messages to an inbox here; production needs a tested email delivery service.']
  ];
  var ICON = {
    counter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 4h14v16H5zM9 9h6M9 13h6"/></svg>',
    specials: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.4 9.300l6-.7z"/></svg>',
    inquiries: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
  };

  var ui = { q: '', cat: 'all', sel: {}, spView: 'list', calMonth: C.nowCT().date.slice(0, 7), inq: null, inqFilter: 'Open', counter: 'home', cq: '', priceItem: '', qr: 'menu', sheet: null, biz: null, content: null, dirty: false };
  var isMobile = function () { return window.matchMedia('(max-width: 860px)').matches; };
  function route() { var r = location.hash.slice(1).split('/')[0]; return TITLES[r] ? r : (isMobile() ? 'counter' : 'overview'); }
  function menuSrc() { return C.draft.get() || C.state; }
  function today() { return C.nowCT().date; }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function catName(src, id) { var c = byId(src.cats, id); return c ? c.name : ''; }
  function num(v) { v = String(v).replace(/[^0-9.]/g, ''); return v === '' ? null : Math.round(parseFloat(v) * 100) / 100; }

  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function sw(act, on, label, extra) { return '<button type="button" class="sw" role="switch" aria-checked="' + (!!on) + '" data-act="' + act + '" ' + (extra || '') + ' aria-label="' + esc(label) + '"></button>'; }
  function opt(v, cur, label) { return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(label == null ? v : label) + '</option>'; }
  function field(label, html, hint) { return '<label class="f"><span>' + label + '</span>' + html + (hint ? '<small>' + hint + '</small>' : '') + '</label>'; }

  /* draft edit (menu and coffee managers) and live edit (counter mode, publishes at once) */
  function editMenu(label, fn) { C.draft.change(label, fn); }
  function live(label, fn) {
    C.update(function (s) { fn(s); }, label);
    var d = C.draft.get(); if (d) { fn(d); C.draft.save(d); }
  }

  /* ---------- chrome ---------- */
  function newCount() { return C.state.inquiries.filter(function (i) { return i.status === 'New'; }).length; }
  function chrome() {
    var r = route(), n = newCount();
    $('#title').textContent = TITLES[r];
    document.title = TITLES[r] + ' | Capriccio Cafe dashboard (demonstration)';
    $('#sideNav').innerHTML = ROUTES.map(function (x) {
      if (!x) return '<div class="sep"></div>';
      return '<a href="#' + x[0] + '"' + (x[0] === r ? ' aria-current="page"' : '') + '>' + x[1] + (x[0] === 'inquiries' && n ? '<span class="count">' + n + '</span>' : '') + '</a>';
    }).join('');
    $('#tabs').innerHTML = [['counter', 'Counter'], ['menu', 'Menu'], ['specials', 'Specials'], ['inquiries', 'Inbox']].map(function (x) {
      return '<a href="#' + x[0] + '"' + (x[0] === r ? ' aria-current="page"' : '') + '>' + ICON[x[0]] + x[1] + (x[0] === 'inquiries' && n ? '<span class="count">' + n + '</span>' : '') + '</a>';
    }).join('') + '<a href="#" data-act="side">' + ICON.more + 'More</a>';
    var d = C.draft.get(), bar = $('#pubbar');
    bar.hidden = !(d && d.changes.length);
    if (d && d.changes.length) bar.innerHTML = '<span><b>' + d.changes.length + ' unpublished menu ' + (d.changes.length === 1 ? 'change' : 'changes') + '.</b> Customers still see the published menu.</span><span class="sp"></span>' +
      '<a class="btn btn--light btn--sm" href="menu.html?preview=draft" target="_blank" rel="noopener">Preview on the site</a><button class="btn btn--light btn--sm" data-act="discard">Discard</button><button class="btn btn--white btn--sm" data-act="publish">Publish changes</button>';
  }

  /* ---------- overview ---------- */
  function vOverview() {
    var s = C.state, act = C.activeSpecials(s), up = s.specials.filter(function (x) { return C.specialState(x) === 'upcoming'; });
    var out = s.items.filter(function (i) { return !i.available; }), st = C.openStatus(s), conf = s.confirm || {};
    return '<div class="stats">' +
      '<a class="stat" href="#menu"><b>' + s.items.filter(function (i) { return i.available; }).length + '</b><span>Active menu items</span></a>' +
      '<a class="stat" href="#specials"><b>' + act.length + '</b><span>Specials on today</span></a>' +
      '<a class="stat' + (out.length ? ' alert' : '') + '" href="#counter" data-act="counter" data-to="soldout"><b>' + out.length + '</b><span>Sold out right now</span></a>' +
      '<a class="stat" href="#specials"><b>' + up.length + '</b><span>Upcoming promotions</span></a>' +
      '<a class="stat' + (newCount() ? ' alert' : '') + '" href="#inquiries"><b>' + newCount() + '</b><span>New inquiries (samples)</span></a></div>' +
      '<div class="grid g2"><div>' +
      '<div class="panel"><h2>Today</h2><p><span class="badge ' + (st.open ? 'ok' : 'warn') + '">' + (st.open ? 'Open' : 'Closed') + '</span> &nbsp;' + esc(st.text) + '</p>' +
      '<ul class="list">' + C.hoursRows(s).map(function (r) { return '<li><span>' + esc(r.days) + '</span><b>' + esc(r.hours) + '</b></li>'; }).join('') + '</ul>' +
      '<p class="muted" style="margin:10px 0 0">' + esc(C.kitchenSentence(s)) + ' &nbsp;<a href="#business">Change hours</a></p></div>' +
      '<div class="panel"><h2>Quick actions</h2><div class="qa">' +
      '<button class="btn" data-act="counter" data-to="soldout">Mark an item sold out</button><button class="btn" data-act="sp-new">Add a special</button>' +
      '<button class="btn" data-act="counter" data-to="price">Change a price</button><button class="btn" data-act="counter" data-to="announce">Post an announcement</button>' +
      '<button class="btn" data-act="counter" data-to="hours">Change today’s hours</button><a class="btn" href="#qr">Print a table sign</a></div></div>' +
      '<div class="panel"><h2>On the board today</h2>' + (act.length ? '<ul class="list">' + act.map(function (x) { return '<li><span>' + esc(x.name) + ' <span class="muted">' + esc(x.kind) + '</span></span><span>' + (x.soldOut ? '<span class="badge bad">Sold out</span>' : C.price(x.price)) + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">No specials are running today.</p>') + '</div>' +
      '</div><div>' +
      '<div class="panel"><h2>Needs owner confirmation</h2><p class="hint">Found while reviewing the current website and Clover page. Tick each one once it is settled.</p><ul class="list confirm">' +
      CONFIRM.map(function (c) { return '<li class="' + (conf[c[0]] ? 'done' : '') + '"><input type="checkbox" id="cf-' + c[0] + '" data-ch="confirm" data-k="' + c[0] + '"' + (conf[c[0]] ? ' checked' : '') + '><label for="cf-' + c[0] + '"><span>' + esc(c[1]) + '</span></label></li>'; }).join('') + '</ul></div>' +
      '<div class="panel"><h2>Recent website updates</h2><ul class="list">' + s.log.slice(0, 8).map(function (l) { return '<li><span>' + esc(l.text) + '</span><time>' + new Date(l.t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '</time></li>'; }).join('') + '</ul></div>' +
      '</div></div>';
  }

  /* ---------- menu + coffee managers ---------- */
  function vMenu(group) {
    var src = menuSrc(), pub = {}, selN = Object.keys(ui.sel).length, q = ui.q.toLowerCase();
    C.state.items.forEach(function (i) { pub[i.id] = JSON.stringify(i); });
    var cats = src.cats.filter(function (c) { return (!group || c.group === group) && (ui.cat === 'all' || c.id === ui.cat); });
    var html = '<div class="tools"><input class="in" type="search" placeholder="Search items" value="' + esc(ui.q) + '" data-in="q" aria-label="Search items">' +
      '<select class="in" data-ch="cat" aria-label="Category" style="flex:0 1 210px">' + opt('all', ui.cat, group ? 'All drink sections' : 'All sections') + src.cats.filter(function (c) { return !group || c.group === group; }).map(function (c) { return opt(c.id, ui.cat, c.name); }).join('') + '</select>' +
      '<button class="btn btn--pri" data-act="item-new">Add ' + (group ? 'a drink' : 'an item') + '</button>' + (group ? '' : '<button class="btn" data-act="cats">Sections</button>') + '</div>';
    if (selN) html += '<div class="bulk" role="region" aria-label="Bulk edit"><b>' + selN + ' selected</b>' +
      '<button class="btn btn--sm" data-act="bulk" data-do="out">Mark sold out</button><button class="btn btn--sm" data-act="bulk" data-do="in">Mark available</button>' +
      '<button class="btn btn--sm" data-act="bulk" data-do="feat">Feature</button><button class="btn btn--sm" data-act="bulk" data-do="unfeat">Unfeature</button>' +
      '<span style="margin-left:6px">Price</span><select class="in" id="bulkOp" aria-label="Price change type">' + opt('+$', '', 'Raise by $') + opt('-$', '', 'Lower by $') + opt('+%', '', 'Raise by %') + opt('-%', '', 'Lower by %') + '</select>' +
      '<input class="in" id="bulkAmt" inputmode="decimal" placeholder="0.50" aria-label="Amount"><button class="btn btn--sm" data-act="bulk" data-do="price">Apply</button>' +
      '<button class="btn btn--ghost btn--sm" data-act="sel-clear">Clear</button></div>';
    var any = false;
    cats.forEach(function (c) {
      var its = C.itemsIn(src, c.id).filter(function (i) { return !q || (i.name + ' ' + i.desc).toLowerCase().indexOf(q) >= 0; });
      if (!its.length && q) return;
      any = true;
      html += '<div class="cathead"><h2>' + esc(c.name) + '</h2><span class="muted">' + its.length + ' ' + (its.length === 1 ? 'item' : 'items') + '</span></div>' +
        (its.length ? its.map(function (i, n) {
          var changed = pub[i.id] !== JSON.stringify(i);
          return '<div class="mrow' + (i.available ? '' : ' off') + (changed ? ' changed' : '') + '">' +
            '<input type="checkbox" data-ch="sel" data-id="' + esc(i.id) + '"' + (ui.sel[i.id] ? ' checked' : '') + ' aria-label="Select ' + esc(i.name) + '">' +
            '<div class="ord"><button data-act="move" data-id="' + esc(i.id) + '" data-d="-1" aria-label="Move ' + esc(i.name) + ' up"' + (n === 0 ? ' disabled' : '') + '>▲</button><button data-act="move" data-id="' + esc(i.id) + '" data-d="1" aria-label="Move ' + esc(i.name) + ' down"' + (n === its.length - 1 ? ' disabled' : '') + '>▼</button></div>' +
            (i.photo ? '<img class="thumb" src="' + esc(i.photo) + '" alt="">' : '<span class="thumb">No photo</span>') +
            '<div style="min-width:0"><div class="nm">' + esc(i.name) + (i.seasonal ? ' <span class="badge info">Seasonal</span>' : '') + (i.price == null ? ' <span class="badge warn">No price</span>' : '') + (changed ? ' <span class="badge info">Unpublished</span>' : '') + '</div><div class="ds">' + esc(i.desc || (i.clover ? '' : 'No Clover item link')) + '</div></div>' +
            '<div class="price"><input inputmode="decimal" value="' + (i.price == null ? '' : Number(i.price).toFixed(2)) + '" data-ch="price" data-id="' + esc(i.id) + '" aria-label="Price of ' + esc(i.name) + '"></div>' +
            sw('avail', i.available, i.name + ' available', 'data-id="' + esc(i.id) + '"') +
            '<button class="star" data-act="feat" data-id="' + esc(i.id) + '" aria-pressed="' + (!!i.featured) + '" aria-label="Feature ' + esc(i.name) + '">' + (i.featured ? '★' : '☆') + '</button>' +
            '<button class="btn btn--sm editbtn" data-act="item-edit" data-id="' + esc(i.id) + '">Edit</button></div>';
        }).join('') : '<p class="empty">Nothing in this section yet.</p>');
    });
    if (!any) html += '<p class="empty">No items match “' + esc(ui.q) + '”.</p>';
    if (group) html += '<div class="panel" style="margin-top:24px"><h2>Flavors</h2><p class="hint">Shown on the coffee page. Separate with commas. Saving publishes right away.</p>' +
      field('Available flavors', '<textarea id="flReg">' + esc(C.state.flavors.regular) + '</textarea>') + field('Sugar free flavors', '<textarea id="flSf">' + esc(C.state.flavors.sugarFree) + '</textarea>') +
      '<button class="btn" data-act="flavors">Save flavors</button></div>';
    return html + '<p class="muted" style="margin-top:16px">Switch = available today. Star = house favorite. Price and switch changes join the draft; nothing reaches customers until you publish.</p>';
  }

  function itemSheet(id) {
    var src = menuSrc(), isNew = !id, r = route();
    var it = id ? C.clone(byId(src.items, id)) : { id: '', cat: ui.cat !== 'all' ? ui.cat : (r === 'coffee' ? 'espresso' : src.cats[0].id), name: '', desc: '', price: null, photo: '', featured: false, available: true, seasonal: false, dietary: [], clover: '', sizes: [] };
    it.sizes = it.sizes || [];
    ui.sheet = { type: 'item', it: it, isNew: isNew };
    drawItemSheet();
  }
  function pvItem(it) {
    return '<div class="pv' + (it.available ? '' : ' out') + '" id="pv"><small>How customers will see it</small><div class="l"><span class="n">' + esc(it.name || 'Item name') + '</span>' +
      (it.featured ? '<span class="t">House favorite</span>' : '') + (it.seasonal ? '<span class="t">Seasonal</span>' : '') + (it.available ? '' : '<span class="badge">Sold out today</span>') +
      '<span class="d"></span><span class="p">' + C.price(it.price) + '</span></div>' + (it.desc ? '<div class="s">' + esc(it.desc) + '</div>' : '') + '</div>';
  }
  function photoPicker(cur) {
    return '<div class="f"><span>Photograph</span><div class="photos">' + '<button type="button" class="none" data-act="photo" data-v="" aria-pressed="' + (!cur) + '">None</button>' +
      PHOTOS.concat(cur && PHOTOS.indexOf(cur) < 0 ? [cur] : []).map(function (p) { return '<button type="button" data-act="photo" data-v="' + esc(p) + '" aria-pressed="' + (p === cur) + '"><img src="' + esc(p) + '" alt="Use this photo"></button>'; }).join('') +
      '</div><small>Or upload a new one: <input type="file" accept="image/*" data-ch="upload"> In this demo, uploads stay in this browser.</small></div>';
  }
  function drawItemSheet() {
    var sh = ui.sheet, it = sh.it, src = menuSrc();
    sheet('<div class="sheet-head"><h2 id="sheetTitle">' + (sh.isNew ? 'Add an item' : 'Edit item') + '</h2><button class="x" data-act="sheet-close" aria-label="Close">×</button></div><div class="sheet-body">' + pvItem(it) +
      field('Name', '<input type="text" data-s="name" value="' + esc(it.name) + '">') +
      field('Description', '<textarea data-s="desc">' + esc(it.desc) + '</textarea>') +
      '<div class="grid g2" style="gap:12px">' + field('Section', '<select data-s="cat">' + src.cats.map(function (c) { return opt(c.id, it.cat, c.name); }).join('') + '</select>') +
      field('Price', '<input type="text" inputmode="decimal" data-s="price" value="' + (it.price == null ? '' : Number(it.price).toFixed(2)) + '" placeholder="Leave blank if not set">') + '</div>' +
      '<div class="swrow"><span>Available today<small>Off shows “Sold out today” on the menu</small></span>' + sw('s-toggle', it.available, 'Available today', 'data-k="available"') + '</div>' +
      '<div class="swrow"><span>House favorite<small>Marked on the menu and listed on the order page</small></span>' + sw('s-toggle', it.featured, 'House favorite', 'data-k="featured"') + '</div>' +
      '<div class="swrow" style="margin-bottom:14px"><span>Seasonal<small>Adds a “Seasonal” mark</small></span>' + sw('s-toggle', it.seasonal, 'Seasonal', 'data-k="seasonal"') + '</div>' +
      photoPicker(it.photo) +
      '<div class="f sizes"><span>Sizes (optional)</span>' + it.sizes.map(function (z, n) { return '<div class="srow"><input class="in" data-size="label" data-n="' + n + '" value="' + esc(z.label) + '" placeholder="Size name" aria-label="Size name"><input class="in" inputmode="decimal" data-size="price" data-n="' + n + '" value="' + (z.price == null ? '' : z.price) + '" placeholder="Price" aria-label="Size price"><button type="button" class="x" data-act="size-del" data-n="' + n + '" aria-label="Remove size">×</button></div>'; }).join('') +
      '<button type="button" class="btn btn--sm" data-act="size-add">Add a size</button></div>' +
      field('Dietary information', '<input type="text" data-s="dietary" value="' + esc((it.dietary || []).join(', ')) + '" placeholder="For example: vegetarian">', 'Only add what the kitchen has confirmed. Shown in the item details.') +
      field('Clover item link', '<input type="text" data-s="clover" value="' + esc(it.clover) + '" placeholder="/menu/item-name-ID">', 'Opens this exact item on Clover. Leave blank to send customers to the main ordering page.') +
      '</div><div class="sheet-foot"><button class="btn btn--pri" data-act="item-save">Save to draft</button><button class="btn" data-act="sheet-close">Cancel</button>' + (sh.isNew ? '' : '<span style="flex:1"></span><button class="btn btn--danger" data-act="item-del">Delete</button>') + '</div>');
  }
  function catsSheet() {
    var src = menuSrc();
    ui.sheet = { type: 'cats' };
    sheet('<div class="sheet-head"><h2 id="sheetTitle">Menu sections</h2><button class="x" data-act="sheet-close" aria-label="Close">×</button></div><div class="sheet-body"><p class="muted">Rename, reorder or add sections. The website, the print menu and the in-store display follow this order.</p>' +
      src.cats.map(function (c, n) {
        var count = C.itemsIn(src, c.id).length;
        return '<div class="panel" style="padding:12px 14px;margin-bottom:10px"><div class="row"><div class="ord"><button data-act="cat-move" data-id="' + esc(c.id) + '" data-d="-1" aria-label="Move ' + esc(c.name) + ' up"' + (n === 0 ? ' disabled' : '') + '>▲</button><button data-act="cat-move" data-id="' + esc(c.id) + '" data-d="1" aria-label="Move ' + esc(c.name) + ' down"' + (n === src.cats.length - 1 ? ' disabled' : '') + '>▼</button></div>' +
          '<input class="in grow" value="' + esc(c.name) + '" data-ch="cat-name" data-id="' + esc(c.id) + '" aria-label="Section name"><span class="muted">' + count + ' items</span>' + (count ? '' : '<button class="btn btn--sm btn--danger" data-act="cat-del" data-id="' + esc(c.id) + '">Delete</button>') + '</div>' +
          '<input class="in" style="margin-top:8px" value="' + esc(c.note) + '" data-ch="cat-note" data-id="' + esc(c.id) + '" placeholder="Note shown under the section heading (optional)" aria-label="Section note"></div>';
      }).join('') +
      '<div class="row" style="margin-top:14px"><input class="in grow" id="newCat" placeholder="New section name" aria-label="New section name"><select class="in" id="newCatGroup" style="width:150px" aria-label="Section type">' + opt('food', '', 'Food') + opt('drinks', '', 'Drinks') + opt('retail', '', 'To take home') + '</select><button class="btn" data-act="cat-add">Add section</button></div>' +
      '</div><div class="sheet-foot"><button class="btn btn--pri" data-act="sheet-close">Done</button></div>');
  }

  /* ---------- specials ---------- */
  function spRow(x) {
    var st = C.specialState(x);
    return '<div class="sprow' + (st === 'expired' ? ' exp' : '') + '">' + (x.photo ? '<img src="' + esc(x.photo) + '" alt="">' : '<span class="ph">chalk</span>') +
      '<div style="min-width:0"><div class="nm">' + esc(x.name) + ' <span class="muted">' + C.price(x.price) + '</span> ' + (x.demo ? '<span class="badge">Sample</span> ' : '') + (x.soldOut ? '<span class="badge bad">Sold out</span> ' : '') + (x.home && st !== 'expired' ? '<span class="badge info">On homepage</span>' : '') + '</div>' +
      '<div class="muted">' + esc(x.kind) + ' &nbsp; ' + C.fmtDate(x.start) + ' to ' + C.fmtDate(x.end) + (st === 'expired' ? ' &nbsp; Ended, hidden from the website automatically' : '') + '</div></div>' +
      '<div class="row">' + (st === 'active' ? '<span class="muted">Sold out</span>' + sw('sp-sold', x.soldOut, x.name + ' sold out', 'data-id="' + esc(x.id) + '"') : '') +
      '<button class="btn btn--sm" data-act="sp-edit" data-id="' + esc(x.id) + '">Edit</button><button class="btn btn--sm" data-act="sp-dup" data-id="' + esc(x.id) + '">Duplicate</button></div></div>';
  }
  function vSpecials() {
    var s = C.state, g = { active: [], upcoming: [], expired: [] };
    s.specials.forEach(function (x) { g[C.specialState(x)].push(x); });
    var html = '<div class="tools"><button class="btn btn--pri" data-act="sp-new">New special</button><div class="seg" role="group" aria-label="View"><button data-act="sp-view" data-v="list" aria-pressed="' + (ui.spView === 'list') + '">List</button><button data-act="sp-view" data-v="cal" aria-pressed="' + (ui.spView === 'cal') + '">Calendar</button></div>' +
      '<a class="btn btn--ghost" href="specials.html" target="_blank" rel="noopener">View the specials page</a></div>';
    if (ui.spView === 'cal') return html + calendar();
    function sec(t, list, empty) { return '<div class="cathead"><h2>' + t + '</h2><span class="muted">' + list.length + '</span></div>' + (list.length ? list.map(spRow).join('') : '<p class="empty">' + empty + '</p>'); }
    return html + sec('On the board today', g.active, 'Nothing is running today. Add a special and it appears on the homepage, the specials page and the in-store display.') +
      sec('Scheduled', g.upcoming.sort(function (a, b) { return a.start < b.start ? -1 : 1; }), 'Nothing scheduled.') + sec('Ended', g.expired, 'No past specials yet.');
  }
  function calendar() {
    var s = C.state, ym = ui.calMonth, first = ym + '-01', startDow = C.dayOf(first), t = today();
    var d0 = C.addDays(first, -startDow), cells = '', label = C.fmtDate(first, { month: 'long', year: 'numeric', day: undefined });
    for (var i = 0; i < 42; i++) {
      var d = C.addDays(d0, i);
      if (i >= 35 && d.slice(0, 7) !== ym) break;
      var evs = s.specials.filter(function (x) { return x.start <= d && d <= x.end; }).map(function (x) { return '<button class="ev' + (x.soldOut ? ' so' : (x.start > t ? ' up' : '')) + '" data-act="sp-edit" data-id="' + esc(x.id) + '" title="' + esc(x.name) + '">' + esc(x.name) + '</button>'; }).join('') +
        (s.biz.holidays || []).filter(function (h) { return h.date === d; }).map(function (h) { return '<span class="ev hol">' + esc(h.label || 'Holiday hours') + '</span>'; }).join('') +
        (s.biz.hours[C.dayOf(d)].closed ? '<span class="muted">Closed</span>' : '');
      cells += '<div class="day' + (d.slice(0, 7) !== ym ? ' out' : '') + (d === t ? ' today' : '') + '"><span class="num">' + (+d.slice(8)) + '</span>' + evs + '</div>';
    }
    return '<div class="row" style="margin-bottom:10px"><button class="btn btn--sm" data-act="cal" data-d="-1" aria-label="Previous month">Earlier</button><h2 style="min-width:170px;text-align:center" aria-live="polite">' + esc(label) + '</h2><button class="btn btn--sm" data-act="cal" data-d="1" aria-label="Next month">Later</button></div>' +
      '<div class="cal">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (x) { return '<div class="dow">' + x + '</div>'; }).join('') + cells + '</div>' +
      '<p class="muted" style="margin-top:10px">Dark bars are running, blue are scheduled, red are holiday hours. Choose a bar to edit it.</p>';
  }
  function spSheet(id, copyFrom) {
    var s = C.state, t = today();
    var x = id ? C.clone(byId(s.specials, id)) : (copyFrom ? Object.assign(C.clone(copyFrom), { id: '', start: t, end: C.addDays(t, Math.max(0, Math.round((new Date(copyFrom.end) - new Date(copyFrom.start)) / 864e5))), soldOut: false, demo: false }) :
      { id: '', name: '', kind: KINDS[0], price: null, desc: '', photo: '', start: t, end: t, soldOut: false, home: true, clover: '' });
    ui.sheet = { type: 'sp', x: x, isNew: !id };
    drawSpSheet();
  }
  function drawSpSheet() {
    var sh = ui.sheet, x = sh.x, s = C.state;
    sheet('<div class="sheet-head"><h2 id="sheetTitle">' + (sh.isNew ? 'New special' : 'Edit special') + '</h2><button class="x" data-act="sheet-close" aria-label="Close">×</button></div><div class="sheet-body">' +
      field('Start from a menu item (optional)', '<select data-ch="sp-from"><option value="">Choose an item to fill in the details</option>' + s.cats.map(function (c) { return '<optgroup label="' + esc(c.name) + '">' + C.itemsIn(s, c.id).map(function (i) { return opt(i.id, '', i.name + (i.price != null ? '  ' + C.price(i.price) : '')); }).join('') + '</optgroup>'; }).join('') + '</select>') +
      field('Name', '<input type="text" data-s="name" value="' + esc(x.name) + '">') +
      '<div class="grid g2" style="gap:12px">' + field('Type', '<select data-s="kind">' + KINDS.concat(KINDS.indexOf(x.kind) < 0 && x.kind ? [x.kind] : []).map(function (k) { return opt(k, x.kind); }).join('') + '</select>') +
      field('Price', '<input type="text" inputmode="decimal" data-s="price" value="' + (x.price == null ? '' : Number(x.price).toFixed(2)) + '">') + '</div>' +
      field('Description', '<textarea data-s="desc">' + esc(x.desc) + '</textarea>') +
      '<div class="grid g2" style="gap:12px">' + field('Starts', '<input type="date" data-s="start" value="' + esc(x.start) + '">') + field('Ends', '<input type="date" data-s="end" value="' + esc(x.end) + '">', 'Comes off the website by itself after this day.') + '</div>' +
      '<div class="swrow"><span>Show on the homepage</span>' + sw('s-toggle', x.home, 'Show on the homepage', 'data-k="home"') + '</div>' +
      '<div class="swrow" style="margin-bottom:14px"><span>Sold out</span>' + sw('s-toggle', x.soldOut, 'Sold out', 'data-k="soldOut"') + '</div>' +
      photoPicker(x.photo) +
      field('Clover item link (optional)', '<input type="text" data-s="clover" value="' + esc(x.clover) + '" placeholder="/menu/item-name-ID">') +
      '</div><div class="sheet-foot"><button class="btn btn--pri" data-act="sp-save">' + (sh.isNew ? 'Publish special' : 'Save and publish') + '</button><button class="btn" data-act="sheet-close">Cancel</button>' + (sh.isNew ? '' : '<span style="flex:1"></span><button class="btn btn--danger" data-act="sp-del">Delete</button>') + '</div>');
  }

  /* ---------- business info ---------- */
  function vBusiness() {
    if (!ui.biz) ui.biz = C.clone(C.state.biz);
    var b = ui.biz;
    function t(k, type) { return '<input type="' + (type || 'text') + '" data-biz="' + k + '" value="' + esc(k.split('.').reduce(function (o, p) { return o[p]; }, b) || '') + '">'; }
    return '<div class="grid g2"><div>' +
      '<div class="panel"><h2>Address and contact</h2><p class="hint">One place to change it. Every page, the print menu and the in-store display update together.</p>' +
      field('Street address', t('address')) + '<div class="grid g3" style="gap:12px">' + field('City', t('city')) + field('State', t('region')) + field('ZIP', t('zip')) + '</div>' +
      '<div class="grid g2" style="gap:12px">' + field('Phone', t('phone', 'tel')) + field('Email', t('email', 'email')) + '</div>' +
      field('Map location', t('mapQuery'), 'What the map and the directions button search for.') + '</div>' +
      '<div class="panel"><h2>Social profiles</h2>' + field('Facebook', t('social.facebook', 'url')) + field('Tripadvisor', t('social.tripadvisor', 'url')) + field('Yelp', t('social.yelp', 'url')) + '</div>' +
      '<div class="panel"><h2>Where this appears</h2><ul class="where"><li>Top bar and footer of every page</li><li>Homepage hours and address</li><li>Visit page and map</li><li>Contact page</li><li>Order page pickup details</li><li>Printed menu footer</li><li>In-store display</li><li>Common questions</li></ul></div>' +
      '</div><div>' +
      '<div class="panel"><h2>Weekly hours</h2>' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
        var h = b.hours[d];
        return '<div class="hrs"><b>' + C.DAYS[d] + '</b>' + sw('biz-day', !h.closed, C.DAYS[d] + ' open', 'data-d="' + d + '"') + (h.closed ? '<span class="closedtxt">Closed</span>' :
          '<input type="time" value="' + esc(h.open) + '" data-hr="open" data-d="' + d + '" aria-label="' + C.DAYS[d] + ' opens"><input type="time" value="' + esc(h.close) + '" data-hr="close" data-d="' + d + '" aria-label="' + C.DAYS[d] + ' closes">') + '</div>';
      }).join('') + '<div style="margin-top:14px;max-width:240px">' + field('Kitchen closes at', '<input type="time" data-biz="kitchenClose" value="' + esc(b.kitchenClose) + '">') + '</div></div>' +
      '<div class="panel"><h2>Holiday hours</h2><p class="hint">For single days. They show on the Visit page and override the weekly hours on that date.</p>' +
      (b.holidays.length ? b.holidays.map(function (h, n) {
        return '<div class="row" style="margin-bottom:8px"><input class="in" type="date" value="' + esc(h.date) + '" data-hol="date" data-n="' + n + '" style="width:160px" aria-label="Date"><input class="in grow" value="' + esc(h.label) + '" data-hol="label" data-n="' + n + '" placeholder="Label, for example Christmas Eve" aria-label="Label">' +
          '<select class="in" data-hol="closed" data-n="' + n + '" style="width:130px" aria-label="Open or closed">' + opt('1', h.closed ? '1' : '0', 'Closed') + opt('0', h.closed ? '1' : '0', 'Open') + '</select>' +
          (h.closed ? '' : '<input class="in" type="time" value="' + esc(h.open) + '" data-hol="open" data-n="' + n + '" style="width:120px" aria-label="Opens"><input class="in" type="time" value="' + esc(h.close) + '" data-hol="close" data-n="' + n + '" style="width:120px" aria-label="Closes">') +
          '<button class="x" data-act="hol-del" data-n="' + n + '" aria-label="Remove">×</button></div>';
      }).join('') : '<p class="muted">No holiday hours set.</p>') + '<button class="btn btn--sm" data-act="hol-add">Add a date</button></div>' +
      '<div class="panel"><h2>Temporary closure</h2><div class="swrow"><span>Closed for now<small>Shows a red notice on every page and marks the café closed</small></span>' + sw('biz-flag', b.closure.on, 'Closed for now', 'data-k="closure"') + '</div>' +
      (b.closure.on ? '<div style="margin-top:12px">' + field('Message', t('closure.message')) + field('Through (last closed day)', t('closure.until', 'date')) + '</div>' : '') + '</div>' +
      '<div class="panel"><h2>Announcement</h2><div class="swrow"><span>Show an announcement<small>A notice across the top of every page</small></span>' + sw('biz-flag', b.announcement.on, 'Show an announcement', 'data-k="announcement"') + '</div>' +
      (b.announcement.on ? '<div style="margin-top:12px">' + field('Text', t('announcement.text')) + field('Show through (optional)', t('announcement.until', 'date')) + '</div>' : '') + '</div>' +
      '</div></div><div class="row savebar"><button class="btn btn--pri" data-act="biz-save">Save and publish</button><button class="btn" data-act="biz-revert">Undo my changes</button><span class="muted">' + (ui.dirty ? 'You have changes that are not published yet.' : 'Everything is published.') + '</span></div>';
  }

  /* ---------- inquiries ---------- */
  function vInquiries() {
    var s = C.state, list = s.inquiries.filter(function (i) { return ui.inqFilter === 'All' ? true : ui.inqFilter === 'Open' ? i.status !== 'Archived' && i.status !== 'Completed' : i.status === ui.inqFilter; });
    var cur = byId(s.inquiries, ui.inq) || (isMobile() ? null : list[0]);
    return '<div class="tools"><select class="in" data-ch="inq-filter" aria-label="Show" style="flex:0 1 200px">' + ['Open', 'All'].concat(STATUSES).map(function (x) { return opt(x, ui.inqFilter, x === 'Open' ? 'Open inquiries' : x === 'All' ? 'All inquiries' : x); }).join('') + '</select>' +
      '<span class="muted">Sample records and messages from the preview contact form. Nothing is emailed from this demonstration.</span></div>' +
      '<div class="inq"><div class="inq-list">' + (list.length ? list.map(function (i) {
        return '<button data-act="inq" data-id="' + esc(i.id) + '" aria-current="' + (cur && cur.id === i.id) + '"><span class="who"><span>' + esc(i.name) + '</span><span class="badge ' + (i.status === 'New' ? 'bad' : i.status === 'Reviewing' ? 'warn' : 'ok') + '">' + esc(i.status) + '</span></span><span class="muted">' + esc(i.category) + ' &nbsp; ' + C.fmtDate(i.date) + '</span><span class="msg">' + esc(i.message) + '</span></button>';
      }).join('') : '<p class="empty">No inquiries here.</p>') + '</div>' +
      '<div id="inqDetail">' + (cur ? '<div class="panel"><div class="row" style="justify-content:space-between"><h2>' + esc(cur.name) + '</h2><span class="badge">' + (cur.fromForm ? 'From the preview form' : 'Sample record') + '</span></div>' +
        '<p class="muted" style="margin-top:6px">' + esc(cur.contact) + ' &nbsp; ' + esc(cur.category) + ' &nbsp; Received ' + C.fmtDate(cur.date, { weekday: 'short' }) + '</p><div class="quote">' + esc(cur.message) + '</div>' +
        field('Follow-up status', '<select data-ch="inq-status" data-id="' + esc(cur.id) + '">' + STATUSES.map(function (x) { return opt(x, cur.status); }).join('') + '</select>') +
        field('Internal notes', '<textarea data-ch="inq-notes" data-id="' + esc(cur.id) + '" placeholder="Only staff see this">' + esc(cur.notes) + '</textarea>', 'Saved when you leave the box.') +
        '<p class="muted">Replies are not sent from this preview. In production, a reply button would open your email with the customer’s address filled in.</p></div>' : '<p class="empty">Choose an inquiry to read it.</p>') + '</div></div>';
  }

  /* ---------- website content ---------- */
  function vContent() {
    if (!ui.content) ui.content = C.clone(C.state.content);
    var c = ui.content;
    function t(k) { return '<input type="text" data-con="' + k + '" value="' + esc(c[k]) + '">'; }
    function ta(k, paras) { return '<textarea data-con="' + k + '"' + (paras ? ' data-paras="1" style="min-height:170px"' : '') + '>' + esc(paras ? c[k].join('\n\n') : c[k]) + '</textarea>'; }
    return '<div class="grid g2"><div>' +
      '<div class="panel"><h2>Homepage</h2>' + field('Headline', t('heroHeadline')) + field('Introduction', ta('heroSub')) +
      '<div class="f"><span>Main photograph</span><div class="photos">' + ['img/crepe-mocha.webp', 'img/crepe-nutella.webp', 'img/croissant.webp', 'img/storefront-wide.webp'].concat(c.heroPhoto.indexOf('data:') === 0 ? [c.heroPhoto] : []).map(function (p) { return '<button type="button" data-act="hero-photo" data-v="' + esc(p) + '" aria-pressed="' + (p === c.heroPhoto) + '"><img src="' + esc(p) + '" alt="Use this photo"></button>'; }).join('') + '</div><small>Upload: <input type="file" accept="image/*" data-ch="hero-upload"></small></div></div>' +
      '<div class="panel"><h2>Business story</h2>' + field('Story headline', t('storyTitle')) + field('Story', ta('story', true), 'Leave a blank line between paragraphs.') + '</div>' +
      '<div class="panel"><h2>Owner</h2>' + field('Owner name', t('ownerName')) + field('Owner biography', ta('ownerBio', true), 'Leave a blank line between paragraphs.') + '</div>' +
      '</div><div>' +
      '<div class="panel"><h2>Coffee page</h2>' + field('Coffee introduction', ta('coffeeIntro')) + field('Coffee promise', ta('coffeePromise')) + '</div>' +
      '<div class="panel"><h2>Common questions</h2><p class="hint">Shown on the Contact page. Hours in answers fill in from Business info.</p>' + c.faqs.map(function (f, n) {
        return '<div class="panel" style="padding:12px;margin-bottom:10px;background:#fbf6ea"><div class="row"><input class="in grow" value="' + esc(f.q) + '" data-faq="q" data-n="' + n + '" aria-label="Question"><button class="x" data-act="faq-del" data-n="' + n + '" aria-label="Remove question">×</button></div><textarea class="in" style="margin-top:8px;min-height:70px" data-faq="a" data-n="' + n + '" aria-label="Answer">' + esc(f.a) + '</textarea></div>';
      }).join('') + '<button class="btn btn--sm" data-act="faq-add">Add a question</button></div>' +
      '<div class="panel"><h2>Photo gallery</h2><p class="hint">Shown on the Our Story page. Choose a photo to add or remove it.</p><div class="photos">' + ['img/crepe-nutella.webp', 'img/croissant.webp', 'img/crepe-mocha.webp', 'img/storefront-wide.webp', 'img/storefront.webp'].concat(c.gallery.filter(function (p) { return p.indexOf('data:') === 0; })).map(function (p) { return '<button type="button" data-act="gal" data-v="' + esc(p) + '" aria-pressed="' + (c.gallery.indexOf(p) >= 0) + '"><img src="' + esc(p) + '" alt="' + (c.gallery.indexOf(p) >= 0 ? 'In the gallery' : 'Not in the gallery') + '"></button>'; }).join('') + '</div><small class="muted">Upload: <input type="file" accept="image/*" data-ch="gal-upload"></small></div>' +
      '<div class="panel"><h2>Also managed elsewhere</h2><ul class="list"><li><span>Featured menu items and seasonal marks</span><a href="#menu">Menu manager</a></li><li><span>Seasonal promotions</span><a href="#specials">Specials</a></li><li><span>Announcements and contact details</span><a href="#business">Business info</a></li></ul></div>' +
      '</div></div><div class="row savebar"><button class="btn btn--pri" data-act="con-save">Save and publish</button><button class="btn" data-act="con-revert">Undo my changes</button><a class="btn btn--ghost" href="index.html" target="_blank" rel="noopener">View the homepage</a></div>';
  }

  /* ---------- QR ---------- */
  function qrUrl(q) { return q.clover ? C.cloverUrl(C.state) : C.PREVIEW_BASE + q.path; }
  function qrSvg(url) { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  function tent(q) {
    return '<div class="tent"><div class="tent-top"><img src="img/logo.png" alt="Capriccio Café Coffee"></div><div class="tent-tiles"></div><h3>' + esc(q.head) + '</h3><p class="hand">' + (q.clover ? 'order on Clover, pick up here' : 'always up to date') + '</p>' + qrSvg(qrUrl(q)) +
      '<p>' + esc(C.addressLine(C.state)) + '</p><p class="demo">Demonstration signage for a website concept by Williams Digital. Not issued by Capriccio Cafe.</p></div>';
  }
  function vQr() {
    var cur = byId(QR, ui.qr);
    return '<p class="muted" style="max-width:60em">Each code points at a page, not at a file. Change the menu or the specials here and the same printed code shows the new version, so signs never need reprinting.</p>' +
      '<div class="grid g2" style="align-items:start"><div class="qrs">' + QR.map(function (q) {
        return '<div class="qr"><h3>' + esc(q.label) + '</h3>' + qrSvg(qrUrl(q)) + '<div class="u">' + esc(qrUrl(q)) + '</div><div class="row" style="justify-content:center"><button class="btn btn--sm' + (q.id === ui.qr ? ' btn--pri' : '') + '" data-act="qr-pick" data-id="' + q.id + '">Table sign</button><button class="btn btn--sm" data-act="qr-dl" data-id="' + q.id + '">Download</button></div></div>';
      }).join('') + '</div><div class="panel"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2>Table sign: ' + esc(cur.label) + '</h2><button class="btn btn--pri" data-act="qr-print">Print this sign</button></div>' + tent(cur) + '</div></div>';
  }

  /* ---------- Clover ---------- */
  function vClover() {
    var s = C.state, p = s.biz.clover.placements, linked = s.items.filter(function (i) { return i.clover; }), un = s.items.filter(function (i) { return !i.clover; });
    function pl(k, label, hint) { return '<div class="swrow"><span>' + label + '<small>' + hint + '</small></span>' + sw('place', p[k] !== false, label, 'data-k="' + k + '"') + '</div>'; }
    function prop(t, d) { return '<div class="prop"><div class="row" style="justify-content:space-between"><h3>' + t + '</h3><span class="badge warn">Not connected</span></div><p>' + d + '</p></div>'; }
    return '<div class="panel" style="border-color:var(--oro);background:var(--warn-bg)"><b>This demonstration is not connected to Clover.</b> It only links to the café’s existing public ordering page. No Clover account, API key, order or payment is touched. The integrations at the bottom are proposals, scoped separately and built only after approval.</div>' +
      '<div class="grid g2"><div><div class="panel"><h2>Public ordering page</h2>' + field('Clover ordering URL', '<input type="url" id="cloverUrl" value="' + esc(s.biz.clover.url) + '">', 'Every “Order online” button on the site goes here.') +
      '<div class="row"><button class="btn" data-act="clover-save">Save and publish</button><a class="btn btn--ghost" href="' + esc(s.biz.clover.url) + '" target="_blank" rel="noopener">Open the Clover page</a></div></div>' +
      '<div class="panel"><h2>Where the order buttons appear</h2>' + pl('header', 'Header button', 'Top right of every page') + pl('hero', 'Homepage hero', 'Next to “Explore our menu”') + pl('menuItems', 'Menu items', '“Order this on Clover” inside each item') + pl('specials', 'Specials board', 'Under each special') + pl('mobileBar', 'Phone bottom bar', 'Fixed “Order online” bar on phones') + '</div></div>' +
      '<div><div class="panel"><h2>Menu links</h2><p><b>' + linked.length + ' of ' + s.items.length + '</b> menu items open their exact item on Clover. The rest open the main ordering page.</p>' +
      '<details><summary style="cursor:pointer;font-weight:600;padding:6px 0">' + un.length + ' items without an item link</summary><ul class="list">' + un.map(function (i) { return '<li><span>' + esc(i.name) + ' <span class="muted">' + esc(catName(s, i.cat)) + '</span></span><button class="btn btn--sm" data-act="item-edit" data-id="' + esc(i.id) + '">Add link</button></li>'; }).join('') + '</ul></details></div></div></div>' +
      '<div class="cathead"><h2>Proposed for production</h2><span class="muted">Optional. Each needs Clover API access approved by the owner.</span></div><div class="grid g3">' +
      prop('Menu synchronization', 'Pull item names, descriptions and sections from the Clover catalog so the menu is entered once.') +
      prop('Price synchronization', 'When a price changes in Clover, the website, print menu and in-store display follow.') +
      prop('Availability synchronization', 'Items marked out of stock in Clover show “Sold out today” on the website.') +
      prop('Automatic sold-out updates', 'Sold-out marks clear themselves when stock returns or the next day begins.') +
      prop('Online ordering analytics', 'See how many visitors go from the menu to Clover, and which items they start from.') +
      prop('Order reporting', 'A simple weekly summary of online orders alongside website visits.') + '</div>';
  }

  /* ---------- counter mode ---------- */
  function vCounter() {
    var s = C.state, st = C.openStatus(s), v = ui.counter, back = '<button class="btn back" data-act="counter" data-to="home">Back</button>', t = today();
    var head = '<div class="nowcard"><b>' + esc(C.fmtDate(t, { weekday: 'long', month: 'long', day: 'numeric' })) + '</b><div>' + esc(st.text) + '</div></div>';
    if (v === 'home') {
      var out = s.items.filter(function (i) { return !i.available; }).length, act = C.activeSpecials(s).length, ann = C.announcement(s);
      return '<div class="counter">' + head + '<div class="tiles">' +
        '<button class="tile" data-act="counter" data-to="soldout">Mark sold out<small>' + (out ? out + ' sold out now' : 'Everything is available') + '</small></button>' +
        '<button class="tile" data-act="counter" data-to="special">Today’s special<small>' + act + ' on the board</small></button>' +
        '<button class="tile" data-act="counter" data-to="price">Change a price<small>Publishes right away</small></button>' +
        '<button class="tile" data-act="counter" data-to="seasonal">Seasonal items<small>Turn seasonal items on or off</small></button>' +
        '<button class="tile" data-act="counter" data-to="hours">Today’s hours<small>Close early or close for the day</small></button>' +
        '<button class="tile" data-act="counter" data-to="announce">Announcement<small>' + (ann ? 'One is showing' : 'None showing') + '</small></button>' +
        '<a class="tile" href="#inquiries" style="text-decoration:none">Inquiries<small>' + newCount() + ' new</small></a>' +
        '<a class="tile" href="display.html" target="_blank" rel="noopener" style="text-decoration:none">In-store display<small>Open on the café screen</small></a></div>' +
        '<p class="muted" style="margin-top:14px">Counter mode publishes each change to the website and the in-store display immediately.</p></div>';
    }
    if (v === 'soldout' || v === 'seasonal') {
      var q = ui.cq.toLowerCase(), list = s.items.filter(function (i) { return (v === 'soldout' || i.seasonal) && (!q || i.name.toLowerCase().indexOf(q) >= 0); });
      if (v === 'soldout') list.sort(function (a, b) { return (a.available === b.available) ? a.order - b.order : (a.available ? 1 : -1); });
      return '<div class="counter">' + back + (v === 'soldout' ? '<input class="in bigin" style="text-align:left;font-size:1.1rem!important;margin-bottom:12px" type="search" placeholder="Find an item" value="' + esc(ui.cq) + '" data-in="cq" aria-label="Find an item">' : '<p class="muted">Items marked Seasonal in the menu manager. Switch one off when it is out of season.</p>') +
        '<div id="clist">' + (list.length ? list.map(function (i) { return '<div class="crow' + (i.available ? '' : ' off') + '"><div><div class="nm">' + esc(i.name) + '</div><div class="muted">' + esc(catName(s, i.cat)) + (i.available ? '' : ' &nbsp; Sold out today') + '</div></div>' + sw('c-avail', i.available, i.name + ' available', 'data-id="' + esc(i.id) + '"') + '</div>'; }).join('') : '<p class="empty">' + (v === 'seasonal' ? 'No items are marked seasonal yet. Mark them in the menu manager.' : 'No items match.') + '</p>') + '</div></div>';
    }
    if (v === 'special') {
      var active = C.activeSpecials(s);
      return '<div class="counter">' + back + '<div class="panel"><h2>Put an item on the board</h2>' +
        field('Menu item', '<select id="csItem"><option value="">Choose an item</option>' + s.cats.map(function (c) { return '<optgroup label="' + esc(c.name) + '">' + C.itemsIn(s, c.id).map(function (i) { return opt(i.id, '', i.name); }).join('') + '</optgroup>'; }).join('') + '</select>') +
        field('Type', '<select id="csKind">' + KINDS.map(function (k) { return opt(k, ''); }).join('') + '</select>') +
        field('Runs', '<select id="csDays">' + opt('0', '0', 'Today only') + opt('2', '', 'Three days') + opt('6', '', 'One week') + '</select>') +
        '<button class="btn btn--pri btn--big" data-act="c-special">Publish special</button></div>' +
        '<h2 style="margin:18px 0 8px">On the board now</h2>' + (active.length ? active.map(function (x) { return '<div class="crow' + (x.soldOut ? ' off' : '') + '"><div><div class="nm">' + esc(x.name) + '</div><div class="muted">' + esc(x.kind) + ' &nbsp; ' + (x.soldOut ? 'Sold out' : 'Available') + '</div></div>' + sw('c-sp-avail', !x.soldOut, x.name + ' available', 'data-id="' + esc(x.id) + '"') + '</div>'; }).join('') : '<p class="empty">Nothing on the board.</p>') + '</div>';
    }
    if (v === 'price') {
      var it = byId(s.items, ui.priceItem);
      return '<div class="counter">' + back + '<div class="panel"><h2>Change a price</h2>' +
        field('Item', '<select data-ch="c-price-item"><option value="">Choose an item</option>' + s.cats.map(function (c) { return '<optgroup label="' + esc(c.name) + '">' + C.itemsIn(s, c.id).map(function (i) { return opt(i.id, ui.priceItem, i.name + (i.price != null ? '  ' + C.price(i.price) : '')); }).join('') + '</optgroup>'; }).join('') + '</select>') +
        (it ? '<p>Current price: <b>' + (C.price(it.price) || 'not set') + '</b></p>' + field('New price', '<input class="bigin" type="text" inputmode="decimal" id="cPrice" placeholder="0.00" value="' + (it.price == null ? '' : Number(it.price).toFixed(2)) + '">') + '<button class="btn btn--pri btn--big" data-act="c-price">Publish new price</button>' : '') + '</div></div>';
    }
    if (v === 'hours') {
      var h = C.hoursFor(s, t), has = (s.biz.holidays || []).some(function (x) { return x.date === t; });
      return '<div class="counter">' + back + '<div class="panel"><h2>Today’s hours</h2><p>' + (h.closed ? '<b>Closed today</b>' + (h.label ? ' (' + esc(h.label) + ')' : '') : 'Open <b>' + C.fmtTime(h.open) + ' to ' + C.fmtTime(h.close) + '</b>' + (h.holiday ? ' (changed for today)' : '')) + '</p>' +
        field('Close early today at', '<input class="bigin" type="time" id="cClose" value="' + esc(h.closed ? '12:00' : h.close) + '">') +
        '<div class="grid" style="gap:10px"><button class="btn btn--pri btn--big" data-act="c-hours" data-do="early">Publish new closing time</button><button class="btn btn--big" data-act="c-hours" data-do="closed">Close for the rest of today</button>' + (has ? '<button class="btn btn--big" data-act="c-hours" data-do="normal">Back to normal hours</button>' : '') + '</div>' +
        '<p class="muted" style="margin-top:12px">This only changes today. Weekly hours are in <a href="#business">Business info</a>.</p></div></div>';
    }
    if (v === 'announce') {
      var a = s.biz.announcement;
      return '<div class="counter">' + back + '<div class="panel"><h2>Announcement</h2><p class="muted">A notice across the top of every page. Keep it to one line.</p>' +
        field('Text', '<textarea id="cAnn" placeholder="For example: The patio is closed this morning.">' + esc(a.text) + '</textarea>') + field('Show through (optional)', '<input type="date" id="cAnnUntil" value="' + esc(a.until) + '">') +
        '<div class="grid" style="gap:10px"><button class="btn btn--pri btn--big" data-act="c-ann" data-do="on">Publish announcement</button>' + (a.on ? '<button class="btn btn--big" data-act="c-ann" data-do="off">Take it down</button>' : '') + '</div></div></div>';
    }
    return '';
  }

  /* ---------- render ---------- */
  function render(keepFocus) {
    var r = route(), view = $('#view'), y = window.scrollY, af = document.activeElement, sel = af && af.dataset && (af.dataset.in ? '[data-in="' + af.dataset.in + '"]' : null);
    chrome();
    view.innerHTML = r === 'overview' ? vOverview() : r === 'menu' ? vMenu(null) : r === 'coffee' ? vMenu('drinks') : r === 'specials' ? vSpecials() : r === 'business' ? vBusiness() : r === 'inquiries' ? vInquiries() : r === 'content' ? vContent() : r === 'qr' ? vQr() : r === 'clover' ? vClover() : vCounter();
    if (keepFocus) { window.scrollTo(0, y); if (sel) { var el = $(sel); if (el) { el.focus(); var n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) {} } } }
  }
  function sheet(html) { var d = $('#sheet'), y = ($('.sheet-body', d) || {}).scrollTop || 0; d.innerHTML = '<div class="sheet-in">' + html + '</div>'; if (!d.open) d.showModal(); else $('.sheet-body', d).scrollTop = y; }
  function closeSheet() { var d = $('#sheet'); if (d.open) d.close(); ui.sheet = null; }
  $('#sheet').addEventListener('click', function (e) { if (e.target === e.currentTarget) closeSheet(); });
  $('#sheet').addEventListener('close', function () { ui.sheet = null; });

  function readImage(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var m = 900, k = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.8));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function setPath(o, path, v) { var a = path.split('.'), last = a.pop(); a.forEach(function (p) { o = o[p]; }); o[last] = v; }

  /* ---------- actions ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var a = el.dataset.act, id = el.dataset.id, s = C.state, sh = ui.sheet;
    if (el.tagName === 'A' && a !== 'counter') e.preventDefault();
    switch (a) {
      case 'side': { var sd = $('#side'), open = !sd.classList.contains('open'); sd.classList.toggle('open', open); $('.top-menu').setAttribute('aria-expanded', open); if (open) { var f = $('#sideNav a'); if (f) f.focus(); } break; }
      case 'reset': if (confirm('Reset the demo? This restores the original menu, specials and business details in this browser.')) { C.reset(); ui.biz = ui.content = null; ui.sel = {}; ui.dirty = false; render(); toast('Demo data reset'); } break;
      case 'publish': { var n = C.draft.publish(); ui.sel = {}; render(true); toast('Published. ' + n + (n === 1 ? ' change is' : ' changes are') + ' live on the menu'); break; }
      case 'discard': if (confirm('Discard all unpublished menu changes?')) { C.draft.discard(); ui.sel = {}; render(true); toast('Draft discarded'); } break;
      case 'counter': ui.counter = el.dataset.to; ui.cq = ''; ui.keep = true; if (route() !== 'counter') location.hash = 'counter'; else render(); window.scrollTo(0, 0); break;

      /* menu manager */
      case 'avail': editMenu((byId(menuSrc().items, id) || {}).name + ': availability', function (d) { var i = byId(d.items, id); i.available = !i.available; }); render(true); break;
      case 'feat': editMenu((byId(menuSrc().items, id) || {}).name + ': house favorite', function (d) { var i = byId(d.items, id); i.featured = !i.featured; }); render(true); break;
      case 'move': editMenu('Item order', function (d) {
        var i = byId(d.items, id), sib = C.itemsIn(d, i.cat), k = sib.indexOf(i) + (+el.dataset.d); if (k < 0 || k >= sib.length) return;
        var o = sib[k].order; sib[k].order = i.order; i.order = o;
      }); render(true); break;
      case 'sel-clear': ui.sel = {}; render(true); break;
      case 'bulk': {
        var ids = Object.keys(ui.sel), what = el.dataset.do, op = ($('#bulkOp') || {}).value, amt = num(($('#bulkAmt') || {}).value || '');
        if (what === 'price' && (amt == null || amt <= 0)) { toast('Enter an amount first'); $('#bulkAmt').focus(); break; }
        editMenu('Bulk edit: ' + ids.length + ' items', function (d) {
          ids.forEach(function (x) {
            var i = byId(d.items, x); if (!i) return;
            if (what === 'out') i.available = false; else if (what === 'in') i.available = true; else if (what === 'feat') i.featured = true; else if (what === 'unfeat') i.featured = false;
            else if (what === 'price' && i.price != null) { var p = op === '+$' ? i.price + amt : op === '-$' ? i.price - amt : op === '+%' ? i.price * (1 + amt / 100) : i.price * (1 - amt / 100); i.price = Math.max(0, Math.round(p * 100) / 100); }
          });
        });
        render(true); toast(ids.length + ' items updated in the draft'); break;
      }
      case 'item-new': itemSheet(null); break;
      case 'item-edit': itemSheet(id); break;
      case 's-toggle': { var o = sh.type === 'item' ? sh.it : sh.x; o[el.dataset.k] = !o[el.dataset.k]; el.setAttribute('aria-checked', o[el.dataset.k]); if (sh.type === 'item') $('#pv').outerHTML = pvItem(sh.it); break; }
      case 'photo': { var ob = sh.type === 'item' ? sh.it : sh.x; ob.photo = el.dataset.v; (sh.type === 'item' ? drawItemSheet : drawSpSheet)(); break; }
      case 'size-add': sh.it.sizes.push({ label: '', price: null }); drawItemSheet(); break;
      case 'size-del': sh.it.sizes.splice(+el.dataset.n, 1); drawItemSheet(); break;
      case 'item-save': {
        var it = sh.it; if (!it.name.trim()) { toast('Give the item a name'); $('[data-s="name"]').focus(); break; }
        it.name = it.name.trim(); it.sizes = it.sizes.filter(function (z) { return z.label.trim(); });
        if (sh.isNew) { it.id = it.cat + '-' + C.slug(it.name) + '-' + Date.now().toString(36).slice(-3); }
        editMenu(it.name + (sh.isNew ? ': added' : ': edited'), function (d) {
          if (sh.isNew) { it.order = d.items.reduce(function (m, x) { return Math.max(m, x.order); }, 0) + 1; d.items.push(it); }
          else { var k = d.items.indexOf(byId(d.items, it.id)); d.items[k] = it; }
        });
        closeSheet(); render(true); toast('Saved to the draft. Publish when you are ready'); break;
      }
      case 'item-del': if (confirm('Delete “' + sh.it.name + '” from the menu?')) { var did = sh.it.id, nm = sh.it.name; editMenu(nm + ': deleted', function (d) { d.items = d.items.filter(function (x) { return x.id !== did; }); }); closeSheet(); render(true); toast('Removed in the draft'); } break;
      case 'cats': catsSheet(); break;
      case 'cat-move': editMenu('Section order', function (d) { var c = byId(d.cats, id), k = d.cats.indexOf(c), j = k + (+el.dataset.d); if (j < 0 || j >= d.cats.length) return; d.cats.splice(k, 1); d.cats.splice(j, 0, c); }); catsSheet(); render(true); break;
      case 'cat-del': editMenu('Section removed', function (d) { d.cats = d.cats.filter(function (c) { return c.id !== id; }); }); catsSheet(); render(true); break;
      case 'cat-add': { var nmC = $('#newCat').value.trim(); if (!nmC) { $('#newCat').focus(); break; } var grp = $('#newCatGroup').value; editMenu(nmC + ': section added', function (d) { d.cats.push({ id: C.slug(nmC) + '-' + Date.now().toString(36).slice(-3), group: grp, name: nmC, note: '', anchor: '' }); }); catsSheet(); render(true); break; }
      case 'flavors': C.update(function (st) { st.flavors.regular = $('#flReg').value.trim(); st.flavors.sugarFree = $('#flSf').value.trim(); }, 'Flavors updated'); toast('Published'); break;
      case 'sheet-close': closeSheet(); break;

      /* specials */
      case 'sp-view': ui.spView = el.dataset.v; render(); break;
      case 'cal': { var p = ui.calMonth.split('-'), dt = new Date(Date.UTC(+p[0], +p[1] - 1 + (+el.dataset.d), 1)); ui.calMonth = dt.toISOString().slice(0, 7); render(true); break; }
      case 'sp-new': if (route() !== 'specials') location.hash = 'specials'; spSheet(null); break;
      case 'sp-edit': spSheet(id); break;
      case 'sp-dup': spSheet(null, byId(s.specials, id)); toast('Copied. Set the new dates, then publish'); break;
      case 'sp-sold': C.update(function (st) { var x = byId(st.specials, id); x.soldOut = !x.soldOut; }, (byId(s.specials, id) || {}).name + (byId(s.specials, id).soldOut ? ': back on' : ': sold out')); render(true); toast('Published'); break;
      case 'sp-save': {
        var x = sh.x; if (!x.name.trim()) { toast('Give the special a name'); $('[data-s="name"]').focus(); break; }
        if (x.end < x.start) { toast('The end date is before the start date'); $('[data-s="end"]').focus(); break; }
        x.demo = false;
        C.update(function (st) { if (sh.isNew) { x.id = C.uid('sp'); st.specials.unshift(x); } else { st.specials[st.specials.indexOf(byId(st.specials, x.id))] = x; } }, 'Special ' + (sh.isNew ? 'published' : 'updated') + ': ' + x.name);
        closeSheet(); render(true); toast('Published'); break;
      }
      case 'sp-del': if (confirm('Delete this special?')) { var sid = sh.x.id; C.update(function (st) { st.specials = st.specials.filter(function (x) { return x.id !== sid; }); }, 'Special deleted: ' + sh.x.name); closeSheet(); render(true); toast('Deleted'); } break;

      /* business */
      case 'biz-day': ui.biz.hours[+el.dataset.d].closed = !ui.biz.hours[+el.dataset.d].closed; ui.dirty = true; render(true); break;
      case 'biz-flag': ui.biz[el.dataset.k].on = !ui.biz[el.dataset.k].on; ui.dirty = true; render(true); break;
      case 'hol-add': ui.biz.holidays.push({ date: C.addDays(today(), 1), label: '', closed: true, open: '06:00', close: '14:30' }); ui.dirty = true; render(true); break;
      case 'hol-del': ui.biz.holidays.splice(+el.dataset.n, 1); ui.dirty = true; render(true); break;
      case 'biz-save': { var nb = C.clone(ui.biz); nb.clover = C.clone(s.biz.clover); C.update(function (st) { st.biz = nb; }, 'Business information updated'); ui.dirty = false; render(true); toast('Published to every page'); break; }
      case 'biz-revert': ui.biz = null; ui.dirty = false; render(true); break;

      /* inquiries */
      case 'inq': ui.inq = id; render(true); if (isMobile()) { var det = $('#inqDetail'); if (det) det.scrollIntoView({ block: 'start' }); } break;

      /* content */
      case 'hero-photo': ui.content.heroPhoto = el.dataset.v; render(true); break;
      case 'gal': { var gi = ui.content.gallery.indexOf(el.dataset.v); if (gi >= 0) ui.content.gallery.splice(gi, 1); else ui.content.gallery.push(el.dataset.v); render(true); break; }
      case 'faq-add': ui.content.faqs.push({ q: '', a: '' }); render(true); break;
      case 'faq-del': ui.content.faqs.splice(+el.dataset.n, 1); render(true); break;
      case 'con-save': { var nc = C.clone(ui.content); nc.faqs = nc.faqs.filter(function (f) { return f.q.trim(); }); C.update(function (st) { st.content = nc; }, 'Website content updated'); ui.content = null; render(true); toast('Published'); break; }
      case 'con-revert': ui.content = null; render(true); break;

      /* qr */
      case 'qr-pick': ui.qr = id; render(true); break;
      case 'qr-print': $('#printArea').innerHTML = tent(byId(QR, ui.qr)); window.print(); break;
      case 'qr-dl': { var q = byId(QR, id), blob = new Blob([qrSvg(qrUrl(q)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')], { type: 'image/svg+xml' }), u = URL.createObjectURL(blob), lk = document.createElement('a'); lk.href = u; lk.download = 'capriccio-qr-' + q.id + '.svg'; document.body.appendChild(lk); lk.click(); lk.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 500); break; }

      /* clover */
      case 'place': C.update(function (st) { var k = el.dataset.k; st.biz.clover.placements[k] = st.biz.clover.placements[k] === false; }, 'Order button placement changed'); ui.biz = null; render(true); toast('Published'); break;
      case 'clover-save': { var url = $('#cloverUrl').value.trim(); if (!/^https:\/\//.test(url)) { toast('Enter a full https:// address'); break; } C.update(function (st) { st.biz.clover.url = url; }, 'Clover ordering link updated'); ui.biz = null; render(true); toast('Published'); break; }

      /* counter */
      case 'c-avail': { var ci = byId(s.items, id), was = ci.available; live(ci.name + (was ? ': sold out' : ': available again'), function (d) { byId(d.items, id).available = !was; }); render(true); toast(ci.name + (was ? ' marked sold out' : ' is available again')); break; }
      case 'c-sp-avail': C.update(function (st) { var x = byId(st.specials, id); x.soldOut = !x.soldOut; }, 'Special availability changed'); render(true); toast('Published'); break;
      case 'c-special': {
        var mi = byId(s.items, $('#csItem').value); if (!mi) { toast('Choose a menu item'); $('#csItem').focus(); break; }
        var kind = $('#csKind').value, days = +$('#csDays').value;
        C.update(function (st) { st.specials.unshift({ id: C.uid('sp'), name: mi.name, kind: kind, price: mi.price, desc: mi.desc, photo: mi.photo, start: today(), end: C.addDays(today(), days), soldOut: false, home: true, clover: mi.clover, demo: false }); }, 'Special published: ' + mi.name);
        render(true); toast(mi.name + ' is on the board'); break;
      }
      case 'c-price': { var pi = byId(s.items, ui.priceItem), np = num($('#cPrice').value); if (np == null) { toast('Enter a price'); $('#cPrice').focus(); break; } live(pi.name + ': price ' + C.price(np), function (d) { byId(d.items, pi.id).price = np; }); render(true); toast(pi.name + ' is now ' + C.price(np)); break; }
      case 'c-hours': {
        var t = today(), what2 = el.dataset.do, base = s.biz.hours[C.dayOf(t)], close = $('#cClose').value;
        C.update(function (st) {
          st.biz.holidays = (st.biz.holidays || []).filter(function (h) { return h.date !== t; });
          if (what2 === 'early') st.biz.holidays.push({ date: t, label: 'Closing early', closed: false, open: base.open, close: close });
          if (what2 === 'closed') st.biz.holidays.push({ date: t, label: 'Closed today', closed: true, open: base.open, close: base.close });
        }, what2 === 'normal' ? 'Back to normal hours today' : what2 === 'early' ? 'Closing early today at ' + C.fmtTime(close) : 'Closed for the rest of today');
        ui.biz = null; render(true); toast('Published'); break;
      }
      case 'c-ann': { var on = el.dataset.do === 'on', txt = $('#cAnn').value.trim(); if (on && !txt) { toast('Write the announcement first'); $('#cAnn').focus(); break; } C.update(function (st) { st.biz.announcement = { on: on, text: txt, until: $('#cAnnUntil').value }; }, on ? 'Announcement published' : 'Announcement taken down'); ui.biz = null; render(true); toast(on ? 'Announcement is live' : 'Announcement removed'); break; }
    }
  });

  document.addEventListener('input', function (e) {
    var el = e.target, sh = ui.sheet;
    if (el.dataset.in === 'q') { ui.q = el.value; render(true); return; }
    if (el.dataset.in === 'cq') { ui.cq = el.value; render(true); return; }
    if (el.dataset.s && sh) {
      var o = sh.type === 'item' ? sh.it : sh.x, k = el.dataset.s;
      o[k] = k === 'price' ? num(el.value) : k === 'dietary' ? el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : el.value;
      if (sh.type === 'item' && $('#pv')) $('#pv').outerHTML = pvItem(sh.it);
      return;
    }
    if (el.dataset.size && sh) { sh.it.sizes[+el.dataset.n][el.dataset.size] = el.dataset.size === 'price' ? num(el.value) : el.value; return; }
    if (el.dataset.biz) { setPath(ui.biz, el.dataset.biz, el.value); ui.dirty = true; return; }
    if (el.dataset.hr) { ui.biz.hours[+el.dataset.d][el.dataset.hr] = el.value; ui.dirty = true; return; }
    if (el.dataset.hol && el.dataset.hol !== 'closed') { ui.biz.holidays[+el.dataset.n][el.dataset.hol] = el.value; ui.dirty = true; return; }
    if (el.dataset.con) { ui.content[el.dataset.con] = el.dataset.paras ? el.value.split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean) : el.value; return; }
    if (el.dataset.faq) { ui.content.faqs[+el.dataset.n][el.dataset.faq] = el.value; return; }
  });

  document.addEventListener('change', function (e) {
    var el = e.target, c = el.dataset.ch, id = el.dataset.id, s = C.state, sh = ui.sheet; if (!c) { if (el.dataset.hol === 'closed') { ui.biz.holidays[+el.dataset.n].closed = el.value === '1'; ui.dirty = true; render(true); } return; }
    switch (c) {
      case 'cat': ui.cat = el.value; render(); break;
      case 'sel': if (el.checked) ui.sel[id] = 1; else delete ui.sel[id]; render(true); break;
      case 'price': { var v = num(el.value), it = byId(menuSrc().items, id); if (it.price === v) break; editMenu(it.name + ': price', function (d) { byId(d.items, id).price = v; }); render(true); break; }
      case 'cat-name': editMenu('Section renamed', function (d) { byId(d.cats, id).name = el.value.trim() || byId(d.cats, id).name; }); render(true); break;
      case 'cat-note': editMenu('Section note', function (d) { byId(d.cats, id).note = el.value.trim(); }); render(true); break;
      case 'upload': if (el.files[0]) readImage(el.files[0], function (data) { var o = sh.type === 'item' ? sh.it : sh.x; o.photo = data; (sh.type === 'item' ? drawItemSheet : drawSpSheet)(); toast('Photo added'); }); break;
      case 'hero-upload': if (el.files[0]) readImage(el.files[0], function (data) { ui.content.heroPhoto = data; render(true); toast('Photo added. Save to publish'); }); break;
      case 'gal-upload': if (el.files[0]) readImage(el.files[0], function (data) { ui.content.gallery.push(data); render(true); toast('Photo added. Save to publish'); }); break;
      case 'sp-from': { var mi = byId(s.items, el.value); if (mi) { var x = sh.x; x.name = mi.name; x.desc = mi.desc; x.price = mi.price; x.clover = mi.clover; if (mi.photo) x.photo = mi.photo; drawSpSheet(); } break; }
      case 'confirm': C.update(function (st) { st.confirm = st.confirm || {}; st.confirm[el.dataset.k] = el.checked; }); render(true); break;
      case 'inq-filter': ui.inqFilter = el.value; ui.inq = null; render(); break;
      case 'inq-status': C.update(function (st) { byId(st.inquiries, id).status = el.value; }, 'Inquiry marked ' + el.value); render(true); toast('Status saved'); break;
      case 'inq-notes': C.update(function (st) { byId(st.inquiries, id).notes = el.value; }); toast('Note saved'); break;
      case 'c-price-item': ui.priceItem = el.value; render(true); break;
    }
  });

  document.addEventListener('click', function (e) { var a = e.target.closest('#sideNav a[href="#counter"], #tabs a[href="#counter"]'); if (a) { ui.counter = 'home'; if (route() === 'counter') render(); } }, true);
  window.addEventListener('hashchange', function () { $('#side').classList.remove('open'); ui.sel = {}; ui.q = ''; ui.cat = 'all'; if (!ui.keep) { ui.counter = 'home'; ui.cq = ''; } ui.keep = false; render(); window.scrollTo(0, 0); $('#view').focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#side').classList.remove('open'); });
  C.on(function (s, src) { if (src === 'remote' && !ui.sheet) { var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { chrome(); return; } render(true); } else chrome(); });
  render();
})();
