/* Jerusalem Dateline concept: public site behaviour */
(function () {
  'use strict';
  const V = window.JDV, D = document, B = D.body;
  D.documentElement.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search);
  const page = B.dataset.page;
  let params = {}; try { params = JSON.parse(B.dataset.params || '{}'); } catch (e) { /* keep defaults */ }
  if (params.q) { params = { [params.q]: qs.get(params.q) || '' }; }
  if (qs.get('t')) params.t = +qs.get('t') || 0;
  let S = JD.state();
  const preview = qs.get('preview');
  function decorate(st) {
    if (preview === 'home-draft') st.__preview = 'home-draft';
    if (preview === '1') st.__previewDraft = true;
    if (preview === 'item') { // an unsaved item from the Newsroom editor, shown without touching saved content
      try {
        const pi = JSON.parse(localStorage.getItem('jd-preview-item') || 'null');
        const coll = pi && { episode: 'episodes', article: 'articles', place: 'places', member: 'team' }[pi.kind];
        if (coll && pi.item) { const key = coll === 'episodes' || coll === 'articles' ? 'slug' : 'id'; st = Object.assign({}, st); st[coll] = st[coll].filter(x => x[key] !== pi.item[key] && x[key] !== pi.orig).concat([pi.item]); st.__previewDraft = true; }
      } catch (e) { /* no preview item */ }
    }
    return st;
  }
  S = decorate(S);
  if (qs.get('embed')) B.classList.add('is-embed');

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) { let t = $('.toast'); if (!t) { t = D.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); B.appendChild(t); } t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200); }

  /* ---------- render ---------- */
  function render(full) {
    const r = V.pages[page] ? V.pages[page](S, params) : V.pages.notfound(S);
    if (full) {
      $('#main').innerHTML = r.html;
      D.title = r.title;
      const md = $('meta[name="description"]'); if (md) md.content = r.desc || '';
    }
    $('[data-chrome-head]').innerHTML = V.header(S, r.nav);
    $('[data-chrome-foot]').innerHTML = V.footer(S);
    B.classList.toggle('has-hero', r.hero === 'dark');
    if (r.status === 404 && params) B.dataset.status = '404';
  }
  const generic = /^(episode|article|place|member)\.html$/.test(location.pathname.split('/').pop() || '');
  if (generic || JD.dirty() || preview) render(true);

  function boot() {
    initChrome(); initPage(); if (window.JDMap && page === 'walk') window.JDMap.init(S, params, qs);
    JD.media.hydrate(D);
  }

  /* ---------- clock ---------- */
  function tick() {
    const now = new Date();
    const t = JD.tz(now, 'Asia/Jerusalem', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const d = JD.tz(now, 'Asia/Jerusalem', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $$('[data-clock-time]').forEach(e => { e.textContent = t; e.setAttribute('datetime', now.toISOString()); });
    $$('[data-clock-date]').forEach(e => { e.textContent = d; });
  }

  /* ---------- chrome: header, menus, drawer, breaking ---------- */
  let chromeBound = false, closeMenus = () => {};
  D.addEventListener('click', e => { if (!e.target.closest('.nav')) closeMenus(); });
  function initChrome() {
    tick();
    const hdr = $('[data-hdr]');
    const solid = () => { if (!hdr) return; hdr.classList.toggle('is-solid', !B.classList.contains('has-hero') || scrollY > 40); };
    solid();
    if (!chromeBound) { addEventListener('scroll', () => { const h = $('[data-hdr]'); if (h) h.classList.toggle('is-solid', !B.classList.contains('has-hero') || scrollY > 40); }, { passive: true }); setInterval(tick, 15000); chromeBound = true; }
    /* mega menus */
    let closeT;
    const items = $$('.nav__item', hdr);
    const close = (except) => { items.forEach(li => { if (li === except) return; const b = $('.nav__more', li), m = $('.mega', li); if (b) b.setAttribute('aria-expanded', 'false'); if (m) m.hidden = true; }); hdr.classList.toggle('is-open', !!except); };
    const open = li => { const b = $('.nav__more', li), m = $('.mega', li); if (!m) return close(); close(li); b.setAttribute('aria-expanded', 'true'); m.hidden = false; hdr.classList.add('is-open'); };
    items.forEach(li => {
      const b = $('.nav__more', li);
      li.addEventListener('mouseenter', () => { clearTimeout(closeT); if (matchMedia('(hover: hover)').matches) closeT = setTimeout(() => open(li), 110); });
      li.addEventListener('mouseleave', () => { clearTimeout(closeT); closeT = setTimeout(() => close(), 180); });
      if (b) b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? close() : open(li)));
    });
    hdr.addEventListener('keydown', e => { if (e.key === 'Escape') { const ex = $('.nav__more[aria-expanded="true"]', hdr); close(); if (ex) ex.focus(); } });
    closeMenus = close;
    /* drawer */
    const drawer = $('#drawer'), burger = $('.hdr__burger');
    const shut = () => { drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); B.style.overflow = ''; burger.focus(); };
    burger.addEventListener('click', () => { drawer.hidden = false; burger.setAttribute('aria-expanded', 'true'); B.style.overflow = 'hidden'; $('.drawer__close', drawer).focus(); });
    $('.drawer__close', drawer).addEventListener('click', shut);
    drawer.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
    $$('a', drawer).forEach(a => a.addEventListener('click', () => { B.style.overflow = ''; }));
    renderBreaking();
    $$('[data-concept]').forEach(b => b.addEventListener('click', () => { const d = $('[data-about]'); if (d && d.showModal) d.showModal(); }));
    $$('[data-subscribe]').forEach(bindSubscribe);
    const sky = $('.ftr__sky'); if (sky) io(sky);
  }

  let breakT;
  function renderBreaking() {
    const slot = $('[data-breaking]'); if (!slot) return;
    const b = S.breaking || {};
    const key = 'jd-dismiss-' + (b.headline || '').length + (b.start || '');
    const html = sessionStorage.getItem(key) ? '' : V.breaking(S);
    slot.innerHTML = html + V.announce(S);
    const x = $('[data-breaking-x]', slot); if (x) x.addEventListener('click', () => { sessionStorage.setItem(key, '1'); renderBreaking(); });
    clearTimeout(breakT);
    if (b.active && b.end) { const ms = V.pd(b.end) - Date.now(); if (ms > 0 && ms < 864e5 * 7) breakT = setTimeout(renderBreaking, ms + 500); }
    if (b.active && b.start) { const ms = V.pd(b.start) - Date.now(); if (ms > 0 && ms < 864e5 * 7) breakT = setTimeout(renderBreaking, ms + 500); }
  }

  /* ---------- in-view helper ---------- */
  const obs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
  function io(el) { if (obs) obs.observe(el); else el.classList.add('is-in'); }

  /* ---------- page behaviours ---------- */
  function initPage() {
    const main = $('#main');
    $$('.sh, .walkx, .jcard', main).forEach(io);
    initHero(main); initPlayers(main); initRails(main); initProgress(main);
    if (page === 'watch') initLibrary(main);
    if (page === 'news') initNews(main);
    if (page === 'search') initSearch(main);
    if (page === 'streets') { initLightbox(main); initSliders(main); }
    if (page === 'walk') initPlaces(main);
    $$('[data-give]', main).forEach(bindGive);
    $$('[data-prayer]', main).forEach(bindPrayer);
    $$('[data-contact]', main).forEach(bindContact);
    $$('[data-unclip]', main).forEach(b => b.addEventListener('click', () => { const t = b.previousElementSibling; const open = t.classList.toggle('devo__text--clip'); b.setAttribute('aria-expanded', String(!open)); b.textContent = open ? 'Read the devotional' : 'Show less'; }));
    $$('[data-print]', main).forEach(b => b.addEventListener('click', () => print()));
    $$('[data-sharebar]', main).forEach(bindShareBar);
    if (location.hash && page !== 'walk') { const t = D.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
    if (preview) showPreviewBar();
  }

  function showPreviewBar() {
    if ($('.prevbar')) return;
    const bar = D.createElement('div'); bar.className = 'prevbar';
    bar.innerHTML = `<p><b>Preview.</b> ${preview === 'home-draft' ? 'You are viewing the unpublished homepage draft.' : 'Unpublished content is visible in this preview.'}</p><a href="admin.html">Back to the Newsroom</a>`;
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:250;display:flex;gap:16px;justify-content:center;align-items:center;padding:10px 16px;background:#702E30;color:#F8F5ED;font-size:14px';
    $('p', bar).style.margin = '0'; $('a', bar).style.color = '#F8F5ED';
    if (!qs.get('embed')) B.appendChild(bar);
  }

  /* hero slideshow */
  let heroT;
  function initHero(root) {
    const media = $('.hero__media', root); if (!media) return;
    const slides = $$('.hero__slide', media); const credit = $('[data-hero-credit]', root);
    slides[0].classList.add('is-on');
    if (slides.length < 2 || RM) return;
    media.classList.add('is-running');
    let i = 0;
    clearInterval(heroT);
    heroT = setInterval(() => {
      if (D.hidden || scrollY > innerHeight) return;
      slides[i].classList.remove('is-on'); i = (i + 1) % slides.length; slides[i].classList.add('is-on');
      if (credit) credit.innerHTML = slides[i].dataset.credit || '';
    }, 7000);
  }

  /* ---------- YouTube players ---------- */
  let ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise(res => {
      if (window.YT && window.YT.Player) return res(window.YT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(window.YT); };
      const s = D.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; D.head.appendChild(s);
    });
    return ytReady;
  }
  const players = new Map();
  function initPlayers(root) {
    $$('[data-player]', root).forEach(el => {
      const slug = el.dataset.ep;
      const saved = JD.local.get('saved', []);
      const sv = $('[data-save]', el);
      const paintSave = () => { const on = JD.local.get('saved', []).includes(slug); sv.setAttribute('aria-pressed', String(on)); sv.innerHTML = `${V.i(on ? 'bookmarked' : 'bookmark')}<span>${on ? 'Saved' : 'Save'}</span>`; };
      if (sv) { paintSave(); sv.addEventListener('click', () => { const list = JD.local.get('saved', []); const k = list.indexOf(slug); if (k > -1) list.splice(k, 1); else list.unshift(slug); JD.local.set('saved', list); paintSave(); toast(k > -1 ? 'Removed from saved episodes' : 'Saved to your episodes on this device'); }); }
      void saved;
      $('[data-play]', el).addEventListener('click', () => start(el, +el.dataset.start || 0));
      $('[data-share]', el).addEventListener('click', () => shareEp(el));
      $('[data-fs]', el).addEventListener('click', () => { const go = () => { const f = $('iframe', el) || el; (el.requestFullscreen ? el : f).requestFullscreen?.call(el.requestFullscreen ? el : f); }; if (!el.classList.contains('is-live')) start(el, 0).then(go); else go(); });
    });
    $$('[data-seek]', root).forEach(b => b.addEventListener('click', () => {
      const scope = b.closest('.bc, .ephero, .ep, main');
      const el = $('[data-player]', scope) || $('[data-player]', root);
      if (el) { start(el, +b.dataset.seek, true); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); }
    }));
  }
  function start(el, t, seek) {
    const p = players.get(el);
    if (p && p.ready) { if (seek || t) p.yt.seekTo(t, true); p.yt.playVideo(); return Promise.resolve(p); }
    if (p) { p.pending = t; return p.promise; }
    const rec = { ready: false, pending: t };
    if (el.dataset.vimeo) { rec.promise = vimeo(el, rec); players.set(el, rec); return rec.promise; }
    rec.promise = loadYT().then(YT => new Promise(res => {
      const mount = D.createElement('div'); $('[data-mount]', el).appendChild(mount);
      el.classList.add('is-live');
      rec.yt = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com', videoId: el.dataset.yt,
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, start: Math.floor(rec.pending || 0), cc_load_policy: 0 },
        events: { onReady: () => { rec.ready = true; if (rec.pending) rec.yt.seekTo(rec.pending, true); rec.yt.playVideo(); track(el, rec); res(rec); } },
      });
    }));
    players.set(el, rec);
    return rec.promise;
  }
  /* Vimeo episodes: same controls through the player's postMessage API */
  function vimeo(el, rec) {
    return new Promise(res => {
      const f = D.createElement('iframe');
      f.src = `https://player.vimeo.com/video/${encodeURIComponent(el.dataset.vimeo)}?autoplay=1&dnt=1#t=${Math.floor(rec.pending || 0)}s`;
      f.allow = 'autoplay; fullscreen; picture-in-picture'; f.title = 'Episode video'; f.setAttribute('allowfullscreen', '');
      $('[data-mount]', el).appendChild(f); el.classList.add('is-live');
      let cur = 0, dur = 0, st = 2;
      const post = (method, value) => f.contentWindow && f.contentWindow.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), 'https://player.vimeo.com');
      addEventListener('message', ev => {
        if (ev.origin !== 'https://player.vimeo.com' || ev.source !== f.contentWindow) return;
        let d; try { d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch (x) { return; }
        if (d.event === 'ready') { ['timeupdate', 'play', 'pause'].forEach(v => post('addEventListener', v)); if (!rec.ready) { rec.ready = true; track(el, rec); res(rec); } }
        if (d.event === 'timeupdate' && d.data) { cur = d.data.seconds; dur = d.data.duration; }
        if (d.event === 'play') st = 1; if (d.event === 'pause') st = 2;
      });
      rec.yt = { seekTo: x => post('setCurrentTime', x), playVideo: () => post('play'), getCurrentTime: () => cur, getDuration: () => dur, getPlayerState: () => st };
    });
  }
  function track(el, rec) {
    const slug = el.dataset.ep;
    const list = $$(`[data-chapters="${CSS.escape(slug)}"] li`);
    setInterval(() => {
      if (!rec.yt || !rec.yt.getCurrentTime) return;
      const t = rec.yt.getCurrentTime(), d = rec.yt.getDuration();
      list.forEach((li, i) => { const a = +$('button', li).dataset.seek, b = list[i + 1] ? +$('button', list[i + 1]).dataset.seek : 1e9; li.classList.toggle('is-current', t >= a && t < b); });
      if (t > 5 && rec.yt.getPlayerState() === 1) { const pr = JD.local.get('progress', {}); pr[slug] = { t: Math.floor(t), d: Math.floor(d), at: Date.now() }; JD.local.set('progress', pr); }
    }, 1000);
  }
  function epUrl(el) { const e = V.ep(S, el.dataset.ep); const base = new URL(e ? V.U.ep(e) : location.href, location.href); return base; }
  function shareEp(el) {
    const u = epUrl(el); const p = players.get(el);
    if (p && p.ready) { const t = Math.floor(p.yt.getCurrentTime()); if (t > 5) u.searchParams.set('t', t); }
    const e = V.ep(S, el.dataset.ep);
    if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: e ? e.title : D.title, url: u.href }).catch(() => {});
    else copy(u.href, 'Link copied' + (u.searchParams.get('t') ? ' at the current time' : ''));
  }
  function copy(text, msg) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(msg || 'Link copied'), () => { prompt('Copy this link', text); }); }
  function bindShareBar(bar) {
    const u = location.href.split('#')[0];
    $$('[data-share-net]', bar).forEach(a => { a.href += encodeURIComponent(u); });
    const c = $('[data-share-copy]', bar); if (c) c.addEventListener('click', () => copy(u));
  }

  /* rails + progress + continue watching */
  function initRails(root) {
    $$('[data-rail]', root).forEach(r => {
      const tr = $('.rail__track', r);
      $('[data-rail-prev]', r).addEventListener('click', () => tr.scrollBy({ left: -tr.clientWidth * .85, behavior: RM ? 'auto' : 'smooth' }));
      $('[data-rail-next]', r).addEventListener('click', () => tr.scrollBy({ left: tr.clientWidth * .85, behavior: RM ? 'auto' : 'smooth' }));
    });
  }
  function initProgress(root) {
    const pr = JD.local.get('progress', {});
    $$('.ecard[data-ep]', root).forEach(c => { const p = pr[c.dataset.ep]; if (p && p.d) { c.classList.add('has-progress'); $('.ecard__prog i', c).style.width = Math.min(100, p.t / p.d * 100) + '%'; } });
  }

  /* ---------- watch library ---------- */
  function initLibrary(root) {
    const pr = JD.local.get('progress', {});
    const cont = Object.entries(pr).filter(([, p]) => p.t > 20 && p.t < p.d - 45).sort((a, b) => b[1].at - a[1].at).map(([s]) => V.ep(S, s)).filter(Boolean);
    if (cont.length) { $('[data-continue]', root).hidden = false; $('[data-continue-list]', root).innerHTML = cont.map(e => V.epCard(S, e)).join(''); }
    const saved = JD.local.get('saved', []).map(s => V.ep(S, s)).filter(Boolean);
    if (saved.length) { $('[data-saved]', root).hidden = false; $('[data-saved-list]', root).innerHTML = saved.map(e => V.epCard(S, e)).join(''); }
    initProgress(root);
    const f = $('[data-lib-filters]', root), grid = $('[data-lib-grid]', root), items = $$('.lib__item', grid);
    const more = $('[data-lib-more]', root), count = $('[data-lib-count]', root), empty = $('[data-lib-empty]', root);
    let limit = 12;
    if (qs.get('cat')) f.cat.value = qs.get('cat');
    if (qs.get('q')) f.q.value = qs.get('q');
    function apply(resetLimit) {
      if (resetLimit) limit = 12;
      const q = f.q.value.trim().toLowerCase(), cat = f.cat.value, pres = f.pres.value, month = f.month.value, sort = f.sort.value;
      const terms = q.split(/\s+/).filter(Boolean);
      let m = items.filter(it => (!cat || it.dataset.cats.split(' ').includes(cat)) && (!pres || it.dataset.pres.split(' ').includes(pres)) && (!month || it.dataset.date.startsWith(month)) && terms.every(t => it.dataset.q.includes(t)));
      const key = { new: (a, b) => b.dataset.date.localeCompare(a.dataset.date), old: (a, b) => a.dataset.date.localeCompare(b.dataset.date), views: (a, b) => b.dataset.views - a.dataset.views, long: (a, b) => b.dataset.len - a.dataset.len }[sort];
      m.sort(key); m.forEach(it => grid.appendChild(it));
      items.forEach(it => { it.hidden = true; });
      m.slice(0, limit).forEach(it => { it.hidden = false; });
      count.textContent = `${m.length} episode${m.length === 1 ? '' : 's'}${cat ? ' in ' + f.cat.selectedOptions[0].text : ''}`;
      more.parentElement.hidden = m.length <= limit;
      empty.hidden = m.length > 0;
      const u = new URL(location.href); ['q', 'cat'].forEach(k => { const v = f[k].value; if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }); history.replaceState(null, '', u);
    }
    f.addEventListener('input', () => apply(true));
    more.addEventListener('click', () => { limit += 12; apply(false); });
    $('[data-lib-reset]', root).addEventListener('click', () => { f.reset(); apply(true); });
    apply(true);
    if (qs.get('cat') || location.hash === '#library') setTimeout(() => $('#library').scrollIntoView(), 80);
  }

  /* ---------- news ---------- */
  function initNews(root) {
    const info = JSON.parse($('[data-cat-info]', root).innerHTML);
    const f = $('[data-news-filters]', root), grid = $('[data-news-grid]', root), items = $$('.news__item', grid);
    const count = $('[data-news-count]', root), pager = $('[data-pager]', root), empty = $('[data-news-empty]', root), eps = $('[data-cat-eps]', root);
    const cat = qs.get('cat') || '';
    const PER = 9; let pageN = +(qs.get('page') || 1);
    if (cat && info[cat]) {
      $('[data-news-title]').textContent = info[cat].name;
      $('[data-news-lede]').textContent = info[cat].desc;
      D.title = `${info[cat].name} | News from Jerusalem | Jerusalem Dateline`;
      const crumbs = $('.phead .crumbs ol'); if (crumbs) crumbs.innerHTML = `<li><a href="index.html">Home</a></li><li><a href="news.html">News</a></li><li><span aria-current="page">${V.esc(info[cat].name)}</span></li>`;
    }
    $$('[data-cat-link]', root).forEach(a => { if (a.dataset.catLink === cat) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (cat && info[cat] && info[cat].ep) {
      const want = info[cat].ep; let n = 0;
      $$('[data-ep-cats]', eps).forEach(d => { const ok = d.dataset.epCats.split(' ').includes(want) && n < 8; d.hidden = !ok; if (ok) n++; });
      eps.hidden = !n;
    }
    function apply() {
      const q = f.q.value.trim().toLowerCase(), type = f.type.value, au = f.author.value;
      const terms = q.split(/\s+/).filter(Boolean);
      const m = items.filter(it => (!cat || it.dataset.cat === cat) && (!type || it.dataset.type === type) && (!au || it.dataset.authors.split('|').includes(au)) && terms.every(t => it.dataset.q.includes(t)));
      const pages = Math.max(1, Math.ceil(m.length / PER)); pageN = Math.min(pageN, pages);
      items.forEach(it => { it.hidden = true; });
      m.slice((pageN - 1) * PER, pageN * PER).forEach(it => { it.hidden = false; });
      count.textContent = `${m.length} report${m.length === 1 ? '' : 's'}${cat && info[cat] ? ' in ' + info[cat].name : ''}`;
      empty.hidden = m.length > 0;
      pager.innerHTML = pages > 1 ? `<button type="button" data-pg="${pageN - 1}"${pageN === 1 ? ' disabled' : ''} aria-label="Previous page">${V.i('chev-l')}</button>${Array.from({ length: pages }, (_, i) => `<button type="button" data-pg="${i + 1}"${i + 1 === pageN ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('')}<button type="button" data-pg="${pageN + 1}"${pageN === pages ? ' disabled' : ''} aria-label="Next page">${V.i('chev-r')}</button>` : '';
    }
    f.addEventListener('input', () => { pageN = 1; apply(); });
    pager.addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; pageN = +b.dataset.pg; apply(); const u = new URL(location.href); u.searchParams.set('page', pageN); history.replaceState(null, '', u); grid.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });
    apply();
  }

  /* ---------- search ---------- */
  function initSearch(root) {
    const form = $('[data-search-form]'), out = $('[data-search-results]', root), count = $('[data-search-count]', root);
    const q = (qs.get('q') || '').trim(); form.q.value = q;
    if (!q) return;
    const terms = q.toLowerCase().split(/\s+/).filter(t => t.length > 1);
    const hl = s => { let h = V.esc(s); terms.forEach(t => { h = h.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };
    const score = (title, body) => { const T = title.toLowerCase(), Bd = body.toLowerCase(); if (!terms.every(t => T.includes(t) || Bd.includes(t))) return 0; return terms.reduce((s, t) => s + (T.includes(t) ? 5 : 0) + (Bd.split(t).length - 1), 0); };
    const snip = (body) => { const L = body.toLowerCase(); const i = Math.max(0, L.indexOf(terms[0]) - 80); return (i ? '…' : '') + body.slice(i, i + 220) + '…'; };
    const groups = [
      ['Episodes', V.episodes(S).map(e => ({ s: score(e.title, e.description + ' ' + e.chapters.map(c => c.title).join(' ')), t: e.title, b: e.description + ' ' + e.chapters.map(c => c.title).join(' · '), u: V.U.ep(e), img: e.thumb, k: V.date(e.date) }))],
      ['Reports', V.articles(S).map(a => { const body = a.dek + ' ' + (a.body || []).map(x => x.x).join(' '); return { s: score(a.title, body), t: a.title, b: body, u: V.U.art(a), img: a.image, k: V.cat(S, a.category).name }; })],
      ['Places', S.places.map(p => ({ s: score(p.name + ' ' + (p.alt || ''), p.summary + ' ' + p.significance + ' ' + p.history), t: p.name, b: p.summary + ' ' + p.significance, u: V.U.place(p), img: p.img, k: p.region }))],
      ['Devotionals and prayer', [...(S.devotionals || []).filter(V.live).map(d => ({ s: score(d.title, d.body.join(' ')), t: d.title, b: d.body.join(' '), u: 'faith.html#' + d.id, img: d.img, k: 'Devotional' })), ...S.prayer.topics.map(t => ({ s: score(t.title, t.prayer), t: 'Prayer ' + t.title.toLowerCase(), b: t.prayer, u: 'pray.html#pray-' + t.id, k: 'Pray for Jerusalem' }))]],
      ['Team and resources', [...S.team.map(m => ({ s: score(m.name, m.role + ' ' + m.bio.join(' ')), t: m.name, b: m.role + '. ' + m.bio.join(' '), u: V.U.member(m), img: m.img, k: m.role })), ...S.resources.filter(r => r.visible !== false).map(r => ({ s: score(r.title, r.desc), t: r.title, b: r.desc, u: r.url, img: r.img, k: r.type }))]],
    ].map(([h, list]) => [h, list.filter(x => x.s > 0).sort((a, b) => b.s - a.s)]);
    const total = groups.reduce((n, [, l]) => n + l.length, 0);
    count.textContent = total ? `${total} result${total === 1 ? '' : 's'} for “${q}”` : `No results for “${q}”. Try a place, a person or a topic.`;
    out.innerHTML = groups.filter(([, l]) => l.length).map(([h, l]) => `<section class="sgroup"><h2>${h}<span>${l.length}</span></h2><ul class="sres">${l.slice(0, 12).map(x => `<li>${x.img ? V.pic(S, x.img, { w: 480, sizes: '120px', alt: '' }) : '<span></span>'}<div><small>${V.esc(x.k || '')}</small><a href="${V.esc(x.u)}">${hl(x.t)}</a><p>${hl(snip(x.b))}</p></div></li>`).join('')}</ul></section>`).join('');
    JD.media.hydrate(out);
  }

  /* ---------- forms ---------- */
  const okEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  function bindSubscribe(form) {
    if (form.dataset.bound) return; form.dataset.bound = '1';
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const email = form.email.value.trim(); const ok = $('.sub__ok, .mini-sub__msg', form);
      if (!okEmail(email)) { form.classList.add('is-error'); ok.hidden = false; ok.innerHTML = 'Please enter a valid email address.'; form.email.focus(); return; }
      form.classList.remove('is-error');
      JD.update(st => { st.newsletter.signups = st.newsletter.signups || []; st.newsletter.signups.unshift({ at: new Date().toISOString(), source: form.dataset.source || 'site', domain: email.split('@')[1] }); st.newsletter.signups = st.newsletter.signups.slice(0, 50); });
      S = decorate(JD.state());
      ok.hidden = false;
      ok.innerHTML = form.dataset.source === 'recipe' ? '<b>Thank you.</b> On the live site, Rachael’s recipe PDF downloads now and the Dispatch arrives each week. This demo sent nothing.' : form.classList.contains('mini-sub') ? 'You’re on the list (demo: nothing was sent).' : '<b>You’re on the list.</b> In production we would email you a link to confirm your subscription. This demo sent nothing.';
      form.email.value = '';
    });
  }
  function bindGive(form) {
    const g = S.giving;
    const label = $('[data-give-label]', form);
    let other = null;
    const amt = () => { const v = form.amt.value; return v === 'other' ? Math.max(1, Math.round(+(other && other.value) || 0)) : +v; };
    const paint = () => {
      const monthly = form.freq.value === 'monthly';
      $$('[data-per]', form).forEach(s => { s.textContent = monthly ? '/month' : ''; });
      if (form.amt.value === 'other' && !other) { other = D.createElement('label'); other.className = 'give__other-amt'; other.innerHTML = 'Amount in US dollars<input type="number" min="1" step="1" inputmode="numeric" value="75">'; $('.givebox__amts', form).after(other); other.addEventListener('input', paint); }
      if (form.amt.value !== 'other' && other) { other.remove(); other = null; }
      const a = amt(); label.textContent = a ? `Give $${a}${monthly ? ' monthly' : ''} through CBN Israel` : 'Choose an amount';
    };
    form.addEventListener('change', paint);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const a = amt(); if (!a) return;
      const url = form.freq.value === 'monthly' ? g.monthlyBase + a : g.giveNowUrl;
      window.open(url, '_blank', 'noopener');
      toast('Opening CBN’s secure giving page in a new tab');
    });
    paint();
  }
  function bindPrayer(form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = form.text.value.trim(); const fld = form.text.closest('.fld');
      if (!text) { fld.classList.add('is-error'); $('.fld__err', fld).hidden = false; form.text.focus(); return; }
      fld.classList.remove('is-error'); $('.fld__err', fld).hidden = true;
      JD.update(st => { st.prayer.requests.unshift({ id: 'r' + Date.now().toString(36), name: form.name.value.trim() || 'Anonymous', city: form.city.value.trim(), topic: form.topic.value, text, date: new Date().toISOString(), status: 'new', share: form.share.checked, demo: true }); }, { action: 'received', type: 'prayer request', title: form.topic.value });
      S = decorate(JD.state());
      const ok = $('.sub__ok', form); ok.hidden = false; ok.innerHTML = '<b>Thank you. We will pray.</b> In this demo your request is kept only in this browser, where the Newsroom’s prayer queue can show it. Nothing was sent.';
      form.reset();
    });
  }
  function bindContact(form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = ['first', 'last', 'email'].filter(n => !form[n].value.trim() || (n === 'email' && !okEmail(form.email.value.trim())));
      $$('.fld', form).forEach(f => f.classList.remove('is-error'));
      if (bad.length) { bad.forEach(n => form[n].closest('.fld').classList.add('is-error')); form[bad[0]].focus(); toast('Please complete the highlighted fields.'); return; }
      const ok = $('.sub__ok', form); ok.hidden = false; ok.innerHTML = '<b>Message ready to send.</b> This is a demo, so nothing was sent. In production, messages go to the bureau’s inbox.';
      form.reset();
    });
  }

  /* ---------- streets: lightbox + then/now ---------- */
  function initLightbox(root) {
    const dlg = $('[data-lightbox-dlg]', root); if (!dlg) return;
    const ids = $$('[data-lightbox]', root).map(b => b.dataset.lightbox); let k = 0;
    const show = i => { k = (i + ids.length) % ids.length; const id = ids[k], m = V.imgMeta(S, id) || {}; const img = $('img', dlg); img.src = V.imgUrl(S, id, 2200); img.alt = m.alt || ''; $('[data-lb-cap]', dlg).textContent = m.alt || ''; $('[data-lb-credit]', dlg).innerHTML = V.credit(S, id); };
    $$('[data-lightbox]', root).forEach((b, i) => b.addEventListener('click', () => { show(i); dlg.showModal(); }));
    $$('[data-lb-step]', dlg).forEach(b => b.addEventListener('click', () => show(k + +b.dataset.lbStep)));
    $('[data-lb-close]', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('lightbox__in')) dlg.close(); });
  }
  function initSliders(root) { $$('[data-ba-range]', root).forEach(r => { const st = r.closest('.ba__stage'); const f = () => st.style.setProperty('--pos', r.value + '%'); r.addEventListener('input', f); f(); }); }
  function initPlaces(root) {
    const btns = $$('[data-region]', $('.places__filter', root) || root).filter(b => b.tagName === 'BUTTON');
    btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$('.places__grid li', root).forEach(li => { li.hidden = !!b.dataset.region && li.dataset.region !== b.dataset.region; }); }));
  }

  /* ---------- live updates from the Newsroom (other tabs and the editor preview) ---------- */
  JD.on(st => { S = decorate(st); render(true); boot(); });
  if (preview === 'item') addEventListener('storage', e => { if (e.key === 'jd-preview-item') { S = decorate(JD.reload()); render(true); boot(); } });
  window.JDSite = { toast, rerender: () => { S = decorate(JD.reload()); render(true); boot(); } };
  boot();
})();
