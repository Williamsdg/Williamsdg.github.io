(function () {
  // phone menu
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // phone dock: stay out of the way while the hero buttons are on screen
  var dock = document.querySelector('.dock'), heroCta = document.querySelector('.hero__cta');
  if (dock && heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { dock.classList.toggle('is-away', en[0].isIntersecting); }).observe(heroCta);
  }

  // videos: load the player only when asked
  document.querySelectorAll('.vid__frame').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.yt + '?autoplay=1';
      f.title = btn.dataset.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      btn.appendChild(f);
    }, { once: true });
  });

  // contact form: writes the email for the visitor, addressed to the right desk
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var reason = d.get('reason');
      var to = reason === 'Need Part' ? 'parts@coachcraftbymacdonald.com' : 'jtownley@coachcraftbymacdonald.com';
      var body = [
        d.get('message'), '',
        d.get('first') + ' ' + d.get('last'),
        'Phone: ' + d.get('phone'),
        'Email: ' + d.get('email')
      ].join('\n');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(reason) + '&body=' + encodeURIComponent(body);
    });
  }

  // job board
  var board = document.getElementById('board');
  if (!board || !window.CC_JOBS) return;
  var JOBS = window.CC_JOBS;
  var list = board.querySelector('.board__list');
  var ticket = board.querySelector('.ticket');
  var filterBtns = document.querySelectorAll('[data-bay]');
  var bay = 'all', current = null, shot = 0;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function drawList() {
    var shown = JOBS.filter(function (j) { return bay === 'all' || j.bay === bay; });
    list.innerHTML = shown.map(function (j) {
      return '<li><button type="button" class="job" data-job="' + j.id + '"><img src="' + j.photos[0].t + '" alt="" loading="lazy" width="64" height="52"><div><b>' + esc(j.label) + '</b><span>' + esc(j.title) + '</span></div></button></li>';
    }).join('');
    if (!shown.some(function (j) { return j.id === current; })) open(shown[0].id);
    else mark();
  }
  function mark() {
    list.querySelectorAll('.job').forEach(function (b) {
      if (b.dataset.job === current) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function open(id) {
    current = id; shot = 0;
    var j = JOBS.find(function (x) { return x.id === id; });
    ticket.innerHTML =
      '<div class="ticket__stage"><img id="shot" alt="" width="1200" height="800">' +
      (j.photos.length > 1 ? '<button type="button" class="ticket__nav ticket__nav--prev" aria-label="Previous photo">&lsaquo;</button><button type="button" class="ticket__nav ticket__nav--next" aria-label="Next photo">&rsaquo;</button>' : '') +
      '<span class="ticket__count" aria-live="polite"></span></div>' +
      (j.photos.length > 1 ? '<div class="ticket__thumbs">' + j.photos.map(function (p, i) {
        return '<button type="button" data-shot="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + j.photos.length + '"><img src="' + p.t + '" alt="" loading="lazy" width="72" height="54"></button>';
      }).join('') + '</div>' : '') +
      '<div class="ticket__body"><p class="ticket__label">' + esc(j.label) + '</p><h3>' + esc(j.title) + '</h3>' +
      j.text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
      '<div class="ticket__foot"><a class="btn btn--black" href="' + window.CC_QUOTE + '" target="_blank" rel="noopener">Request a quote</a></div></div>';
    show(0);
    mark();
  }
  function show(i) {
    var j = JOBS.find(function (x) { return x.id === current; });
    shot = (i + j.photos.length) % j.photos.length;
    var p = j.photos[shot];
    var img = ticket.querySelector('#shot');
    img.src = p.f;
    img.alt = p.alt || (j.label + ', photo ' + (shot + 1));
    ticket.querySelector('.ticket__count').textContent = (shot + 1) + ' of ' + j.photos.length;
    ticket.querySelectorAll('.ticket__thumbs button').forEach(function (b, n) {
      if (n === shot) { b.setAttribute('aria-current', 'true'); if (b.scrollIntoView && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.clientWidth / 2 + 40; }
      else b.removeAttribute('aria-current');
    });
  }
  function setBay(b, scroll) {
    bay = b;
    filterBtns.forEach(function (x) { if (x.closest('.filters')) x.setAttribute('aria-pressed', x.dataset.bay === bay ? 'true' : 'false'); });
    drawList();
    list.scrollLeft = 0;
    if (scroll) document.getElementById('work').scrollIntoView();
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.job'); if (!b) return;
    open(b.dataset.job);
    if (window.matchMedia('(max-width:900px)').matches) ticket.scrollIntoView({ block: 'nearest' });
  });
  ticket.addEventListener('click', function (e) {
    if (e.target.closest('.ticket__nav--prev')) show(shot - 1);
    else if (e.target.closest('.ticket__nav--next')) show(shot + 1);
    else { var t = e.target.closest('[data-shot]'); if (t) show(+t.dataset.shot); }
  });
  ticket.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(shot - 1);
    if (e.key === 'ArrowRight') show(shot + 1);
  });
  filterBtns.forEach(function (x) {
    x.addEventListener('click', function () { setBay(x.dataset.bay, !x.closest('.filters')); });
  });
  drawList();
})();
