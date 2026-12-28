/* Birthday Bucket builder: browse real toys, drop them in the pail, watch the total, print a list for the store visit.
   Planning only: stored in this browser, no personal details collected, not a registry. */
(function () {
  const { $, $$, card, esc, STORE, bucketHook } = FITUI;
  const A = window.FIT_ART;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PER = 24;
  const st = { q: '', age: '', int: '', max: 0 };
  let shown = PER;
  const stage = $('#bucket-stage'), pile = $('#bk-pile'), side = $('#bb-side'), bar = $('#bk-bar');
  const mobile = () => matchMedia('(max-width: 920px)').matches;

  /* ---------- browsing ---------- */
  function results() {
    let L = FIT.filter({ q: st.q, ages: st.age ? [st.age] : [], ints: st.int ? [st.int] : [], maxPrice: st.max || 0 });
    L = L.filter(p => FIT.M.cats[p.cat] !== 'Jewelry & accessories' || st.q);
    return L;
  }
  function renderGrid(keep) {
    if (!keep) shown = PER;
    const L = results();
    $('#bb-grid').innerHTML = L.length ? L.slice(0, shown).map((p, i) => card(p, { bucket: true, eager: i < 6 })).join('')
      : `<div class="no-results" style="grid-column:1/-1">${A.icon('squish')}<h2 style="font-size:28px">No toys fit all of that</h2><p class="muted">Try a bigger budget or a different age.</p></div>`;
    const bits = [];
    if (st.age) bits.push(FIT.M.ages.find(a => a.id === st.age).label.toLowerCase());
    if (st.int) bits.push('who love ' + FIT.M.interests.find(a => a.id === st.int).label.toLowerCase());
    $('#bb-count').textContent = `${L.length.toLocaleString()} toys${bits.length ? ' for ' + bits.join(' ') : ''}${st.max ? ' at ' + FIT.money(st.max) + ' or less' : ''}`;
    $('#bb-more-wrap').hidden = shown >= L.length;
  }
  let deb;
  $('#bb-q').addEventListener('input', e => { clearTimeout(deb); deb = setTimeout(() => { st.q = e.target.value.trim(); renderGrid(); }, 120); });
  $$('[data-age]').forEach(b => b.addEventListener('click', () => { st.age = b.dataset.age; $$('[data-age]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderGrid(); }));
  $('#bb-int').addEventListener('change', e => { st.int = e.target.value; renderGrid(); });
  const bud = $('#bb-budget'), budO = $('#bb-budget-o');
  const setBud = () => { const v = +bud.value; st.max = v >= 200 ? 0 : v * 100; budO.textContent = st.max ? 'Up to ' + FIT.money(st.max) : 'Any price'; bud.setAttribute('aria-valuetext', budO.textContent); };
  bud.addEventListener('input', () => { setBud(); clearTimeout(deb); deb = setTimeout(renderGrid, 60); });
  $('#bb-more').addEventListener('click', () => { shown += PER; renderGrid(true); });

  /* ---------- the pail ---------- */
  const SLOTS = [[3, 56], [26, 60], [49, 57], [72, 59], [14, 30], [38, 33], [61, 29], [26, 4], [50, 6]];
  const rot = h => { let n = 0; for (const c of h) n = (n * 31 + c.charCodeAt(0)) | 0; return (Math.abs(n) % 17) - 8; };
  function renderPile(newH) {
    const items = FITS.get().bucket.map(h => FIT.get(h)).filter(Boolean);
    const vis = items.slice(-SLOTS.length);
    pile.innerHTML = vis.map((p, i) => `<div class="pi${p.h === newH ? ' in' : ''}" data-h="${esc(p.h)}" style="left:${SLOTS[i][0]}%;top:${SLOTS[i][1]}%;transform:rotate(${rot(p.h)}deg);z-index:${i + 1}"><img src="${FIT.img(p.img, 160)}" alt=""></div>`).join('') +
      (items.length > SLOTS.length ? `<span class="bk-more">+${items.length - SLOTS.length} more</span>` : '');
  }
  let shownTotal = 0;
  function tween(to) {
    const el = $('#bk-total'), from = shownTotal; shownTotal = to;
    if (reduce() || from === to) { el.textContent = FIT.money(to); return; }
    const t0 = performance.now(), D = 520;
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = FIT.money(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function renderSide(newH) {
    const items = FITS.get().bucket.map(h => FIT.get(h)).filter(Boolean);
    const total = items.reduce((n, p) => n + p.p, 0);
    renderPile(newH);
    tween(total);
    const n = items.length;
    $('#bk-count').textContent = n ? `${n} ${n === 1 ? 'toy' : 'toys'} in the bucket` : 'Empty bucket. Add a toy to start.';
    $('#bar-total').textContent = FIT.money(total);
    $('#bar-count').textContent = n ? `${n} ${n === 1 ? 'toy' : 'toys'} in your bucket` : 'Your bucket is empty';
    const bands = [['Under $25', 0, 2499], ['$25–50', 2500, 4999], ['$50–100', 5000, 9999], ['$100+', 10000, 1e9]];
    $('#bk-spread').innerHTML = bands.map(([l, a, b]) => `<div><b>${items.filter(p => p.p >= a && p.p <= b).length}</b>${l}</div>`).join('');
    $('#bk-spread-wrap').hidden = !n;
    $('#bk-list').innerHTML = items.slice().reverse().map(p => `<li><img src="${FIT.img(p.img, 120)}" alt=""><div><div class="t">${esc(p.t)}</div><div class="p">${FIT.money(p.p)}, ${esc(p.v)}</div></div><button type="button" class="rm" data-rm-b="${esc(p.h)}" aria-label="Take ${esc(p.t)} out of the bucket">${FITUI.IC.x}</button></li>`).join('');
    $('#bk-print').disabled = !n; $('#bk-clear').disabled = !n;
  }

  /* fly target: the pail on desktop, the bottom bar on phones */
  bucketHook.target = () => (mobile() && !side.classList.contains('sheet') ? $('.ic', bar) : stage);
  bucketHook.onAdd = h => {
    renderSide(h);
    if (!reduce()) {
      stage.classList.remove('wob'); void stage.offsetWidth; stage.classList.add('wob');
      confetti();
      FITUI.bump($('.ic', bar));
    }
  };
  function confetti() {
    if (mobile() && !side.classList.contains('sheet')) return;
    const cols = ['#E0262F', '#FFC629', '#4DB5EC', '#8EE3C0', '#F49AC1'];
    for (let i = 0; i < 16; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      const ang = (Math.PI * (1.05 + Math.random() * .9)), dist = 60 + Math.random() * 90;
      c.style.cssText = `left:${42 + Math.random() * 16}%;top:30%;background:${cols[i % 5]};--cx:${Math.cos(ang) * dist}px;--cy:${Math.sin(ang) * dist}px;--cr:${Math.random() * 540 - 270}deg`;
      stage.appendChild(c);
      setTimeout(() => c.remove(), 950);
    }
  }

  document.addEventListener('fit:change', e => {
    const d = e.detail || {};
    if (d.type === 'bucket' && d.added) return; // drawn when the toy lands (onAdd)
    if (d.type === 'bucket' || d.type === 'sync' || d.type === 'reset') renderSide();
  });
  // a toy added from somewhere other than a card with a fly (e.g. the wishlist drawer) still lands
  document.addEventListener('fit:change', e => { const d = e.detail || {}; if (d.type === 'bucket' && d.added) setTimeout(() => { if (!pile.querySelector(`[data-h="${CSS.escape(d.h)}"]`)) renderSide(d.h); }, 800); });

  document.addEventListener('click', e => {
    const r = e.target.closest('[data-rm-b]');
    if (r) {
      const h = r.dataset.rmB, el = pile.querySelector(`[data-h="${CSS.escape(h)}"]`);
      if (el && !reduce()) { el.classList.add('out'); setTimeout(() => FITS.removeBucket(h), 300); } else FITS.removeBucket(h);
      FITUI.toast('Taken out of the bucket: ' + esc((FIT.get(h) || {}).t || ''));
    }
  });

  /* empty: two taps, no browser confirm() */
  const clr = $('#bk-clear');
  let armed = false, armT;
  clr.addEventListener('click', () => {
    if (!armed) { armed = true; clr.textContent = 'Tap again to empty it'; clearTimeout(armT); armT = setTimeout(() => { armed = false; clr.textContent = 'Empty the bucket'; }, 3500); return; }
    armed = false; clr.textContent = 'Empty the bucket'; FITS.clearBucket(); FITUI.toast('The bucket is empty.');
  });

  /* ---------- printing ---------- */
  // the print stylesheet shows only body > .print-sheet, so lift it out of <main>
  document.body.appendChild($('#print-sheet'));
  $('#bk-print').addEventListener('click', () => {
    const items = FITS.get().bucket.map(h => FIT.get(h)).filter(Boolean);
    if (!items.length) return;
    const total = items.reduce((n, p) => n + p.p, 0);
    const d = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    $('#print-sheet').innerHTML = `
      <div class="ph"><div><h1>Birthday Bucket shopping list</h1><div>Planned on ${d}. ${items.length} toys.</div></div><img src="img/logo.png" alt="Fantasy Island Toys"></div>
      <table><thead><tr><th></th><th></th><th>Toy</th><th>Brand</th><th>Item no.</th><th>Price</th></tr></thead><tbody>
      ${items.map(p => `<tr><td><span class="box"></span></td><td><img src="${FIT.img(p.img, 160)}" alt=""></td><td>${esc(p.t)}</td><td>${esc(p.v)}</td><td>${esc(p.sku || '')}</td><td>${FIT.money(p.p)}</td></tr>`).join('')}
      </tbody></table>
      <p class="tot">Total value ${FIT.money(total)}</p>
      <p class="pnote"><b>Bring this list to Fantasy Island Toys, ${STORE.street}, ${STORE.city}.</b> A Birthday Bucket is started in the store, where your child can add or swap toys as they explore. Prices are from the website on ${new Date(FIT.M.fetched + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} and may change.</p>
      <p class="pnote">Monday to Saturday 10 am to 5 pm, Sunday noon to 4 pm. ${STORE.phone}. fantasyislandtoys.com</p>`;
    const imgs = $$('#print-sheet img');
    let left = imgs.length;
    const go = () => { document.body.classList.add('printing-bucket'); window.print(); };
    const done = () => { if (--left <= 0) go(); };
    imgs.forEach(i => (i.complete ? done() : (i.onload = i.onerror = done)));
    setTimeout(() => { if (left > 0) { left = 0; go(); } }, 2500);
  });
  addEventListener('afterprint', () => document.body.classList.remove('printing-bucket'));

  /* ---------- phone: the bucket opens as a bottom sheet ---------- */
  const openSheet = v => {
    side.classList.toggle('sheet', v); bar.setAttribute('aria-expanded', v); bar.hidden = v;
    document.body.style.overflow = v ? 'hidden' : '';
    if (v) $('#sheet-close').focus(); else bar.focus();
  };
  bar.addEventListener('click', () => openSheet(true));
  document.addEventListener('pointerdown', e => { if (side.classList.contains('sheet') && !side.contains(e.target)) openSheet(false); });
  $('#sheet-close').addEventListener('click', () => openSheet(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('sheet')) openSheet(false); });
  matchMedia('(max-width: 920px)').addEventListener('change', m => { if (!m.matches && side.classList.contains('sheet')) openSheet(false); });

  setBud();
  renderGrid();
  renderSide();
  shownTotal = FITS.bucketTotal(); $('#bk-total').textContent = FIT.money(shownTotal);
  if (location.hash === '#bucket' && mobile()) openSheet(true);
})();
