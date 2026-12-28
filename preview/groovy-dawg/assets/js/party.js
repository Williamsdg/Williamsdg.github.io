// Build Your Party: event, date, guests, wet/dry, rentals, concessions, extras,
// with a live party ticket. State lives in the shared demo store (site.js).
(function () {
  const GD = window.GD, K = GD.K, A = GD.A, { $, $$, money, esc } = GD;
  const root = $('[data-builder]');
  if (!root) return;
  const stepsEl = $('[data-steps]', root), sumEl = $('[data-summary]', root), bar = $('[data-sumbar]');
  const S = () => GD.state;
  const ic = A.icon;

  // Which rentals suit which event (ordering only; every match is still shown).
  const FIT = {
    birthday: ['73844', '73845', '73847', '73889', '73869', '73850'],
    school: ['73876', '73868', '73860', '73870', '73872'],
    church: ['73875', '73889', '73874', '73860', '73891'],
    company: ['73860', '73868', '73876', '73872', '73895'],
    private: ['73895', '73889', '73847', '73897', '73894'],
    festival: ['73872', '73876', '73860', '73873', '73875']
  };
  const INFL = ['bounce', 'combo', 'slide', 'obstacle'];
  const TABS = [['all', 'All matches'], ['bounce', 'Bounce houses'], ['combo', 'Combos'], ['slide', 'Slides'], ['obstacle', 'Obstacle course']];
  let tab = 'all';
  let showAll = false;
  let celebrated = false;

  const todayIso = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const isoPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  function nextSat(weeks) { const d = new Date(); const add = ((6 - d.getDay() + 7) % 7 || 7) + weeks * 7; return isoPlus(add); }

  // Preselect from ?event=
  const qp = new URLSearchParams(location.search).get('event');
  if (qp && GD.EVENTS[qp] && S().event !== qp) GD.set({ event: qp });

  function step(n, title, sub, body, opt) {
    return `<section class="step" id="step-${n}" data-step="${n}" aria-labelledby="s${n}-h">
      <div class="step-hd"><span class="num" aria-hidden="true">${n}</span><div><h2 id="s${n}-h">${title}${opt ? ' <span class="opt">optional</span>' : ''}</h2>${sub ? `<p>${sub}</p>` : ''}</div><span class="done" data-done="${n}" hidden>${ic('check')}<span class="sr">done</span></span></div>
      <div class="step-body">${body}</div></section>`;
  }

  function pickTile(p, extra = '') {
    const thumb = p.art === 'dj' ? A.turntable() : `<img src="${GD.ASSET + p.img}" alt=""${p.cut ? '' : ' class="photo"'} loading="lazy">`;
    return `<div class="pick" data-pick="${p.id}">
      <button type="button" class="pick-btn" data-add="${p.id}" aria-pressed="${!!GD.qty(p.id)}">
        <span class="pick-img">${thumb}</span>
        <span class="pick-nm">${esc(p.name)}</span>
        <span class="pick-pr">${money(p.price)}${extra}</span>
        <span class="pick-ck" aria-hidden="true">${ic('check')}</span>
      </button>
      <button class="details-link" type="button" data-details="${p.id}">Details<span class="sr"> for ${esc(p.name)}</span></button>
    </div>`;
  }

  function qtyRow(p, opts = {}) {
    const q = GD.qty(p.id);
    const vis = p.swatch ? `<span class="sw" style="background:${p.swatch}"></span>` : `<img src="${GD.ASSET + p.img}" alt="" loading="lazy">`;
    return `<div class="qrow${opts.disabled ? ' is-off' : ''}" data-qrow="${p.id}">
      <span class="qth">${vis}</span>
      <span class="qnm"><b>${esc(p.name)}</b><small>${money(p.price)} each${p.unit ? ` per ${p.unit}` : ''}</small></span>
      <span class="qty"><button type="button" data-q="${p.id}" data-d="-1" aria-label="One fewer ${esc(p.name)}"${opts.disabled ? ' disabled' : ''}>${ic('minus')}</button><input type="number" inputmode="numeric" min="0" max="999" value="${q}" data-qin="${p.id}" aria-label="${esc(p.name)} quantity"${opts.disabled ? ' disabled' : ''}><button type="button" data-q="${p.id}" data-d="1" aria-label="One more ${esc(p.name)}"${opts.disabled ? ' disabled' : ''}>${ic('plus')}</button></span>
    </div>`;
  }

  function renderSteps() {
    const ev = Object.entries(GD.EVENTS).map(([k, e]) => `<label class="evt"><input type="radio" name="event" value="${k}"${S().event === k ? ' checked' : ''}><span class="evt-in">${ic(e.ic)}<span>${e.t}</span></span></label>`).join('');
    const s1 = step(1, 'What are we celebrating?', '', `<div class="evt-grid" role="radiogroup" aria-labelledby="s1-h">${ev}</div>`);

    const s2 = step(2, 'When&rsquo;s the party?', 'Pick a date to plan around. Availability is confirmed on the booking page.', `
      <div class="date-row"><label class="sr" for="pdate">Event date</label><input class="date-in" id="pdate" type="date" min="${todayIso()}" value="${S().date || ''}" data-date>
      <button class="fchip" type="button" data-quick-date="${nextSat(0)}">This Saturday</button><button class="fchip" type="button" data-quick-date="${nextSat(1)}">Next Saturday</button></div>
      <p class="date-say" data-date-say aria-live="polite"></p>`);

    const s3 = step(3, 'How many guests?', 'Count everyone, kids and grown-ups.', `
      <div class="guests"><input type="range" min="5" max="200" step="5" value="${Math.min(200, Math.max(5, S().guests || 25))}" data-guests-range aria-label="Number of guests">
      <span class="qty big"><button type="button" data-g="-1" aria-label="Five fewer guests">${ic('minus')}</button><input type="number" inputmode="numeric" min="1" max="999" value="${S().guests || 25}" data-guests aria-label="Number of guests"><button type="button" data-g="1" aria-label="Five more guests">${ic('plus')}</button></span><span class="g-lbl">guests</span></div>`);

    const wetOpts = [['wet', 'Wet', 'Water slides and combos with water running. Best on hot days.', 'drop', 'turq'], ['dry', 'Dry', 'Bounce houses, slides without water, the obstacle course and games.', 'sun', 'sun'], ['either', 'Either works', 'Show me everything.', 'sparkle', 'pink']];
    const s4 = step(4, 'Wet or dry?', '', `<div class="wet-grid" role="radiogroup" aria-labelledby="s4-h">${wetOpts.map(([k, t, d, i, c]) => `<label class="wetc" style="--c:var(--${c})"><input type="radio" name="wet" value="${k}"${S().wet === k ? ' checked' : ''}><span class="wetc-in"><span class="wi">${ic(i)}</span><b>${t}</b><span>${d}</span></span></label>`).join('')}</div>`);

    const s5 = step(5, 'Pick your star rental', 'These match your choices so far. Pick one or more; prices are published rental prices.', `
      <div class="tabs" role="group" aria-label="Rental type" data-rtabs>${TABS.map(([k, t]) => `<button class="tab" type="button" data-rtab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('')}</div>
      <p class="match" data-match aria-live="polite"></p>
      <div class="picks" data-picks></div>`);

    const flav = K.P.filter(p => p.group === 'flavor');
    const seat = K.P.filter(p => p.group === 'seating');
    const s6 = step(6, 'Treats &amp; comfort', 'Sno cones, seating, a fan for hot days and power.', `
      <div class="sub-hd"><h3>Sno cones</h3></div>
      <div class="picks picks-sm">${pickTile(K.byId('73590'))}</div>
      <div class="flav" data-flav>${flav.map(p => qtyRow(p, { disabled: !GD.qty('73590') })).join('')}<p class="fine" data-flav-note style="margin:4px 0 0">${GD.qty('73590') ? 'Pick your flavors.' : 'Add the sno cone machine to choose flavors.'}</p></div>
      <div class="sub-hd"><h3>Tables &amp; chairs</h3><button class="btn sm cream" type="button" data-seat-all></button></div>
      <div class="flav">${seat.map(p => qtyRow(p)).join('')}</div>
      <div class="sub-hd"><h3>Cooling &amp; power</h3></div>
      <div class="picks picks-sm">${pickTile(K.byId('73861'))}${pickTile(K.byId('73864'))}</div>
      <p class="hint">${ic('flag')} <span><b>Party at a park?</b> Most parks don&rsquo;t have electricity, so add the generator. Otherwise you need an outlet within 50 feet.</span></p>`, true);

    const chars = K.P.filter(p => p.visit);
    const charCards = chars.map(v => {
      const c = K.P.find(p => p.costume && p.photo === v.id);
      return `<div class="charc" data-char="${v.id}">
        <img src="${GD.ASSET + v.photoSrc}" alt="${esc(v.name)} costume" loading="lazy">
        <div class="charc-txt"><b>${esc(v.name)}</b>
          <div class="seg" role="radiogroup" aria-label="${esc(v.name)} options">
            <label><input type="radio" name="ch-${v.id}" value="" data-char-mode="${v.id}"><span>None</span></label>
            <label><input type="radio" name="ch-${v.id}" value="${v.id}" data-char-mode="${v.id}"><span>Visit, 2 hrs <i>${money(v.price)}</i></span></label>
            ${c ? `<label><input type="radio" name="ch-${v.id}" value="${c.id}" data-char-mode="${v.id}"><span>Costume only <i>${money(c.price)}</i></span></label>` : ''}
          </div>
          ${c ? `<small>Costume only includes a $50 cleaning fee. ${esc(c.fit)}.</small>` : ''}
        </div></div>`;
    }).join('');
    const s7 = step(7, 'Add more fun', 'Games, a costumed character and music.', `
      <div class="sub-hd"><h3>Interactive games</h3></div>
      <div class="picks">${K.inCat('games').map(p => pickTile(p)).join('')}</div>
      <div class="sub-hd"><h3>Character visits</h3></div>
      <div class="chars">${charCards}</div>
      <div class="sub-hd"><h3>DJ</h3></div>
      <div class="picks picks-sm">${pickTile(K.byId('73865'))}</div>`, true);

    stepsEl.innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
    renderPicks();
  }

  function matches() {
    const s = S();
    let list = K.P.filter(p => INFL.includes(p.cat));
    if (s.wet === 'wet') list = list.filter(p => p.wet);
    if (tab !== 'all') list = list.filter(p => p.cat === tab);
    const fit = FIT[s.event] || [];
    return list.sort((a, b) => {
      const fa = fit.indexOf(a.id), fb = fit.indexOf(b.id);
      return (fa < 0 ? 99 : fa) - (fb < 0 ? 99 : fb) || a.price - b.price;
    });
  }
  function renderPicks() {
    const box = $('[data-picks]', stepsEl);
    if (!box) return;
    const list = matches();
    const s = S();
    const LIMIT = 9;
    const chosen = list.filter(p => GD.qty(p.id));
    const cut = !showAll && list.length > LIMIT + 2;
    const visible = cut ? list.slice(0, LIMIT).concat(chosen.filter(p => list.indexOf(p) >= LIMIT)) : list;
    box.innerHTML = list.length ? visible.map(p => pickTile(p, p.wet ? `<em class="wd">${ic('drop')} wet or dry</em>` : `<em class="wd">${ic('sun')} dry</em>`)).join('')
      + (cut ? `<div class="more"><button class="btn sm cream" type="button" data-more>Show all ${list.length} matches</button></div>` : '')
      : `<div class="empty" style="grid-column:1/-1;margin:0"><p style="margin:0">Nothing in this group runs wet. Try <b>Slides</b> or <b>Combos</b>, or switch step 4 to <b>Either works</b>.</p></div>`;
    const evName = s.event && GD.EVENTS[s.event] ? GD.EVENTS[s.event].t.toLowerCase() : '';
    $('[data-match]', stepsEl).textContent = `${list.length} ${list.length === 1 ? 'rental matches' : 'rentals match'}${s.wet === 'wet' ? ' a wet party' : s.wet === 'dry' ? ' a dry party' : ''}${evName ? `, best fits for a ${evName} first` : ''}.`;
    $$('[data-rtab]', stepsEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.rtab === tab));
  }

  function sync() {
    const s = S();
    // date
    const say = $('[data-date-say]', stepsEl);
    if (say) {
      if (s.date) {
        const [y, m, d] = s.date.split('-').map(Number);
        const days = Math.round((new Date(y, m - 1, d) - new Date(new Date().toDateString())) / 864e5);
        say.innerHTML = `${ic('calendar')} <b>${esc(GD.fmtDate(s.date))}</b>${days >= 0 ? `, ${days === 0 ? 'today' : days === 1 ? 'tomorrow' : `${days} days away`}` : ''}.${days >= 0 && days < 8 ? ' Inside 8 days, the deposit becomes a rain check if you cancel.' : ''}`;
      } else say.textContent = '';
    }
    const di = $('[data-date]', stepsEl); if (di && di.value !== (s.date || '')) di.value = s.date || '';
    // guests
    const gi = $('[data-guests]', stepsEl), gr = $('[data-guests-range]', stepsEl);
    if (gi && document.activeElement !== gi) gi.value = s.guests;
    if (gr) gr.value = Math.min(200, Math.max(5, s.guests));
    const seatBtn = $('[data-seat-all]', stepsEl);
    if (seatBtn) seatBtn.textContent = `Seat all ${s.guests} guests`;
    // qty inputs
    $$('[data-qin]', stepsEl).forEach(inp => { if (document.activeElement !== inp) inp.value = GD.qty(inp.dataset.qin); });
    const machine = !!GD.qty('73590');
    $$('[data-flav] .qrow', stepsEl).forEach(r => { r.classList.toggle('is-off', !machine); $$('button, input', r).forEach(x => { x.disabled = !machine; }); });
    const fn = $('[data-flav-note]', stepsEl); if (fn) fn.textContent = machine ? 'Pick your flavors.' : 'Add the sno cone machine to choose flavors.';
    // characters
    $$('[data-char]', stepsEl).forEach(card => {
      const v = card.dataset.char, c = K.P.find(p => p.costume && p.photo === v);
      const val = GD.qty(v) ? v : (c && GD.qty(c.id) ? c.id : '');
      $$('input', card).forEach(r => { r.checked = r.value === val; });
      card.classList.toggle('on', !!val);
    });
    // done marks
    const L = GD.lines();
    const done = { 1: !!s.event, 2: !!s.date, 3: !!s.gt, 4: !!s.wet, 5: L.some(l => INFL.includes(l.p.cat)), 6: L.some(l => l.p.cat === 'concessions'), 7: L.some(l => ['games', 'characters', 'dj'].includes(l.p.cat)) };
    Object.entries(done).forEach(([n, ok]) => { const el = $(`[data-done="${n}"]`, stepsEl); if (el) el.hidden = !ok; const st = $(`[data-step="${n}"]`, stepsEl); if (st) st.classList.toggle('is-done', ok); });
    renderSummary(done);
  }

  function group(title, L) {
    if (!L.length) return '';
    return `<h4 class="lg">${title}</h4><ul class="lines">${L.map(l => GD.lineHtml(l, { edit: true })).join('')}</ul>`;
  }
  function renderSummary(done) {
    const s = S(), L = GD.lines();
    const ev = s.event && GD.EVENTS[s.event];
    const need = [1, 2, 3, 4, 5].filter(n => !done[n]).length;
    const focusKey = document.activeElement && sumEl.contains(document.activeElement) ? (document.activeElement.dataset.q ? `[data-q="${document.activeElement.dataset.q}"][data-d="${document.activeElement.dataset.d}"]` : null) : null;
    const meta = [
      s.date ? `${ic('calendar')} ${esc(GD.fmtDate(s.date))}` : `${ic('calendar')} <a href="#step-2">Pick a date</a>`,
      `${ic('users')} ${s.gt ? s.guests + ' guests' : '<a href="#step-3">How many guests?</a>'}`,
      s.wet ? `${ic(s.wet === 'wet' ? 'drop' : s.wet === 'dry' ? 'sun' : 'sparkle')} ${s.wet === 'wet' ? 'Wet party' : s.wet === 'dry' ? 'Dry party' : 'Wet or dry'}` : `${ic('drop')} <a href="#step-4">Wet or dry?</a>`
    ];
    const infl = L.filter(l => INFL.includes(l.p.cat)), treats = L.filter(l => l.p.cat === 'concessions'), extras = L.filter(l => ['games', 'characters', 'dj'].includes(l.p.cat));
    sumEl.innerHTML = `<div class="ticket">
      <div class="ticket-hd"><h3 id="sum-h">${ev ? esc(ev.t) : 'Your party'}</h3><span class="small">${ev ? 'Your party ticket' : '<a href="#step-1">Pick an event type</a>'}</span></div>
      <div class="ticket-body">
        <ul class="meta">${meta.map(m => `<li>${m}</li>`).join('')}</ul>
        ${L.length ? group('Inflatables', infl) + group('Treats &amp; comfort', treats) + group('Extras', extras)
          : `<div class="emptyparty" style="padding:8px 0 4px">${A.dogSvg({ id: 'sumdog' })}<p style="margin:0">Your picks land here with a running total.</p></div>`}
        <div class="tot" style="margin-top:16px"><span>Estimated total</span><span class="big" data-total>${money(GD.total())}</span></div>
        <p class="fine" style="margin:6px 0 14px">Published prices, before sales tax. Delivery and setup included around Huntsville; farther out may add a travel fee. A $50 card deposit holds your date.</p>
        <p class="prog">${need ? `${5 - need} of 5 key steps done` : 'All set. Time to check your date.'}</p>
        <div class="sum-acts">
          <button class="btn purple block" type="button" data-handoff-open${L.length ? '' : ' disabled'}>${ic('calendar')} Check availability &amp; book</button>
          <div class="two-btn"><button class="btn sm cream" type="button" data-copy-party${L.length ? '' : ' disabled'}>${ic('copy')} Copy list</button><button class="btn sm cream" type="button" data-reset>${ic('trash')} Start over</button></div>
        </div>
      </div></div>`;
    if (focusKey) { const f = $(focusKey, sumEl); if (f) f.focus(); }
    if (bar) {
      bar.innerHTML = `<div><b>${L.length} ${L.length === 1 ? 'item' : 'items'}</b><span>${money(GD.total())} est.</span></div><button class="btn sm" type="button" data-open-party>View party</button>`;
      bar.classList.toggle('show', L.length > 0);
    }
  }

  // ---------- Events ----------
  stepsEl.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'event') { GD.set({ event: t.value }); renderPicks(); }
    else if (t.name === 'wet') { GD.set({ wet: t.value }); renderPicks(); }
    else if (t.matches('[data-date]')) {
      if (t.value && t.value < todayIso()) { GD.toast('Pick a date from today on'); t.value = S().date || ''; return; }
      GD.set({ date: t.value });
    } else if (t.matches('[data-guests]')) GD.set({ guests: Math.max(1, Math.min(999, Math.round(+t.value || 1))), gt: true });
    else if (t.matches('[data-qin]')) GD.setQty(t.dataset.qin, t.value);
    else if (t.matches('[data-char-mode]')) {
      const v = t.dataset.charMode, c = K.P.find(p => p.costume && p.photo === v);
      GD.setQty(v, 0); if (c) GD.setQty(c.id, 0);
      if (t.value) { GD.add(t.value); GD.flyTo(t.closest('.charc')); GD.toast(`${K.byId(t.value).name}${K.byId(t.value).visit ? ' visit' : ''} added`); }
    }
  });
  stepsEl.addEventListener('input', e => {
    if (e.target.matches('[data-guests-range]')) GD.set({ guests: +e.target.value, gt: true });
  });
  stepsEl.addEventListener('click', e => {
    const t = e.target;
    const rt = t.closest('[data-rtab]'); if (rt) { tab = rt.dataset.rtab; showAll = false; renderPicks(); return; }
    if (t.closest('[data-more]')) { showAll = true; renderPicks(); const nx = $$('[data-picks] .pick-btn', stepsEl)[9]; if (nx) nx.focus(); return; }
    const qd = t.closest('[data-quick-date]'); if (qd) { GD.set({ date: qd.dataset.quickDate }); return; }
    const g = t.closest('[data-g]'); if (g) { const n = Math.max(1, (S().guests || 25) + 5 * (+g.dataset.g)); GD.set({ guests: n, gt: true }); return; }
    if (t.closest('[data-seat-all]')) { GD.setQty('73568', S().guests); GD.toast(`${S().guests} chairs added`); return; }
    const pb = t.closest('.pick-btn');
    if (pb && !celebrated) setTimeout(() => {
      if (celebrated || !GD.qty(pb.dataset.add) || !INFL.includes(K.byId(pb.dataset.add).cat)) return;
      celebrated = true;
      const r = pb.getBoundingClientRect();
      GD.confetti(null, { x: r.left + r.width / 2, y: r.top + r.height / 3, n: 70, dur: 2200 });
    }, 0);
  });
  sumEl.addEventListener('click', e => {
    if (e.target.closest('[data-reset]')) {
      if (!GD.count() && !S().event && !S().date) return;
      GD.reset(); tab = 'all'; renderSteps(); sync(); GD.toast('Started a new party');
    }
  });
  sumEl.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#step-"]');
    if (a) { e.preventDefault(); const st = $(a.getAttribute('href')); st.scrollIntoView({ behavior: GD.reduce ? 'auto' : 'smooth', block: 'start' }); const f = $('input, button', st); if (f) setTimeout(() => f.focus({ preventScroll: true }), 350); }
  });

  GD.on(sync);
  renderSteps();
  sync();
})();
