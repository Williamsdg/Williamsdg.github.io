/* Restaurant pages */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, M = window.BGM, e = BG.esc, $ = U.$, $$ = U.$$;
  var id = (document.querySelector('[data-venue]') || document.body).getAttribute('data-venue'), cur = null, port = 0;
  var ORDER = { seafood: ['lunch-dinner', 'breakfast', 'bahamian-breakfast', 'kids', 'drinks'], hemingways: ['hemingways'], pizza: ['pizza'] };
  function menusFor() { var c = BG.content(), now = BG.now(), ids = ORDER[id] || []; var list = ids.map(function (m) { return c.menus.filter(function (x) { return x.id === m; })[0]; }).filter(Boolean); c.menus.forEach(function (m) { if (m.venue === id && list.indexOf(m) < 0 && m.group !== 'Weekly nights' && (!m.season || m.season >= now.key)) list.push(m); }); return list; }

  function tonight() {
    var c = BG.content(), now = BG.now(), rec = BG.featureOn(c, now.key), f = rec.f, el = $('[data-venue-tonight]'); if (!el) return;
    var here = (f.venue || 'seafood') === id && !f.cancelled, extra = '';
    if (id !== 'seafood') { var perk = (f.perks || []).filter(function (p) { return /Hemingway|Pizza/i.test(p); }); if (perk.length) extra = perk[0]; }
    if (here) el.innerHTML = '<h2 class="caps">Tonight here</h2><p class="vt-name">' + e(f.name) + '</p><p class="vt-time">' + e(BG.timeLabel(f)) + (f.price ? ' · ' + e(f.price) : '') + '</p><a class="link" href="index.html?night=' + now.key + '#tonight">See tonight’s feature ' + A.icon('chev') + '</a>';
    else if (extra) el.innerHTML = '<h2 class="caps">Tonight here</h2><p class="vt-name">' + e(D.days[now.dow]) + ' at ' + e(c.venues[id].short) + '</p><p class="vt-time">' + e(extra) + '</p><a class="link" href="index.html#tonight">What’s on across the resort ' + A.icon('chev') + '</a>';
    else el.innerHTML = '<h2 class="caps">Tonight at Big Game</h2><p class="vt-name">' + e(f.name) + '</p><p class="vt-time">At ' + e((c.venues[f.venue] || c.venues.seafood).short) + ' · ' + e(BG.timeLabel(f)) + '</p><a class="link" href="index.html#tonight">See tonight’s feature ' + A.icon('chev') + '</a>';
  }
  function gallery() {
    var c = BG.content(), g = (c.venues[id].gallery || []), el = $('[data-gallery]'); if (!el) return;
    el.innerHTML = g.map(function (k, i) { var m = (window.BGIMG || {})[k]; return '<figure class="vg' + (i % 3 === 1 ? ' vg-b' : '') + '"' + (m ? ' style="--r:' + (m[0] / m[1]).toFixed(3) + '"' : '') + '>' + U.pic(k, 'Photo from the club’s gallery', { sizes: '(max-width: 760px) 78vw, 420px' }) + '</figure>'; }).join('');
    el.parentNode.hidden = !g.length;
  }
  function menu() {
    var list = menusFor(); if (!list.length) return; if (!cur || !list.some(function (m) { return m.id === cur; })) cur = (U.qs.get('m') && list.some(function (m) { return m.id === U.qs.get('m'); })) ? U.qs.get('m') : list[0].id;
    var m = list.filter(function (x) { return x.id === cur; })[0];
    $('[data-vtabs]').innerHTML = list.length > 1 ? list.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x.id === cur ? 'true' : 'false') + '" data-vtab="' + x.id + '">' + e(x.name) + '</button>'; }).join('') : '';
    $('[data-vnote]').innerHTML = (m.hours ? '<b>' + e(m.hours) + '</b> ' : '') + e(m.note || '') + (m.pdf ? ' <a href="' + e(m.pdf) + '" target="_blank" rel="noopener">Original menu (PDF)</a>' : '');
    var secs = id === 'hemingways' ? m.sections.filter(function (s) { return !/Rums|Cocktails/.test(s.name); }) : m.sections;
    $('[data-vmenu]').innerHTML = secs.map(function (s) { return M.section(m, s); }).join('');
    M.syncPicks();
  }
  function prices() { var c = BG.content(); $$('[data-price]').forEach(function (n) { var r = BG.findItem(c, n.getAttribute('data-price')); if (!r) return; var i = +n.getAttribute('data-pi') || 0; n.textContent = r.item.prices ? BG.money(r.item.prices[i] ? r.item.prices[i].price : '') : BG.money(BG.priceOf(c, r.item)); }); }

  /* Hemingway's: rum by port of call */
  function rum() {
    var box = $('[data-ports]'); if (!box) return; var c = BG.content(), m = c.menus.filter(function (x) { return x.id === 'hemingways'; })[0]; if (!m) return;
    var bah = m.sections.filter(function (s) { return /Bahamas/.test(s.name); })[0], car = m.sections.filter(function (s) { return /Caribbean/.test(s.name); })[0], ck = m.sections.filter(function (s) { return /Cocktails/.test(s.name); })[0];
    var ports = []; if (bah) ports.push({ n: 'The Bahamas', items: bah.items, home: true }); if (car) car.items.forEach(function (it) { ports.push({ n: it.name, items: [it] }); });
    if (port >= ports.length) port = 0;
    box.innerHTML = ports.map(function (p, i) { return '<button type="button" role="tab" aria-selected="' + (i === port ? 'true' : 'false') + '" data-port="' + i + '">' + A.icon('anchor') + '<span>' + e(p.n) + '</span></button>'; }).join('');
    var p = ports[port];
    $('[data-shelf]').innerHTML = '<p class="caps">' + (p.home ? 'Featured rums of The Bahamas' : 'From ' + e(p.n)) + '</p><h3>' + e(p.home ? 'The home shelf' : p.n) + '</h3><ul class="shelf">' + p.items.map(function (it) {
      var bottles = it.desc.replace(/\.$/, '').split(/,\s*|\s+or\s+/).map(function (b) { return b.trim(); }).filter(Boolean), lead = '';
      if (/:/.test(it.desc)) { var sp = it.desc.replace(/\.$/, '').split(':'); lead = sp[0].trim(); bottles = sp[1].split(/,\s*|\s+or\s+/).map(function (b) { return b.trim(); }).filter(Boolean); }
      return '<li><div class="shelf-h">' + (p.home ? '<b>' + e(it.name) + '</b>' : '') + (lead ? '<b>' + (p.home ? '· ' : '') + e(lead) + '</b>' : '') + '<button type="button" class="mi-pick' + (BG.hasPick(it.id) ? ' is-on' : '') + '" data-pick="' + e(it.id) + '" aria-pressed="' + (BG.hasPick(it.id) ? 'true' : 'false') + '" aria-label="Save ' + e(it.name) + ' to My Dockside Picks">' + A.icon('heart') + '</button></div><div class="bottles">' + bottles.map(function (b) { return '<span>' + A.line('rum') + e(b) + '</span>'; }).join('') + '</div></li>';
    }).join('') + '</ul><p class="shelf-fine">As printed on the Hemingway’s menu. Prices are not published for rums.</p>';
    if (ck) $('[data-papa]').innerHTML = ck.items.map(function (it) { return '<button type="button" class="papa-c" data-open-item="' + e(it.id) + '">' + A.line('cocktail') + '<span><b>' + e(it.name) + '</b><small>' + e(it.desc) + '</small></span><em>' + e(BG.priceLabel(c, it) || 'ask') + '</em></button>'; }).join('');
  }

  window.BGPAGE = {
    init: function () {
      M.bind(document);
      document.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-vtab]'); if (t) { cur = t.getAttribute('data-vtab'); menu(); return; }
        var p = ev.target.closest('[data-port]'); if (p) { port = +p.getAttribute('data-port'); rum(); }
      });
    },
    render: function () { tonight(); gallery(); menu(); prices(); rum(); },
    guest: function () { M.syncPicks(); },
    tick: function () { tonight(); }
  };
})();
