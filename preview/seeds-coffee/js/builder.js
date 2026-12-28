/* Seeds subscription builder: recurring subscriptions vs prepaid gifts, with live pricing,
   a packaging preview and an order summary. All prices, sizes and delivery options come from
   the live store's Recharge selling plans (see data.js). */
(function () {
  const S = window.SEEDS, Cart = window.Cart, UI = window.SeedsUI;
  const { esc, img, $, $$ } = UI;
  const SUBS = S.SUBS, money = S.moneyExact;
  const GRAMS_PER_MUG = 20;
  const WEEKS_PER_MONTH = 52 / 12;
  const TONE = { classics: '#D86A45', connoisseur: '#B9533A', gift: '#D9714C' };

  function readParams(el) {
    const q = new URLSearchParams(location.search);
    const d = el.dataset;
    const st = {
      mode: q.get('mode') || d.mode || 'personal',
      tier: q.get('tier') || d.tier || 'classics',
      size: q.get('size') || d.size || '12oz',
      every: Number(q.get('every') || d.every || 2),
      months: Number(q.get('months') || d.months || 6),
      to: '', msg: '', from: '', code: true, mugs: 2,
    };
    if (!['personal', 'gift'].includes(st.mode)) st.mode = 'personal';
    if (!SUBS[st.tier] || st.tier === 'freq') st.tier = 'classics';
    if (!SUBS.sizes[st.size]) st.size = '12oz';
    if (!SUBS.freq.includes(st.every)) st.every = 2;
    if (![3, 6, 12].includes(st.months)) st.months = 6;
    return st;
  }

  const every = w => w === 1 ? 'every week' : `every ${w} weeks`;
  const priceOf = st => SUBS[st.tier].variants[st.size][1];
  const gift = st => SUBS.gifts.find(g => g.months === st.months);

  function calc(st) {
    if (st.mode === 'gift') { const g = gift(st); return { today: g.price, g }; }
    const each = priceOf(st);
    const perMonth = Math.round(each * WEEKS_PER_MONTH / st.every);
    const disc = st.code ? Math.round(each * SUBS.code.pct / 100) : 0;
    return { each, perMonth, disc, today: each - disc };
  }

  /* ---------- full builder ---------- */
  function full(root) {
    const st = readParams(root);
    root.innerHTML = `
      <div class="sb-mode" role="radiogroup" aria-label="Who is this subscription for?">
        <button type="button" role="radio" data-mode="personal"><b>For me</b><span>A recurring subscription. Billed with each delivery, change or cancel anytime.</span></button>
        <button type="button" role="radio" data-mode="gift"><b>As a gift</b><span>Prepaid months of coffee. Paid once today, ships monthly, then ends.</span></button>
      </div>
      <div class="sb-grid">
        <div class="sb-steps" data-steps></div>
        <aside class="sb-side" aria-label="Your subscription">
          <div class="stage" data-stage>
            <img class="char" data-char alt="" width="190" height="190">
            <div class="scene"><div class="box" data-box>
              <div class="face f" data-front></div>
              <div class="face b"><span class="logo" aria-hidden="true"></span><span>Roasted in Bham, AL</span><span style="font-weight:600">${esc(S.SHOP.mission)}</span></div>
              <div class="face r"><span class="ribbon-v"></span><span class="logo" aria-hidden="true"></span><span class="stamp" data-stamp></span></div>
              <div class="face l"><span class="ribbon-v"></span><span class="logo" aria-hidden="true"></span></div>
              <div class="face t"><span class="ribbon-v"></span><span class="ribbon-h"></span><span class="logo" aria-hidden="true"></span></div>
              <div class="face u"></div>
            </div><div class="shadow"></div></div>
            <div class="tag-wrap" aria-hidden="true"><span class="tag-string"></span><div class="gift-tag"><div class="to" data-tag-to></div><div class="msg" data-tag-msg></div><div class="from" data-tag-from></div></div></div>
            <p class="stage-hint" aria-hidden="true">Drag to turn the box</p>
            <div class="stage-tools" role="group" aria-label="Turn the box">
              <button type="button" data-view="front" aria-pressed="true">Front</button><button type="button" data-view="side" aria-pressed="false">Side</button><button type="button" data-view="back" aria-pressed="false">Back</button>
            </div>
          </div>
          <div class="summary desktop-only" data-summary aria-live="polite"></div>
        </aside>
      </div>
      <div class="summary summary-mobile mt-m" data-summary-m aria-live="polite"></div>
      <div class="sb-bar" data-bar><div><div class="t" data-bar-t></div><small data-bar-s></small></div><button type="button" class="btn" data-bar-add>Add to cart</button></div>`;

    const steps = $('[data-steps]', root);
    const stage = $('[data-stage]', root), box = $('[data-box]', root), char = $('[data-char]', root);

    function stepsPersonal() {
      const tierCard = t => {
        const s = SUBS[t];
        return `<label class="tier" data-tier="${t}"><input type="radio" name="tier" value="${t}" ${st.tier === t ? 'checked' : ''}><span class="check" aria-hidden="true"></span><span class="tag rec">Our pick for you</span>
          <span class="tier-art">${img(s.box, 451, '')}</span>
          <span class="tier-body"><h3>${s.title}</h3><span class="from">From ${S.money(s.variants['12oz'][1])} a delivery</span><p>${esc(s.blurb)}</p><p class="best">${esc(s.bestFor)}</p></span></label>`;
      };
      return `
      <section class="sb-step" aria-labelledby="st1"><header><span class="n">1</span><h2 id="st1">Choose your coffee</h2><p>Roasted in small batches</p></header>
        <div class="tiers" role="radiogroup" aria-label="Subscription level">${tierCard('classics')}${tierCard('connoisseur')}</div>
        <div class="helper"><span class="lbl" id="howlbl">Not sure? Tell us how you take it.</span>
          <div class="chips" role="group" aria-labelledby="howlbl">
            <button type="button" class="chip" data-how="milk" aria-pressed="false">With milk</button>
            <button type="button" class="chip" data-how="espresso" aria-pressed="false">Espresso</button>
            <button type="button" class="chip" data-how="any" aria-pressed="false">Black, any brewer</button>
            <button type="button" class="chip" data-how="explore" aria-pressed="false">Pour-over, trying new origins</button>
          </div>
          <p class="helper-out" data-how-out aria-live="polite"></p>
        </div>
      </section>
      <section class="sb-step" aria-labelledby="st2"><header><span class="n">2</span><h2 id="st2">Pick a bag size</h2><p>Price per delivery</p></header>
        <div class="picks two" role="radiogroup" aria-label="Bag size">${Object.entries(SUBS.sizes).map(([k, s]) => `<label class="pick"><input type="radio" name="size" value="${k}" ${st.size === k ? 'checked' : ''}><b>${s.label}</b><span class="p" data-size-price="${k}"></span><small>About ${Math.floor(s.grams / GRAMS_PER_MUG)} mugs at ${GRAMS_PER_MUG} g each</small></label>`).join('')}</div>
      </section>
      <section class="sb-step" aria-labelledby="st3"><header><span class="n">3</span><h2 id="st3">How often should it arrive?</h2><p>Delivery every 1 to 6 weeks</p></header>
        <div class="picks six" role="radiogroup" aria-label="Delivery frequency">${SUBS.freq.map(w => `<label class="pick"><input type="radio" name="every" value="${w}" ${st.every === w ? 'checked' : ''}><small>Every</small><b>${w}</b><small>${w === 1 ? 'week' : 'weeks'}</small></label>`).join('')}</div>
        <div class="helper"><div class="calc-row"><span class="lbl" id="muglbl">Mugs a day in your home</span>
          <div class="stepper" role="group" aria-labelledby="muglbl"><button type="button" data-mug="-1" aria-label="Fewer mugs">−</button><span data-mugs aria-live="polite">${st.mugs}</span><button type="button" data-mug="1" aria-label="More mugs">+</button></div></div>
          <p class="helper-out" data-mug-out aria-live="polite"></p>
          <button type="button" class="txtlink" data-mug-use hidden></button>
        </div>
      </section>`;
    }
    function stepsGift() {
      return `
      <section class="sb-step" aria-labelledby="sg1"><header><span class="n">1</span><h2 id="sg1">How many months?</h2><p>Paid once, shipping included</p></header>
        <div class="picks three" role="radiogroup" aria-label="Gift length">${SUBS.gifts.map(g => `<label class="pick"><input type="radio" name="months" value="${g.months}" ${st.months === g.months ? 'checked' : ''}><b>${g.months === 12 ? '1 year' : g.months + ' months'}</b><span class="p">${S.money(g.price)}</span><small>${g.months} bags, one a month</small></label>`).join('')}</div>
      </section>
      <section class="sb-step" aria-labelledby="sg2"><header><span class="n">2</span><h2 id="sg2">What they’ll get</h2><p>Same for every gift</p></header>
        <div class="fixed-card">${img('box-classics', 200, '')}<div><h3>The Classics, 12 oz, every month</h3><p>${esc(SUBS.classics.blurb)} ${esc(SUBS.classics.bestFor)}</p></div></div>
      </section>
      <section class="sb-step" aria-labelledby="sg3"><header><span class="n">3</span><h2 id="sg3">Write the gift tag</h2><p>Sent with the order</p></header>
        <div class="form-grid">
          <div class="field"><label for="g-to">Their name</label><input id="g-to" name="to" maxlength="40" autocomplete="off" value="${esc(st.to)}" required></div>
          <div class="field"><label for="g-from">From</label><input id="g-from" name="from" maxlength="40" autocomplete="name" value="${esc(st.from)}"></div>
          <div class="field full"><label for="g-msg">Message <span class="muted">(optional)</span></label><textarea id="g-msg" name="msg" maxlength="160" rows="3">${esc(st.msg)}</textarea><span class="counter" data-count-msg>0 of 160</span></div>
        </div>
        <p class="form-note mt-s">Pay upfront and we’ll send 12 oz coffee to their doorstep every month.</p>
      </section>`;
    }

    function sizePrices() { $$('[data-size-price]', root).forEach(el => { el.textContent = S.money(SUBS[st.tier].variants[el.dataset.sizePrice][1]) + ' a delivery'; }); }

    function summaryHTML(mobile) {
      const c = calc(st);
      if (st.mode === 'gift') {
        const g = c.g;
        return `<span class="kind-badge gift">Prepaid gift</span>
          <h2>${g.months === 12 ? 'One year' : g.months + ' months'} of coffee</h2>
          <p class="what">The Classics, 12 oz, one bag a month${st.to ? ` for ${esc(st.to)}` : ''}.</p>
          <div class="rows">
            <div class="r"><span>Bags</span><b>${g.months}</b></div>
            <div class="r"><span>Shipping</span><b>Included</b></div>
            <div class="r"><span>Renews</span><b>Never. Ends after bag ${g.months}</b></div>
            <div class="r big"><span>Paid once today</span><b>${money(g.price)}</b></div>
          </div>
          <p class="no-code">Code ${SUBS.code.code} doesn’t apply to gift subscriptions.</p>
          <button type="button" class="btn btn-fill btn-block" data-add-sub>Add gift to cart</button>`;
      }
      const s = SUBS[st.tier];
      return `<span class="kind-badge sub">Recurring subscription</span>
        <h2>${s.title}</h2>
        <p class="what">${SUBS.sizes[st.size].label} bag, delivered ${every(st.every)}.</p>
        <div class="rows">
          <div class="r"><span>Each delivery</span><b>${money(c.each)}</b></div>
          <div class="r"><span>About a month</span><b>${money(c.perMonth)}</b></div>
          ${st.code ? `<div class="r save"><span>${SUBS.code.code} on your first delivery</span><b>−${money(c.disc)}</b></div>` : ''}
          <div class="r big"><span>Due today</span><b>${money(c.today)}</b></div>
        </div>
        <label class="code"><input type="checkbox" data-code ${st.code ? 'checked' : ''}><span>Use code <code>${SUBS.code.code}</code> for ${SUBS.code.text}</span></label>
        <p class="fine">Then ${money(c.each)} ${every(st.every)}. ${SUBS.terms} Shipping and tax are calculated at checkout.</p>
        <button type="button" class="btn btn-fill btn-block" data-add-sub>Add subscription to cart</button>
        <p class="fine">${esc(SUBS.consent)}</p>`;
    }

    let rot = { ry: -28, rx: -12 };
    function setRot(ry, rx = -12, smooth = true) { rot = { ry, rx }; box.classList.toggle('dragging', !smooth); box.style.setProperty('--ry', ry + 'deg'); box.style.setProperty('--rx', rx + 'deg'); }
    let lastTier = null;
    function stageRender() {
      const g = st.mode === 'gift';
      stage.classList.toggle('gift', g);
      box.classList.toggle('gift', g);
      box.classList.toggle('big', !g && st.size === '2lb');
      root.style.setProperty('--tone', g ? TONE.gift : TONE[st.tier]);
      box.style.setProperty('--tone', g ? TONE.gift : TONE[st.tier]);
      $('[data-front]', box).innerHTML = img(g ? gift(st).img : SUBS[st.tier].box, 451, g ? `${st.months} month gift box` : `${SUBS[st.tier].title} subscription box`);
      $('[data-stamp]', box).textContent = g ? `${st.months} × 12 OZ` : SUBS.sizes[st.size].label.toUpperCase();
      if (!g && lastTier !== st.tier) {
        char.classList.add('swap');
        setTimeout(() => { char.src = UI.ROOT + 'img/' + SUBS[st.tier].char + (reduce ? '-still.png' : '.webp'); char.alt = ''; char.classList.remove('swap'); }, lastTier ? 220 : 0);
        lastTier = st.tier;
      }
      $('[data-tag-to]', root).innerHTML = st.to ? 'For ' + esc(st.to) : '<span class="empty-msg">Their name</span>';
      $('[data-tag-msg]', root).innerHTML = st.msg ? esc(st.msg) : '<span class="empty-msg">Your message appears here.</span>';
      $('[data-tag-from]', root).textContent = st.from ? 'From ' + st.from : '';
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function render(all) {
      $$('.sb-mode [data-mode]', root).forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === st.mode)));
      if (all) {
        steps.innerHTML = st.mode === 'gift' ? stepsGift() : stepsPersonal();
        wireSteps();
      }
      if (st.mode === 'personal') { sizePrices(); mugAdvice(); }
      $('[data-summary]', root).innerHTML = summaryHTML(false);
      $('[data-summary-m]', root).innerHTML = summaryHTML(true);
      const c = calc(st);
      $('[data-bar-t]', root).textContent = money(c.today);
      $('[data-bar-s]', root).textContent = st.mode === 'gift' ? `Paid once. ${st.months} bags, shipping included` : `Due today, then ${money(c.each)} ${every(st.every)}`;
      $('[data-bar-add]', root).textContent = st.mode === 'gift' ? 'Add gift' : 'Add subscription';
      stageRender();
      syncUrl();
    }
    function syncUrl() {
      if (!root.hasAttribute('data-url')) return;
      const u = new URL(location.href);
      u.searchParams.set('mode', st.mode);
      if (st.mode === 'gift') { u.searchParams.set('months', st.months); ['tier', 'size', 'every'].forEach(k => u.searchParams.delete(k)); }
      else { u.searchParams.set('tier', st.tier); u.searchParams.set('size', st.size); u.searchParams.set('every', st.every); u.searchParams.delete('months'); }
      history.replaceState(null, '', u);
    }

    const HOW = {
      milk: ['classics', 'The Classics: “Good for any brew method, milk drinks and everyday coffee drinking.” Iron Fist was built to taste amazing in milk.'],
      espresso: ['classics', 'The Classics: Thunder Cat’s more developed roast is made for milk-based and espresso drinks.'],
      any: ['classics', 'The Classics: our blends and some single origins, good for any brew method.'],
      explore: ['connoisseur', 'The Connoisseur: rotating higher-end single origins, “ideal for the curious coffee connoisseur strengthening their palate.”'],
    };
    function mugAdvice() {
      const out = $('[data-mug-out]', root), use = $('[data-mug-use]', root);
      if (!out) return;
      const perWeek = st.mugs * GRAMS_PER_MUG * 7, grams = SUBS.sizes[st.size].grams;
      const days = Math.round(grams / (st.mugs * GRAMS_PER_MUG));
      let w = Math.max(1, Math.min(6, Math.floor(grams / perWeek)));
      let txt = `At ${st.mugs} ${st.mugs === 1 ? 'mug' : 'mugs'} a day, a ${SUBS.sizes[st.size].label} bag lasts about ${days} days. `;
      let suggestSize = null;
      if (grams < perWeek && st.size === '12oz') { suggestSize = '2lb'; const d2 = Math.round(SUBS.sizes['2lb'].grams / (st.mugs * GRAMS_PER_MUG)); w = Math.max(1, Math.min(6, Math.floor(SUBS.sizes['2lb'].grams / perWeek))); txt += `A 2 lb bag would last about ${d2} days.`; }
      else txt += w === st.every ? `Every ${w === 1 ? 'week' : w + ' weeks'} keeps you stocked.` : `Every ${w === 1 ? 'week' : w + ' weeks'} fits best.`;
      out.textContent = txt;
      const needs = suggestSize || w !== st.every;
      use.hidden = !needs;
      use.textContent = suggestSize ? `Switch to 2 lb, every ${w === 1 ? 'week' : w + ' weeks'}` : `Use every ${w === 1 ? 'week' : w + ' weeks'}`;
      use.onclick = () => { if (suggestSize) st.size = suggestSize; st.every = w; render(true); };
    }

    function wireSteps() {
      $$('input[name=tier]', steps).forEach(i => i.addEventListener('change', () => { st.tier = i.value; render(false); }));
      $$('input[name=size]', steps).forEach(i => i.addEventListener('change', () => { st.size = i.value; render(false); }));
      $$('input[name=every]', steps).forEach(i => i.addEventListener('change', () => { st.every = Number(i.value); render(false); }));
      $$('input[name=months]', steps).forEach(i => i.addEventListener('change', () => { st.months = Number(i.value); render(false); }));
      $$('[data-how]', steps).forEach(b => b.addEventListener('click', () => {
        $$('[data-how]', steps).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const [tier, why] = HOW[b.dataset.how];
        $('[data-how-out]', steps).textContent = why;
        $$('.tier', steps).forEach(t => t.classList.toggle('recommended', t.dataset.tier === tier));
        st.tier = tier; $(`input[name=tier][value=${tier}]`, steps).checked = true; render(false);
      }));
      $$('[data-mug]', steps).forEach(b => b.addEventListener('click', () => { st.mugs = Math.max(1, Math.min(6, st.mugs + Number(b.dataset.mug))); $('[data-mugs]', steps).textContent = st.mugs; mugAdvice(); }));
      ['to', 'from', 'msg'].forEach(k => { const i = $(`[name=${k}]`, steps); if (i) i.addEventListener('input', () => { st[k] = i.value; if (k === 'msg') $('[data-count-msg]', steps).textContent = i.value.length + ' of 160'; render(false); }); });
    }

    function addToCart() {
      try {
        let line;
        if (st.mode === 'gift') {
          const to = $('[name=to]', steps);
          if (!st.to.trim()) {
            to.setAttribute('aria-invalid', 'true');
            if (!to.nextElementSibling || !to.nextElementSibling.classList.contains('err')) to.insertAdjacentHTML('afterend', '<span class="err" role="alert">Add their name for the gift tag.</span>');
            to.focus(); to.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return;
          }
          line = Cart.add({ id: gift(st).variant, quantity: 1, properties: { 'Gift for': st.to, 'From': st.from, 'Message': st.msg } });
        } else {
          const [variant] = SUBS[st.tier].variants[st.size];
          line = Cart.add({ id: variant, quantity: 1, selling_plan: SUBS[st.tier].plans[st.every] });
          if (st.code && !Cart.code) Cart.applyCode(SUBS.code.code);
        }
        UI.added(line, true);
      } catch (err) { UI.toast(esc(err.message)); }
    }

    // events
    $$('.sb-mode [data-mode]', root).forEach(b => b.addEventListener('click', () => { if (st.mode === b.dataset.mode) return; st.mode = b.dataset.mode; render(true); setRot(-28); }));
    $$('.sb-mode [data-mode]', root).forEach((b, i, all) => b.addEventListener('keydown', e => { if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); const n = all[(i + 1) % 2]; n.click(); n.focus(); } }));
    root.addEventListener('click', e => {
      if (e.target.closest('[data-add-sub]')) addToCart();
      const v = e.target.closest('[data-view]');
      if (v) { $$('[data-view]', root).forEach(x => x.setAttribute('aria-pressed', String(x === v))); setRot({ front: -28, side: -112, back: -200 }[v.dataset.view]); }
    });
    root.addEventListener('change', e => { if (e.target.matches('[data-code]')) { st.code = e.target.checked; render(false); } });
    $('[data-bar-add]', root).addEventListener('click', addToCart);

    // drag to turn
    let drag = null;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, ry: rot.ry, rx: rot.rx, moved: false }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) > Math.abs(dx) && e.pointerType === 'touch') { drag = null; return; }
      drag.moved = true;
      setRot(drag.ry + dx * .5, Math.max(-40, Math.min(10, drag.rx - dy * .25)), false);
    });
    const end = () => { if (drag) { box.classList.remove('dragging'); drag = null; $$('[data-view]', root).forEach(x => x.setAttribute('aria-pressed', 'false')); } };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);

    // phone: show the sticky bar once the summary card is off screen
    const bar = $('[data-bar]', root);
    if ('IntersectionObserver' in window) {
      const sm = $('[data-summary-m]', root);
      const stg = stage;
      let seenStage = true, seenSum = false;
      const io = new IntersectionObserver(es => { es.forEach(en => { if (en.target === stg) seenStage = en.isIntersecting; if (en.target === sm) seenSum = en.isIntersecting; }); bar.classList.toggle('show', !seenStage && !seenSum); });
      io.observe(stg); io.observe(sm);
    }

    render(true);
    setRot(-28);
  }

  /* ---------- compact builder on the home page ---------- */
  function mini(root) {
    const st = readParams(root);
    const page = root.dataset.page;
    function html() {
      const c = calc(st);
      const g = st.mode === 'gift';
      return `
      <div class="sb-mode" role="radiogroup" aria-label="Who is it for?">
        <button type="button" role="radio" data-mode="personal" aria-checked="${!g}"><b>For me</b><span>Recurring. Change or cancel anytime.</span></button>
        <button type="button" role="radio" data-mode="gift" aria-checked="${g}"><b>As a gift</b><span>Prepaid months. Paid once.</span></button>
      </div>
      ${g ? `
        <span class="lbl" id="m-len">Length</span>
        <div class="picks three" role="radiogroup" aria-labelledby="m-len">${SUBS.gifts.map(x => `<label class="pick"><input type="radio" name="m-months" value="${x.months}" ${st.months === x.months ? 'checked' : ''}><b>${x.months === 12 ? '1 year' : x.months + ' mo'}</b><span class="p">${S.money(x.price)}</span></label>`).join('')}</div>
        <p class="mt-s" style="color:#CDBFA9">The Classics, 12 oz, one bag a month. Shipping included.</p>`
      : `
        <span class="lbl" id="m-tier">Coffee</span>
        <div class="picks two" role="radiogroup" aria-labelledby="m-tier">${['classics', 'connoisseur'].map(t => `<label class="pick"><input type="radio" name="m-tier" value="${t}" ${st.tier === t ? 'checked' : ''}><b>${SUBS[t].title}</b><small>${esc(SUBS[t].blurb)}</small></label>`).join('')}</div>
        <span class="lbl" id="m-size">Bag size</span>
        <div class="picks two" role="radiogroup" aria-labelledby="m-size">${Object.entries(SUBS.sizes).map(([k, s]) => `<label class="pick"><input type="radio" name="m-size" value="${k}" ${st.size === k ? 'checked' : ''}><b>${s.label}</b><span class="p">${S.money(SUBS[st.tier].variants[k][1])}</span></label>`).join('')}</div>
        <span class="lbl" id="m-every">Delivery every</span>
        <div class="picks six" role="radiogroup" aria-labelledby="m-every">${SUBS.freq.map(w => `<label class="pick"><input type="radio" name="m-every" value="${w}" ${st.every === w ? 'checked' : ''}><b>${w}</b><small>${w === 1 ? 'week' : 'weeks'}</small></label>`).join('')}</div>`}
      <div class="mini-total">
        <div><div class="t">${g ? money(c.today) : money(c.each)}</div><small>${g ? 'Paid once, today' : `per delivery, ${every(st.every)}. About ${money(c.perMonth)} a month.`}</small></div>
        <div class="split-line"><a class="btn btn-light" href="${page}?${g ? `mode=gift&months=${st.months}` : `mode=personal&tier=${st.tier}&size=${st.size}&every=${st.every}`}">${g ? 'Write the gift tag' : 'Customize and add'}</a></div>
      </div>`;
    }
    function draw() { root.innerHTML = html(); }
    root.addEventListener('click', e => { const m = e.target.closest('[data-mode]'); if (m) { st.mode = m.dataset.mode; draw(); root.querySelector(`[data-mode="${st.mode}"]`).focus(); } });
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'm-tier') st.tier = t.value; if (t.name === 'm-size') st.size = t.value; if (t.name === 'm-every') st.every = Number(t.value); if (t.name === 'm-months') st.months = Number(t.value);
      const name = t.name, val = t.value; draw();
      const again = root.querySelector(`input[name="${name}"][value="${val}"]`); if (again) again.focus();
    });
    draw();
  }

  $$('[data-builder]').forEach(full);
  $$('[data-mini-builder]').forEach(mini);
})();
