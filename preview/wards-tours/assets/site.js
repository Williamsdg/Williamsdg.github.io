/* Ward's Tours concept: public website behaviour.
   Loads the published content (or a draft / earlier version when the dashboard asks for a preview),
   draws it into the page, and keeps the page in step when the dashboard publishes a change. */
(function () {
  var R = window.WTR, S = window.WTS, A = window.WTA;
  var q = new URLSearchParams(location.search);
  var WT = window.WT = { content: null, edit: q.get('edit') === '1', mode: S.mode(), embed: q.get('embed') === '1' };
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  WT.reduce = reduce;
  if (WT.edit) document.documentElement.classList.add('edit-mode');
  if (WT.mode !== 'live') document.documentElement.classList.add('preview-mode');

  /* ---------- draw the content into the page ---------- */
  WT.apply = function (c) {
    WT.content = c;
    $$('[data-block]').forEach(function (el) {
      var name = el.dataset.block, fn = R.blocks[name]; if (!fn) return;
      var opts = {};
      if (name === 'tour-detail') { opts.slug = q.get('t') || ''; opts.preview = WT.mode !== 'live'; }
      var html = fn(c, opts); if (el.__html !== html) { el.innerHTML = html; el.__html = html; }
    });
    $$('[data-edit]').forEach(function (el) { if (el.closest('[data-block]')) return; var v = R.get(c, el.dataset.edit); if (v != null && el.textContent !== v) el.textContent = v; });
    $$('img[data-photo], span[data-photo]').forEach(function (el) {
      if (el.closest('[data-block]')) return;
      var ref = R.getPhoto(c, el.dataset.photo); if (!ref) return; var m = R.photo(c, ref.id); if (!m || el.tagName !== 'IMG') return;
      if (el.dataset.pid !== ref.id) {
        el.dataset.pid = ref.id; el.removeAttribute('srcset'); el.src = m.src;
        if (m.source !== 'upload') { el.srcset = m.sm + ' ' + m.smw + 'w, ' + m.src + ' ' + m.w + 'w'; }
        if (!el.hasAttribute('data-keep-alt')) el.alt = el.alt === '' && el.closest('[aria-hidden]') ? '' : m.alt;
      }
      el.style.setProperty('--pos', ref.pos || m.focal || '50% 50%');
      if (ref.mpos) { el.style.setProperty('--mpos', ref.mpos); el.classList.add('has-mpos'); } else { el.style.removeProperty('--mpos'); el.classList.remove('has-mpos'); }
    });
    $$('[data-href]').forEach(function (a) { var v = c.settings[a.dataset.href]; if (v) a.href = v; });
    $$('[data-set-url]').forEach(function (b) { var v = c.settings[b.dataset.setUrl]; if (v) b.dataset.url = v; });
    if (document.body.dataset.page === 'tour') {
      var t = c.tours.filter(function (x) { return x.slug === q.get('t') || x.id === q.get('t'); })[0];
      if (t) { document.title = t.name + " | Ward's Tours Barbados"; var d = $('meta[name="description"]'); if (d) d.content = t.short; }
    }
    // inside the dashboard preview, links keep the preview flags so every page shows the draft
    if (WT.mode !== 'live') $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href'); if (!h || /^(https?:|mailto:|tel:|#)/.test(h) || /[?&](preview|version)=/.test(h)) return;
      var extra = (WT.mode === 'draft' ? 'preview=draft' : 'version=' + q.get('version')) + (WT.edit ? '&edit=1' : '') + (WT.embed ? '&embed=1' : '');
      var parts = h.split('#'); a.setAttribute('href', parts[0] + (parts[0].indexOf('?') >= 0 ? '&' : '?') + extra + (parts[1] ? '#' + parts[1] : ''));
    });
    document.dispatchEvent(new CustomEvent('wt:applied', { detail: c }));
  };
  WT.toast = function (msg) { var t = $('#toast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(WT._tt); WT._tt = setTimeout(function () { t.hidden = true; }, 3200); };

  /* Wait for the page's own scripts (map, planner) before the first draw, so none of them misses it. */
  var domReady = new Promise(function (res) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', res); else res(); });
  Promise.all([S.ready, domReady]).then(function () {
    WT.apply(S.content());
    if (WT.mode !== 'live' && !WT.embed) { var f = document.createElement('div'); f.className = 'preview-flag'; f.textContent = WT.mode === 'draft' ? 'Draft preview: not published yet' : 'Viewing an earlier version'; document.body.appendChild(f); }
    S.on(function (m) {
      if (m.type === 'working' && WT.mode !== 'draft') return;
      WT.apply(S.content());
      if (m.type === 'published' && WT.mode === 'live' && !document.hidden) WT.toast('This page was just updated from the dashboard.');
    });
    document.documentElement.classList.add('wt-ready');
  });

  /* ---------- Barbados local time ---------- */
  var fmt = null; try { fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Barbados', hour: 'numeric', minute: '2-digit' }); } catch (e) {}
  function tick() { var s = fmt ? fmt.format(new Date()).toLowerCase() : ''; $$('[data-bb-time]').forEach(function (el) { if (el.textContent !== s) el.textContent = s; }); }
  tick(); setInterval(tick, 20000);

  /* ---------- navigation ---------- */
  var nav = $('[data-nav]');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  var drawer = $('#drawer'), burger = $('.burger');
  function setDrawer(open) { if (!drawer) return; drawer.hidden = !open; burger.setAttribute('aria-expanded', String(open)); document.documentElement.style.overflow = open ? 'hidden' : ''; if (open) $('.drawer-x').focus(); else burger.focus(); }
  if (burger) burger.addEventListener('click', function () { setDrawer(true); });
  if (drawer) { $('.drawer-x').addEventListener('click', function () { setDrawer(false); }); drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); }); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (drawer && !drawer.hidden) setDrawer(false); var lb = $('#lightbox'); if (lb && !lb.hidden) lb.hidden = true; } });

  /* ---------- opening sequence (homepage, once per visit, skippable) ---------- */
  var intro = $('#intro');
  if (intro && !reduce && !WT.edit && WT.mode === 'live' && !WT.embed) {
    var seen = false; try { seen = sessionStorage.getItem('wt-intro') === '1'; } catch (e) {}
    if (!seen) {
      intro.hidden = false; try { sessionStorage.setItem('wt-intro', '1'); } catch (e) {}
      var route = $('.intro-route', intro), van = $('.intro-van', intro), len = route.getTotalLength(), t0 = null, done = false;
      var end = function () { if (done) return; done = true; intro.classList.add('out'); setTimeout(function () { intro.hidden = true; }, 650); };
      var step = function (ts) {
        if (done) return; if (!t0) t0 = ts; var k = Math.min(1, Math.max(0, (ts - t0 - 700) / 1700));
        var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, p = route.getPointAtLength(len * e), p2 = route.getPointAtLength(Math.min(len, len * e + 2));
        route.style.strokeDasharray = e + ' 1';
        van.style.opacity = k > 0 ? 1 : 0; van.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + (Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI) + ')');
        if (ts - t0 < 2900) requestAnimationFrame(step); else end();
      };
      requestAnimationFrame(step);
      $('.intro-skip', intro).addEventListener('click', end); intro.addEventListener('click', function (e) { if (e.target === intro) end(); });
    }
  }

  /* ---------- photo lightbox and swipe galleries ---------- */
  document.addEventListener('click', function (e) {
    var z = e.target.closest('[data-zoom]');
    if (z && !WT.edit) { var m = R.photo(WT.content, z.dataset.zoom), lb = $('#lightbox'); if (!m) return; var im = $('img', lb); im.src = m.src; im.alt = m.alt; $('figcaption', lb).textContent = m.alt + (m.source === 'commons' ? ' (' + m.credit + ')' : ''); lb.hidden = false; $('.lightbox-x', lb).focus(); return; }
    if (e.target.closest('.lightbox-x') || e.target.id === 'lightbox') $('#lightbox').hidden = true;
  });

  /* ---------- tours page: search and filter ---------- */
  var kind = 'all';
  function filterTours() {
    var term = (($('#tour-search') || {}).value || '').trim().toLowerCase(), n = 0;
    $$('.tgrid-all .tcard').forEach(function (c) { var ok = (kind === 'all' || c.dataset.kind === kind) && (!term || c.dataset.search.indexOf(term) >= 0); c.hidden = !ok; if (ok) n++; });
    var em = $('[data-empty]'); if (em) em.hidden = n > 0;
  }
  document.addEventListener('input', function (e) { if (e.target.id === 'tour-search') filterTours(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.tfilter .seg button'); if (!b) return;
    kind = b.dataset.kind; $$('.tfilter .seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); filterTours();
  });
  document.addEventListener('wt:applied', filterTours);

  /* In the editor preview nothing navigates or opens: clicks select things to edit instead. */
  if (WT.edit) document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button[data-book], summary');
    if (a && a.tagName === 'A') e.preventDefault();
  }, true);

  WT.$ = $; WT.$$ = $$;
})();
