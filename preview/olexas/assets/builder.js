/* Olexa's concept: the cake builder. A multistep inquiry that applies the bakery's published policies
   (7 day notice for special-order flavors, $20 same day / next day fee) and saves the inquiry in this
   browser only, where the staff dashboard picks it up. It never represents an inquiry as an order. */
(function () {
  'use strict';
  var OX = window.OX, esc = OX.esc, F = window.OXForm;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var form = $('#bform'); if (!form) return;
  var box = $('#bsteps'), prog = $('#prog'), err = $('#berr'), back = $('#bback'), next = $('#bnext'), sum = $('#bsum'), guide = $('#bguide');

  var OCCASIONS = ['Birthday', 'Wedding', 'Anniversary', 'Baby shower', 'Bridal shower', 'Graduation', 'Holiday', 'Corporate', 'Other celebration'];
  var TYPES = [['Round', 'Round cake', 'Three layers, 6" to 20"'], ['Square', 'Square cake', 'Three layers, 6" to 20"'], ['Sheet', 'Sheet cake', 'Quarter, half or full'], ['Tiered', 'Tiered cake', 'Weddings and large celebrations'], ['Cupcakes', 'Cupcakes', 'Custom, made to order']];
  var FINISHES = ['Smooth buttercreme', 'Stucco buttercreme', 'Spackle buttercreme', 'Semi-naked', 'Linear buttercreme', 'Vintage piping', 'Not sure, please advise'];
  var CUP_FINISHES = ['Piped buttercreme', 'Floral décor', 'Not sure, please advise'];
  var DETAILS = ['Florals', 'Name / writing', 'Monogram', 'Ribbons & bows', 'Fondant appliqués', 'Chocolate ganache drizzle', 'Metallics', 'Glitter & sprinkles', 'Art work or logo'];
  var BUDGETS = ['Under $75', '$75 to $150', '$150 to $300', '$300 to $600', '$600 to $1,200', '$1,200 and up', 'Not sure yet'];
  var HOLIDAY = ['Vintage Bows', 'Jingle Bells', 'Christmas Cascade', 'Christmas Tree Forest', 'Nativity', 'Christmas Wreath', 'Fun and Funky', 'Elf Face', 'Holly Branch Wreath'];
  var TIMES = ['11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM'], TUE = ['2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'];
  var STEPS = ['Occasion', 'Date', 'Size & flavor', 'Design', 'Contact', 'Review'];
  var MAX_PHOTOS = 3;

  var qs = new URLSearchParams(location.search);
  var S = { step: 0, occasion: '', shape: '', date: '', fulfil: 'Pickup', time: '', address: '', servings: '', flavor: '', finish: '', holiday: '', details: [], message: '', budget: '', photos: [], instructions: '', name: '', email: '', phone: '', pref: 'Phone', agree: false, done: null };
  if (/cupcake/i.test(qs.get('type') || '')) S.shape = 'Cupcakes';
  if (qs.get('occasion')) { var o = OCCASIONS.filter(function (x) { return x.toLowerCase() === qs.get('occasion').toLowerCase(); })[0]; if (o) S.occasion = o; }

  function P() { return OX.live().pricing; }
  function flavors() { return OX.live().flavors.filter(function (f) { return f.on; }); }
  function flavorObj() { return flavors().filter(function (f) { return f.id === S.flavor; })[0]; }
  function notice() { return S.date ? OX.notice(S.date, P()) : null; }
  function isWedding() { return S.occasion === 'Wedding'; }

  /* ---------- the published starting price for what has been chosen so far ---------- */
  function estimate() {
    var p = P(), n = +S.servings || 0, out = { lines: [], price: null, size: '' };
    if (!S.shape || !n) return out;
    if (S.shape === 'Round' || S.shape === 'Square') {
      var sz = OX.sizeFor(n, S.shape, p);
      if (sz) { out.size = sz.size + ' ' + S.shape.toLowerCase(); out.price = sz.price; out.lines.push('A ' + sz.size + ' three layer ' + S.shape.toLowerCase() + ' cake serves ' + sz.min + ' to ' + sz.max + '.'); }
      else out.lines.push('That is more than the largest single ' + S.shape.toLowerCase() + ' cake on the price sheet. A tiered or sheet cake may suit you better; the bakery will advise.');
    } else if (S.shape === 'Sheet') {
      var sh = p.sheets.filter(function (s) { return +String(s.serves).split('to').pop() >= n; })[0];
      if (sh) { out.size = sh.size; out.price = sh.price; out.lines.push('A ' + sh.size.toLowerCase() + ' sheet cake serves ' + sh.serves + ', depending on the cut size.'); }
      else out.lines.push('That is more than one full sheet cake serves. The bakery will advise on double sheets.');
    } else if (S.shape === 'Tiered') {
      out.size = 'Tiered, ' + n + ' servings'; out.price = Math.round(n * p.weddingPerSlice * 100) / 100;
      out.lines.push(n + ' servings at the ' + OX.money(p.weddingPerSlice) + ' per slice base price. Florals, appliqués, specialty flavors, delivery and set-up are additional.');
    } else if (S.shape === 'Cupcakes') {
      out.size = n + ' cupcakes'; out.price = Math.round(n * p.cupcakeFrom * 100) / 100; out.lines.push(n + ' cupcakes from ' + OX.money(p.cupcakeFrom) + ' each.');
    }
    var nt = notice(); out.rush = !!(nt && nt.rush);
    if (out.rush) out.lines.push('Same day / next day fee: ' + OX.money(p.rushFee) + '.');
    if (out.price !== null && out.price + (out.rush ? p.rushFee : 0) >= p.prepayOver) out.lines.push('Cake and cupcake orders ' + OX.money(p.prepayOver) + '+ must be pre-paid.');
    if (isWedding()) out.lines.push('A ' + OX.money(p.weddingDeposit) + ' deposit secures a wedding date. It is non-refundable and non-transferable.');
    return out;
  }

  /* ---------- step markup ---------- */
  function opt(type, name, value, labelHtml, checked, disabled) {
    return '<label class="opt"><input type="' + type + '" name="' + name + '" value="' + esc(value) + '"' + (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '><span>' + labelHtml + '</span></label>';
  }
  function dateNotes() {
    var nt = notice(), p = P(), h = '';
    if (!nt) return '';
    if (nt.past) return '<p class="bnote bnote--rush"><b>That date has passed.</b> Please choose a date from today onward.</p>';
    if (nt.rush) h += '<p class="bnote bnote--rush"><b>Same day or next day.</b> Olexa’s is happy to receive last minute cake orders when they can accommodate them. There is a ' + OX.money(p.rushFee) + ' fee for cakes ordered for pick up on the same day or the next day, and only the flavors available weekly can be made.</p>';
    else if (nt.short) h += '<p class="bnote"><b>Less than ' + p.noticeDays + ' days away.</b> Olexa’s asks for ' + p.noticeDays + ' days notice on made to order cakes but is happy to accommodate when they can. Special order flavors need the full ' + p.noticeDays + ' days, so only the flavors available weekly are offered for this date.</p>';
    else h += '<p class="bnote"><b>' + nt.days + ' days of notice.</b> All flavors are available for this date.</p>';
    if (nt.sunday) h += '<p class="bnote"><b>That is a Sunday.</b> The café is open Monday to Saturday, so a Sunday pickup or delivery would need to be arranged with the bakery.</p>';
    return h;
  }
  function timeOptions() {
    var list = TIMES.slice(); if (S.date && OX.parse(S.date).getDay() === 2) list = list.concat(TUE);
    return '<option value="">No preference</option>' + list.map(function (t) { return '<option' + (S.time === t ? ' selected' : '') + '>' + t + '</option>'; }).join('');
  }
  function sizeHint() { var e = estimate(); return e.lines.length ? '<p class="bnote">' + (e.price !== null ? '<b>Published starting price ' + OX.money(e.price) + '.</b> ' : '') + esc(e.lines[0]) + '</p>' : ''; }
  function thumbs(editable) {
    return S.photos.map(function (p, i) { return '<div class="thumb"><img src="' + esc(OX.img(p)) + '" alt="Inspiration photo ' + (i + 1) + '">' + (editable ? '<button type="button" data-rm="' + i + '" aria-label="Remove inspiration photo ' + (i + 1) + '">×</button>' : '') + '</div>'; }).join('');
  }
  function picks() {
    var g = OX.live().gallery, list = (isWedding() || S.shape === 'Tiered' ? g.wedding : S.shape === 'Cupcakes' ? g.cupcakes : g.occasion).filter(function (x) { return x.on; }).slice(0, 12);
    return list.map(function (x) { return '<button type="button" class="pick" data-pick="' + esc(x.src) + '" aria-pressed="' + (S.photos.indexOf(x.src) >= 0 ? 'true' : 'false') + '"><img src="' + esc(OX.img(x.src)) + '" alt="' + esc(x.alt) + '" loading="lazy"></button>'; }).join('');
  }
  var render = [
    function () {
      return '<h2 tabindex="-1">What are we celebrating?</h2><p class="bhint">Choose the occasion and the kind of cake you have in mind.</p>' +
        '<fieldset class="bfield"><legend class="flabel">Occasion</legend><div class="opts">' + OCCASIONS.map(function (o) { return opt('radio', 'occasion', o, esc(o), S.occasion === o); }).join('') + '</div></fieldset>' +
        '<fieldset class="bfield"><legend class="flabel">Type of cake</legend><div class="opts opts--wide">' + TYPES.map(function (t) { return opt('radio', 'shape', t[0], esc(t[1]) + '<small>' + esc(t[2]) + '</small>', S.shape === t[0]); }).join('') + '</div></fieldset>' +
        '<div id="bn0">' + weddingNote() + '</div>';
    },
    function () {
      return '<h2 tabindex="-1">When is your event?</h2><p class="bhint">The date decides which flavors are possible and whether the rush fee applies.</p>' +
        '<div class="brow"><label class="f"><span>Event date</span><input type="date" name="date" value="' + esc(S.date) + '" min="' + OX.iso(new Date()) + '" required></label>' +
        '<label class="f"><span>Preferred time <em>during café hours</em></span><select name="time">' + timeOptions() + '</select></label></div>' +
        '<div id="bn1" aria-live="polite">' + dateNotes() + '</div>' +
        '<fieldset class="bfield"><legend class="flabel">Pickup or delivery <em>subject to confirmation</em></legend><div class="opts opts--wide">' +
        opt('radio', 'fulfil', 'Pickup', 'Pickup at the café<small>2838 Culver Road, Mountain Brook</small>', S.fulfil === 'Pickup') + opt('radio', 'fulfil', 'Delivery', 'Delivery<small>Birmingham area, delivery charges apply</small>', S.fulfil === 'Delivery') + '</div></fieldset>' +
        '<label class="f" id="baddr"' + (S.fulfil === 'Delivery' ? '' : ' hidden') + '><span>Delivery location <em>venue or address</em></span><input type="text" name="address" value="' + esc(S.address) + '" autocomplete="street-address"></label>';
    },
    function () {
      var nt = notice(), fl = flavors();
      if (S.flavor && !OX.flavorAllowed(flavorObj(), S.date, P())) S.flavor = '';
      return '<h2 tabindex="-1">How many servings, and which flavor?</h2><p class="bhint">' + (S.shape === 'Cupcakes' ? 'Tell us how many cupcakes you need.' : 'We will match your servings to a size from the price sheet.') + '</p>' +
        '<label class="f"><span>' + (S.shape === 'Cupcakes' ? 'Number of cupcakes' : 'Number of servings') + '</span><input type="number" name="servings" min="1" max="1500" inputmode="numeric" value="' + esc(S.servings) + '" required></label>' +
        '<div class="quick" aria-label="Common sizes">' + (S.shape === 'Cupcakes' ? [12, 24, 36, 48, 72] : S.shape === 'Tiered' ? [50, 100, 150, 200, 300] : [8, 12, 18, 25, 40, 60]).map(function (n) { return '<button type="button" data-serv="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
        '<div id="bn2" aria-live="polite" style="margin-top:16px">' + sizeHint() + '</div>' +
        '<fieldset class="bfield"><legend class="flabel">Cake flavor</legend><div class="opts opts--wide">' + fl.map(function (f) {
          var ok = OX.flavorAllowed(f, S.date, P());
          return opt('radio', 'flavor', f.id, esc(f.name) + '<small>' + (f.type === 'weekly' ? 'Available weekly' : ok ? 'Special order, ' + P().noticeDays + ' day notice' : 'Needs ' + P().noticeDays + ' days notice: not available for your date') + '</small>', S.flavor === f.id, !ok);
        }).join('') + '</div></fieldset>' +
        (nt && nt.short ? '<p class="bnote">Special order flavors are locked because your date is less than ' + P().noticeDays + ' days away. <button type="button" class="review__edit" data-go="1">Change the date</button></p>' : '');
    },
    function () {
      var fin = S.shape === 'Cupcakes' ? CUP_FINISHES : FINISHES;
      return '<h2 tabindex="-1">How should it look?</h2><p class="bhint">Choose what you know. The bakery will talk through the rest with you.</p>' +
        '<fieldset class="bfield"><legend class="flabel">Frosting and finish</legend><div class="opts opts--wide">' + fin.map(function (f) { return opt('radio', 'finish', f, esc(f), S.finish === f); }).join('') + '</div></fieldset>' +
        (S.occasion === 'Holiday' ? '<label class="f" style="margin-bottom:1.8rem"><span>Holiday design <em>from the 2026 collection, optional</em></span><select name="holiday"><option value="">A custom design</option>' + HOLIDAY.map(function (x) { return '<option' + (S.holiday === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>' : '') +
        '<fieldset class="bfield"><legend class="flabel">Design details <em>choose any</em></legend><div class="opts">' + DETAILS.map(function (d) { return opt('checkbox', 'details', d, esc(d), S.details.indexOf(d) >= 0); }).join('') + '</div></fieldset>' +
        '<div class="brow"><label class="f"><span>Cake message <em>optional, up to 60 characters</em></span><input type="text" name="message" maxlength="60" value="' + esc(S.message) + '"></label>' +
        '<label class="f"><span>Budget range</span><select name="budget" required><option value="">Choose a range</option>' + BUDGETS.map(function (b) { return '<option' + (S.budget === b ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="bfield"><p class="flabel">Inspiration photos <em>up to ' + MAX_PHOTOS + ', optional</em></p><div class="upl"><input type="file" id="bfile" accept="image/*" multiple><label class="btn btn--ghost btn--sm" for="bfile">Add photos from your device</label><p>Photos stay in this browser for the demonstration. They are not uploaded anywhere.</p><div class="thumbs" id="bthumbs">' + thumbs(true) + '</div></div>' +
        '<p class="small" style="margin:14px 0 0">Or choose favorites from Olexa’s gallery:</p><div class="picks" id="bpicks">' + picks() + '</div></div>' +
        '<label class="f"><span>Additional instructions <em>colors, theme, allergies, anything else</em></span><textarea name="instructions" rows="4">' + esc(S.instructions) + '</textarea></label>';
    },
    function () {
      return '<h2 tabindex="-1">How can the bakery reach you?</h2><p class="bhint">Olexa’s will reply to confirm details, price and availability.</p>' +
        '<div class="brow"><label class="f"><span>Your name</span><input type="text" name="name" autocomplete="name" value="' + esc(S.name) + '" required></label>' +
        '<label class="f"><span>Phone</span><input type="tel" name="phone" autocomplete="tel" value="' + esc(S.phone) + '" required></label></div>' +
        '<label class="f" style="margin-bottom:1.8rem"><span>Email</span><input type="email" name="email" autocomplete="email" value="' + esc(S.email) + '" required></label>' +
        '<fieldset class="bfield"><legend class="flabel">Best way to reach you</legend><div class="opts">' + ['Phone', 'Email', 'Text'].map(function (p) { return opt('radio', 'pref', p, p, S.pref === p); }).join('') + '</div></fieldset>';
    },
    function () {
      var e = estimate();
      return '<h2 tabindex="-1">Review your inquiry.</h2><p class="bhint">Please check everything before you send. You can change any section.</p>' +
        '<div class="review"><dl>' + rows(true) + '</dl></div>' +
        (e.price !== null ? '<p class="bnote"><b>Published starting price ' + OX.money(e.price + (e.rush ? P().rushFee : 0)) + '.</b> ' + esc(e.lines.join(' ')) + ' Design work is quoted by the bakery, so your final price may be higher.</p>' : '') +
        dateNotes() +
        '<label class="check"><input type="checkbox" name="agree"' + (S.agree ? ' checked' : '') + '><span>I understand this is an inquiry, not a confirmed order. Olexa’s will review it and contact me to confirm the details, the price and whether my date is available.</span></label>';
    }
  ];
  function weddingNote() {
    return isWedding() ? '<p class="bnote"><b>Planning a wedding cake?</b> Wedding cakes are designed in a consultation with Diane Olexa, Tuesdays, Wednesdays and Thursdays at 2:00 PM and 3:00 PM. You can send this inquiry now and <a href="wedding-cakes.html#consult">request a consultation</a> too.</p>' : '';
  }

  /* ---------- summary rows (aside + review) ---------- */
  function rows(review) {
    var f = flavorObj(), e = estimate(), t = TYPES.filter(function (x) { return x[0] === S.shape; })[0];
    var R = [
      ['Occasion', S.occasion, 0], ['Cake', t ? t[1] : '', 0],
      ['Date', S.date ? OX.fmtDate(S.date) + (S.time ? ', ' + S.time : '') : '', 1], [S.fulfil === 'Delivery' ? 'Delivery' : 'Pickup', S.date ? (S.fulfil === 'Delivery' ? (S.address || 'Location to be confirmed') : 'At the café') + ', subject to confirmation' : '', 1],
      [S.shape === 'Cupcakes' ? 'Cupcakes' : 'Servings', S.servings ? S.servings + (e.size && S.shape !== 'Cupcakes' && S.shape !== 'Tiered' ? ' (' + e.size + ')' : '') : '', 2], ['Flavor', f ? f.name : '', 2],
      ['Finish', S.finish + (S.holiday ? ', ' + S.holiday + ' design' : ''), 3], ['Details', S.details.join(', '), 3], ['Message', S.message, 3], ['Budget', S.budget, 3]
    ];
    if (review) R = R.concat([['Photos', S.photos.length ? '<div class="thumbs">' + thumbs(false) + '</div>' : 'None added', 3, 1], ['Instructions', S.instructions || 'None', 3], ['Contact', S.name ? S.name + ', ' + S.phone + ', ' + S.email + ' (prefers ' + S.pref.toLowerCase() + ')' : '', 4]]);
    return R.filter(function (r) { return review ? true : true; }).map(function (r) {
      var v = r[1] ? (r[3] ? r[1] : esc(r[1])) : (review ? 'Not chosen' : 'Not yet chosen');
      return '<div><dt>' + esc(r[0]) + '</dt><dd' + (r[1] ? '' : ' class="is-empty"') + '>' + v + (review ? ' <button type="button" class="review__edit" data-go="' + r[2] + '">Change<span class="sr"> ' + esc(r[0]) + '</span></button>' : '') + '</dd></div>';
    }).join('');
  }
  function paintSide() {
    sum.innerHTML = rows(false);
    var e = estimate();
    guide.innerHTML = e.price !== null ? '<p class="eyebrow" style="margin:0 0 .3rem">Published starting price</p><p class="bguide__price">' + OX.money(e.price + (e.rush ? P().rushFee : 0)) + '</p>' + e.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '<p class="small">From Olexa’s 2025 price sheets. Not a quote.</p>'
      : '<p class="small">Choose a cake type and servings to see the published starting price.</p>';
  }
  function paintProg() {
    prog.innerHTML = STEPS.map(function (s, i) { return '<li class="' + (i < S.step ? 'is-done' : i === S.step ? 'is-now' : '') + '"' + (i === S.step ? ' aria-current="step"' : '') + '><b>' + (i + 1) + '</b>' + s + '</li>'; }).join('');
  }
  function paint(focus) {
    box.innerHTML = '<div class="bstep" data-step="' + S.step + '">' + render[S.step]() + '</div>';
    back.hidden = S.step === 0; next.textContent = S.step === 5 ? 'Send inquiry' : S.step === 4 ? 'Review inquiry' : 'Continue';
    err.hidden = true; paintProg(); paintSide();
    if (focus) { var h = $('h2', box); h.focus({ preventScroll: true }); var top = form.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }
  }
  function fail(msg, el) { err.textContent = msg; err.hidden = false; if (el) el.focus(); return false; }

  /* ---------- read + validate the current step ---------- */
  function check() {
    var bad = F.validate(box);
    if (S.step === 0) { if (!S.occasion) return fail('Please choose an occasion.', $('input[name=occasion]', box)); if (!S.shape) return fail('Please choose a type of cake.', $('input[name=shape]', box)); }
    if (S.step === 1) { if (!S.date) return fail('Please choose your event date.', $('input[name=date]', box)); if (notice().past) return fail('That date has passed. Please choose a date from today onward.', $('input[name=date]', box)); }
    if (S.step === 2) { if (bad.length || !(+S.servings > 0)) return fail('Please enter how many ' + (S.shape === 'Cupcakes' ? 'cupcakes' : 'servings') + ' you need.', $('input[name=servings]', box)); if (!S.flavor) return fail('Please choose a flavor.', $('input[name=flavor]:not(:disabled)', box)); }
    if (S.step === 3) { if (!S.finish) return fail('Please choose a finish, or “Not sure, please advise”.', $('input[name=finish]', box)); if (!S.budget) return fail('Please choose a budget range.', $('select[name=budget]', box)); }
    if (S.step === 4 && bad.length) return fail('Please check: ' + bad.map(F.label).join(', ') + '.', bad[0]);
    if (S.step === 5) {
      for (var i = 0; i < 5; i++) { var miss = [!S.occasion || !S.shape, !S.date || notice().past, !S.servings || !S.flavor || !OX.flavorAllowed(flavorObj(), S.date, P()), !S.finish || !S.budget, !S.name || !S.email || !S.phone][i]; if (miss) { S.step = i; paint(true); return fail('Please complete this step before sending.'); } }
      if (!S.agree) return fail('Please tick the box to confirm you understand this is an inquiry, not a confirmed order.', $('input[name=agree]', box));
    }
    return true;
  }

  /* ---------- events ---------- */
  form.addEventListener('input', function (e) {
    var t = e.target, n = t.name; if (!n) return;
    if (n === 'details') S.details = $$('input[name=details]:checked', box).map(function (x) { return x.value; });
    else if (t.type === 'checkbox') S[n] = t.checked;
    else if (t.type === 'radio') { if (t.checked) S[n] = t.value; }
    else S[n] = t.value;
    if (n === 'occasion') { if (isWedding() && !S.shape) { S.shape = 'Tiered'; var r = $('input[name=shape][value=Tiered]', box); if (r) r.checked = true; } $('#bn0').innerHTML = weddingNote(); }
    if (n === 'date') { $('#bn1').innerHTML = dateNotes(); var sel = $('select[name=time]', box); sel.innerHTML = timeOptions(); S.time = sel.value; }
    if (n === 'fulfil') $('#baddr').hidden = S.fulfil !== 'Delivery';
    if (n === 'servings') $('#bn2').innerHTML = sizeHint();
    err.hidden = true; paintSide();
  });
  form.addEventListener('change', function (e) { if (e.target.id === 'bfile') addFiles(e.target); });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-serv')) { var i = $('input[name=servings]', box); i.value = S.servings = b.getAttribute('data-serv'); $('#bn2').innerHTML = sizeHint(); paintSide(); }
    else if (b.hasAttribute('data-go')) { S.step = +b.getAttribute('data-go'); paint(true); }
    else if (b.hasAttribute('data-rm')) { S.photos.splice(+b.getAttribute('data-rm'), 1); photosChanged(); }
    else if (b.hasAttribute('data-pick')) { var src = b.getAttribute('data-pick'), at = S.photos.indexOf(src); if (at >= 0) S.photos.splice(at, 1); else if (S.photos.length >= MAX_PHOTOS) return fail('You can add up to ' + MAX_PHOTOS + ' inspiration photos. Remove one to add another.'); else S.photos.push(src); photosChanged(); }
  });
  function photosChanged() { var t = $('#bthumbs'), p = $('#bpicks'); if (t) t.innerHTML = thumbs(true); if (p) p.innerHTML = picks(); err.hidden = true; paintSide(); }
  function addFiles(input) {
    var files = Array.prototype.slice.call(input.files || []).filter(function (f) { return /^image\//.test(f.type); }); input.value = '';
    var room = MAX_PHOTOS - S.photos.length; if (files.length > room) fail('You can add up to ' + MAX_PHOTOS + ' inspiration photos.'); files = files.slice(0, Math.max(0, room));
    files.forEach(function (file) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var m = 900, k = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); if (S.photos.length < MAX_PHOTOS) { S.photos.push(c.toDataURL('image/jpeg', 0.72)); photosChanged(); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); fail('That file could not be read as a photo.'); };
      im.src = url;
    });
  }
  back.addEventListener('click', function () { if (S.step > 0) { S.step--; paint(true); } });
  next.addEventListener('click', function () {
    if (!check()) return;
    if (S.step < 5) { S.step++; paint(true); return; }
    send();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); next.click(); });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'file') { e.preventDefault(); next.click(); } });

  /* ---------- send (simulated): saved to this browser, never transmitted ---------- */
  function send() {
    var e = estimate(), f = flavorObj(), nt = notice();
    var data = { kind: isWedding() ? 'wedding' : 'cake', customer: { name: S.name.trim(), email: S.email.trim(), phone: S.phone.trim() }, contactPref: S.pref, occasion: S.occasion, eventDate: S.date,
      fulfil: S.fulfil, address: S.address.trim(), pickupTime: S.time, servings: +S.servings, shape: S.shape, size: e.size, flavor: f.name, finish: S.finish + (S.holiday ? ', holiday design: ' + S.holiday : ''),
      details: S.details.slice(), budget: S.budget, message: S.message.trim(), instructions: S.instructions.trim(), photos: S.photos.slice(), rush: !!(nt && nt.rush), guidePrice: e.price, quote: null, paid: false };
    var r = OX.addInquiry(data), trimmed = false;
    if (!r.saved) { OX.update(function (s) { var q = s.inquiries.filter(function (x) { return x.id === r.id; })[0]; if (q) q.photos = q.photos.filter(function (p) { return !/^data:/.test(p); }); }); trimmed = true; }
    S.done = r.id;
    $('.bnav', form).hidden = true; prog.hidden = true; $('#bdemo').hidden = true;
    box.innerHTML = '<div class="bdone"><p class="eyebrow">Inquiry received (demonstration)</p><h2 tabindex="-1">Thank you, ' + esc(S.name.trim().split(' ')[0]) + '.</h2><p class="ref">' + esc(r.id) + '</p>' +
      '<p>On the live site your inquiry would now be with the bakery, and a member of the staff would contact you by ' + esc(S.pref.toLowerCase()) + ' to confirm the details, the price and whether your date is available.</p>' +
      '<p><b>This is not a confirmed order.</b> Nothing is booked until Olexa’s confirms it with you' + (nt && nt.rush ? ', and same day or next day requests depend on what the bakery can accommodate' : '') + '.</p>' +
      '<p class="small">This is a demonstration: nothing was sent to Olexa’s or anyone else. The inquiry was saved in this browser only' + (trimmed ? ', without your uploaded photos because they were too large for the demonstration' : '') + '.</p>' +
      '<div class="btns"><a class="btn" href="admin.html#inquiries">See it arrive in the staff dashboard</a><a class="btn btn--ghost" href="cake-builder.html">Start another inquiry</a></div></div>';
    paintSide(); $('h2', box).focus({ preventScroll: true }); window.scrollTo({ top: Math.max(0, form.getBoundingClientRect().top + window.scrollY - 150), behavior: 'smooth' });
  }

  paint(false);
  OX.on(function () { if (!S.done) { if (S.step === 2 || S.step === 5) paint(false); else paintSide(); } });
})();
