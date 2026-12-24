/* Big Game Management: Weekly Dining Manager */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, ADM = window.ADM, e = BG.esc, $ = U.$, $$ = U.$$;
  ADM.day = ADM.day || null;
  function nextDate(id) { var now = BG.now(); return BG.nextDow(now, D.content.week[id].dow); }
  function pvQuery() { return 'day=' + ADM.day; }
  function refreshPhone() { var fr = $('.wk-phone iframe'); if (fr) { var src = ADM.frameSrc('index.html#tonight', 'day=' + ADM.day, true); if (fr.getAttribute('data-src') !== src) { fr.setAttribute('data-src', src); fr.src = src; } } }

  ADM.sections.weekly = {
    title: 'Weekly Dining Manager',
    render: function () {
      var c = ADM.draft(), now = BG.now(); if (!ADM.day || !c.week[ADM.day]) ADM.day = D.byDow[now.dow];
      var id = ADM.day, f = c.week[id], P = 'week.' + id + '.', changed = JSON.stringify(f) !== JSON.stringify(ADM.live().week[id]);
      var tabs = D.dayOrder.map(function (d) { var w = c.week[d], dirty = JSON.stringify(w) !== JSON.stringify(ADM.live().week[d]); return '<button type="button" role="tab" class="daytab th-' + e(w.theme) + '" data-day="' + d + '" aria-selected="' + (d === id ? 'true' : 'false') + '"><i>' + e(w.day.slice(0, 3)) + (D.byDow[now.dow] === d ? ' · today' : '') + '</i><b>' + e(w.name) + '</b>' + (dirty ? '<em title="Unpublished changes"></em>' : '') + '</button>'; }).join('');
      var menu = (f.menu || []).map(function (m, i) { return '<div class="rowline" data-row="' + i + '"><input type="text" aria-label="Item name" data-path="' + P + 'menu.' + i + '.n" data-kind="text" value="' + e(m.n) + '" placeholder="Dish"><input type="text" aria-label="Short description" data-path="' + P + 'menu.' + i + '.d" data-kind="text" value="' + e(m.d) + '" placeholder="Short description"><input type="number" step="0.01" min="0" inputmode="decimal" aria-label="Price" data-path="' + P + 'menu.' + i + '.p" data-kind="num" value="' + e(m.p) + '" placeholder="Price"><button type="button" class="abtn abtn-icon" data-menu-del="' + i + '" aria-label="Remove ' + e(m.n) + '">' + A.icon('trash') + '</button></div>'; }).join('');
      var exs = (c.exceptions || []).filter(function (x) { return BG.dow(x.date) === f.dow && x.date >= now.key; });
      var exList = exs.length ? '<ul class="exlist">' + exs.map(function (x) { return '<li><span class="tag ' + (x.type === 'cancel' ? 'tag-x' : 'tag-draft') + '">' + (x.type === 'cancel' ? 'Cancelled' : x.type === 'special' ? 'Replaced' : 'Changed') + '</span><span><b>' + e(BG.fmtDate(x.date)) + '</b><small>' + e(x.type === 'special' ? x.name : (x.note || '')) + (x.src === 'site' ? ' · published by the club' : '') + '</small></span><button type="button" class="abtn abtn-icon" data-ex-del="' + e(x.id) + '" aria-label="Remove this change">' + A.icon('trash') + '</button></li>'; }).join('') + '</ul>' : '<p class="ov-empty">No one-off changes scheduled for ' + e(f.day) + 's.</p>';
      return '<div class="daytabs" role="tablist" aria-label="Day of the week">' + tabs + '</div>' +
        '<div class="wk-grid"><div class="wk-form">' +
        '<div class="formhead"><div><span class="caps">' + e(f.day) + ' · next on ' + e(BG.fmtDate(nextDate(id), 'short')) + '</span><h2>' + e(f.name) + '</h2></div><div class="formhead-a">' + (changed ? '<span class="tag tag-draft">Unpublished changes</span>' : '<span class="tag tag-ok">Live</span>') + '</div></div>' +
        '<fieldset class="fs" data-tour="feature"><legend>The feature</legend><div class="f2">' + ADM.field('Featured dinner', P + 'name', { attr: ' data-rerender-title' }) + ADM.field('Tagline', P + 'tagline', { hint: 'One short line, in the handwritten style' }) + '</div>' +
        '<div data-tour="desc">' + ADM.field('Description', P + 'desc', { kind: 'textarea', rows: 4, hint: 'What guests read first' }) + '</div></fieldset>' +
        '<fieldset class="fs"><legend>When and where</legend><div class="f3" data-tour="time">' + ADM.field('Serving from', P + 'from', { kind: 'time' }) + ADM.field('Until', P + 'to', { kind: 'time', hint: 'Leave empty for “until”' }) + ADM.field('Or describe it', P + 'timeNote', { ph: 'e.g. 5:00 PM until' }) + '</div>' +
        '<div class="f2">' + ADM.field('Restaurant', P + 'venue', { kind: 'select', options: Object.keys(c.venues).map(function (v) { return [v, c.venues[v].name]; }) }) + ADM.field('Regular dinner menu that night', P + 'regularMenu', { kind: 'select', options: [['yes', 'Also served'], ['no', 'Not available'], ['', 'Say nothing']] }) + '</div></fieldset>' +
        '<fieldset class="fs" data-tour="photo"><legend>Featured photo</legend><div class="photo-row"><div class="photo-now">' + ADM.thumb(f.img) + '</div><div><p class="fs-help">This is the big picture guests see for ' + e(f.day) + '.</p><button type="button" class="abtn abtn-solid" data-photo>' + A.icon('photo') + 'Change photo</button></div></div></fieldset>' +
        '<fieldset class="fs"><legend>On the table</legend>' + ADM.field('Heading', P + 'menuTitle') + '<div class="rowlines"><div class="rowline rowline-h"><span>Dish</span><span>Short description</span><span>Price</span><span></span></div>' + menu + '</div><button type="button" class="abtn" data-menu-add>' + A.icon('plus') + 'Add a line</button>' +
        '<div class="f2 mt">' + ADM.field('Headline price', P + 'price', { ph: 'e.g. $34.95 or From $29.95' }) + ADM.field('Price note', P + 'priceNote', { ph: 'Optional' }) + '</div></fieldset>' +
        '<fieldset class="fs"><legend>Entertainment and extras</legend>' + ADM.field('Entertainment', P + 'entertainment', { ph: 'e.g. Bahamian music every Friday night at 6 PM' }) + ADM.field('Good to know', P + 'perks', { kind: 'lines', rows: 3, hint: 'One per line' }) + '</fieldset>' +
        '<fieldset class="fs"><legend>One-off changes</legend><p class="fs-help">For a single date: a holiday, a private event, weather. The regular ' + e(f.day) + ' comes back by itself afterwards.</p>' + exList + '<div class="btnrow"><button type="button" class="abtn" data-ex-add="change">' + A.icon('clock') + 'Change the time for one date</button><button type="button" class="abtn" data-ex-add="special">' + A.icon('star') + 'Replace with a special event</button><button type="button" class="abtn" data-ex-add="cancel">' + A.icon('x') + 'Cancel one date</button></div></fieldset>' +
        '<div class="formfoot"><button type="button" class="abtn" data-dup>' + A.icon('copy') + 'Duplicate to another day</button><button type="button" class="abtn" data-revert' + (changed ? '' : ' disabled') + '>' + A.icon('undo') + 'Discard changes to ' + e(f.day) + '</button><button type="button" class="abtn abtn-pub" data-publish' + (BG.changes().length ? '' : ' disabled') + '>' + A.icon('send') + 'Publish</button></div>' +
        '</div><aside class="wk-side" data-tour="phone"><div class="wk-side-in"><p class="caps">Live preview of your draft</p>' + ADM.phone(ADM.frameSrc('index.html#tonight', 'day=' + id, true), 'wk-phone') + '<p class="fs-help">Updates as you type. Guests see it only after you publish.</p></div></aside></div>';
    },
    after: function () { ADM.previewTarget = function () { return 'index.html#tonight'; }; ADM.previewQuery = pvQuery; }
  };

  function exDialog(type) {
    var c = ADM.draft(), f = c.week[ADM.day], date = nextDate(ADM.day), title = type === 'cancel' ? 'Cancel one ' + f.day : type === 'special' ? 'Replace one ' + f.day + ' with a special event' : 'Change the time for one ' + f.day;
    var body = '<div class="dlg-body"><h2>' + e(title) + '</h2><div class="dform"><label class="fld"><span>Which date?</span><input type="date" id="ex-date" value="' + date + '" min="' + BG.now().key + '"></label>' +
      (type === 'special' ? '<label class="fld"><span>Event name</span><input type="text" id="ex-name" placeholder="e.g. Captain’s Dinner"></label><label class="fld"><span>Description</span><textarea id="ex-desc" rows="3"></textarea></label><div class="f2"><label class="fld"><span>From</span><input type="time" id="ex-from" value="' + e(f.from || '18:00') + '"></label><label class="fld"><span>Price</span><input type="text" id="ex-price" placeholder="Optional"></label></div>' : '') +
      (type === 'change' ? '<div class="f2"><label class="fld"><span>Serving from</span><input type="time" id="ex-from" value="' + e(f.from || '18:00') + '"></label><label class="fld"><span>Until</span><input type="time" id="ex-to" value="' + e(f.to || '21:00') + '"></label></div>' : '') +
      '<label class="fld"><span>Note for guests</span><input type="text" id="ex-note" placeholder="' + (type === 'cancel' ? 'e.g. Closed for a private event' : 'Optional') + '"></label></div><div class="share-grid"><button class="btn btn-navy" type="button" data-ok>Schedule it</button><button class="btn" type="button" data-close>Cancel</button></div></div>';
    var d = U.dialog(body, { label: title });
    d.el.addEventListener('click', function (ev) {
      if (!ev.target.closest('[data-ok]')) return; var g = function (i) { var n = $('#' + i, d.el); return n ? n.value.trim() : ''; }, dt = g('ex-date'); if (!dt) return;
      var x = { id: ADM.uid('ex'), date: dt, type: type, note: g('ex-note') };
      if (type === 'special') { if (!g('ex-name')) { U.toast('Give the event a name'); return; } Object.assign(x, { name: g('ex-name'), desc: g('ex-desc'), tagline: '', theme: f.theme, img: f.img, art: f.art, venue: f.venue, from: g('ex-from'), to: '', timeNote: '', menu: [], menuTitle: '', price: g('ex-price'), priceNote: '', perks: [], entertainment: '', regularMenu: 'yes' }); }
      if (type === 'change') x.patch = { from: g('ex-from'), to: g('ex-to'), timeNote: '' };
      d.close(); ADM.edit(function (dr) { dr.exceptions = (dr.exceptions || []).filter(function (o) { return o.date !== dt; }); dr.exceptions.push(x); }, { render: true, note: 'Scheduled for ' + BG.fmtDate(dt, 'short') + '. Publish when ready.' });
    });
  }

  document.addEventListener('click', function (ev) {
    if (ADM.route !== 'weekly') return; var t = ev.target, x, id = ADM.day;
    if ((x = t.closest('[data-day]'))) { ADM.day = x.getAttribute('data-day'); ADM.render(); if (ADM.tourEvent) ADM.tourEvent('day', ADM.day); return; }
    if (t.closest('[data-photo]')) return ADM.pickPhoto(ADM.draft().week[id].img, function (v) { ADM.edit(function (d) { d.week[id].img = v; }, { render: true }); if (ADM.tourEvent) ADM.tourEvent('photo'); }, 'Featured photo for ' + ADM.draft().week[id].day);
    if (t.closest('[data-menu-add]')) return ADM.edit(function (d) { d.week[id].menu.push({ n: '', d: '', p: '' }); }, { render: true });
    if ((x = t.closest('[data-menu-del]'))) return ADM.edit(function (d) { d.week[id].menu.splice(+x.getAttribute('data-menu-del'), 1); }, { render: true });
    if ((x = t.closest('[data-ex-add]'))) return exDialog(x.getAttribute('data-ex-add'));
    if ((x = t.closest('[data-ex-del]'))) return ADM.edit(function (d) { d.exceptions = d.exceptions.filter(function (o) { return o.id !== x.getAttribute('data-ex-del'); }); }, { render: true, note: 'Removed' });
    if (t.closest('[data-revert]')) return ADM.edit(function (d) { d.week[id] = BG.clone(ADM.live().week[id]); }, { render: true, note: 'Back to the published version' });
    if (t.closest('[data-dup]')) {
      var c = ADM.draft(), f = c.week[id], dlg = U.dialog('<div class="dlg-body"><h2>Duplicate ' + e(f.name) + '</h2><p>Copy this night’s feature, photo, menu and wording onto another day. That day’s current feature is replaced in your draft.</p><div class="dupgrid">' + D.dayOrder.filter(function (d) { return d !== id; }).map(function (d) { return '<button type="button" class="abtn" data-dup-to="' + d + '"><b>' + e(c.week[d].day) + '</b><small>currently ' + e(c.week[d].name) + '</small></button>'; }).join('') + '</div></div>', { label: 'Duplicate' });
      dlg.el.addEventListener('click', function (e2) { var b = e2.target.closest('[data-dup-to]'); if (!b) return; var to = b.getAttribute('data-dup-to'); dlg.close(); ADM.edit(function (d) { var keep = d.week[to]; d.week[to] = Object.assign(BG.clone(d.week[id]), { id: keep.id, dow: keep.dow, day: keep.day }); }, { note: 'Copied to ' + c.week[to].day }); ADM.day = to; ADM.render(); });
    }
  });
  document.addEventListener('input', function (ev) {
    if (ADM.route !== 'weekly') return; var t = ev.target; if (!t.getAttribute || !t.getAttribute('data-path')) return;
    if (t.hasAttribute('data-rerender-title')) { var h = $('.formhead h2'), tb = $('.daytab[aria-selected="true"] b'); if (h) h.textContent = t.value; if (tb) tb.textContent = t.value; }
    var tag = $('.formhead-a'); if (tag) tag.innerHTML = '<span class="tag tag-draft">Unpublished changes</span>'; var rv = $('[data-revert]'); if (rv) rv.disabled = false; $$('.formfoot [data-publish]').forEach(function (b) { b.disabled = false; });
    if (ADM.tourEvent) ADM.tourEvent('input', t.getAttribute('data-path'));
  });
  ADM.refreshPhone = refreshPhone;
})();
