// Shared: party store (localStorage only, demo), header, drawer, quick view,
// booking hand-off, toasts, confetti. Nothing here talks to the live booking
// system; booking links are plain links that open it in a new tab.
(function () {
  const K = window.GDCat, A = window.GDArt;
  const KEY = 'gd-party-demo-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = n => '$' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(2));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ASSET = 'assets/img/';

  const fresh = () => ({ v: 1, event: '', date: '', guests: 25, wet: '', items: {} });
  let S = fresh();
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw && raw.v === 1) S = Object.assign(fresh(), raw); } catch (e) { /* private mode */ }
  Object.keys(S.items).forEach(id => { if (!K.byId(id) || !(S.items[id] > 0)) delete S.items[id]; });

  const subs = [];
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    subs.forEach(fn => fn(S));
  }
  window.addEventListener('storage', e => {
    if (e.key !== KEY) return;
    try { S = Object.assign(fresh(), JSON.parse(e.newValue || 'null') || {}); } catch (err) { S = fresh(); }
    subs.forEach(fn => fn(S));
  });

  const EVENTS = {
    birthday: { t: 'Birthday party', ic: 'cake' }, school: { t: 'School event', ic: 'school' }, church: { t: 'Church event', ic: 'church' },
    company: { t: 'Company event', ic: 'briefcase' }, private: { t: 'Private or backyard party', ic: 'home' }, festival: { t: 'Festival or community event', ic: 'flag' }
  };

  const GD = window.GD = {
    K, A, $, $$, money, esc, reduce, EVENTS, ASSET,
    get state() { return S; },
    on(fn) { subs.push(fn); },
    set(patch) { Object.assign(S, patch); save(); },
    qty(id) { return S.items[id] || 0; },
    setQty(id, q) { q = Math.max(0, Math.min(999, Math.round(+q || 0))); if (q) S.items[id] = q; else delete S.items[id]; save(); },
    add(id, q = 1) { GD.setQty(id, Math.max(GD.qty(id), q)); },
    remove(id) { GD.setQty(id, 0); },
    toggle(id) { if (GD.qty(id)) GD.remove(id); else GD.add(id); return !!GD.qty(id); },
    reset() { S = fresh(); save(); },
    lines() {
      return Object.entries(S.items).map(([id, q]) => ({ p: K.byId(id), q })).filter(l => l.p)
        .sort((a, b) => order(a.p) - order(b.p));
    },
    count() { return Object.keys(S.items).length; },
    total() { return GD.lines().reduce((s, l) => s + l.p.price * l.q, 0); },
    thumb, lineHtml, partyText, openHandoff, openDetails, toast, confetti, flyTo, icon: A.icon
  };
  const CAT_ORDER = ['bounce', 'combo', 'slide', 'obstacle', 'games', 'characters', 'concessions', 'dj'];
  function order(p) { return CAT_ORDER.indexOf(p.cat) * 1000 + K.P.indexOf(p); }

  function thumb(p) {
    if (p.art === 'dj') return A.turntable();
    if (p.swatch) return `<span class="sw" style="background:${p.swatch}"></span>`;
    return `<img src="${ASSET + p.img}" alt=""${p.cut ? '' : ' class="photo"'} loading="lazy">`;
  }
  function lineHtml(l, opts = {}) {
    const { p, q } = l;
    const sub = p.qty ? `${q} &times; ${money(p.price)}` : (p.visit ? '2-hour visit with performer' : p.costume ? 'Costume only' : '');
    const stepper = p.qty && opts.edit ? `<span class="qty" style="margin-top:6px"><button type="button" data-q="${p.id}" data-d="-1" aria-label="One fewer ${esc(p.name)}">${A.icon('minus')}</button><output aria-live="polite">${q}</output><button type="button" data-q="${p.id}" data-d="1" aria-label="One more ${esc(p.name)}">${A.icon('plus')}</button></span>` : '';
    return `<li class="line" data-line="${p.id}"><span class="th">${thumb(p)}</span><span class="nm">${esc(p.name)}${sub ? `<small>${sub}</small>` : ''}${stepper}</span>
      <span class="lp">${money(p.price * q)}${opts.edit ? `<br><button class="rm" type="button" data-rm="${p.id}" aria-label="Remove ${esc(p.name)}">${A.icon('trash')}</button>` : ''}</span></li>`;
  }

  function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }
  GD.fmtDate = fmtDate;

  function partyText() {
    const L = GD.lines();
    const head = ['My Groovy Dawg party'];
    if (S.event && EVENTS[S.event]) head.push(EVENTS[S.event].t);
    if (S.date) head.push(fmtDate(S.date));
    if (S.guests) head.push(S.guests + ' guests');
    if (S.wet) head.push(S.wet === 'wet' ? 'Wet' : S.wet === 'dry' ? 'Dry' : 'Wet or dry');
    const rows = L.map(l => `- ${l.p.name}${l.q > 1 ? ' x' + l.q : ''}: ${money(l.p.price * l.q)}  ${l.p.href}`);
    return [head.join(' | '), ...rows, `Estimated total: ${money(GD.total())} (published prices, before sales tax)`].join('\n');
  }

  // ---------- Header bits ----------
  function paintCount() {
    const n = GD.count();
    $$('[data-party-count]').forEach(el => { el.textContent = n; });
    $$('[data-open-party]').forEach(b => b.setAttribute('aria-label', `My party, ${n} ${n === 1 ? 'item' : 'items'}`));
    $$('[data-add]').forEach(b => {
      const on = !!GD.qty(b.dataset.add);
      b.setAttribute('aria-pressed', on);
      const sp = b.querySelector('[data-lbl]');
      const label = on ? 'In your party' : 'Add to party';
      if (sp && sp.textContent !== label) {
        sp.textContent = label;
        const ic = b.querySelector('svg.ic');
        if (ic) ic.outerHTML = A.icon(on ? 'check' : 'plus');
      }
    });
  }
  function bump() { $$('.party-pill').forEach(p => { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }); }

  // Mobile menu
  const mnav = $('[data-mnav]');
  const menuBtn = $('[data-menu]');
  function menu(open) {
    if (!mnav) return;
    mnav.classList.toggle('open', open);
    mnav.setAttribute('aria-hidden', !open);
    menuBtn && menuBtn.setAttribute('aria-expanded', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) $('[data-menu-close]', mnav).focus(); else menuBtn && menuBtn.focus();
  }
  menuBtn && menuBtn.addEventListener('click', () => menu(true));
  mnav && mnav.addEventListener('click', e => { if (e.target === mnav || e.target.closest('[data-menu-close]')) menu(false); });

  // ---------- Drawer ----------
  const drawer = $('[data-drawer]');
  let lastFocus = null;
  function drawerOpen(open) {
    if (!drawer) return;
    if (open) { lastFocus = document.activeElement; paintDrawer(); }
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', !open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(() => $('[data-close-party]', drawer).focus(), 30);
    else if (lastFocus) lastFocus.focus();
  }
  function paintDrawer() {
    if (!drawer) return;
    const L = GD.lines();
    const body = $('[data-drawer-body]', drawer), ft = $('[data-drawer-ft]', drawer);
    if (!L.length) {
      body.innerHTML = `<div class="emptyparty">${A.dogSvg({ id: 'empty' })}<h3>Your party is empty</h3><p>Add rentals as you browse, or let the builder match them for you.</p></div>`;
      ft.innerHTML = `<a class="btn turq block" href="party.html">Plan My Party</a><a class="btn cream block" href="rentals.html">Browse Rentals</a>`;
      return;
    }
    const meta = [S.event && EVENTS[S.event] ? EVENTS[S.event].t : '', S.date ? fmtDate(S.date) : '', S.guests ? S.guests + ' guests' : ''].filter(Boolean).join(' · ');
    body.innerHTML = `${meta ? `<p class="small" style="margin:0 0 12px;font-weight:600">${esc(meta)}</p>` : ''}<ul class="lines">${L.map(l => lineHtml(l, { edit: true })).join('')}</ul>`;
    ft.innerHTML = `<div class="tot"><span>Estimated total</span><span class="big">${money(GD.total())}</span></div>
      <p class="fine" style="margin:0">Published prices, before sales tax. Delivery and setup included around Huntsville.</p>
      <button class="btn purple block" type="button" data-handoff-open>${A.icon('calendar')} Check availability &amp; book</button>
      ${location.pathname.endsWith('party.html') ? '' : '<a class="btn cream block" href="party.html">Open in the party builder</a>'}`;
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('open')) drawerOpen(false);
    if (mnav && mnav.classList.contains('open')) menu(false);
  });
  drawer && drawer.addEventListener('click', e => { if (e.target === drawer) drawerOpen(false); });

  // ---------- Quick view ----------
  const qv = $('[data-qv]');
  function openDetails(id) {
    const p = K.byId(id);
    if (!p || !qv) return;
    const cat = K.CATS.find(c => c.key === p.cat);
    const pic = p.art === 'dj' ? A.turntable() : `<img src="${ASSET + p.img}" alt="${esc(p.name)}"${p.cut ? '' : ' class="photo"'}>`;
    const facts = [];
    facts.push(`<li>${A.icon('star')}<span>Published price <b>${money(p.price)}</b>${p.unit ? ` per ${p.unit}` : ''}, before sales tax.</span></li>`);
    if (p.wet) facts.push(`<li>${A.icon('drop')}<span>Runs wet or dry. Ask for water when you book.</span></li>`);
    else if (['bounce', 'obstacle', 'games'].includes(p.cat)) facts.push(`<li>${A.icon('sun')}<span>Dry rental.</span></li>`);
    if (p.visit) facts.push(`<li>${A.icon('clock')}<span>A costumed character with a person, for 2 hours.</span></li>`);
    if (p.costume) facts.push(`<li>${A.icon('sparkle')}<span>Costume only. Price includes a $50 cleaning fee.</span></li><li>${A.icon('ruler')}<span>${esc(p.fit)}.</span></li>`);
    if (p.note) facts.push(`<li>${A.icon('plug')}<span>${esc(p.note)}.</span></li>`);
    if (p.cut && ['bounce', 'combo', 'slide', 'obstacle', 'games'].includes(p.cat)) facts.push(`<li>${A.icon('plug')}<span>Needs an outlet within 50 feet, or a generator.</span></li>`);
    facts.push(`<li>${A.icon('truck')}<span>Delivery and setup included around Huntsville.</span></li>`);
    const sheet = p.sheetSrc ? `<details class="sheet"><summary>See every angle</summary><img src="${ASSET + p.sheetSrc}" alt="${esc(p.name)} from several angles, from Groovy Dawg's listing" loading="lazy"></details>` : '';
    const add = p.noParty ? '' : `<button class="btn" type="button" data-add="${p.id}" aria-pressed="${!!GD.qty(p.id)}">${A.icon(GD.qty(p.id) ? 'check' : 'plus')}<span data-lbl>${GD.qty(p.id) ? 'In your party' : 'Add to party'}</span></button>`;
    qv.innerHTML = `<button class="icon-btn dlg-close" type="button" data-dlg-close aria-label="Close">${A.icon('close')}</button>
      <div class="dlg-in"><div class="dlg-pic" style="background:var(--${cat.color}-l, var(--purple-l))">${pic}</div>
      <div class="dlg-txt"><span class="chip" style="align-self:flex-start">${esc(cat.name)}</span><h2 id="qv-title">${esc(p.name)}</h2>
      <div class="price">${money(p.price)}</div><ul class="facts">${facts.join('')}</ul>${sheet}
      <div class="acts">${add}<a class="btn purple" href="${esc(p.href)}" target="_blank" rel="noopener">${A.icon('calendar')} Check dates &amp; book</a></div>
      <p class="fine" style="margin:0">Booking opens Groovy Dawg&rsquo;s booking page in a new tab.</p></div></div>`;
    showDialog(qv);
  }
  function showDialog(d) {
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  function closeDialog(d) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); }
  $$('dialog.dlg').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-dlg-close]')) closeDialog(d); }));

  // ---------- Booking hand-off ----------
  const ho = $('[data-handoff]');
  function openHandoff() {
    if (!ho) return;
    const L = GD.lines();
    const date = S.date ? fmtDate(S.date) : '';
    ho.innerHTML = `<button class="icon-btn dlg-close" type="button" data-dlg-close aria-label="Close">${A.icon('close')}</button>
      <div class="dlg-plain"><h2 id="ho-title">Book it on Groovy Dawg&rsquo;s booking page</h2>
      <p>The booking page checks what&rsquo;s free on your date, takes the party address and the $50 card deposit. Keep this list open while you add each rental.</p>
      <ol class="handoff">
        <li><div><b>Pick your date${date ? `: ${esc(date)}` : ''}</b><br><a class="btn sm purple" style="margin-top:8px" href="${esc(K.ORDER_BY_DATE)}" target="_blank" rel="noopener">${A.icon('external')} Open booking by date</a></div></li>
        <li><div><b>Add your rentals</b>${L.length ? `<ul class="items">${L.map(l => `<li><span>${esc(l.p.name)}${l.q > 1 ? ` &times; ${l.q}` : ''}</span><a href="${esc(l.p.href)}" target="_blank" rel="noopener">Find it ${A.icon('external')}</a></li>`).join('')}</ul>` : '<p class="small" style="margin:6px 0 0">Your party list is empty, so pick rentals right on the booking page.</p>'}</div></li>
        <li><div><b>Check out</b><br><span class="small">Pay the $50 deposit by card. The rest is cash or card.</span></div></li>
      </ol>
      <div class="book-cta"><button class="btn sm cream" type="button" data-copy-party>${A.icon('copy')} Copy my party list</button><a class="btn sm cream" href="${K.PHONE_HREF}">${A.icon('phone')} Or call ${K.PHONE}</a></div>
      <p class="fine" style="margin-top:14px">This concept never books, holds or charges anything. Estimated total ${money(GD.total())} uses published prices before sales tax; travel fees may apply farther out.</p></div>`;
    showDialog(ho);
  }

  // ---------- Toast, fly, confetti ----------
  let tt;
  function toast(msg) {
    const t = $('[data-toast]');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function flyTo(fromEl) {
    const pill = $$('.party-pill').find(p => p.offsetParent !== null);
    if (reduce || !fromEl || !pill) return bump();
    const img = fromEl.tagName === 'IMG' ? fromEl : fromEl.querySelector('img');
    if (!img) return bump();
    const a = img.getBoundingClientRect(), b = pill.getBoundingClientRect();
    const f = document.createElement('img');
    f.src = img.currentSrc || img.src; f.className = 'flyer'; f.alt = '';
    f.style.left = (a.left + a.width / 2 - 35) + 'px'; f.style.top = (a.top + a.height / 2 - 35) + 'px';
    document.body.appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.3)`;
      f.style.opacity = '.4';
    }));
    setTimeout(() => { f.remove(); bump(); }, 720);
  }
  function confetti(canvas, opts = {}) {
    if (reduce) return;
    let cv = canvas, own = false;
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'confetti'; cv.style.position = 'fixed'; cv.style.zIndex = 250; document.body.appendChild(cv); own = true; }
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth || innerWidth, H = cv.clientHeight || innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const cols = ['#FF7A21', '#14BDB8', '#FFC62E', '#FF6BA8', '#7B3FBF'];
    const n = opts.n || (W < 700 ? 90 : 170);
    const ox = opts.x != null ? opts.x : W / 2, oy = opts.y != null ? opts.y : H * 0.32;
    const parts = Array.from({ length: n }, () => {
      const ang = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.5, sp = 7 + Math.random() * 11;
      return { x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
        w: 7 + Math.random() * 8, h: 4 + Math.random() * 6, c: cols[(Math.random() * cols.length) | 0], s: Math.random() < .35 ? 'c' : 'r' };
    });
    const t0 = performance.now(), dur = opts.dur || 3200;
    (function frame(t) {
      const k = (t - t0) / dur;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(p => {
        p.vx *= .985; p.vy = p.vy * .985 + .32; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - .7) / .3); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.s === 'c') { ctx.beginPath(); ctx.arc(0, 0, p.h * .7, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (k < 1) requestAnimationFrame(frame); else { ctx.clearRect(0, 0, W, H); if (own) cv.remove(); }
    })(t0);
  }

  // ---------- Delegated clicks ----------
  document.addEventListener('click', e => {
    const t = e.target;
    const addBtn = t.closest('[data-add]');
    if (addBtn) {
      const id = addBtn.dataset.add, p = K.byId(id);
      const on = GD.toggle(id);
      if (on) { flyTo(addBtn.closest('.pcard, .dlg-in, .pick') || addBtn); toast(`${p.name} added to your party`); }
      else toast(`${p.name} removed`);
      return;
    }
    const set = t.closest('[data-add-set]');
    if (set) {
      const pairs = set.dataset.addSet.split(',').map(s => s.split(':'));
      pairs.forEach(([id, q]) => GD.add(id, +q || 1));
      flyTo(set.closest('.idea') || set);
      toast(`Added ${pairs.length} rentals to your party`);
      return;
    }
    const det = t.closest('[data-details]');
    if (det) { e.preventDefault(); openDetails(det.dataset.details); return; }
    if (t.closest('[data-open-party]')) { drawerOpen(true); return; }
    if (t.closest('[data-close-party]')) { drawerOpen(false); return; }
    if (t.closest('[data-handoff-open]')) { if (drawer && drawer.classList.contains('open')) drawerOpen(false); openHandoff(); return; }
    const rm = t.closest('[data-rm]');
    if (rm) { GD.remove(rm.dataset.rm); return; }
    const q = t.closest('[data-q]');
    if (q) { GD.setQty(q.dataset.q, GD.qty(q.dataset.q) + (+q.dataset.d)); return; }
    if (t.closest('[data-copy-party]')) {
      const txt = partyText();
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Party list copied'), () => {
        const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('Party list copied'); } catch (err) { toast('Copy failed. Select the list and copy it.'); }
        ta.remove();
      });
    }
  });

  GD.on(() => { paintCount(); if (drawer && drawer.classList.contains('open')) paintDrawer(); });
  paintCount();
})();
