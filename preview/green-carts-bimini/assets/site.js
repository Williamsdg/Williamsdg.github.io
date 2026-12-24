/* Green Carts Bimini concept: public site behaviour */
(function () {
  'use strict';
  var GC = window.GC, V = window.GCV, A = window.GCA;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var S = window.GCS = { $: $, $$: $$ };
  S.qs = function (k) { try { return new URLSearchParams(location.search).get(k) || ''; } catch (e) { return ''; } };

  /* toast */
  var toastEl, toastT;
  S.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  };
  S.copy = function (text, done) {
    function ok() { S.toast(done || 'Copied'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { S.toast('Select the text and copy it'); } t.remove(); }
  };
  S.download = function (name, text, type) { var b = new Blob([text], { type: type || 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400); };

  /* live views */
  S.render = function () {
    $$('[data-view]').forEach(function (el) {
      var fn = V[el.dataset.view]; if (!fn) return; var html = fn(el.dataset);
      if (el.__h !== html) { el.innerHTML = html; el.__h = html; el.hidden = el.hasAttribute('data-hide-empty') && !html; el.dispatchEvent(new CustomEvent('gc:render', { bubbles: true })); }
    });
    var seoKey = document.body.dataset.seo, seo = seoKey && GC.content().seo[seoKey];
    if (seo) { if (seo.title && document.title !== seo.title) document.title = seo.title; var md = $('meta[name="description"]'); if (md && seo.desc) md.setAttribute('content', seo.desc); }
    $$('[data-text]').forEach(function (el) { var path = el.dataset.text.split('.'), v = GC.content(); path.forEach(function (k) { v = v == null ? v : v[k]; }); if (v != null && el.textContent !== String(v)) el.textContent = v; });
  };

  /* header */
  function header() {
    var h = $('.hdr'), sheet = $('.sheet'), burger = $('.burger'), mbar = $('.mbar'); if (!h) return;
    function onScroll() { h.classList.toggle('is-stuck', window.scrollY > 24); }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    function open(v) { sheet.classList.toggle('is-open', v); burger.setAttribute('aria-expanded', v); document.documentElement.style.overflow = v ? 'hidden' : ''; if (v) $('.sheet-close').focus(); else burger.focus(); }
    if (burger && sheet) {
      burger.addEventListener('click', function () { open(true); });
      $('.sheet-close').addEventListener('click', function () { open(false); });
      sheet.addEventListener('click', function (e) { if (e.target.closest('a')) { sheet.classList.remove('is-open'); document.documentElement.style.overflow = ''; } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('is-open')) open(false); });
    }
    if (mbar && 'IntersectionObserver' in window) {
      document.body.classList.add('has-mbar'); var seen = new Set();
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) seen.add(x.target); else seen.delete(x.target); }); mbar.classList.toggle('is-hidden', seen.size > 0); }, { threshold: 0.05 });
      $$('.resbar, .final, .foot-base, [data-hide-mbar]').forEach(function (el) { io.observe(el); });
    }
  }

  /* reservation bar */
  function resbar() {
    $$('form.resbar').forEach(function (f) {
      var t = GC.today(), st = f.elements.start, en = f.elements.end, out = f.parentNode.querySelector('.resbar-out');
      st.min = en.min = t; if (!st.value) st.value = GC.addDays(t, 1); if (!en.value) en.value = st.value;
      st.addEventListener('change', function () { if (!st.value) return; en.min = st.value; if (!en.value || en.value < st.value) en.value = st.value; });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!st.value || !en.value) return;
        var pax = +f.elements.pax.value || 2, av = GC.availability(st.value, en.value), rec = GC.recommend(pax, st.value, en.value), any = Object.keys(av).some(function (k) { return av[k] > 0; });
        var q = 'start=' + st.value + '&end=' + en.value + '&pax=' + pax + '&arrive=' + f.elements.arrive.value;
        var chips = GC.models(true).map(function (m) { var n = av[m.id]; return '<span class="avail-chip' + (n ? '' : ' is-out') + '"><b>' + GC.esc(m.name) + '</b> ' + (n ? n + ' free, from $' + GC.rateFor(m.id, st.value) + ' a day' : 'booked') + '</span>'; }).join('');
        var names = {}; rec.carts.forEach(function (id) { names[id] = (names[id] || 0) + 1; });
        var recText = rec.ok && rec.carts.length ? 'For ' + pax + (pax === 1 ? ' guest' : ' guests') + ' we suggest ' + Object.keys(names).map(function (id) { return (names[id] > 1 ? names[id] + ' x ' : '') + GC.model(id).name; }).join(' and ') + '.' : 'We cannot seat ' + pax + ' on those dates online. Message us and we will see what we can do.';
        out.innerHTML = '<h3>' + (any ? 'Good news for ' + GC.dateRange(st.value, en.value) : 'Fully booked for ' + GC.dateRange(st.value, en.value)) + '</h3><div class="avail-row">' + chips + '</div><p style="margin:0">' + recText + '</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px">' + (any ? '<a class="btn btn-sun" href="reserve.html?' + q + '">Continue reservation</a>' : '') + '<a class="btn btn-ghost" style="border-color:#fff;color:#fff" href="fleet.html">Compare the carts</a></div>';
        out.hidden = false; out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    });
  }

  /* delegated interactions */
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-plate],[data-step],[data-rev],[data-lb],[data-thumb],[data-copy]'); if (!t) return;
      var host;
      if (t.dataset.plate) { host = t.closest('[data-view]'); host.dataset.sel = t.dataset.plate; S.render(); var b = host.querySelector('[data-plate="' + t.dataset.plate + '"]'); if (b) b.focus(); }
      else if (t.dataset.step) { host = $('[data-view="party"]'); var v = Math.max(1, Math.min(18, (+host.dataset.pax || 2) + (+t.dataset.step))); host.dataset.pax = v; $('[data-pax-out]').textContent = v + (v === 1 ? ' guest' : ' guests'); var cmp = $('[data-view="compare"]'); if (cmp) cmp.dataset.pax = v; S.render(); }
      else if (t.dataset.rev) { host = t.closest('[data-view]'); host.dataset.i = (+host.dataset.i || 0) + (+t.dataset.rev); S.render(); var nb = host.querySelector('[data-rev="' + t.dataset.rev + '"]'); if (nb) nb.focus(); }
      else if (t.dataset.thumb) { host = t.closest('[data-view]'); host.dataset.img = t.dataset.thumb; S.render(); }
      else if (t.dataset.lb) lightbox(+t.dataset.lb);
      else if (t.dataset.copy) S.copy(t.dataset.copy);
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-reset-demo]')) return;
      if (!window.confirm('Reset all sample data in this browser? Sample reservations, tickets and website edits go back to how the demo started.')) return;
      try { sessionStorage.clear(); localStorage.removeItem('gcb-myday-v1'); } catch (x) { /* ignore */ }
      GC.reset(); S.toast('Sample data reset'); setTimeout(function () { location.reload(); }, 700);
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset && t.dataset.cmp) { var host = t.closest('[data-view]'), picks = $$('[data-cmp]', host).filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.cmp; }); host.dataset.picks = picks.join(',') || 'none'; S.render(); }
      if (t.closest && t.closest('.portday-form')) { var pd = $('[data-view="portday"]'), f = t.closest('.portday-form'); pd.dataset.arr = f.elements.arr.value || '08:00'; pd.dataset.aa = f.elements.aa.value || '17:00'; S.render(); }
      var chk = t.closest && t.closest('[data-check]');
      if (chk) checkDates(chk);
    });
  }
  function checkDates(box) {
    var st = $('[name=start]', box), en = $('[name=end]', box), out = $('.check-out', box), link = $('[data-reserve]', box), id = box.dataset.check, t = GC.today();
    st.min = t; if (st.value) { en.min = st.value; if (!en.value || en.value < st.value) en.value = st.value; }
    if (!st.value) { out.textContent = ''; return; }
    var n = GC.availableCount(id, st.value, en.value), m = GC.model(id), q = GC.quote({ carts: [id], start: st.value, end: en.value });
    out.textContent = n ? n + (n === 1 ? ' cart is' : ' carts are') + ' free for ' + GC.dateRange(st.value, en.value) + '. Estimate ' + GC.money(q.total) + ' for ' + q.days + (q.days === 1 ? ' day.' : ' days.') : 'The ' + m.name + ' is booked for those dates. Try another date or another cart.';
    out.style.color = n ? 'var(--green-ink)' : 'var(--coral-ink)';
    link.href = 'reserve.html?cart=' + id + '&start=' + st.value + '&end=' + en.value;
  }

  /* gallery lightbox */
  var lb, lbI = 0, lbBack;
  function lightbox(i) {
    var list = GC.content().gallery;
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
      lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close photo viewer">' + A.icon('x') + '</button><img alt=""><div class="lightbox-bar"><button type="button" class="lb-prev" aria-label="Previous photo">' + A.icon('chev') + '</button><p></p><button type="button" class="lb-next" aria-label="Next photo">' + A.icon('chev') + '</button></div>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.lb-close')) close(); else if (e.target.closest('.lb-prev')) show(lbI - 1); else if (e.target.closest('.lb-next')) show(lbI + 1); });
      document.addEventListener('keydown', function (e) { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(lbI - 1); if (e.key === 'ArrowRight') show(lbI + 1); });
    }
    function show(n) { lbI = (n + list.length) % list.length; var p = list[lbI]; $('img', lb).src = p.src; $('img', lb).alt = p.cap; $('p', lb).textContent = p.cap; }
    function close() { lb.classList.remove('is-open'); document.documentElement.style.overflow = ''; if (lbBack) lbBack.focus(); }
    lbBack = document.activeElement; show(i); lb.classList.add('is-open'); document.documentElement.style.overflow = 'hidden'; $('.lb-close', lb).focus();
  }

  /* contact form (stored in the demo only) */
  function contact() {
    var f = $('#contact-form'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', f).forEach(function (fl) { var i = $('input,textarea', fl), bad = i.required && !i.value.trim() || (i.type === 'email' && i.value && !/^\S+@\S+\.\S+$/.test(i.value)); fl.classList.toggle('is-bad', !!bad); var er = $('.err', fl); if (er) er.hidden = !bad; if (bad && ok) { i.focus(); ok = false; } });
      if (!ok) return;
      GC.addMessage({ name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), phone: f.elements.phone.value.trim(), text: f.elements.message.value.trim() });
      f.hidden = true; $('#contact-done').hidden = false; $('#contact-done').focus();
    });
  }

  /* Bimini clock */
  function clock() { var els = $$('[data-clock]'); if (!els.length) return; function tick() { var s = GC.fmtTime(GC.nowTime()); els.forEach(function (el) { el.textContent = s; }); } tick(); setInterval(tick, 20000); }

  document.addEventListener('DOMContentLoaded', function () {
    var det = $('[data-view="detail"]'); if (det && S.qs('id')) det.dataset.id = S.qs('id');
    if (det) { var m = GC.model(det.dataset.id); if (m) document.title = m.name + ' | Green Carts Bimini'; }
    S.render(); header(); resbar(); wire(); contact(); clock();
    $$('[data-check]').forEach(checkDates);
    GC.on(function () { S.render(); });
    if (GC.previewDraft) { document.body.classList.add('is-preview'); $$('a[href]').forEach(function (a) { var h = a.getAttribute('href'); if (/^[a-z-]+\.html/.test(h) && h.indexOf('preview=') < 0) a.setAttribute('href', h.replace(/(\.html)(\?)?/, function (_, x, q) { return x + '?preview=draft' + (q ? '&' : ''); })); }); }
  });
})();
