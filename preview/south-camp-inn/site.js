(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* header */
  const top = $('.top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menuBtn = $('.menu-btn'), drawer = $('#drawer');
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', open); drawer.hidden = !open;
  });
  $$('#drawer a').forEach(a => a.addEventListener('click', () => { menuBtn.setAttribute('aria-expanded', 'false'); drawer.hidden = true; }));

  /* Resolute right now: local time + sun elevation (low-precision solar position, plenty for whole degrees) */
  const LAT = 74.697, LON = -94.830;
  function sun(date) {
    const r = Math.PI / 180, d = date.getTime() / 86400000 - 10957.5;
    const g = (357.529 + 0.98560028 * d) * r;
    const q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * r;
    const eps = (23.439 - 0.00000036 * d) * r;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(L), Math.cos(L));
    const dec = Math.asin(Math.sin(eps) * Math.sin(L));
    const gmst = ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24;
    const ha = (gmst * 15 + LON) * r - ra;
    const el = Math.asin(Math.sin(LAT * r) * Math.sin(dec) + Math.cos(LAT * r) * Math.cos(dec) * Math.cos(ha));
    return { el: el / r, dec: dec / r };
  }
  let sunHTML = '';
  function sunNow() {
    try {
      const now = new Date();
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Resolute', weekday: 'long', hour: 'numeric', minute: '2-digit' }).formatToParts(now).map(p => [p.type, p.value]));
      const time = `${parts.hour}:${parts.minute} ${parts.dayPeriod === 'AM' ? 'a.m.' : 'p.m.'}`;
      const { el, dec } = sun(now);
      const high = 90 - LAT + dec, low = LAT + dec - 90, H = -0.833;
      const deg = v => `${Math.abs(Math.round(v))}°`;
      let s;
      if (high < H) s = `Polar night: the sun stays below the horizon all day. At its highest today it is ${deg(high)} below.`;
      else if (low > H) s = `Midnight sun: the sun stays up all night. Right now it is ${deg(el)} above the horizon.`;
      else if (el > H) s = `The sun is ${deg(el)} above the horizon.`;
      else s = `The sun is down, ${deg(el)} below the horizon.`;
      const cy = (14 - Math.max(-9, Math.min(9, el)) * 0.9).toFixed(1);
      const fill = el > H ? '#C7361F' : '#44607A';
      sunHTML = `<p class="sunline"><svg viewBox="0 0 40 26" aria-hidden="true"><path d="M2 15h36" stroke="#15344D" stroke-width="1.6"/><circle cx="20" cy="${cy}" r="4.5" fill="${fill}"/></svg><span>In Resolute it is ${time} on ${parts.weekday}. ${s}</span></p>`;
    } catch (err) { sunHTML = ''; }
  }
  sunNow();

  /* map + place panel */
  const P = window.PLACES || {};
  const panel = $('#place');
  const svg = $('.map');
  let current = 'resolute';
  function quoteBlock(q) {
    return `<div class="pq"><blockquote>“${esc(q.q)}”</blockquote><cite>${esc(q.name)}, ${esc(q.date)}</cite></div>`;
  }
  function render(id) {
    const p = P[id]; if (!p) return;
    let h = '';
    if (p.km) h += `<p class="place-km">${p.km.toLocaleString('en-US')} km from the inn</p>`;
    h += `<h2>${esc(id === 'resolute' ? 'South Camp Inn, Resolute Bay' : p.name)}</h2>`;
    if (id === 'resolute' && sunHTML) h += sunHTML;
    if (p.text) h += `<p>${esc(p.text)}</p>`;
    const qs = p.quotes.slice(0, id === 'resolute' ? 0 : 2);
    if (qs.length) h += qs.map(quoteBlock).join('');
    if (id === 'pole') h += `<a class="more-link" href="#guest-book" data-gb-filter="pole">Read all North Pole entries in the guest book</a>`;
    else if (id === 'resolute') h += `<a class="more-link" href="#guest-book">Read the guest book</a>`;
    h += `<p class="place-hint">Choose a place on the map to see what it meant to guests of the inn.</p>`;
    panel.innerHTML = h;
  }
  function select(id, fromUser) {
    current = id;
    $$('.pin', svg).forEach(g => g.classList.toggle('on', g.dataset.place === id));
    $$('.route', svg).forEach(r => r.classList.toggle('on', r.classList.contains('route-' + id) || (id === 'wardhunt' && r.classList.contains('route-wardhunt')) || (id === 'ice' && r.classList.contains('route-wardhunt'))));
    svg.classList.toggle('nwp-on', id === 'nwp');
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.place === id));
    render(id);
    if (fromUser && matchMedia('(max-width:1060px)').matches) {
      const r = panel.getBoundingClientRect();
      if (r.top > innerHeight - 120) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  $$('[data-place]', svg).forEach(el => {
    el.addEventListener('click', () => select(el.dataset.place, true));
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(el.dataset.place, true); } });
  });
  $$('.chip').forEach(c => c.addEventListener('click', () => select(c.dataset.place, true)));
  select('resolute');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) svg.classList.add('intro');
  setInterval(() => { sunNow(); if (current === 'resolute') render('resolute'); }, 60000);

  /* guest book */
  const entries = $$('.entry');
  const PREVIEW = 8;
  const st = { f: 'all', month: null, q: '', expanded: false };
  const moreBtn = $('#gb-more'), status = $('#gb-status'), empty = $('#gb-empty');
  const fNames = { all: 'all', pole: 'North Pole', exped: 'expedition', science: 'science', military: 'military', visit: 'visitor' };
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  $$('.f').forEach(b => { const k = b.dataset.f; b.querySelector('.c').textContent = k === 'all' ? entries.length : entries.filter(x => x.dataset.tags.split(' ').includes(k)).length; });
  function apply() {
    const q = st.q.trim().toLowerCase();
    const filtering = st.f !== 'all' || st.month || q;
    let shown = 0, matched = 0;
    entries.forEach(el => {
      const ok = (st.f === 'all' || el.dataset.tags.split(' ').includes(st.f)) && (!st.month || el.dataset.month === st.month) && (!q || el.textContent.toLowerCase().includes(q));
      if (ok) matched++;
      const show = ok && (filtering || st.expanded || matched <= PREVIEW);
      el.hidden = !ok; el.classList.toggle('collapsed', ok && !show);
      if (show) shown++;
    });
    moreBtn.hidden = filtering || st.expanded;
    empty.hidden = matched > 0;
    let msg = '';
    if (filtering) {
      const bits = [];
      if (st.f !== 'all') bits.push(`${fNames[st.f]} entries`);
      if (st.month) { const [y, m] = st.month.split('-'); bits.push(`from ${MN[+m - 1]} ${y}`); }
      if (q) bits.push(`matching “${st.q.trim()}”`);
      msg = `${matched} of ${entries.length} ${bits.length && st.f === 'all' ? 'entries ' : ''}${bits.join(' ')}`;
    } else msg = st.expanded ? `All ${entries.length} entries, newest first` : `The ${PREVIEW} most recent of ${entries.length} entries`;
    status.textContent = msg;
    $$('.f').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === st.f));
    $$('.mo').forEach(b => b.setAttribute('aria-pressed', b.dataset.month === st.month));
  }
  $$('.f').forEach(b => b.addEventListener('click', () => { st.f = b.dataset.f; apply(); }));
  $$('.mo').forEach(b => b.addEventListener('click', () => { st.month = st.month === b.dataset.month ? null : b.dataset.month; apply(); }));
  let t; $('#gb-q').addEventListener('input', ev => { clearTimeout(t); t = setTimeout(() => { st.q = ev.target.value; apply(); }, 120); });
  moreBtn.addEventListener('click', () => { st.expanded = true; apply(); });
  $('#gb-reset').addEventListener('click', () => { st.f = 'all'; st.month = null; st.q = ''; $('#gb-q').value = ''; apply(); });
  apply();
  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-gb-filter]');
    if (!a) return;
    st.f = a.dataset.gbFilter; st.month = null; st.q = ''; $('#gb-q').value = ''; apply();
  });

  /* background essay: phones show the first two sections, then a button */
  const essay = $('#essay');
  $('#essay-more').addEventListener('click', () => { essay.classList.remove('clamped'); essay.querySelectorAll('.essay-sec')[2].querySelector('h3').setAttribute('tabindex', '-1'); essay.querySelectorAll('.essay-sec')[2].querySelector('h3').focus(); });
  $$('.toc-m a').forEach(a => a.addEventListener('click', () => essay.classList.remove('clamped')));

  /* background contents: highlight the section being read */
  const tocLinks = new Map($$('.toc a').map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window && tocLinks.size) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { tocLinks.forEach(a => a.classList.remove('on')); tocLinks.get(en.target.id)?.classList.add('on'); }
    }), { rootMargin: '-25% 0px -65% 0px' });
    $$('.essay-sec').forEach(s => io.observe(s));
  }
})();
