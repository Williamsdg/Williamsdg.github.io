/* Nonna's Ristorante concept — host stand display. Reads the same demo store as the menus and the dashboard. */
(function () {
  var N = window.Nonna, D = document, esc = N.esc, $ = function (s) { return D.querySelector(s); };
  var PUBLIC = 'https://williamsdigital.io/preview/nonnas-ristorante/menu.html?m=all&src=qr';
  var idx = 0, timer = null, paused = false, sig = '';
  function pic(name) { return /^data:/.test(name) ? '<img src="' + name + '" alt="">' : '<img src="img/' + name + '.webp" alt="">'; }
  function build() {
    var s = N.get(), day = N.today(), slides = [];
    var dinnerOn = N.menuState(N.menu('dinner'), day) === 'active';
    if (dinnerOn) N.itemsOf('dinner').filter(function (i) { return (i.feature || i.chef) && i.photo && !i.hidden && i.avail && !/^d-(alfredo|rigatoni|ossobuco)$/.test(i.photo); }).slice(0, 5).forEach(function (i) {
      slides.push('<div class="pic">' + pic(i.photo) + '</div><div class="txt"><p class="kick">' + (i.chef ? 'Chef’s recommendation' : 'From our kitchen') + '</p><h2>' + esc(i.it || i.name) + '</h2>' + (i.it ? '<p class="it">' + esc(i.name) + '</p>' : '') + '<p class="desc">' + esc(i.desc) + '</p>' + (i.price != null ? '<p class="price">' + N.price(i.price) + '</p>' : '') + '</div>');
    });
    var sp = s.specials.filter(function (x) { return x.on; });
    if (sp.length) slides.splice(Math.min(1, slides.length), 0, '<div class="pic">' + pic('table-spread') + '</div><div class="txt"><p class="kick">Tonight</p><h2>Today’s specials</h2><ul class="rows">' + sp.slice(0, 4).map(function (x) { return '<li><b>' + esc(x.title) + (x.demo ? '<span class="demo">Demonstration entry</span>' : '') + '</b>' + (x.price != null ? '<i>' + N.price(x.price) + '</i>' : '') + '<span>' + esc(x.desc) + '</span></li>'; }).join('') + '</ul></div>');
    var evs = N.upcoming(function (e) { return e.kind !== 'closure' && e.kind !== 'hours' && e.kind !== 'announcement'; }).slice(0, 3);
    if (evs.length) slides.push('<div class="pic">' + pic('deck-sunset') + '</div><div class="txt"><p class="kick">Coming up at Nonna’s</p><h2>Reserve your table</h2><ul class="rows">' + evs.map(function (e) { return '<li><b>' + esc(e.title) + (e.demo ? '<span class="demo">Demonstration entry</span>' : '') + '</b><i>' + esc(N.fmtDate(e.start, { short: true, year: false })) + '</i><span>' + esc(e.priceText || e.availability || '') + '</span></li>'; }).join('') + '</ul></div>');
    var wine = N.upcoming(function (e) { return e.kind === 'wine-dinner'; })[0];
    if (wine) slides.push('<div class="pic">' + pic('w-class') + '</div><div class="txt"><p class="kick">Italia Uncorked</p><h2>' + esc(wine.title) + '</h2><p class="it">' + esc(N.eventWhen(wine)) + '</p><p class="desc">An exciting and educational celebration of Italian regional wines, hosted by certified sommelier Kevin Moran.</p></div>');
    var early = N.menu('early'), happy = N.menu('happy'), st = [];
    if (early && N.menuState(early, day) === 'active') st.push('<li><b>' + esc(early.name) + '</b><i>$' + N.price(early.price) + '</i><span>' + esc(early.when) + '. Soup or salad, then one of our four most popular pastas.</span></li>');
    if (happy && N.menuState(happy, day) === 'active') st.push('<li><b>' + esc(happy.name) + '</b><i>4 – 6pm</i><span>' + N.itemsOf('happy').map(function (i) { return esc(i.name); }).join(', ') + '. On the Bar &amp; Deck.</span></li>');
    if (st.length) slides.push('<div class="pic">' + pic('bar-sunset') + '</div><div class="txt"><p class="kick">Seasonal dining experiences</p><h2>Early evening at Nonna’s</h2><ul class="rows">' + st.join('') + '</ul></div>');
    (s.content.gallery || []).filter(function (g) { return /room|deck|vongole/.test(g) || /^data:/.test(g); }).slice(0, 2).forEach(function (g, i) {
      slides.push('FULL<div class="pic">' + pic(g) + '</div><div class="txt"><p class="kick">Nonna’s Ristorante, by Chef Tim Creehan</p><h2>' + (i ? 'Benvenuti.' : esc(s.content.heroHeadline)) + '</h2></div>');
    });
    var n = N.activeNotice();
    if (n) slides.unshift('FULL<div class="pic">' + pic('sign') + '</div><div class="txt"><p class="kick">Please note</p><h2 style="font-size:clamp(1.6rem,4vw,4.4rem)">' + esc(n.text) + '</h2></div>');
    return slides;
  }
  function paint() {
    var slides = build(), s = N.get(), next = slides.join('|') + s.biz.hoursLine;
    $('#tonight').textContent = N.tonight().text; $('#where').textContent = s.biz.street + ', ' + s.biz.place;
    if (next === sig) return; sig = next;
    if (idx >= slides.length) idx = 0;
    $('#slides').innerHTML = slides.map(function (h, i) { var full = h.indexOf('FULL') === 0; return '<section class="slide' + (full ? ' full' : '') + (i === idx ? ' on' : '') + '" aria-hidden="' + (i !== idx) + '">' + (full ? h.slice(4) : h) + '</section>'; }).join('') || '<section class="slide full on"><div class="txt"><h2>Benvenuti.</h2></div></section>';
    $('#dots').innerHTML = slides.map(function (_, i) { return '<i class="' + (i === idx ? 'on' : '') + '"></i>'; }).join('');
  }
  function go(n) {
    var list = D.querySelectorAll('.slide'); if (!list.length) return; idx = (n + list.length) % list.length;
    Array.prototype.forEach.call(list, function (el, i) { el.classList.toggle('on', i === idx); el.setAttribute('aria-hidden', i !== idx); });
    Array.prototype.forEach.call(D.querySelectorAll('#dots i'), function (el, i) { el.classList.toggle('on', i === idx); });
  }
  function play() { clearInterval(timer); if (!paused) timer = setInterval(function () { go(idx + 1); }, 9000); }
  var qr = window.qrcode(0, 'M'); qr.addData(PUBLIC); qr.make(); $('#qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 1, scalable: true });
  paint(); play();
  N.on(function () { paint(); });
  setInterval(paint, 60000);
  $('#pause').addEventListener('click', function () { paused = !paused; this.setAttribute('aria-pressed', paused); this.textContent = paused ? 'Play' : 'Pause'; play(); });
  $('#fs').addEventListener('click', function () { var el = D.documentElement; if (D.fullscreenElement) D.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); });
  D.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(idx + 1); play(); } if (e.key === 'ArrowLeft') { go(idx - 1); play(); } });
  var idle; function wake() { $('#ctl').classList.remove('idle'); clearTimeout(idle); idle = setTimeout(function () { if (!D.activeElement || D.activeElement === D.body) { $('#ctl').classList.add('idle'); } }, 5000); }
  ['mousemove', 'touchstart', 'keydown', 'focusin'].forEach(function (ev) { D.addEventListener(ev, wake, { passive: true }); }); wake();
})();
