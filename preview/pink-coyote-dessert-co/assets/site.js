/* Pink Coyote Dessert Co. concept: public site behaviour. Reads the shared demo store (window.PC). */
(function () {
  'use strict';
  var PC = window.PC, esc = PC.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ICON = {
    scooping: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="currentColor"/></svg>',
    low: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/></svg>',
    out: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    soon: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    seasonal: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l1.9 4.6L15 6l-3.8 3.2L12.4 15 8 12.2 3.6 15l1.2-5.8L1 6l5.1-.4z" fill="currentColor"/></svg>'
  };
  function tag(status) { return '<span class="tag tag--' + status + '">' + ICON[status] + PC.STATUS[status].label + '</span>'; }
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('is-on'); }, 3600);
  }

  /* ---------- header, announcement, shared bindings ---------- */
  function initHeader() {
    var sheet = $('#sheet'), open = $('#menuOpen'), close = $('#menuClose');
    if (!sheet) return;
    function set(on) {
      sheet.classList.toggle('is-open', on); open.setAttribute('aria-expanded', on ? 'true' : 'false');
      document.body.style.overflow = on ? 'hidden' : '';
      if (on) close.focus(); else open.focus();
    }
    open.addEventListener('click', function () { set(true); });
    close.addEventListener('click', function () { set(false); });
    sheet.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') set(false);
      if (e.key === 'Tab') {
        var f = $$('a,button', sheet), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  function renderShared() {
    var s = PC.state, c = s.content, o = PC.openState();
    $$('[data-open]').forEach(function (el) {
      el.classList.toggle('is-open', o.open);
      var t = $('[data-open-text]', el) || el; t.textContent = o.text;
    });
    var promo = $('#announcePromo');
    if (promo) {
      var live = PC.activePromos();
      if (live.length) {
        var p = live[0];
        promo.innerHTML = '<strong>' + esc(p.title) + '.</strong> <span class="announce__body">' + esc(p.body) + '</span>' + (p.link ? ' <a href="' + esc(p.link) + '"' + (/^https?:/.test(p.link) ? ' target="_blank" rel="noopener"' : '') + '>' + (/square/.test(p.link) ? 'Order on Square' : 'See more') + '</a>' : '') +
          (live.length > 1 ? ' <span class="sr">' + (live.length - 1) + ' more announcements on the home page.</span>' : '');
      } else promo.textContent = c.heroSub;
    }
    $$('[data-c]').forEach(function (el) {
      var v = c[el.getAttribute('data-c')]; if (typeof v === 'string') el.textContent = v;
    });
    $$('[data-phone]').forEach(function (el) { el.textContent = c.contact.phone; if (el.tagName === 'A') el.href = 'tel:+1' + c.contact.phone.replace(/\D/g, ''); });
    $$('[data-email]').forEach(function (el) { el.textContent = c.contact.email; if (el.tagName === 'A') el.href = 'mailto:' + c.contact.email; });
    $$('[data-street]').forEach(function (el) { el.textContent = c.contact.street; });
    $$('[data-city]').forEach(function (el) { el.textContent = c.contact.city; });
    $$('[data-ig]').forEach(function (el) { el.href = c.social.instagram; });
    $$('[data-fb]').forEach(function (el) { el.href = c.social.facebook; });
    var n = new Date().getDay();
    $$('[data-hours]').forEach(function (el) {
      el.innerHTML = PC.hoursRows().map(function (r) {
        return '<tr' + (r.days.indexOf(n) > -1 ? ' class="is-today"' : '') + '><th scope="row">' + r.label + '</th><td>' + r.text + '</td></tr>';
      }).join('');
    });
    $$('[data-hours-note]').forEach(function (el) { el.textContent = s.hoursNote || ''; el.hidden = !s.hoursNote; });
    $$('[data-hours-short]').forEach(function (el) {
      el.textContent = (o.today && !o.today.closed) ? 'Today ' + PC.fmtHM(o.today.open) + ' to ' + PC.fmtHM(o.today.close) : 'Closed today';
    });
    var hh = $('#heroTitle');
    if (hh) {
      var parts = c.heroHeadline.match(/[^.!?]+[.!?]*/g) || [c.heroHeadline];
      hh.innerHTML = parts.map(function (p) { return '<span>' + esc(p.trim()) + '</span>'; }).join(' ');
    }
    var hp = $('#heroPhoto'); if (hp && c.heroPhoto) { var src = PC.img(c.heroPhoto); if (hp.getAttribute('src') !== src) hp.src = src; }
    $$('[data-promos]').forEach(function (el) {
      var live2 = PC.activePromos();
      el.hidden = !live2.length;
      var list = $('[data-promos-list]', el);
      if (list) list.innerHTML = live2.map(function (p) {
        return '<li><b>' + esc(p.title) + '</b><span>' + esc(p.body) + '</span>' + (p.link ? ' <a class="link" href="' + esc(p.link) + '"' + (/^https?:/.test(p.link) ? ' target="_blank" rel="noopener"' : '') + '>' + (/square/.test(p.link) ? 'Order on Square' : 'See more') + '</a>' : '') + '<small>Showing until ' + PC.fmtDate(p.end) + '</small></li>';
      }).join('');
    });
    $$('[data-faq]').forEach(function (el) {
      var page = el.getAttribute('data-faq'), open = $$('details[open]', el).map(function (d) { return d.getAttribute('data-id'); });
      el.innerHTML = c.faqs.filter(function (f) { return f.page === page; }).map(function (f) {
        return '<details data-id="' + esc(f.id) + '"' + (open.indexOf(f.id) > -1 ? ' open' : '') + '><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>';
      }).join('');
    });
    $$('[data-creed]').forEach(function (el) { el.innerHTML = c.creed.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); });
    $$('[data-sus]').forEach(function (el) {
      $$('[data-sus-i]', el).forEach(function (row) {
        var b = c.sustainability[+row.getAttribute('data-sus-i')]; if (!b) { row.hidden = true; return; }
        $('h2', row).textContent = b.title;
        $('ul', row).innerHTML = b.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
      });
    });
    $$('[data-gallery]').forEach(function (el) {
      var key = c.gallery.join('|'); if (el.getAttribute('data-key') === key) return;
      el.setAttribute('data-key', key);
      var tilt = ['tilt-l', '', 'tilt-r', 'tilt-r', 'tilt-l', ''];
      el.innerHTML = c.gallery.slice(0, 6).map(function (g, i) {
        return '<figure class="print ' + tilt[i % 6] + (i % 2 ? ' tape' : '') + '"><img src="' + PC.img(g, true) + '" alt="' + esc(ALT[g] || 'Pink Coyote Dessert Co.') + '" loading="lazy"' + (SZ[g] ? ' width="' + SZ[g][0] + '" height="' + SZ[g][1] + '"' : '') + '></figure>';
      }).join('');
    });
  }
  var SZ = window.PCS || {};
  var ALT = {
    cheers: 'Two waffle cones raised over Choctawhatchee Bay', waffle: 'A homemade waffle cone held out toward the camera', cookies: 'Cookies with rainbow sprinkles and chocolate chunks',
    'triple-cone': 'A waffle cone stacked with scoops of ice cream', sandwich: 'An oatmeal cream pie resting on an open hand', 'tarra-cup': 'A Pink Coyote cup of ice cream held up by someone in a pink apron',
    dining: 'The dining room at Pink Coyote with desert art on the walls', 'dining-tall': 'Tables in the Pink Coyote dining room under the arch logo', lounge: 'Leather chairs in the sunroom at Pink Coyote',
    'peach-pint': 'A Pink Coyote pint labeled Peach Pudding beside fresh peaches', 'cookie-stack': 'A stack of chocolate chip cookies', cake: 'A custom ice cream cake with chocolate drip and Oreos',
    ccc: 'A stack of large chocolate chip cookies', kit: 'Decorated Christmas sugar cookies on a plate', latte: 'An iced Pink Coyote Latte with whipped cream and pink sprinkles',
    crock: 'An Ice Cream Crock with a clear lid and a scoop', cart: 'The Umbrella Cart with a fringed umbrella', cooler: 'The Canyon Cooler with the Pink Coyote logo'
  };

  /* ---------- flavor rendering ---------- */
  function tubCard(f, opts) {
    opts = opts || {};
    var st = PC.STATUS[f.status], off = !st.available;
    var meta = f.status === 'soon' && f.availableOn ? 'Expected ' + PC.fmtDate(f.availableOn, { dow: false }) : PC.FLAVOR_CATS[f.category];
    return '<button type="button" class="tubcard' + (off ? ' is-off' : '') + ' is-' + f.status + (opts.fresh ? ' is-new' : '') + '" data-flavor="' + esc(f.id) + '" aria-label="' + esc(f.name) + ', ' + st.label + '. Open details.">' +
      PC.tubSVG(f, { k: opts.k || 'b' }) +
      '<span class="tubcard__plate"><span>' + esc(f.name) + '</span></span>' + tag(f.status) +
      '<span class="tubcard__meta">' + esc(meta) + '</span></button>';
  }
  function countLine() {
    var c = PC.counts(), bits = [];
    bits.push(c.available + (c.available === 1 ? ' flavor' : ' flavors') + ' in the case right now.');
    if (c.low) bits.push(c.low + ' running low.');
    if (c.out) bits.push(c.out + ' sold out.');
    if (c.soon) bits.push(c.soon + ' on the way.');
    return bits.join(' ');
  }
  var lastStatus = {};
  function freshIds() {
    var out = {}; PC.state.flavors.forEach(function (f) { if (lastStatus[f.id] && lastStatus[f.id] !== f.status) out[f.id] = 1; lastStatus[f.id] = f.status; });
    return out;
  }
  function renderStamp() {
    $$('[data-stamp]').forEach(function (el) { el.textContent = 'Board updated ' + PC.stamp(PC.state.flavorsUpdatedAt).replace(/^Today at /, 'today at ') + ' (' + PC.ago(PC.state.flavorsUpdatedAt) + ')'; });
  }

  function renderHomeScoop(fresh) {
    var el = $('#homeTubs'); if (!el) return;
    var list = PC.flavors().slice(0, 8);
    el.innerHTML = list.map(function (f) { return tubCard(f, { k: 'h', fresh: fresh[f.id] }); }).join('');
    $('#homeCount').textContent = countLine();
    var feat = PC.flavors().filter(function (f) { return f.featured; }).slice(0, 3);
    $('#homeFeatured').innerHTML = feat.map(function (f) {
      return '<li>' + PC.tubSVG(f, { k: 'f' }) + '<div><b>' + esc(f.name) + '</b>' + tag(f.status) + '</div></li>';
    }).join('') || '<li>No featured flavors today.</li>';
    var seas = PC.flavors().filter(function (f) { return f.seasonal || f.status === 'seasonal'; });
    $('#homeSeasonal').textContent = seas.length ? 'Seasonal: ' + seas.map(function (f) { return f.name + (f.status === 'soon' ? ' (coming soon)' : ''); }).join(', ') + '.' : '';
  }

  /* ---------- flavor board page ---------- */
  var filter = 'all';
  function boardFilters() {
    var fl = PC.flavors(), any = {};
    fl.forEach(function (f) { (f.dietary || []).forEach(function (d) { any[d] = 1; }); });
    var defs = [['all', 'All flavors'], ['available', 'Available today'], ['classic', 'Classics'], ['specialty', 'Specialty'], ['seasonal', 'Seasonal']];
    if (any['dairy-free']) defs.push(['dairy-free', 'Dairy-free']);
    if (any.vegan) defs.push(['vegan', 'Vegan']);
    if (any['gluten-free']) defs.push(['gluten-free', 'Gluten-free']);
    if (!defs.some(function (d) { return d[0] === filter; })) filter = 'all';
    return defs;
  }
  function matches(f) {
    if (filter === 'all') return true;
    if (filter === 'available') return PC.STATUS[f.status].available;
    if (filter === 'seasonal') return f.category === 'seasonal' || f.seasonal || f.status === 'seasonal';
    if (PC.DIETARY[filter]) return (f.dietary || []).indexOf(filter) > -1;
    return f.category === filter;
  }
  function renderBoard(fresh) {
    var el = $('#boardTubs'); if (!el) return;
    var chips = $('#boardChips'), defs = boardFilters();
    chips.innerHTML = defs.map(function (d) {
      var n = PC.flavors().filter(function (f) { var keep = filter; filter = d[0]; var m = matches(f); filter = keep; return m; }).length;
      return '<button type="button" class="chip" data-filter="' + d[0] + '" aria-pressed="' + (filter === d[0]) + '">' + d[1] + ' <span aria-hidden="true">(' + n + ')</span><span class="sr">, ' + n + ' flavors</span></button>';
    }).join('');
    var list = PC.flavors().filter(matches);
    el.innerHTML = list.map(function (f) { return tubCard(f, { fresh: fresh[f.id] }); }).join('');
    $('#boardEmpty').hidden = !!list.length;
    $('#boardCount').textContent = countLine();
    var dn = $('#dietNote');
    if (dn) dn.hidden = defs.length > 5;
    var lg = $('#legend');
    if (lg && !lg.firstChild) {
      var demo = { id: 'legend', name: 'Example', colors: { base: '#F3C594', swirl: '#E79F66', chunk: '' } };
      var copy = { scooping: 'In the case and ready to scoop.', low: 'Still scooping, but not for long. Call ahead if it matters.', seasonal: 'A limited flavor that is in the case now.', out: 'Gone for today. Staff mark this the moment the tub is empty.', soon: 'Not in the case yet. The date shows when it is expected.' };
      lg.innerHTML = PC.STATUS_ORDER.map(function (k) { return '<li>' + PC.tubSVG(demo, { status: k, k: 'l' + k }) + tag(k) + '<p>' + copy[k] + '</p></li>'; }).join('');
    }
    if (dlgId) fillDialog(dlgId);
  }
  var dlgId = null, dlgOpener = null;
  function fillDialog(id) {
    var f = PC.flavor(id), d = $('#flavorDlg'); if (!f || !d) { closeDialog(); return; }
    var diet = (f.dietary || []).map(function (x) { return PC.DIETARY[x]; });
    $('#dlgArt').innerHTML = (f.photo ? '<img class="photo" src="' + PC.img(f.photo, true) + '" alt="' + esc(ALT[f.photo] || f.name) + '">' : PC.tubSVG(f, { k: 'd' })) + PC.scoopSVG(f) +
      '<button type="button" class="dlg__close" id="dlgClose">Close</button>';
    $('#dlgBody').innerHTML =
      '<div>' + tag(f.status) + '</div><h2 id="dlgTitle">' + esc(f.name) + '</h2><p>' + esc(f.desc) + '</p>' +
      '<dl class="facts">' +
      '<div><dt>Category</dt><dd>' + PC.FLAVOR_CATS[f.category] + (f.seasonal && f.category !== 'seasonal' ? ', seasonal' : '') + '</dd></div>' +
      (f.status === 'soon' && f.availableOn ? '<div><dt>Expected</dt><dd>' + PC.fmtDate(f.availableOn) + '</dd></div>' : '') +
      '<div><dt>Dietary</dt><dd>' + (diet.length ? esc(diet.join(', ')) + ' (confirmed by Pink Coyote)' : 'Not listed for this flavor. Ask the team at the counter.') + '</dd></div>' +
      (f.ingredients ? '<div><dt>Ingredients</dt><dd>' + esc(f.ingredients) + '</dd></div>' : '') +
      '<div><dt>Last updated</dt><dd>' + PC.stamp(f.updatedAt) + '</dd></div>' +
      (f.source ? '<div><dt>Name verified from</dt><dd>' + esc(f.source) + '</dd></div>' : '') +
      '</dl>' +
      '<p class="callout">Flavors can sell out during the day. If you are driving over for one flavor, call <a class="link" href="tel:+1' + PC.state.content.contact.phone.replace(/\D/g, '') + '">' + esc(PC.state.content.contact.phone) + '</a> first.</p>' +
      '<p class="callout callout--mint">Allergies: this board never guesses dietary or allergen information from a flavor name. Tell the team about any allergy before you order.</p>' +
      '<div class="btnrow"><a class="btn" href="visit.html">Get directions</a><a class="btn btn--paper" href="menu.html#cat-scoops">See scoop prices</a></div>';
    $('#dlgClose').addEventListener('click', closeDialog);
  }
  function openDialog(id, opener) {
    var d = $('#flavorDlg'); if (!d) return;
    dlgId = id; dlgOpener = opener; fillDialog(id);
    d.classList.add('is-open'); document.body.style.overflow = 'hidden';
    $('#dlgClose').focus();
  }
  function closeDialog() {
    var d = $('#flavorDlg'); if (!d || !dlgId) return;
    d.classList.remove('is-open'); document.body.style.overflow = ''; dlgId = null;
    if (dlgOpener && document.contains(dlgOpener)) dlgOpener.focus();
    else { var again = dlgOpener && $('[data-flavor="' + dlgOpener.getAttribute('data-flavor') + '"]'); if (again) again.focus(); }
  }
  function initFlavorClicks() {
    document.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-filter]');
      if (chip) { filter = chip.getAttribute('data-filter'); renderBoard({}); var again = $('[data-filter="' + filter + '"]'); if (again) again.focus(); return; }
      var card = e.target.closest('[data-flavor]');
      if (card) {
        if ($('#flavorDlg')) openDialog(card.getAttribute('data-flavor'), card);
        else location.href = 'flavors.html#' + card.getAttribute('data-flavor');
        return;
      }
      if (e.target.closest('.dlg__scrim')) closeDialog();
    });
    document.addEventListener('keydown', function (e) {
      if (!dlgId) return;
      if (e.key === 'Escape') closeDialog();
      if (e.key === 'Tab') {
        var f = $$('a,button', $('#flavorDlg')), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    if ($('#flavorDlg') && location.hash.length > 1 && PC.flavor(location.hash.slice(1))) openDialog(location.hash.slice(1), null);
  }

  /* ---------- full menu ---------- */
  var mq = '', mSeasonal = false, mSquare = false;
  function hl(text) {
    var t = esc(text); if (!mq) return t;
    var re = new RegExp('(' + mq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return t.replace(re, '<mark>$1</mark>');
  }
  function priceHTML(m) {
    if (!m.prices.length) return '';
    return m.prices.map(function (p) { return (p.label ? '<small>' + esc(p.label) + '</small>' : '') + PC.money(p.price); }).join('<br>');
  }
  function renderMenu() {
    var root = $('#menuRoot'); if (!root) return;
    var M = PC.state.menu, q = mq.toLowerCase(), shown = 0;
    var cats = M.categories.filter(function (c) { return !c.hidden; }).sort(function (a, b) { return a.order - b.order; });
    var nav = $('#catNav');
    var html = cats.map(function (c) {
      var items = M.items.filter(function (m) { return m.cat === c.id && !m.hidden; }).sort(function (a, b) { return a.order - b.order; }).filter(function (m) {
        if (mSeasonal && !m.seasonal) return false;
        if (mSquare && !m.square) return false;
        if (q && (m.name + ' ' + m.desc + ' ' + c.name).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (!items.length) return '';
      shown += items.length;
      return '<section class="mcat" id="cat-' + esc(c.id) + '" aria-labelledby="h-' + esc(c.id) + '"><div class="mcat__head"><h2 class="display h-md" id="h-' + esc(c.id) + '">' + esc(c.name) + '</h2><span class="mcat__group">' + esc(c.group) + '</span>' +
        (c.note ? '<p class="mcat__note">' + esc(c.note) + '</p>' : '') + '</div><ul class="mlist">' +
        items.map(function (m) {
          var minis = (m.featured ? '<span class="mini mini--feat">House favorite</span>' : '') + (m.seasonal ? '<span class="mini mini--seasonal">Seasonal</span>' : '') +
            (m.dietary || []).map(function (d) { return '<span class="mini mini--diet">' + PC.DIETARY[d] + '</span>'; }).join('');
          var foot = minis + (m.square ? '<a class="sqlink" href="' + esc(m.square) + '" target="_blank" rel="noopener">Order on Square<span class="sr"> (' + esc(m.name) + ', opens Square in a new tab)</span></a>' : '');
          return '<li class="mitem"><span class="mitem__name">' + hl(m.name) + '</span><span class="mitem__prices">' + priceHTML(m) + '</span>' +
            (m.desc ? '<p class="mitem__desc">' + hl(m.desc) + '</p>' : '') +
            (m.photo ? '<img class="mitem__photo" src="' + PC.img(m.photo, true) + '" alt="' + esc(ALT[m.photo] || m.name) + '" loading="lazy" width="120">' : '') +
            (foot ? '<div class="mitem__foot">' + foot + '</div>' : '') + '</li>';
        }).join('') + '</ul></section>';
    }).join('');
    root.innerHTML = html || '<p class="empty" style="margin-top:30px">Nothing on the menu matches that. Clear the search or the filters to see everything.</p>';
    if (nav) nav.innerHTML = cats.map(function (c) { return '<a class="chip" style="display:inline-flex;align-items:center;text-decoration:none" href="#cat-' + esc(c.id) + '">' + esc(c.name) + '</a>'; }).join('');
    var mc = $('#menuCount'); if (mc) mc.textContent = shown + (shown === 1 ? ' item' : ' items') + (q || mSeasonal || mSquare ? ' match' + (shown === 1 ? 'es' : '') : '');
    var mu = $('#menuUpdated'); if (mu) mu.textContent = 'Menu last edited ' + PC.fmtDate(M.updatedAt, { year: true });
  }
  function initMenu() {
    var s = $('#menuSearch'); if (!s) return;
    s.addEventListener('input', function () { mq = s.value.trim(); renderMenu(); });
    $('#fSeasonal').addEventListener('change', function (e) { mSeasonal = e.target.checked; renderMenu(); });
    $('#fSquare').addEventListener('change', function (e) { mSquare = e.target.checked; renderMenu(); });
    $('#menuClear').addEventListener('click', function () { mq = ''; s.value = ''; mSeasonal = mSquare = false; $('#fSeasonal').checked = $('#fSquare').checked = false; renderMenu(); s.focus(); });
  }
  function renderHomeMenu() {
    var el = $('#homeMenu'); if (!el) return;
    var M = PC.state.menu;
    el.innerHTML = M.categories.filter(function (c) { return !c.hidden; }).sort(function (a, b) { return a.order - b.order; }).map(function (c) {
      var ps = [];
      M.items.forEach(function (m) { if (m.cat === c.id && !m.hidden) m.prices.forEach(function (p) { if (p.label !== 'add' && p.label !== 'each') ps.push(+p.price); }); });
      var n = M.items.filter(function (m) { return m.cat === c.id && !m.hidden; }).length;
      var from = ps.length ? 'from ' + PC.money(Math.min.apply(null, ps)) : 'at the counter';
      return '<a class="leader" href="menu.html#cat-' + esc(c.id) + '"><span><span class="leader__name">' + esc(c.name) + '</span><small>' + n + (n === 1 ? ' item' : ' items') + '</small></span><span class="leader__dots"></span><span class="leader__price">' + from + '</span></a>';
    }).join('');
  }
  function renderOrderItems() {
    var el = $('#sqItems'); if (!el) return;
    el.innerHTML = PC.state.menu.items.filter(function (m) { return m.square && !m.hidden; }).map(function (m) {
      var p = m.prices.length ? PC.money(m.prices[0].price) + (m.prices.length > 1 ? ' to ' + PC.money(m.prices[m.prices.length - 1].price) : '') : '';
      return '<li><a href="' + esc(m.square) + '" target="_blank" rel="noopener">' + esc(m.name) + '<span class="sr"> (opens Square in a new tab)</span></a><span>' + p + '</span></li>';
    }).join('');
  }

  /* ---------- cake cutaway ---------- */
  var DRIP = { Chocolate: '#4E2A1C', Strawberry: '#E8798E', Lemon: '#F1D24B', Orange: '#F08A3C', 'Bright green': '#57C36B', 'Bright blue': '#3FA0E0', Black: '#231F1F' };
  var TOPPER = { Pink: '#E6A79C', Turquoise: '#3FA9A2', Navy: '#263A66' };
  function cakeSVG(ch) {
    ch = ch || {};
    var cake = /Chocolate/.test(ch.cake || '') ? '#6B3D2A' : '#F0D79A';
    var iceName = ch.icecream || 'Sweet Cream', ice = '#F6EAD3', chunk = '';
    PC.state.flavors.forEach(function (f) { if (f.name === iceName) { ice = f.colors.base; chunk = f.colors.chunk; } });
    var base = /Chocolate/.test(ch.base || '') ? '#7A4A33' : '#FBF2DF';
    var accent = /Chocolate/.test(ch.accent || '') ? '#5E3524' : '#F3E3C2';
    var drip = DRIP[ch.drip], ex = ch.extras || [], top = TOPPER[ch.topper], s = '', i;
    s += '<svg viewBox="0 0 240 230" role="img" aria-label="Cutaway drawing of the cake you are planning" xmlns="http://www.w3.org/2000/svg">';
    s += '<ellipse cx="120" cy="206" rx="104" ry="12" fill="#E8DCCB" stroke="#3A1B13" stroke-width="2.5"/>';
    s += '<path d="M38 96h164v104a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" fill="' + base + '" stroke="#3A1B13" stroke-width="2.5"/>';
    s += '<path d="M100 104h96v96H100z" fill="' + cake + '"/><path d="M100 104h96v44H100z" fill="' + ice + '"/>';
    s += '<path d="M100 148h96" stroke="#3A1B13" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M100 104v96" stroke="#3A1B13" stroke-width="2"/>';
    if (chunk) for (i = 0; i < 7; i++) s += '<rect x="' + (108 + i * 12) + '" y="' + (112 + (i * 17) % 26) + '" width="6" height="5" rx="1" fill="' + chunk + '"/>';
    if (drip) s += '<path d="M38 96h164v10c0 9-10 9-10 0v-2c0 16-12 16-12 0 0 8-11 8-11 0v6c0 12-12 12-12 0v-8c0 7-10 7-10 0 0 20-13 20-13 0 0 9-11 9-11 0v4c0 13-12 13-12 0v-6c0 8-11 8-11 0 0 15-12 15-12 0 0 8-10 8-10 0 0 12-12 12-12 0 0 6-8 6-8 0z" fill="' + drip + '" stroke="#3A1B13" stroke-width="2" stroke-linejoin="round"/>';
    for (i = 0; i < 9; i++) s += '<circle cx="' + (48 + i * 18) + '" cy="92" r="9" fill="' + accent + '" stroke="#3A1B13" stroke-width="2"/>';
    for (i = 0; i < 10; i++) s += '<circle cx="' + (44 + i * 17) + '" cy="203" r="7" fill="' + accent + '" stroke="#3A1B13" stroke-width="2"/>';
    if (ex.indexOf('Oreos') > -1) for (i = 0; i < 3; i++) s += '<g transform="translate(' + (66 + i * 40) + ' 70)"><circle r="13" fill="#2F2522" stroke="#3A1B13" stroke-width="2"/><circle r="8" fill="none" stroke="#6B5A55" stroke-width="1.5" stroke-dasharray="2 3"/></g>';
    if (ex.indexOf('Chocolate chip cookies') > -1) for (i = 0; i < 2; i++) s += '<g transform="translate(' + (88 + i * 62) + ' 66)"><circle r="15" fill="#D9A566" stroke="#3A1B13" stroke-width="2"/><circle cx="-5" cy="-3" r="2.5" fill="#4E2A1C"/><circle cx="5" cy="2" r="2.5" fill="#4E2A1C"/><circle cx="-1" cy="7" r="2.5" fill="#4E2A1C"/></g>';
    if (ex.indexOf('Sprinkles') > -1) { var sc = ['#E8798E', '#3FA9A2', '#F1D24B', '#7B3A2A', '#3FA0E0']; for (i = 0; i < 22; i++) s += '<rect x="' + (44 + (i * 37) % 150) + '" y="' + (112 + (i * 23) % 78) + '" width="7" height="3" rx="1.5" fill="' + sc[i % 5] + '" transform="rotate(' + (i * 47 % 180) + ' ' + (44 + (i * 37) % 150) + ' ' + (112 + (i * 23) % 78) + ')" clip-path="inset(0)"/>'; }
    var gold = ex.indexOf('Gold candles') > -1, cand = ex.indexOf('Birthday candles') > -1;
    if (gold || cand) { var cc = ['#E8798E', '#3FA9A2', '#F1D24B', '#3FA0E0', '#F08A3C']; for (i = 0; i < 5; i++) s += '<g transform="translate(' + (60 + i * 30) + ' 82)"><rect x="-2.5" y="-36" width="5" height="34" fill="' + (gold ? '#D6A938' : cc[i]) + '" stroke="#3A1B13" stroke-width="1.5"/><path d="M0-50c5 6 4 11 0 13-4-2-5-7 0-13z" fill="#F5A623" stroke="#3A1B13" stroke-width="1.2"/></g>'; }
    if (top) s += '<g transform="translate(120 44)"><path d="M-46 30V8M46 30V8" stroke="#3A1B13" stroke-width="2"/><rect x="-62" y="-18" width="124" height="28" rx="3" fill="' + top + '" stroke="#3A1B13" stroke-width="2"/><text y="2" text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="14" fill="' + (ch.topper === 'Pink' ? '#3A1B13' : '#FFFAF1') + '">Happy Birthday</text></g>';
    s += '</svg>';
    return s;
  }

  /* ---------- custom dessert inquiry builder ---------- */
  var OCC_ART = {
    Birthday: '<path d="M8 40h28V24H8z M8 30c5 5 9-5 14 0s9-5 14 0 M22 24V14 M22 8c3 3 2 6 0 6s-3-3 0-6z"/>',
    Wedding: '<path d="M10 40h24V30H10z M14 30V22h16v8 M18 22v-6h8v6 M22 16c-4-4-6-8 0-10 6 2 4 6 0 10z"/>',
    Anniversary: '<path d="M22 38C6 26 8 12 16 12c3 0 5 2 6 4 1-2 3-4 6-4 8 0 10 14-6 26z"/>',
    'Corporate event': '<path d="M8 40V14h16v26 M24 22h12v18 M12 20h3 M17 20h3 M12 26h3 M17 26h3 M12 32h3 M17 32h3 M28 28h4 M28 34h4 M4 40h36"/>',
    'Baby shower': '<path d="M22 20a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M22 20c-2-8 6-12 10-8 M18 30h.5 M26 30h.5 M18 35c3 2 5 2 8 0"/>',
    'Holiday celebration': '<path d="M22 6l-9 12h5l-8 10h6l-8 10h28l-8-10h6l-8-10h5z M22 38v4"/>',
    'Just because': '<path d="M14 18c0-10 16-10 16 0 6 0 6 10-2 10H16c-8 0-8-10-2-10z M17 28l5 14 5-14"/>'
  };
  var B = null, bStep = 1;
  var STEP_NAMES = ['Occasion', 'Dessert', 'Customize', 'Event', 'Review', 'Sent'];
  function freshB() { return { occasion: '', dessert: '', choices: {}, flavors: [], servings: '', colors: '', theme: '', message: '', dietary: '', notes: '', images: [], eventDate: '', pickupDate: '', guests: '', budget: '', customer: { name: '', email: '', phone: '', prefer: 'Email' } }; }
  function dessertDef(id) { return PC.DESSERTS.filter(function (d) { return d.id === id; })[0]; }
  function field(id, label, inner, hint, err) { return '<div class="field' + (err ? ' has-err' : '') + '"><label for="' + id + '">' + label + '</label>' + inner + (hint ? '<span class="hint">' + hint + '</span>' : '') + (err ? '<span class="err" role="alert">' + err + '</span>' : '') + '</div>'; }
  function val(v) { return ' value="' + esc(v || '') + '"'; }
  function renderBuilder(errs) {
    var root = $('#builderApp'); if (!root) return;
    errs = errs || {};
    var steps = STEP_NAMES.map(function (n, i) { var k = i + 1; return '<li class="' + (k < bStep ? 'is-done' : k === bStep ? 'is-now' : '') + '"' + (k === bStep ? ' aria-current="step"' : '') + '><b>' + k + '</b>' + n + '</li>'; }).join('');
    var body = '', d = dessertDef(B.dessert);
    if (bStep === 1) {
      body = '<h2 id="bTitle" tabindex="-1">What are we celebrating?</h2><p>Pick the one that fits best. You can explain more in a moment.</p>' +
        '<fieldset><legend class="sr">Occasion</legend><div class="choices">' + PC.OCCASIONS.map(function (o, i) {
          return '<label class="choice"><input type="radio" name="occasion" value="' + esc(o) + '"' + (B.occasion === o ? ' checked' : '') + '><span><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + OCC_ART[o] + '</svg>' + esc(o) + '</span></label>';
        }).join('') + '</div></fieldset>' + (errs.occasion ? '<p class="field has-err" style="margin-top:14px"><span class="err" role="alert">' + errs.occasion + '</span></p>' : '');
    } else if (bStep === 2) {
      body = '<h2 id="bTitle" tabindex="-1">Choose your dessert</h2><p>These are the special orders Pink Coyote lists on its website and Square page today. Lead times are theirs.</p>' +
        '<fieldset><legend class="sr">Dessert</legend><div class="dessert-opts">' + PC.DESSERTS.map(function (x) {
          var im = x.img ? '<img src="' + PC.img(x.img, true) + '" alt="" loading="lazy">' : '<img class="is-art" src="assets/img/' + x.art + '.webp" alt="" loading="lazy">';
          return '<label class="dopt"><input type="radio" name="dessert" value="' + x.id + '"' + (B.dessert === x.id ? ' checked' : '') + '><span>' + im + '<span><b>' + esc(x.name) + '</b><em>' + esc(x.blurb) + '</em><small>Lead time: ' + esc(x.leadText) + '. ' + esc(x.listed) + '.</small></span></span></label>';
        }).join('') + '</div></fieldset>' + (errs.dessert ? '<p class="field has-err" style="margin-top:14px"><span class="err" role="alert">' + errs.dessert + '</span></p>' : '');
    } else if (bStep === 3) {
      var spec = d.fields.map(function (f) {
        if (f.type === 'one') return '<fieldset class="field"><legend>' + esc(f.label) + (f.optional ? ' <span class="hint">(optional)</span>' : '') + '</legend><div class="choices choices--slim">' + f.opts.map(function (o) {
          return '<label class="choice"><input type="radio" name="ch-' + f.k + '" value="' + esc(o) + '"' + (B.choices[f.k] === o ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
        }).join('') + '</div></fieldset>';
        if (f.type === 'many') return '<fieldset class="field"><legend>' + esc(f.label) + ' <span class="hint">(pick any)</span></legend><div class="choices choices--slim">' + f.opts.map(function (o) {
          return '<label class="choice"><input type="checkbox" name="ch-' + f.k + '" value="' + esc(o) + '"' + ((B.choices[f.k] || []).indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
        }).join('') + '</div></fieldset>';
        if (f.type === 'flavors') return '<fieldset class="field"><legend>' + esc(f.label) + ' <span class="hint">(up to ' + f.max + ')</span></legend><div class="flavorpick" data-max="' + f.max + '">' + PC.flavors().map(function (fl) {
          var on = B.flavors.indexOf(fl.name) > -1;
          return '<label><input type="checkbox" name="fl" value="' + esc(fl.name) + '"' + (on ? ' checked' : '') + (!on && B.flavors.length >= f.max ? ' disabled' : '') + '><span>' + PC.tubSVG(fl, { status: 'scooping', k: 'p' }) + esc(fl.name) + '</span></label>';
        }).join('') + '</div><span class="hint">Flavors rotate. Pink Coyote confirms what can be made for your date.</span></fieldset>';
        return field('f-' + f.k, esc(f.label), '<input type="text" id="f-' + f.k + '" data-choice="' + f.k + '"' + val(B.choices[f.k]) + ' placeholder="' + esc(f.ph || '') + '">');
      }).join('');
      var common =
        '<div class="grid2">' + field('f-servings', 'How many servings?', '<input type="number" id="f-servings" min="1" inputmode="numeric" data-b="servings"' + val(B.servings) + '>') +
        field('f-colors', 'Color preferences', '<input type="text" id="f-colors" data-b="colors"' + val(B.colors) + '>', 'Optional.') + '</div>' +
        '<div class="grid2">' + field('f-theme', 'Theme', '<input type="text" id="f-theme" data-b="theme"' + val(B.theme) + '>', 'Optional.') +
        field('f-message', 'Message on the dessert', '<input type="text" id="f-message" maxlength="60" data-b="message"' + val(B.message) + '>', 'Optional. 60 characters.') + '</div>' +
        field('f-dietary', 'Dietary needs or allergies', '<textarea id="f-dietary" data-b="dietary">' + esc(B.dietary) + '</textarea>', 'Pink Coyote will tell you what is possible. This form does not promise that any dessert is safe for an allergy.') +
        field('f-notes', 'Anything else?', '<textarea id="f-notes" data-b="notes">' + esc(B.notes) + '</textarea>') +
        '<div class="field"><span class="flabel">Inspiration photos</span><div class="upload"><input type="file" id="f-images" accept="image/*" multiple aria-label="Add inspiration photos"><span class="hint">Up to 3 photos. In this demonstration they are shrunk and kept only in this browser. Nothing is uploaded.</span><div class="thumbs" id="thumbs">' +
        B.images.map(function (im, i) { return '<figure><img src="' + im.data + '" alt="Inspiration photo ' + (i + 1) + '"><button type="button" data-rm-img="' + i + '" aria-label="Remove photo ' + (i + 1) + '">×</button></figure>'; }).join('') + '</div></div></div>';
      body = '<h2 id="bTitle" tabindex="-1">Make it yours</h2><p>' + esc(d.name) + '. ' + esc(d.blurb) + '</p><div class="custom-grid"><div class="stack">' + spec + common + '</div>' +
        (d.id === 'cake' ? '<div class="cakeplan cakeplan--live" id="cakeLive">' + cakeSVG(B.choices) + '<p>A sketch of your choices, not a final design.</p></div>' : '<figure class="print tilt-r cakeplan--live">' + (d.img ? '<img src="' + PC.img(d.img, true) + '" alt="' + esc(ALT[d.img] || d.name) + '">' : '<img src="assets/img/' + d.art + '.webp" alt="" style="padding:26px;background:var(--pink-soft)">') + '<figcaption>' + esc(d.name) + '</figcaption></figure>') + '</div>';
    } else if (bStep === 4) {
      var lead = '';
      if (B.pickupDate) {
        var days = Math.round((PC.parseYmd(B.pickupDate) - PC.parseYmd(PC.ymd(new Date()))) / 86400000);
        if (days < d.lead) lead = '<p class="callout callout--butter" role="status">Heads up: ' + esc(d.name.toLowerCase()) + ' normally needs ' + esc(d.leadText) + '. Your pickup date is ' + (days <= 0 ? 'today' : 'in ' + days + (days === 1 ? ' day' : ' days')) + '. You can still send this. If a rush order can be accommodated, a rush surcharge is added.</p>';
      }
      body = '<h2 id="bTitle" tabindex="-1">When and who</h2><p>Pickup is at the Fort Walton Beach shop, 30 Walter Martin Rd NE.</p>' +
        '<div class="demo-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5" stroke-linecap="round"/></svg><div>This is a demonstration form. Please use made-up contact details. Nothing is emailed and nothing leaves this browser. <button type="button" class="link" id="fillSample" style="background:none;border:0;padding:0;text-decoration:underline">Fill in sample details</button></div></div>' +
        '<div class="stack" style="display:grid;gap:20px"><div class="grid2">' +
        field('f-event', 'Event date', '<input type="date" id="f-event" data-b="eventDate" min="' + PC.ymd(new Date()) + '"' + val(B.eventDate) + '>', 'Optional.') +
        field('f-pickup', 'Preferred pickup date', '<input type="date" id="f-pickup" data-b="pickupDate" min="' + PC.ymd(new Date()) + '"' + val(B.pickupDate) + ' aria-required="true">', '', errs.pickupDate) + '</div>' + lead +
        '<div class="grid2">' + field('f-guests', 'Guest count', '<input type="number" id="f-guests" min="1" inputmode="numeric" data-b="guests"' + val(B.guests) + '>', 'Optional.') +
        field('f-budget', 'Estimated budget', '<select id="f-budget" data-b="budget">' + ['', 'Under $50', '$50 to $75', '$75 to $150', '$150 to $300', '$300 to $500', 'More than $500', 'Not sure yet'].map(function (o) { return '<option' + (B.budget === o ? ' selected' : '') + ' value="' + o + '">' + (o || 'Choose a range') + '</option>'; }).join('') + '</select>', 'A guide for Pink Coyote. Not a price.') + '</div>' +
        '<div class="grid2">' + field('f-name', 'Your name', '<input type="text" id="f-name" autocomplete="off" data-cu="name"' + val(B.customer.name) + ' aria-required="true">', '', errs.name) +
        field('f-prefer', 'Best way to reach you', '<select id="f-prefer" data-cu="prefer">' + ['Email', 'Text', 'Call'].map(function (o) { return '<option' + (B.customer.prefer === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>') + '</div>' +
        '<div class="grid2">' + field('f-email', 'Email', '<input type="email" id="f-email" autocomplete="off" data-cu="email"' + val(B.customer.email) + '>', '', errs.email) +
        field('f-phone', 'Phone', '<input type="tel" id="f-phone" autocomplete="off" data-cu="phone"' + val(B.customer.phone) + '>', 'Email or phone, at least one.') + '</div></div>';
    } else if (bStep === 5) {
      var rows = [['Occasion', B.occasion], ['Dessert', d.name]];
      d.fields.forEach(function (f) {
        var v = f.type === 'flavors' ? B.flavors.join(', ') : (f.type === 'many' ? (B.choices[f.k] || []).join(', ') : B.choices[f.k]);
        if (v) rows.push([f.label, v]);
      });
      [['Servings', B.servings], ['Colors', B.colors], ['Theme', B.theme], ['Message', B.message], ['Dietary needs', B.dietary], ['Notes', B.notes], ['Inspiration photos', B.images.length ? B.images.length + ' attached' : ''],
        ['Event date', B.eventDate ? PC.fmtDate(B.eventDate, { year: true }) : ''], ['Pickup date', PC.fmtDate(B.pickupDate, { year: true })], ['Guests', B.guests], ['Estimated budget', B.budget],
        ['Name', B.customer.name], ['Contact', [B.customer.email, B.customer.phone].filter(Boolean).join(', ') + ' (prefers ' + B.customer.prefer.toLowerCase() + ')']].forEach(function (r) { if (r[1]) rows.push(r); });
      body = '<h2 id="bTitle" tabindex="-1">Look it over</h2><p>Nothing is ordered yet. This is a request for Pink Coyote to review.</p>' +
        '<div class="custom-grid"><div class="summary"><h3>Your request</h3><dl>' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
        '<div class="stack"><p class="callout">Pricing, availability, dietary requirements and the final design all need Pink Coyote\'s approval. Orders are not final until confirmed and paid.</p>' +
        '<p class="callout callout--mint">' + esc(d.listed) + '. Lead time: ' + esc(d.leadText) + '.' + (d.square ? ' Prefer to order the standard version now? <a class="link" href="' + esc(d.square) + '" target="_blank" rel="noopener">Order on Square</a>.' : '') + '</p>' +
        (d.id === 'cake' ? '<div class="cakeplan">' + cakeSVG(B.choices) + '<p>A sketch of your choices, not a final design.</p></div>' : '') + '</div></div>';
    } else {
      body = '<div class="confirm"><h2 id="bTitle" tabindex="-1" class="display h-lg">Request received.</h2><p class="ref">' + esc(B.ref) + '</p><p class="lede" style="margin-inline:auto">Thanks, ' + esc(B.customer.name.split(' ')[0]) + '. Here is how Pink Coyote would handle it from here.</p>' +
        '<ol class="process"><li><b>Review</b>The team reads your request and checks the date against the kitchen schedule.</li><li><b>Questions</b>If anything is unclear they reach you by ' + esc(B.customer.prefer.toLowerCase()) + '.</li><li><b>Quote</b>You get a price and a Square invoice link. Nothing is charged before you approve.</li><li><b>Pickup</b>Once paid it goes on the production calendar, and you get a note when it is ready.</li></ol>' +
        '<p class="callout callout--butter" style="text-align:left;max-width:60ch;margin:0 auto 24px">Demonstration only: no email was sent and Pink Coyote has not received anything. The request was saved in this browser and is now sitting in the dashboard demo under New Inquiry.</p>' +
        '<div class="btnrow" style="justify-content:center"><a class="btn" href="admin.html#inquiries" target="_blank" rel="noopener">See it in the dashboard</a><button type="button" class="btn btn--paper" id="bAgain">Start another request</button></div></div>';
    }
    var nav = bStep === 6 ? '' : '<div class="bnav">' + (bStep > 1 ? '<button type="button" class="btn btn--paper" id="bBack">Back</button>' : '<span></span>') +
      '<button type="button" class="btn' + (bStep === 5 ? ' btn--pink' : '') + '" id="bNext">' + (bStep === 5 ? 'Send my request' : 'Continue') + '</button></div>';
    root.innerHTML = '<ol class="steps" aria-label="Progress">' + steps + '</ol><div class="bstep">' + body + '</div>' + nav;
  }
  function readBuilder() {
    var root = $('#builderApp');
    var o = $('input[name=occasion]:checked', root); if (o) B.occasion = o.value;
    var d = $('input[name=dessert]:checked', root); if (d && d.value !== B.dessert) { B.dessert = d.value; B.choices = {}; B.flavors = []; }
    if (bStep === 3) {
      var def = dessertDef(B.dessert);
      def.fields.forEach(function (f) {
        if (f.type === 'one') { var r = $('input[name="ch-' + f.k + '"]:checked', root); if (r) B.choices[f.k] = r.value; }
        if (f.type === 'many') B.choices[f.k] = $$('input[name="ch-' + f.k + '"]:checked', root).map(function (x) { return x.value; });
        if (f.type === 'flavors') B.flavors = $$('input[name=fl]:checked', root).map(function (x) { return x.value; });
      });
      $$('[data-choice]', root).forEach(function (el) { B.choices[el.getAttribute('data-choice')] = el.value.trim(); });
    }
    $$('[data-b]', root).forEach(function (el) { B[el.getAttribute('data-b')] = el.value.trim(); });
    $$('[data-cu]', root).forEach(function (el) { B.customer[el.getAttribute('data-cu')] = el.value.trim(); });
  }
  function validate() {
    var e = {};
    if (bStep === 1 && !B.occasion) e.occasion = 'Choose an occasion to continue.';
    if (bStep === 2 && !B.dessert) e.dessert = 'Choose a dessert to continue.';
    if (bStep === 4) {
      if (!B.pickupDate) e.pickupDate = 'Choose a pickup date.';
      else if (B.pickupDate < PC.ymd(new Date())) e.pickupDate = 'That date has passed. Choose today or later.';
      if (!B.customer.name) e.name = 'Add a name for the order.';
      if (!B.customer.email && !B.customer.phone) e.email = 'Add an email or a phone number.';
      else if (B.customer.email && !/^\S+@\S+\.\S+$/.test(B.customer.email)) e.email = 'That email does not look complete.';
    }
    return e;
  }
  function go(n, errs) {
    bStep = n; renderBuilder(errs);
    var t = $('#bTitle'); if (t) { t.focus({ preventScroll: true }); var top = $('#builderApp').getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); }
    if (errs) { var bad = $('.has-err input, .has-err select', $('#builderApp')); if (bad) bad.focus(); }
  }
  function sprinkles() {
    if (reduce) return;
    var cols = ['#E6A79C', '#3FA9A2', '#F5DC9C', '#BF3229', '#7B3A2A', '#C4E5D6'];
    for (var i = 0; i < 46; i++) {
      var s = document.createElement('i'); s.className = 'sprinkle';
      s.style.left = (Math.random() * 100) + 'vw'; s.style.background = cols[i % cols.length];
      s.style.animationDelay = (Math.random() * .5) + 's'; s.style.transform = 'rotate(' + Math.round(Math.random() * 180) + 'deg)';
      document.body.appendChild(s); setTimeout((function (x) { return function () { x.remove(); }; })(s), 2600);
    }
  }
  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var m = 420, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb({ name: file.name, data: c.toDataURL('image/jpeg', .72) });
      };
      im.onerror = function () { cb(null); };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function initBuilder() {
    var home = $('#cakeDemo'); if (home) home.innerHTML = cakeSVG({ cake: 'Chocolate cake', icecream: 'Cookies & Cream', base: 'Vanilla buttercream', accent: 'Chocolate buttercream', drip: 'Chocolate', extras: ['Oreos'] });
    var root = $('#builderApp'); if (!root) return;
    B = freshB(); renderBuilder();
    root.addEventListener('click', function (e) {
      if (e.target.closest('#bNext')) {
        readBuilder(); var errs = validate();
        if (Object.keys(errs).length) { go(bStep, errs); return; }
        if (bStep === 5) {
          var d = dessertDef(B.dessert), rec = JSON.parse(JSON.stringify(B));
          rec.dessertName = d.name;
          var saved = PC.addInquiry(rec); B.ref = saved.ref; go(6); sprinkles(); return;
        }
        go(bStep + 1); return;
      }
      if (e.target.closest('#bBack')) { readBuilder(); go(bStep - 1); return; }
      if (e.target.closest('#bAgain')) { B = freshB(); go(1); return; }
      if (e.target.closest('#fillSample')) {
        readBuilder();
        B.customer = { name: 'Sample Customer', email: 'sample@example.com', phone: '(850) 555-0100', prefer: B.customer.prefer || 'Email' };
        if (!B.pickupDate) B.pickupDate = PC.dayAdd(10); if (!B.eventDate) B.eventDate = B.pickupDate; if (!B.guests) B.guests = '12'; if (!B.budget) B.budget = '$50 to $75';
        renderBuilder(); $('#f-name').focus(); return;
      }
      var rm = e.target.closest('[data-rm-img]');
      if (rm) { readBuilder(); B.images.splice(+rm.getAttribute('data-rm-img'), 1); renderBuilder(); $('#f-images').focus(); }
    });
    root.addEventListener('change', function (e) {
      if (e.target.name === 'occasion' || e.target.name === 'dessert') { readBuilder(); return; }
      if (e.target.id === 'f-images') {
        readBuilder();
        var files = Array.prototype.slice.call(e.target.files, 0, Math.max(0, 3 - B.images.length)), left = files.length;
        if (!left) { toast('Three photos is the limit for this demonstration.'); return; }
        files.forEach(function (f) { shrink(f, function (r) { if (r) B.images.push(r); if (--left === 0) { renderBuilder(); $('#f-images').focus(); } }); });
        return;
      }
      if (bStep === 3) {
        readBuilder();
        var live = $('#cakeLive'); if (live) live.firstChild.outerHTML = cakeSVG(B.choices);
        if (e.target.name === 'fl') { var box = e.target.closest('.flavorpick'), max = +box.getAttribute('data-max'); $$('input', box).forEach(function (x) { x.disabled = !x.checked && B.flavors.length >= max; }); }
      }
      if (bStep === 4 && e.target.id === 'f-pickup') { readBuilder(); renderBuilder(); $('#f-pickup').focus(); }
    });
  }

  /* ---------- catering ---------- */
  function renderEstimate() {
    var r = $('#estGuests'); if (!r) return;
    var g = +r.value;
    $('#estGuestsOut').textContent = g + ' guests';
    var cooler = Math.ceil(g / 30), cLo = Math.ceil(g / 50), cHi = Math.ceil(g / 40);
    $('#estOut').innerHTML =
      '<li><span><strong>Canyon Cooler</strong><br><span class="small">Serves up to 30 each, up to four flavors</span></span><b>' + cooler + (cooler === 1 ? ' cooler' : ' coolers') + '</b></li>' +
      '<li><span><strong>Ice Cream Crocks</strong><br><span class="small">40 to 50 scoops each, one flavor per crock</span></span><b>' + (cLo === cHi ? cLo : cLo + ' to ' + cHi) + (cHi === 1 ? ' crock' : ' crocks') + '</b></li>' +
      (g <= 200 ? '<li><span><strong>Umbrella Cart</strong><br><span class="small">Designed to serve up to 200 guests</span></span><b>1 cart</b></li>'
        : '<li class="is-no"><span><strong>Umbrella Cart</strong><br><span class="small">Designed to serve up to 200 guests</span></span><b>Ask Pink Coyote about larger events</b></li>');
  }
  function renderCateringFlavors() {
    var box = $('#catFlavors'); if (!box) return;
    var setup = ($('input[name=setup]:checked') || {}).value || 'cooler', max = PC.SETUPS[setup].flavors;
    var picked = $$('input:checked', box).map(function (x) { return x.value; });
    $('#catFlavorsWrap').hidden = !max; $('#catStaffWrap').hidden = setup !== 'cart';
    if (!max) return;
    if (picked.length > max) picked.length = max;
    $('#catFlavorsHint').textContent = setup === 'crocks' ? 'One flavor per crock. Pick the flavor for your first crock and list any others in the notes.' : 'Choose up to ' + max + '. Flavors rotate, so Pink Coyote confirms what is available for your date.';
    box.setAttribute('data-max', max);
    box.innerHTML = PC.flavors().map(function (fl) {
      var on = picked.indexOf(fl.name) > -1;
      return '<label><input type="checkbox" name="cfl" value="' + esc(fl.name) + '"' + (on ? ' checked' : '') + (!on && picked.length >= max ? ' disabled' : '') + '><span>' + PC.tubSVG(fl, { status: 'scooping', k: 'c' }) + esc(fl.name) + '</span></label>';
    }).join('');
  }
  function initCatering() {
    var r = $('#estGuests');
    if (r) { r.addEventListener('input', renderEstimate); renderEstimate(); }
    var form = $('#cateringForm'); if (!form) return;
    renderCateringFlavors();
    var want = (location.hash.match(/setup=(\w+)/) || [])[1];
    if (want && PC.SETUPS[want]) { $('input[name=setup][value=' + want + ']').checked = true; renderCateringFlavors(); }
    document.addEventListener('click', function (e) {
      var pick = e.target.closest('[data-pick]'); if (!pick) return;
      e.preventDefault();
      var r = $('input[name=setup][value=' + pick.getAttribute('data-pick') + ']'); r.checked = true; renderCateringFlavors();
      if ($('#cateringDone') && !$('#cateringDone').hidden) { form.hidden = false; $('#cateringDone').hidden = true; }
      var top = $('#inquire').getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); r.focus({ preventScroll: true });
    });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'setup') renderCateringFlavors();
      if (e.target.name === 'cfl') { var box = $('#catFlavors'), max = +box.getAttribute('data-max'), n = $$('input:checked', box).length; $$('input', box).forEach(function (x) { x.disabled = !x.checked && n >= max; }); }
    });
    $('#catSample').addEventListener('click', function () {
      form.elements.cname.value = 'Sample Customer'; form.elements.cemail.value = 'sample@example.com'; form.elements.cphone.value = '(850) 555-0100';
      if (!form.elements.cdate.value) form.elements.cdate.value = PC.dayAdd(40);
      if (!form.elements.cguests.value) form.elements.cguests.value = '60';
      form.elements.cname.focus();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = form.elements, errs = [];
      $$('.has-err', form).forEach(function (x) { x.classList.remove('has-err'); var er = $('.err', x); if (er) er.remove(); });
      function bad(input, msg) { var f = input.closest('.field'); f.classList.add('has-err'); f.insertAdjacentHTML('beforeend', '<span class="err" role="alert">' + msg + '</span>'); errs.push(input); }
      if (!el.cdate.value) bad(el.cdate, 'Choose your event date.');
      else if (el.cdate.value < PC.ymd(new Date())) bad(el.cdate, 'That date has passed.');
      if (!el.cguests.value || +el.cguests.value < 1) bad(el.cguests, 'Add a guest count.');
      if (!el.cname.value.trim()) bad(el.cname, 'Add a name.');
      if (!el.cemail.value.trim() && !el.cphone.value.trim()) bad(el.cemail, 'Add an email or a phone number.');
      if (errs.length) { errs[0].focus(); return; }
      var setup = el.setup.value;
      var rec = PC.addCatering({
        customer: { name: el.cname.value.trim(), email: el.cemail.value.trim(), phone: el.cphone.value.trim(), prefer: el.cprefer.value },
        occasion: el.coccasion.value, setup: setup, eventDate: el.cdate.value, startTime: el.ctime.value, hours: el.chours.value, guests: el.cguests.value,
        flavors: $$('input[name=cfl]:checked', form).map(function (x) { return x.value; }), staffed: setup === 'cart' && el.cstaffed.checked,
        location: el.clocation.value.trim(), notes: el.cnotes.value.trim()
      });
      var done = $('#cateringDone');
      $('#cateringRef').textContent = rec.ref; form.hidden = true; done.hidden = false; $('h2', done).focus(); sprinkles();
    });
    $('#cateringAgain').addEventListener('click', function () { form.reset(); form.hidden = false; $('#cateringDone').hidden = true; renderCateringFlavors(); form.elements.cdate.focus(); });
  }

  /* ---------- contact (demo) ---------- */
  function initContact() {
    var f = $('#contactForm'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.elements.msg.value.trim()) { f.elements.msg.focus(); toast('Write a message first.'); return; }
      f.hidden = true; $('#contactDone').hidden = false; $('#contactDone h2').focus();
    });
  }

  /* ---------- go ---------- */
  function renderAll(remote) {
    var fresh = freshIds();
    renderShared(); renderStamp(); renderHomeScoop(fresh); renderBoard(fresh); renderMenu(); renderHomeMenu(); renderOrderItems();
    if (remote && $('#catFlavors')) renderCateringFlavors();
    if (remote && Object.keys(fresh).length && ($('#boardTubs') || $('#homeTubs'))) toast('The flavor board just updated.');
  }
  document.addEventListener('DOMContentLoaded', function () {
    PC.state.flavors.forEach(function (f) { lastStatus[f.id] = f.status; });
    initHeader(); initMenu(); initBuilder(); initCatering(); initContact();
    renderAll(false); initFlavorClicks();
    PC.subscribe(function (s, remote) { renderAll(remote); });
    setInterval(function () { renderStamp(); renderShared(); }, 30000);
    var drip = $('.drip--grow');
    if (drip && 'IntersectionObserver' in window && !reduce) new IntersectionObserver(function (es, ob) { es.forEach(function (x) { if (x.isIntersecting) { drip.classList.add('is-in'); ob.disconnect(); } }); }, { threshold: .2 }).observe(drip);
    else if (drip) drip.classList.add('is-in');
  });
})();
