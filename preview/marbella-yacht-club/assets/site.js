/* Public website behaviour: menu, announcements, editable content, home map preview, small demo forms. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const { esc } = MYC;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---- menu ----
  const drawer = $('#drawer'), mb = $('.menu-btn');
  if (drawer && mb) {
    const set = on => {
      drawer.classList.toggle('on', on); drawer.setAttribute('aria-hidden', on ? 'false' : 'true'); mb.setAttribute('aria-expanded', on ? 'true' : 'false');
      document.documentElement.style.overflow = on ? 'hidden' : '';
      if (on) $('.drawer-x', drawer).focus(); else mb.focus();
    };
    mb.addEventListener('click', () => set(true));
    $('.drawer-x', drawer).addEventListener('click', () => set(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('on')) set(false); });
    drawer.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return; const f = $$('a,button', drawer); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  // ---- announcements (public, unexpired, published) ----
  function announcements() {
    const host = $('#ann'); if (!host) return;
    const list = MYC.announcements('public');
    if (!list.length) { host.hidden = true; host.innerHTML = ''; return; }
    const a = list[0], open = host.dataset.open === '1';
    host.hidden = false; host.className = 'ann' + (a.priority === 'Urgent' ? ' is-urgent' : '');
    host.innerHTML = `<div class="wrap"><span><b>${esc(a.title)}.</b> ${esc(a.body)}</span>${list.length > 1 ? `<button type="button" aria-expanded="${open}">${open ? 'Show fewer' : `${list.length - 1} more ${list.length === 2 ? 'notice' : 'notices'}`}</button>` : ''}
      ${open ? list.slice(1).map(x => `<span class="ann-more" style="flex-basis:100%"><b>${esc(x.title)}.</b> ${esc(x.body)}</span>`).join('') : ''}</div>`;
    const b = $('button', host); if (b) b.onclick = () => { host.dataset.open = open ? '0' : '1'; announcements(); };
  }

  // ---- content the dashboard can edit ----
  const pathGet = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function content() {
    const site = MYC.get().site || {};
    $$('[data-cms]').forEach(n => {
      const v = pathGet(site, n.dataset.cms); if (v == null || v === '') return;
      if (n.dataset.cms === 'heroTitle') {
        const parts = String(v).split(/(?<=[.!?])\s+/).filter(Boolean);
        n.innerHTML = parts.map(p => `<span>${esc(p)}</span>`).join(' ');
      } else if (n.textContent !== v) n.textContent = v;
    });
    $$('[data-cms-mail]').forEach(n => { const v = pathGet(site, n.dataset.cmsMail); if (v) { n.href = 'mailto:' + v; if (n.dataset.text !== 'keep') n.textContent = v; } });
    $$('[data-cms-tel]').forEach(n => { const v = pathGet(site, n.dataset.cmsTel); if (v) { n.href = 'tel:+1' + v.replace(/\D/g, ''); n.textContent = v; } });
    $$('[data-cms-href]').forEach(n => { const v = pathGet(site, n.dataset.cmsHref); if (v) n.href = v; });
    $$('[data-cms-img]').forEach(n => { const v = pathGet(site, n.dataset.cmsImg); if (v && n.getAttribute('src') !== v) { n.removeAttribute('srcset'); n.src = v; } });
    const g = $('[data-cms-list="glance"]');
    if (g && site.glance && site.glance.length) g.innerHTML = site.glance.map(r => `<div><dt>${esc(r.k)}</dt><dd>${esc(r.v)}</dd></div>`).join('');
    const f = $('[data-cms-list="faqs"]');
    if (f && site.faqs && site.faqs.length) { const open = $$('details', f).map(d => d.open); f.innerHTML = site.faqs.map((r, i) => `<details${open[i] ? ' open' : ''}><summary>${esc(r.q)}</summary><p>${esc(r.a)}</p></details>`).join(''); }
    (site.destinations || []).forEach((d, i) => {
      const n = $(`[data-dest="${i}"]`); if (!n) return;
      n.hidden = d.on === false; const h = $('h3', n), p = $('p:not(.tagline)', n); if (h && d.name) h.textContent = d.name; if (p && d.text) p.textContent = d.text;
    });
    (site.gallery || []).forEach((d, i) => {
      $$(`[data-gal="${i}"]`).forEach(n => { n.hidden = d.on === false; const c = $('figcaption span', n); if (c && d.cap) c.textContent = d.cap; });
    });
  }

  // ---- home: map preview ----
  let mini = null;
  function preview() {
    const host = $('#home-map'); if (!host || !window.MYCMap) return;
    const slips = MYC.publicSlips(), pop = $('#home-pop'), counts = $('#home-counts');
    if (!mini) {
      mini = MYCMap.mount(host, {
        mode: 'public', mini: true, getSlips: () => MYC.publicSlips(), getDocks: () => MYC.publicDocks(), streetName: host.dataset.street || '',
        onSelect(id) {
          const s = MYC.publicSlips().find(x => x.id === id); if (!s) return;
          pop.innerHTML = `<b>Slip ${esc(s.label)}</b> shows as ${esc(MYC.STATUS[s.status].toLowerCase())}${s.showDims ? `, for vessels up to ${s.len} ft` : ''} in the sample data. <a class="tlink" href="marina.html#slip=${esc(s.id)}">Open slip ${esc(s.label)} on the full map</a>`;
        },
      });
    } else mini.render();
    if (counts) {
      const n = {}; slips.forEach(s => (n[s.status] = (n[s.status] || 0) + 1));
      counts.innerHTML = ['available', 'reserved', 'pending', 'occupied', 'owner'].map(k => `<li><span><i class="sw sw-${k}"></i>${MYC.STATUS[k]}</span><b class="num">${n[k] || 0}</b></li>`).join('');
    }
  }

  // ---- reveal on scroll (photo plates only) ----
  const rv = $$('.rv');
  if (rv.length) {
    if (reduce || !('IntersectionObserver' in window)) rv.forEach(n => n.classList.add('in'));
    else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); rv.forEach(n => io.observe(n)); }
  }

  // ---- inline inquiry form (inquire.html) ----
  const inq = $('#inquiry-form');
  if (inq && window.MYCInquiry) { const m = /slip=([A-Za-z0-9-]+)/.exec(location.search + location.hash); MYCInquiry.mount(inq, { slipId: m ? m[1] : '' }); }

  // ---- contact form: demonstration only ----
  const cf = $('#contact-form');
  if (cf) cf.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', cf).find(i => !i.value.trim() || !i.checkValidity()), err = $('.inq-err', cf);
    if (bad) { err.textContent = 'Please complete your name, a valid email and a message.'; err.hidden = false; bad.focus(); return; }
    cf.innerHTML = '<div class="inq-done" tabindex="-1"><h3>Message not sent</h3><p>This is a concept preview, so the form does not deliver messages. To reach the marina today, use the email address or phone number on this page.</p></div>';
    $('.inq-done', cf).focus();
  });

  // ---- arrival checklist ----
  const chk = $('#arrival-list');
  if (chk) {
    let saved = {}; try { saved = JSON.parse(localStorage.getItem('myc-checklist') || '{}'); } catch (e) {}
    $$('input', chk).forEach(i => { i.checked = !!saved[i.value]; i.addEventListener('change', () => { saved[i.value] = i.checked; try { localStorage.setItem('myc-checklist', JSON.stringify(saved)); } catch (e) {} }); });
    const r = $('#arrival-reset'); if (r) r.onclick = () => { saved = {}; try { localStorage.removeItem('myc-checklist'); } catch (e) {} $$('input', chk).forEach(i => (i.checked = false)); };
  }

  function all() { announcements(); content(); preview(); }
  all(); MYC.on(all);
})();
