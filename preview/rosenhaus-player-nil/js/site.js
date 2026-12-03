/* Public site. Every page is drawn from Store.config() (athlete.config.js plus
 * any edits saved from the dashboard), so one codebase serves any athlete. */
(function () {
  var C = Store.config();
  var A = C.athlete;
  var B = document.documentElement.getAttribute('data-base') || '';
  var PAGE = document.body.getAttribute('data-page');
  var FULL = A.first + ' ' + A.last;
  var MARK = (C.brand.mark || (A.first.charAt(0) + A.last.charAt(0) + A.number)).toUpperCase();

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  function money(n) { return '$' + Number(n).toLocaleString('en-US'); }
  function fmtDate(iso) {
    var d = new Date(iso + (iso.length === 10 ? 'T12:00:00Z' : ''));
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  }
  function dayParts(iso) {
    var d = new Date(iso + 'T12:00:00Z');
    return { m: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }), d: d.getUTCDate(), y: d.getUTCFullYear() };
  }
  function img(name, alt, cls, eager) {
    return '<img class="' + (cls || '') + '" src="' + B + 'img/' + esc(name) + '.webp" srcset="' + B + 'img/' + esc(name) + '-sm.webp 640w, ' + B + 'img/' + esc(name) + '.webp 1024w" sizes="(max-width:700px) 100vw, 60vw" alt="' + esc(alt || '') + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function luminance(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return 1;
    var n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /* ---------- brand colour from config ---------- */
  var accent = /^#[0-9a-f]{6}$/i.test(C.brand.accent) ? C.brand.accent : '#C6FF1A';
  document.documentElement.style.setProperty('--accent', accent);
  document.documentElement.style.setProperty('--on-accent', luminance(accent) > 0.45 ? '#050505' : '#ffffff');

  var seasons = C.seasons || [];
  var last = seasons[seasons.length - 1] || { rec: 0, yds: 0, td: 0, games: 0, year: '' };
  var career = seasons.reduce(function (t, s) {
    return { games: t.games + +s.games, rec: t.rec + +s.rec, yds: t.yds + +s.yds, td: t.td + +s.td };
  }, { games: 0, rec: 0, yds: 0, td: 0 });
  function ypc(s) { return s.rec ? (s.yds / s.rec).toFixed(1) : '0.0'; }
  var followers = C.audience.platforms.reduce(function (t, p) { return t + (+p.followers || 0); }, 0);

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.500a3 3 0 0 1 6 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h18M3 16h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  var NAV = [
    ['Profile', 'profile/'], ['Highlights', 'highlights/'], ['Partnerships', 'partnerships/'], ['Media kit', 'media-kit/'],
    ['Shop', 'shop/'], ['Appearances', 'appearances/'], ['Community', 'community/'], ['Contact', 'contact/']
  ];
  var PAGE_PATH = { profile: 'profile/', highlights: 'highlights/', partnerships: 'partnerships/', mediakit: 'media-kit/', shop: 'shop/', appearances: 'appearances/', community: 'community/', contact: 'contact/' };

  /* ---------- merchandise drawings (no product photos exist for a fictional athlete) ---------- */
  function art(kind) {
    var n = esc(A.number), m = esc(MARK), a = 'var(--accent)';
    var body = {
      tee: '<path d="M70 40l40-18c6 12 34 12 40 0l40 18 26 40-28 16-12-18v122H84V78L72 96 44 80z" fill="#16181b" stroke="#3a3e44"/><text x="130" y="150" text-anchor="middle" font-size="84" fill="' + a + '" class="art-t">' + n + '</text>',
      tee2: '<path d="M70 40l40-18c6 12 34 12 40 0l40 18 26 40-28 16-12-18v122H84V78L72 96 44 80z" fill="#f1f2ec" stroke="#3a3e44"/><g fill="none" stroke="#050505" stroke-width="2.500"><path d="M130 176V96"/><path d="M130 150l-30-14M130 150l30-14M130 126l-34-26M130 126l34-26M130 104l-22-30M130 104l22-30"/></g><circle cx="130" cy="180" r="4" fill="#050505"/>',
      hoodie: '<path d="M96 30c8-14 60-14 68 0l34 22 24 70-26 8-10-26v98H74v-98l-10 26-26-8 24-70z" fill="#16181b" stroke="#3a3e44"/><path d="M104 34c6 26 46 26 52 0" fill="none" stroke="#3a3e44"/><path d="M100 150h60v34h-60z" fill="none" stroke="#3a3e44"/><text x="130" y="122" text-anchor="middle" font-size="44" fill="' + a + '" class="art-t">' + m + '</text>',
      hoodie2: '<path d="M96 30c8-14 60-14 68 0l34 22 24 70-26 8-10-26v98H74v-98l-10 26-26-8 24-70z" fill="' + a + '" stroke="#050505"/><path d="M104 34c6 26 46 26 52 0" fill="none" stroke="#050505"/><path d="M100 150h60v34h-60z" fill="none" stroke="#050505"/><text x="130" y="126" text-anchor="middle" font-size="62" fill="#050505" class="art-t">' + n + '</text>',
      hat: '<path d="M52 136c0-56 36-84 78-84s78 28 78 84z" fill="#16181b" stroke="#3a3e44"/><path d="M44 136h172c18 8 26 20 22 30-40-12-176-12-204 0-4-12 0-24 10-30z" fill="#0c0d0f" stroke="#3a3e44"/><text x="130" y="118" text-anchor="middle" font-size="40" fill="' + a + '" class="art-t">' + m + '</text>',
      photo: '<rect x="62" y="28" width="136" height="174" fill="#f1f2ec"/><rect x="74" y="40" width="112" height="126" fill="#16181b"/><text x="130" y="128" text-anchor="middle" font-size="76" fill="' + a + '" class="art-t">' + n + '</text><path d="M84 186c10-12 16 8 26-4s14 10 24 0 18 6 40-6" fill="none" stroke="#050505" stroke-width="2"/>',
      helmet: '<path d="M54 132c0-52 38-86 86-86 44 0 74 30 74 70 0 14-6 22-18 22h-52l-10 34H86c-20 0-32-16-32-40z" fill="#16181b" stroke="#3a3e44"/><path d="M144 138h62M150 160h48M144 138l-10 44M206 138l-8 34" fill="none" stroke="#9aa0a6" stroke-width="3"/><path d="M96 54c28 10 44 34 48 70" fill="none" stroke="' + a + '" stroke-width="6"/><path d="M78 150c14-8 24 6 36-2" fill="none" stroke="#f1f2ec" stroke-width="2"/>',
      poster: '<rect x="58" y="22" width="144" height="190" fill="#0c0d0f" stroke="#3a3e44"/><text x="130" y="156" text-anchor="middle" font-size="150" fill="none" stroke="' + a + '" stroke-width="2" class="art-t">' + n + '</text><text x="130" y="198" text-anchor="middle" font-size="13" fill="#f1f2ec" class="art-s">1 / 77</text>'
    }[kind] || '';
    return '<svg class="art" viewBox="0 0 260 230" role="img" aria-label="Illustration">' + body + '</svg>';
  }

  /* ---------- shell ---------- */
  function shell() {
    var cur = PAGE_PATH[PAGE];
    var links = NAV.map(function (n) {
      return '<a href="' + B + n[1] + '"' + (cur === n[1] ? ' aria-current="page"' : '') + '>' + n[0] + '</a>';
    }).join('');
    var top = '<a class="skip" href="#main">Skip to content</a>' +
      '<p class="ribbon">Concept site. ' + esc(FULL) + ' is a fictional athlete and all details are demonstration content.</p>' +
      '<header class="hd" data-hd><div class="hd__in">' +
      '<a class="mark" href="' + B + '" aria-label="' + esc(FULL) + ', home">' + esc(MARK) + '</a>' +
      '<nav class="hd__nav" aria-label="Main">' + links + '</nav>' +
      '<div class="hd__tools">' +
      (PAGE === 'partnerships' ? '' : '<a class="btn btn--accent btn--sm hd__cta" href="' + B + 'partnerships/#inquire">Partner with ' + esc(A.first) + '</a>') +
      '<button class="ib" type="button" data-open="cart" aria-label="Open cart">' + ICON.bag + '<span class="ib__n" data-cart-n hidden>0</span></button>' +
      '<button class="ib hd__menu" type="button" data-open="menu" aria-label="Open menu">' + ICON.menu + '</button>' +
      '</div></div></header>';

    var foot = '<footer class="ft"><div class="wrap">' +
      '<div class="ft__top"><a class="mark mark--xl" href="' + B + '">' + esc(MARK) + '</a>' +
      '<nav class="ft__nav" aria-label="Footer">' + NAV.map(function (n) { return '<a href="' + B + n[1] + '">' + n[0] + '</a>'; }).join('') + '</nav></div>' +
      '<div class="ft__note">' +
      '<p><strong>This is a demonstration.</strong> ' + esc(FULL) + ' is a fictional athlete. The biography, statistics, audience numbers, partners, packages, prices, events and merchandise on this site are invented to show how an athlete website could work. No real athlete, university or company is represented or has endorsed it. Photos are public-domain images of other people and are not ' + esc(A.first) + '.</p>' +
      '<p>An example of an athlete website that could be powered and managed by Rosenhaus Sports Representation. ' + esc(FULL) + ' is not an RSR client. Concept by Williams Digital.</p>' +
      '<p class="ft__links"><a href="' + B + '../rosenhaus-sports/">Agency site concept</a><a href="' + B + '../rosenhaus-sports/marketing-nil/">Marketing and NIL at the agency</a><a href="' + B + 'admin/">Open the athlete dashboard</a></p>' +
      '</div></div></footer>';

    var dialogs =
      '<dialog class="dlg dlg--menu" data-dlg="menu" aria-label="Menu"><div class="dlg__bar"><span class="mark">' + esc(MARK) + '</span><button class="ib" type="button" data-close aria-label="Close menu">' + ICON.close + '</button></div>' +
      '<nav class="mnav" aria-label="Menu"><a href="' + B + '">Home</a>' + links + '</nav>' +
      '<a class="btn btn--accent" href="' + B + 'partnerships/#inquire">Partner with ' + esc(A.first) + '</a></dialog>' +
      '<dialog class="dlg dlg--side" data-dlg="cart" aria-label="Cart"><div class="dlg__bar"><h2 class="dlg__t">Cart</h2><button class="ib" type="button" data-close aria-label="Close cart">' + ICON.close + '</button></div><div data-cart-body></div></dialog>' +
      '<dialog class="dlg dlg--mid" data-dlg="view" aria-label="Viewer"><button class="ib dlg__x" type="button" data-close aria-label="Close">' + ICON.close + '</button><div data-view-body></div></dialog>' +
      '<div class="toast" data-toast role="status" aria-live="polite"></div>';

    var sticky = (PAGE === 'home' || PAGE === 'profile' || PAGE === 'highlights' || PAGE === 'mediakit')
      ? '<a class="dock" href="' + B + 'partnerships/#inquire">Partner with ' + esc(A.first) + ICON.arrow + '</a>' : '';

    var main = $('#main');
    main.insertAdjacentHTML('beforebegin', top);
    main.insertAdjacentHTML('afterend', foot + dialogs + sticky);
    document.title = (PAGE === 'home' ? '' : document.title.split('|')[0].trim() + ' | ') + FULL + ', ' + A.position + ' No. ' + A.number;
  }

  /* ---------- shared pieces ---------- */
  function pageHead(title, lede, extra) {
    return '<section class="ph"><div class="wrap"><h1 class="ph__t">' + title + '</h1>' + (lede ? '<p class="ph__l">' + lede + '</p>' : '') + (extra || '') + '</div><span class="ph__n" aria-hidden="true">' + esc(A.number) + '</span></section>';
  }
  function demoTag(text) { return '<span class="demo">' + (text || 'Illustrative demo figures') + '</span>'; }

  function eventRows(limit) {
    var ev = (C.events || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (limit) ev = ev.slice(0, limit);
    if (!ev.length) return '<p class="muted">No events are scheduled. Add one from the dashboard.</p>';
    return '<ul class="ev">' + ev.map(function (e) {
      var p = dayParts(e.date);
      return '<li class="ev__i"><time class="ev__d" datetime="' + esc(e.date) + '"><b>' + p.d + '</b><span>' + p.m + ' ' + p.y + '</span></time><div><h3 class="ev__t">' + esc(e.title) + '</h3><p class="muted">' + esc(e.place) + '</p></div><span class="ev__k">' + esc(e.kind) + '</span></li>';
    }).join('') + '</ul>';
  }

  function tile(h) {
    var isV = h.type === 'video';
    return '<button class="tile' + (isV ? ' tile--v' : '') + '" type="button" data-hl="' + esc(h.id) + '" data-cat="' + esc(h.cat) + '">' +
      img(h.img, '', 'tile__img') +
      (isV ? '<span class="tile__play">' + ICON.play + '</span><span class="tile__len">' + esc(h.length) + '</span>' : '') +
      '<span class="tile__cap"><span class="tile__k">' + (isV ? 'Video preview' : 'Photo') + '</span><span class="tile__t">' + esc(h.title) + '</span></span></button>';
  }

  function product(p) {
    return '<article class="pr"><button class="pr__art" type="button" data-prod="' + esc(p.id) + '" aria-label="View ' + esc(p.name) + '">' + art(p.kind) + (p.collection !== 'Core' ? '<span class="pr__tag">' + esc(p.collection) + '</span>' : '') + '</button>' +
      '<div class="pr__row"><h3 class="pr__n">' + esc(p.name) + '</h3><span class="pr__p">' + money(p.price) + '</span></div>' +
      '<button class="lk" type="button" data-prod="' + esc(p.id) + '">Choose options</button></article>';
  }

  function newsletter() {
    return '<form class="nl" data-form="subscribers" novalidate><label for="nl-email">Fan newsletter</label><p class="muted">Camp dates, drops and game-week notes, a few times a season.</p>' +
      '<div class="nl__row"><input id="nl-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com"><button class="btn btn--accent" type="submit">Join the list</button></div>' +
      '<p class="fine">Demo sign-up. No email provider is connected, so nothing is sent.</p></form>';
  }

  /* ---------- forms ---------- */
  function field(f) {
    var id = 'f-' + f.name, req = f.req ? ' required' : '', lab = '<label for="' + id + '">' + f.label + (f.req ? '' : ' <span class="opt">optional</span>') + '</label>';
    var ctl;
    if (f.type === 'select') ctl = '<div class="sel"><select id="' + id + '" name="' + f.name + '"' + req + '><option value="">Choose one</option>' + f.options.map(function (o) { return '<option' + (f.value === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
    else if (f.type === 'textarea') ctl = '<textarea id="' + id + '" name="' + f.name + '" rows="5"' + req + '></textarea>';
    else ctl = '<input id="' + id + '" name="' + f.name + '" type="' + (f.type || 'text') + '"' + req + (f.ac ? ' autocomplete="' + f.ac + '"' : '') + '>';
    return '<div class="fld' + (f.wide ? ' fld--wide' : '') + '">' + lab + ctl + '<p class="err" hidden></p></div>';
  }
  function form(key, fields, submit, hidden) {
    return '<form class="fm" data-form="' + key + '" novalidate>' + (hidden || '') + '<div class="fm__grid">' + fields.map(field).join('') + '</div>' +
      '<div class="fm__foot"><button class="btn btn--accent" type="submit">' + submit + '</button><p class="fine">Demo form. Nothing is emailed or sent anywhere. Your entry is saved to the demo dashboard in this browser.</p></div></form>';
  }
  var DONE = {
    inquiries: ['Inquiry saved', 'In a live site this would reach ' + esc(A.first) + '\'s team by email and land in their pipeline. In this demo it was saved to the dashboard on this device only. Nothing was sent.'],
    bookings: ['Request saved', 'In a live site this would go to the booking team. In this demo it was saved to the dashboard on this device only. Nothing was sent.'],
    messages: ['Message saved', 'In a live site this would be routed to the right inbox. In this demo it was saved to the dashboard on this device only. Nothing was sent.'],
    subscribers: ['You are on the demo list', 'No email provider is connected, so no emails will be sent. The address was saved to the dashboard on this device only.']
  };
  function wireForms() {
    document.addEventListener('submit', function (e) {
      var f = e.target.closest('[data-form]');
      if (!f) return;
      e.preventDefault();
      var ok = true, first;
      $$('input,select,textarea', f).forEach(function (el) {
        var err = el.closest('.fld') && $('.err', el.closest('.fld'));
        var bad = !el.checkValidity();
        el.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (err) { err.hidden = !bad; err.textContent = bad ? (el.validity.valueMissing ? 'This field is needed.' : 'Check this entry.') : ''; }
        if (bad && !first) first = el;
        if (bad) ok = false;
      });
      if (!ok) { first.focus(); return; }
      var key = f.getAttribute('data-form'), rec = {};
      new FormData(f).forEach(function (v, k) { rec[k] = String(v).trim().slice(0, 2000); });
      if (key === 'inquiries') { rec.status = Store.statuses[0]; rec.notes = []; }
      if (key === 'bookings') { rec.status = Store.bookingStatuses[0]; rec.notes = []; }
      var saved = Store.add(key, rec);
      var d = DONE[key];
      var box = document.createElement('div');
      box.className = 'done';
      box.setAttribute('tabindex', '-1');
      box.innerHTML = '<h3>' + d[0] + '</h3><p>' + d[1] + '</p><p class="done__ref">Reference ' + esc(saved.id) + '</p><div class="done__btns"><a class="btn btn--line" href="' + B + 'admin/">See it in the dashboard</a><button class="lk" type="button" data-again>Send another</button></div>';
      f.hidden = true;
      f.parentNode.insertBefore(box, f.nextSibling);
      box.focus();
      box.querySelector('[data-again]').addEventListener('click', function () { box.remove(); f.reset(); f.hidden = false; });
    });
  }

  /* ---------- cart ---------- */
  function cartCount() { return Store.cart().reduce(function (t, i) { return t + i.qty; }, 0); }
  function cartTotal() { return Store.cart().reduce(function (t, i) { return t + i.qty * i.price; }, 0); }
  function drawCart(step) {
    var c = Store.cart(), body = $('[data-cart-body]'), n = $('[data-cart-n]');
    n.textContent = cartCount(); n.hidden = !cartCount();
    $('[data-open="cart"]').setAttribute('aria-label', 'Open cart, ' + cartCount() + ' items');
    if (!body) return;
    if (step === 'checkout') {
      body.innerHTML = '<div class="co"><h3>Checkout stops here in the demo</h3><p>No order was placed and no payment was taken.</p><p>In a live site this step hands the cart to a payment provider such as Stripe Checkout or a Shopify store. Orders, tax, shipping and receipts are handled there, and sales show up in the athlete dashboard.</p><p class="co__sum">Cart at this step: ' + cartCount() + ' items, ' + money(cartTotal()) + '</p><button class="btn btn--line" type="button" data-cart-back>Back to cart</button></div>';
      return;
    }
    if (!c.length) { body.innerHTML = '<p class="muted cart__empty">Your cart is empty.</p><a class="btn btn--line" href="' + B + 'shop/">Browse the shop</a>'; return; }
    body.innerHTML = '<ul class="cart">' + c.map(function (i, x) {
      return '<li><div><b>' + esc(i.name) + '</b><span class="muted">' + esc(i.size) + '</span></div><div class="qty"><button type="button" data-q="' + x + ',-1" aria-label="One fewer ' + esc(i.name) + '">&minus;</button><span>' + i.qty + '</span><button type="button" data-q="' + x + ',1" aria-label="One more ' + esc(i.name) + '">+</button></div><span>' + money(i.qty * i.price) + '</span></li>';
    }).join('') + '</ul><div class="cart__tot"><span>Subtotal</span><b>' + money(cartTotal()) + '</b></div><button class="btn btn--accent btn--full" type="button" data-checkout>Continue to checkout</button><p class="fine">Demo cart. Prices are placeholders and nothing can be purchased.</p>';
  }
  function addToCart(p, size) {
    var c = Store.cart(), hit = c.filter(function (i) { return i.id === p.id && i.size === size; })[0];
    if (hit) hit.qty++; else c.push({ id: p.id, name: p.name, price: +p.price, size: size, qty: 1 });
    Store.setCart(c);
    Store.add('cartlog', { action: 'Added to cart', item: p.name, detail: 'Size ' + size });
    drawCart();
    toast(p.name + ' added to cart');
  }

  /* ---------- dialogs ---------- */
  function openDlg(name) { var d = $('[data-dlg="' + name + '"]'); if (d && !d.open) d.showModal(); return d; }
  function toast(msg) {
    var t = $('[data-toast]'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }
  function viewHighlight(id) {
    var h = (C.highlights || []).filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var body = $('[data-view-body]');
    if (h.type === 'video') {
      body.innerHTML = '<div class="vp">' + img(h.img, '', 'vp__img') + '<div class="vp__over"><span class="vp__play">' + ICON.play + '</span><p class="vp__msg">Preview tile. No video file is attached in this demo.</p></div></div><h3 class="vp__t">' + esc(h.title) + ' <span class="muted">' + esc(h.length) + '</span></h3><p class="muted">' + (h.url ? 'A link has been added for this clip: <a href="' + esc(h.url) + '" target="_blank" rel="noopener">open the video</a>.' : 'On a live site the clip plays here, from YouTube, Vimeo or a hosted file. The team adds the link from the dashboard.') + '</p>';
    } else {
      body.innerHTML = '<figure class="lb">' + img(h.img, h.title, 'lb__img') + '<figcaption>' + esc(h.title) + ' <span class="muted">Stand-in photography. Not ' + esc(A.first) + '.</span></figcaption></figure>';
    }
    openDlg('view');
  }
  function viewProduct(id) {
    var p = (C.merch || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    $('[data-view-body]').innerHTML = '<div class="pd"><div class="pd__art">' + art(p.kind) + '</div><div><p class="demo">' + esc(p.collection) + ' collection, concept product</p><h3 class="pd__n">' + esc(p.name) + '</h3><p class="pd__p">' + money(p.price) + '</p><p>' + esc(p.desc) + '</p>' +
      '<label for="pd-size">Size</label><div class="sel"><select id="pd-size">' + p.sizes.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select></div>' +
      '<button class="btn btn--accent btn--full" type="button" data-add="' + esc(p.id) + '">Add to cart</button><p class="fine">Drawings stand in for product photos. Price is a placeholder.</p></div></div>';
    openDlg('view');
  }
  function wireUI() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open],[data-close],[data-hl],[data-prod],[data-add],[data-q],[data-checkout],[data-cart-back],[data-soc],[data-filter],dialog');
      if (!t) return;
      if (t.matches('dialog')) { if (e.target === t) t.close(); return; }
      if (t.hasAttribute('data-open')) { var d = openDlg(t.getAttribute('data-open')); if (t.getAttribute('data-open') === 'cart') drawCart(); return d; }
      if (t.hasAttribute('data-close')) return t.closest('dialog').close();
      if (t.hasAttribute('data-hl')) return viewHighlight(t.getAttribute('data-hl'));
      if (t.hasAttribute('data-prod')) return viewProduct(t.getAttribute('data-prod'));
      if (t.hasAttribute('data-add')) {
        var p = C.merch.filter(function (x) { return x.id === t.getAttribute('data-add'); })[0];
        addToCart(p, $('#pd-size').value); t.closest('dialog').close(); openDlg('cart'); return;
      }
      if (t.hasAttribute('data-q')) {
        var q = t.getAttribute('data-q').split(','), c = Store.cart();
        c[+q[0]].qty += +q[1]; if (c[+q[0]].qty < 1) c.splice(+q[0], 1);
        Store.setCart(c); return drawCart();
      }
      if (t.hasAttribute('data-checkout')) { Store.add('cartlog', { action: 'Reached checkout step', item: cartCount() + ' items', detail: money(cartTotal()) + ' cart' }); return drawCart('checkout'); }
      if (t.hasAttribute('data-cart-back')) return drawCart();
      if (t.hasAttribute('data-soc')) return toast(t.getAttribute('data-soc') + ' is a demo handle. No real account is linked.');
      if (t.hasAttribute('data-filter')) {
        var grp = t.closest('[data-filters]'), val = t.getAttribute('data-filter'), target = $(grp.getAttribute('data-filters'));
        $$('[data-filter]', grp).forEach(function (b) { b.setAttribute('aria-pressed', b === t ? 'true' : 'false'); });
        var shown = 0;
        $$('[data-cat]', target).forEach(function (el) { var on = val === 'All' || el.getAttribute('data-cat') === val; el.hidden = !on; if (on) shown++; });
        var cnt = $('[data-count]', grp.parentNode); if (cnt) cnt.textContent = shown + (shown === 1 ? ' item' : ' items');
      }
    });
    var hd = $('[data-hd]');
    function onScroll() { hd.classList.toggle('is-stuck', window.scrollY > 40); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  function filters(list, target, label) {
    var cats = ['All'].concat(list.filter(function (v, i, a) { return a.indexOf(v) === i; }));
    return '<div class="chips" role="group" aria-label="' + label + '" data-filters="' + target + '">' + cats.map(function (c, i) { return '<button type="button" class="chip" data-filter="' + esc(c) + '" aria-pressed="' + (i === 0) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
  }
  function socials() {
    return '<ul class="soc">' + C.audience.platforms.map(function (p) {
      var inner = '<b>' + esc(p.name) + '</b><span>' + esc(p.handle) + '</span>';
      return '<li>' + (p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<button type="button" data-soc="' + esc(p.handle) + '">' + inner + '</button>') + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- pages ---------- */
  var PAGES = {};

  PAGES.home = function () {
    var feat = C.highlights.filter(function (h) { return h.id === C.home.featuredHighlight; })[0] || C.highlights[0];
    var vids = C.highlights.filter(function (h) { return h.type === 'video' && h !== feat; }).slice(0, 4);
    return '<section class="hero" data-hero>' +
      '<div class="hero__bg">' + img(C.home.heroImage || 'lights', '', '', true) + '</div>' +
      '<div class="hero__seven" data-seven aria-hidden="true" style="background-image:url(' + B + 'img/' + esc(C.home.heroImage || 'lights') + '.webp)" data-len="' + String(A.number).length + '">' + esc(A.number) + '</div>' +
      '<svg class="hero__route" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true"><path class="hero__stem" d="M770 700V320" pathLength="1"/><path class="hero__break" d="M770 320L900 120" pathLength="1"/></svg>' +
      '<span class="hero__catch" aria-hidden="true"></span>' +
      '<div class="wrap hero__in">' +
      '<h1 class="hero__h"><span class="ln"><span>' + esc(FULL) + '.</span></span><span class="ln ln--a"><span>' + esc(C.home.line2) + '</span></span></h1>' +
      '<p class="hero__p">' + esc(C.home.intro) + '</p>' +
      '<div class="hero__btns"><a class="btn btn--accent" href="' + B + 'highlights/">' + ICON.play + 'View highlights</a><a class="btn btn--line" href="' + B + 'partnerships/#inquire">Partner with ' + esc(A.first) + '</a></div>' +
      '<dl class="spec"><div><dt>Position</dt><dd>' + esc(A.position) + '</dd></div><div><dt>Number</dt><dd>' + esc(A.number) + '</dd></div><div><dt>Class</dt><dd>' + esc(A.classYear) + '</dd></div><div><dt>Height</dt><dd>' + esc(A.height) + '</dd></div><div><dt>Weight</dt><dd>' + esc(A.weight) + '</dd></div></dl>' +
      '</div><a class="hero__scroll" href="#season"><span>Scroll</span></a></section>' +

      '<section class="band" id="season"><div class="wrap band__in"><div class="band__lab"><h2 class="h3">' + esc(last.year) + ' season</h2>' + demoTag() + '</div>' +
      '<dl class="big"><div><dd>' + num(last.rec) + '</dd><dt>Receptions</dt></div><div><dd>' + num(last.yds) + '</dd><dt>Receiving yards</dt></div><div><dd>' + num(last.td) + '</dd><dt>Touchdowns</dt></div><div><dd>' + ypc(last) + '</dd><dt>Yards per catch</dt></div></dl></div></section>' +

      '<section class="sec"><div class="wrap split"><figure class="frame">' + img('cleats', 'Players standing on a sideline, seen from the knees down') + '<figcaption>Stand-in photography</figcaption></figure>' +
      '<div><h2 class="h1">He played quarterback until tenth grade.</h2><p class="lead">' + esc(A.shortBio) + '</p><a class="btn btn--line" href="' + B + 'profile/">Read his story' + ICON.arrow + '</a></div></div></section>' +

      '<section class="sec sec--dark"><div class="wrap"><div class="sec__hd"><h2 class="h1">Watch him work.</h2><a class="lk" href="' + B + 'highlights/">All highlights</a></div>' +
      '<div class="hl">' + '<div class="hl__feat">' + tile(feat) + '</div><div class="hl__rest swipe">' + vids.map(tile).join('') + '</div></div></div></section>' +

      '<section class="sec"><div class="wrap"><div class="sec__hd"><h2 class="h1">Put your brand next to number ' + esc(A.number) + '.</h2></div><div class="pl"><ol class="pl__list">' +
      C.partnerships.categories.map(function (c) { return '<li><a href="' + B + 'partnerships/"><span class="pl__t">' + esc(c.title) + '</span><span class="pl__d">' + esc(c.text) + '</span></a></li>'; }).join('') +
      '</ol><aside class="pl__side"><p class="pl__num">' + num(followers) + '</p><p>followers across ' + C.audience.platforms.length + ' platforms ' + demoTag('illustrative') + '</p><a class="btn btn--accent" href="' + B + 'partnerships/#inquire">Become a brand partner</a><a class="lk" href="' + B + 'media-kit/">Open the media kit</a></aside></div></div></section>' +

      '<section class="sec sec--dark"><div class="wrap"><div class="sec__hd"><h2 class="h1">Wear the ' + esc(A.number) + '.</h2><a class="lk" href="' + B + 'shop/">Shop everything</a></div><div class="swipe swipe--pr">' + C.merch.slice(0, 4).map(product).join('') + '</div></div></section>' +

      '<section class="sec"><div class="wrap two"><div><h2 class="h2">Where to find him next</h2>' + eventRows(3) + '<a class="lk" href="' + B + 'appearances/">Book ' + esc(A.first) + ' for your event</a></div><div class="panel">' + newsletter() + '</div></div></section>';
  };

  PAGES.profile = function () {
    return pageHead(esc(FULL), esc(A.shortBio), '<dl class="spec spec--ph"><div><dt>Position</dt><dd>' + esc(A.position) + '</dd></div><div><dt>Number</dt><dd>' + esc(A.number) + '</dd></div><div><dt>Class</dt><dd>' + esc(A.classYear) + '</dd></div><div><dt>Height</dt><dd>' + esc(A.height) + '</dd></div><div><dt>Weight</dt><dd>' + esc(A.weight) + '</dd></div><div><dt>Hometown</dt><dd>' + esc(A.hometown) + '</dd></div></dl>') +
      '<section class="sec"><div class="wrap split split--rev"><div><h2 class="h2">Biography</h2>' + A.bio.map(function (p) { return '<p class="lead">' + esc(p) + '</p>'; }).join('') + '<h3 class="h3 mt">On the field</h3><p>' + esc(A.background) + '</p></div>' +
      '<figure class="frame">' + img('dusk', 'A quarterback in silhouette warming up at dusk under a light tower') + '<figcaption>Stand-in photography. Not ' + esc(A.first) + '.</figcaption></figure></div></section>' +

      '<section class="sec sec--dark"><div class="wrap"><div class="sec__hd"><h2 class="h2">Career numbers</h2>' + demoTag() + '</div><div class="tw"><table class="tb"><thead><tr><th scope="col">Season</th><th scope="col">Class</th><th scope="col">Games</th><th scope="col">Rec</th><th scope="col">Yards</th><th scope="col">Avg</th><th scope="col">TD</th></tr></thead><tbody>' +
      seasons.map(function (s) { return '<tr><th scope="row">' + esc(s.year) + '</th><td>' + esc(s.cls) + '</td><td>' + num(s.games) + '</td><td>' + num(s.rec) + '</td><td>' + num(s.yds) + '</td><td>' + ypc(s) + '</td><td>' + num(s.td) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><th scope="row">Career</th><td></td><td>' + num(career.games) + '</td><td>' + num(career.rec) + '</td><td>' + num(career.yds) + '</td><td>' + ypc(career) + '</td><td>' + num(career.td) + '</td></tr></tfoot></table></div>' +
      '<ul class="acc">' + A.accomplishments.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div></section>' +

      '<section class="sec"><div class="wrap"><h2 class="h2">The route so far</h2><ol class="tl">' + C.timeline.map(function (t) { return '<li><span class="tl__y">' + esc(t.year) + '</span><div><h3 class="tl__t">' + esc(t.title) + '</h3><p class="muted">' + esc(t.text) + '</p></div></li>'; }).join('') + '</ol></div></section>' +

      '<section class="sec sec--dark"><div class="wrap two"><div><h2 class="h2">What he stands on</h2><ul class="vals">' + A.values.map(function (v) { return '<li><h3>' + esc(v.title) + '</h3><p class="muted">' + esc(v.text) + '</p></li>'; }).join('') + '</ul></div>' +
      '<div><h2 class="h2">Away from football</h2><ul class="tags">' + A.interests.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul><h2 class="h2 mt">In the community</h2><ul class="vals">' + C.community.map(function (v) { return '<li><h3>' + esc(v.title) + '</h3><p class="muted">' + esc(v.text) + '</p></li>'; }).join('') + '</ul></div></div></section>';
  };

  PAGES.highlights = function () {
    var feat = C.highlights.filter(function (h) { return h.id === C.home.featuredHighlight; })[0] || C.highlights[0];
    var rest = C.highlights.filter(function (h) { return h !== feat; });
    return pageHead('Highlights', 'Plays, game photography, interviews and what happens when the cameras are usually off.') +
      '<section class="sec sec--tight"><div class="wrap"><div class="hl__solo">' + tile(feat) + '<p class="muted">' + esc(feat.note || '') + '</p></div></div></section>' +
      '<section class="sec sec--dark"><div class="wrap"><div class="frow">' + filters(rest.map(function (h) { return h.cat; }), '#hl-grid', 'Filter highlights') + '<span class="muted" data-count>' + rest.length + ' items</span></div>' +
      '<div class="grid-hl" id="hl-grid">' + rest.map(tile).join('') + '</div><p class="fine">Video tiles are previews with no file attached. Photos are public-domain stand-ins and do not show ' + esc(A.first) + '.</p></div></section>';
  };

  PAGES.partnerships = function () {
    var P = C.partnerships;
    return pageHead('Partnerships', esc(P.intro), '<a class="btn btn--accent" href="#inquire">Become a brand partner</a>') +
      '<section class="sec"><div class="wrap"><h2 class="h2">Ways to work together</h2><ul class="cats">' + P.categories.map(function (c) { return '<li><h3>' + esc(c.title) + '</h3><p class="muted">' + esc(c.text) + '</p></li>'; }).join('') + '</ul></div></section>' +
      '<section class="sec sec--dark"><div class="wrap"><div class="sec__hd"><h2 class="h2">Example packages</h2>' + demoTag('Sample packages and ranges, not approved rates') + '</div><div class="pk swipe">' + P.packages.map(function (p, i) {
        return '<article class="pk__c' + (i === 1 ? ' pk__c--mid' : '') + '"><h3 class="pk__n">' + esc(p.name) + '</h3><p class="pk__r">' + esc(p.range) + '</p><p>' + esc(p.summary) + '</p><ul>' + p.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><a class="lk" href="#inquire" data-pick="' + esc(p.range) + '">Ask about ' + esc(p.name) + '</a></article>';
      }).join('') + '</div></div></section>' +
      (P.sponsorsShow && P.sponsors.length ? '<section class="sec sec--tight"><div class="wrap"><div class="sec__hd"><h2 class="h3">Current partners</h2>' + demoTag('Fictional demo brands') + '</div><ul class="sp">' + P.sponsors.map(function (s) { return '<li><b>' + esc(s.name) + '</b><span class="muted">' + esc(s.role) + '</span></li>'; }).join('') + '</ul></div></section>' : '') +
      '<section class="sec sec--form" id="inquire"><div class="wrap narrow"><h2 class="h1">Tell us about your brand.</h2><p class="lead">A few details are enough to start. ' + esc(A.first) + '\'s team reads every inquiry.</p>' +
      form('inquiries', [
        { name: 'company', label: 'Company name', req: 1, ac: 'organization' },
        { name: 'contact', label: 'Contact person', req: 1, ac: 'name' },
        { name: 'email', label: 'Email', type: 'email', req: 1, ac: 'email' },
        { name: 'phone', label: 'Phone', type: 'tel', ac: 'tel' },
        { name: 'category', label: 'Partnership category', type: 'select', req: 1, options: P.categories.map(function (c) { return c.title; }) },
        { name: 'budget', label: 'Estimated budget', type: 'select', req: 1, options: P.packages.map(function (p) { return p.range; }).concat(['Not sure yet']) },
        { name: 'date', label: 'Preferred campaign date', type: 'date' },
        { name: 'description', label: 'Project description', type: 'textarea', req: 1, wide: 1 }
      ], 'Send inquiry') + '</div></section>';
  };

  PAGES.mediakit = function () {
    var maxA = Math.max.apply(null, C.audience.ages.map(function (a) { return a.pct; }));
    return '<section class="mk"><div class="wrap">' +
      '<div class="mk__bar noprint"><p class="muted">A one-page kit for sponsors. Use the button to print it or save it as a PDF.</p><button class="btn btn--accent" type="button" onclick="window.print()">Save as PDF or print</button></div>' +
      '<article class="sheet">' +
      '<header class="sheet__hd"><div><p class="sheet__k">Media kit ' + new Date().getFullYear() + '</p><h1 class="sheet__n">' + esc(FULL) + '</h1><p class="sheet__s">' + esc(A.position) + ', No. ' + esc(A.number) + ', ' + esc(A.classYear) + '</p></div><span class="sheet__7" aria-hidden="true">' + esc(A.number) + '</span></header>' +
      '<p class="sheet__lead">' + esc(C.mediaKit.headline) + '</p>' +
      '<div class="sheet__cols"><section><h2>Biography</h2><p>' + esc(A.shortBio) + '</p><p>' + esc(A.background) + '</p><h2>Player details</h2><dl class="kv"><div><dt>Sport</dt><dd>Football</dd></div><div><dt>Position</dt><dd>' + esc(A.position) + '</dd></div><div><dt>Height, weight</dt><dd>' + esc(A.height) + ', ' + esc(A.weight) + '</dd></div><div><dt>Hometown</dt><dd>' + esc(A.hometown) + '</dd></div><div><dt>' + esc(last.year) + ' season</dt><dd>' + num(last.rec) + ' catches, ' + num(last.yds) + ' yards, ' + num(last.td) + ' TD</dd></div><div><dt>Career</dt><dd>' + num(career.rec) + ' catches, ' + num(career.yds) + ' yards, ' + num(career.td) + ' TD</dd></div></dl></section>' +
      '<section><h2>Photos</h2><div class="sheet__ph">' + img('lights', 'Stadium lights at night') + img('cleats', 'Cleats on a sideline') + img('blur', 'Linemen in motion at the snap') + '</div><p class="sheet__fine">Stand-in photography. Approved athlete photos go here.</p></section></div>' +
      '<section><h2>Audience <span class="sheet__demo">illustrative demo values, not measured</span></h2><div class="sheet__aud"><div><p class="sheet__big">' + num(followers) + '</p><p>total followers</p><p class="sheet__big sheet__big--sm">' + esc(C.audience.engagement) + '</p><p>average engagement rate</p></div>' +
      '<table class="sheet__tb"><thead><tr><th scope="col">Platform</th><th scope="col">Handle</th><th scope="col">Followers</th></tr></thead><tbody>' + C.audience.platforms.map(function (p) { return '<tr><th scope="row">' + esc(p.name) + '</th><td>' + esc(p.handle) + '</td><td>' + num(p.followers) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<div class="ages"><p>Age of audience</p>' + C.audience.ages.map(function (a) { return '<div class="ages__r"><span>' + esc(a.label) + '</span><span class="ages__b"><i style="width:' + Math.round(a.pct / maxA * 100) + '%"></i></span><b>' + esc(a.pct) + '%</b></div>'; }).join('') + '<p class="sheet__fine">' + esc(C.audience.region) + '</p></div></div></section>' +
      '<div class="sheet__cols"><section><h2>Partnership opportunities</h2><ul class="sheet__ul">' + C.partnerships.categories.map(function (c) { return '<li>' + esc(c.title) + '</li>'; }).join('') + '</ul></section><section><h2>Example campaign deliverables</h2><ul class="sheet__ul">' + C.mediaKit.deliverables.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></section></div>' +
      '<footer class="sheet__ft"><div><h2>Contact</h2><p>' + esc(C.contact.businessEmail) + '</p><p>' + esc(C.contact.representation) + '</p></div><p class="sheet__fine">Demonstration media kit. ' + esc(FULL) + ' is a fictional athlete and every figure on this page is invented for illustration.</p></footer>' +
      '</article></div></section>';
  };

  PAGES.shop = function () {
    return pageHead('Shop', 'Official ' + esc(MARK) + ' gear, signed pieces and limited runs.', demoTag('Concept products and placeholder prices. Nothing can be purchased.')) +
      '<section class="sec sec--tight"><div class="wrap"><div class="frow">' + filters(C.merch.map(function (m) { return m.collection; }), '#shop-grid', 'Filter products') + '<span class="muted" data-count>' + C.merch.length + ' items</span></div>' +
      '<div class="grid-pr" id="shop-grid">' + C.merch.map(function (p) { return '<div data-cat="' + esc(p.collection) + '">' + product(p) + '</div>'; }).join('') + '</div></div></section>' +
      '<section class="sec sec--dark"><div class="wrap two"><div><h2 class="h2">How a live store would work</h2><p class="lead">This cart is a working demo with no payment step. A production site connects it to a real store.</p></div><ul class="vals"><li><h3>Stripe</h3><p class="muted">The cart hands off to Stripe Checkout. Good for a small catalog and print-on-demand suppliers.</p></li><li><h3>Shopify</h3><p class="muted">Products, stock and orders live in a Shopify store and appear here automatically.</p></li><li><h3>In the dashboard</h3><p class="muted">The team sees orders and best sellers next to sponsorship and booking requests.</p></li></ul></div></section>';
  };

  PAGES.appearances = function () {
    return pageHead('Book an appearance', 'Camps, signings, talks and company events. Send the details and the team will confirm availability.') +
      '<section class="sec"><div class="wrap two two--form"><div><h2 class="h2">What he does</h2><ul class="types">' + C.appearanceTypes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="muted">' + esc(C.contact.location) + '.</p><h2 class="h2 mt">Already on the calendar</h2>' + eventRows() + '</div>' +
      '<div class="panel" id="request"><h2 class="h2">Request a date</h2>' + form('bookings', [
        { name: 'type', label: 'Type of appearance', type: 'select', req: 1, options: C.appearanceTypes },
        { name: 'org', label: 'Organization', req: 1, ac: 'organization' },
        { name: 'contact', label: 'Your name', req: 1, ac: 'name' },
        { name: 'email', label: 'Email', type: 'email', req: 1, ac: 'email' },
        { name: 'phone', label: 'Phone', type: 'tel', ac: 'tel' },
        { name: 'date', label: 'Event date', type: 'date', req: 1 },
        { name: 'location', label: 'Location', req: 1 },
        { name: 'audience', label: 'Expected audience' },
        { name: 'details', label: 'Event details', type: 'textarea', req: 1, wide: 1 }
      ], 'Send request') + '</div></div></section>';
  };

  PAGES.community = function () {
    return pageHead('Community', 'Follow along, come to an event, or join the list.') +
      '<section class="sec sec--tight"><div class="wrap"><div class="sec__hd"><h2 class="h2">Follow ' + esc(A.first) + '</h2>' + demoTag('Demo handles') + '</div>' + socials() + '</div></section>' +
      '<section class="sec sec--dark"><div class="wrap"><h2 class="h2">Latest</h2><div class="news swipe">' + C.news.map(function (n, i) { return '<article class="news__c' + (i === 0 ? ' news__c--first' : '') + '"><time datetime="' + esc(n.date) + '">' + fmtDate(n.date) + '</time><h3>' + esc(n.title) + '</h3><p class="muted">' + esc(n.text) + '</p></article>'; }).join('') + '</div></div></section>' +
      '<section class="sec"><div class="wrap split"><figure class="frame">' + img('field', 'An empty football field at night under floodlights') + '<figcaption>Stand-in photography</figcaption></figure><div><h2 class="h2">Behind the scenes</h2><ul class="vals">' + C.behindScenes.map(function (v) { return '<li><h3>' + esc(v.title) + '</h3><p class="muted">' + esc(v.text) + '</p></li>'; }).join('') + '</ul></div></div></section>' +
      '<section class="sec sec--dark"><div class="wrap two"><div><h2 class="h2">Upcoming events</h2>' + eventRows() + '</div><div><div class="panel">' + newsletter() + '</div><h2 class="h2 mt">Giving back</h2><ul class="vals">' + C.community.map(function (v) { return '<li><h3>' + esc(v.title) + '</h3><p class="muted">' + esc(v.text) + '</p></li>'; }).join('') + '</ul></div></div></section>';
  };

  PAGES.contact = function () {
    var paths = [
      ['brands', 'Brands and sponsors', 'Partnership inquiries go through the full brand form so the team has what it needs.', '<a class="btn btn--accent" href="' + B + 'partnerships/#inquire">Open the brand inquiry form</a><p class="muted">Or write to ' + esc(C.contact.businessEmail) + ' <span class="demo">demo address</span></p>'],
      ['media', 'Media requests', 'Interviews, credentials and photo requests.', form('messages', [{ name: 'name', label: 'Your name', req: 1, ac: 'name' }, { name: 'outlet', label: 'Outlet', req: 1 }, { name: 'email', label: 'Email', type: 'email', req: 1, ac: 'email' }, { name: 'deadline', label: 'Deadline', type: 'date' }, { name: 'message', label: 'What do you need?', type: 'textarea', req: 1, wide: 1 }], 'Send media request', '<input type="hidden" name="path" value="Media request">')],
      ['booking', 'Appearance bookings', 'Camps, signings, talks and events have their own request form.', '<a class="btn btn--accent" href="' + B + 'appearances/#request">Open the booking form</a>'],
      ['fans', 'Fan messages', 'Say hello. He reads these on Sundays.', form('messages', [{ name: 'name', label: 'Your name', req: 1, ac: 'name' }, { name: 'email', label: 'Email', type: 'email', req: 1, ac: 'email' }, { name: 'message', label: 'Message', type: 'textarea', req: 1, wide: 1 }], 'Send message', '<input type="hidden" name="path" value="Fan message">')]
    ];
    return pageHead('Contact', 'Pick the reason you are getting in touch and we will point you to the right place.') +
      '<section class="sec sec--tight"><div class="wrap ct"><div class="ct__tabs" role="tablist" aria-label="Reason for contact">' + paths.map(function (p, i) { return '<button type="button" role="tab" id="tab-' + p[0] + '" aria-controls="pan-' + p[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="ct__panes">' + paths.map(function (p, i) { return '<div class="panel" role="tabpanel" id="pan-' + p[0] + '" aria-labelledby="tab-' + p[0] + '"' + (i ? ' hidden' : '') + '><h2 class="h2">' + p[1] + '</h2><p class="lead">' + p[2] + '</p>' + p[3] + '</div>'; }).join('') + '</div></div></section>' +
      '<section class="sec sec--dark"><div class="wrap two"><div><h2 class="h3">Representation</h2><p class="muted">' + esc(C.contact.representation) + '. On a live site this lists the athlete\'s agency contact.</p></div><div><h2 class="h3">Media</h2><p class="muted">' + esc(C.contact.mediaEmail) + ' <span class="demo">demo address</span></p></div></div></section>';
  };

  /* ---------- page-specific wiring ---------- */
  function wireTabs() {
    var tabs = $$('[role="tab"]');
    if (!tabs.length) return;
    function pick(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
    var want = location.hash.replace('#', '');
    var hit = tabs.filter(function (t) { return t.id === 'tab-' + want; })[0];
    if (hit) pick(hit);
  }
  function wireHero() {
    var hero = $('[data-hero]');
    if (!hero) return;
    requestAnimationFrame(function () { hero.classList.add('is-in'); });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var seven = $('[data-seven]'), copy = $('.hero__in'), ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, hero.offsetHeight);
        seven.style.transform = 'translate3d(0,' + (y * 0.22) + 'px,0) scale(' + (1 + y / 4000) + ')';
        copy.style.opacity = String(Math.max(0, 1 - y / (hero.offsetHeight * 0.7)));
        ticking = false;
      });
    }, { passive: true });
  }
  function wirePicks() {
    $$('[data-pick]').forEach(function (a) {
      a.addEventListener('click', function () { var s = $('#f-budget'); if (s) s.value = a.getAttribute('data-pick'); });
    });
  }

  /* ---------- go ---------- */
  shell();
  $('#main').innerHTML = (PAGES[PAGE] || PAGES.home)();
  wireUI(); wireForms(); wireTabs(); wireHero(); wirePicks(); drawCart();
  if (location.hash && $(location.hash)) setTimeout(function () { $(location.hash).scrollIntoView(); }, 60);
})();
