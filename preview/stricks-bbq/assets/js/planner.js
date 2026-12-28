/* Strick's catering planner. Builds a catering request ticket from the published catering menu.
   Only multiplies published prices; formal menus are "starting at" because that is how Strick's prices them. */
(function () {
  const D = window.STRICKS, C = D.catering, A = window.ART, SB = window.SB;
  const root = document.querySelector('[data-planner]'); if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const KEY = 'stricks-planner-v1';
  const STEPS = ['Event', 'Menu', 'Meats', 'Sides', 'Extras', 'Ticket'];
  const blank = () => ({ step: 0, type: '', guests: 25, date: '', time: '', style: '', meats: [], smeat: 'pork', boxSide: '', sides: [], pudding: false, dessertAsk: false, extras: {}, name: '', phone: '', email: '', notes: '' });
  let S = Object.assign(blank(), (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  /* handoff from the homepage starter or a formal link */
  const qs = new URLSearchParams(location.search);
  if (qs.has('type') || qs.has('guests') || qs.has('date') || qs.has('style')) {
    if (C.eventTypes.some(e => e.id === qs.get('type'))) S.type = qs.get('type');
    const g = parseInt(qs.get('guests'), 10); if (g > 0) S.guests = Math.min(5000, g);
    if (/^\d{4}-\d{2}-\d{2}$/.test(qs.get('date') || '')) S.date = qs.get('date');
    if (C.styles.some(s => s.id === qs.get('style'))) { S.style = qs.get('style'); }
    S.step = S.style ? 1 : (S.type ? 1 : 0);
    history.replaceState(null, '', location.pathname + location.hash);
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const style = () => C.styles.find(s => s.id === S.style);
  const evType = () => C.eventTypes.find(e => e.id === S.type);
  const today = SB.now().key;

  /* ---------- the math ---------- */
  function calc() {
    const st = style(), lines = [], notes = [];
    let total = 0, complete = true, starting = false;
    if (!st) { complete = false; return { lines, total, complete, starting, notes, per: 0 }; }
    const g = S.guests;
    if (st.kind === 'buffet') {
      const meats = S.meats.map(id => C.meats.find(m => m.id === id)).filter(Boolean);
      const n = meats.length;
      if (!n) complete = false;
      const base = n ? st.tiers[n] : 0, up = meats.reduce((a, m) => a + m.up, 0), per = base + up;
      const sides = S.sides.length === 2 ? S.sides : null; if (!sides) complete = false;
      if (n) { lines.push({ n: `BBQ catering package, ${n} meat${n > 1 ? 's' : ''} & 2 sides`, q: g, each: per, t: g * per, sub: `${meats.map(m => m.n + (m.up ? ` (+$${m.up})` : '')).join(', ')}${sides ? '. Sides: ' + sides.join(' and ') : '. Choose 2 sides'}. $${base} a person${up ? ` + $${up} upcharge` : ''}. Includes ${st.includes.toLowerCase()}` }); total += g * per; }
    } else if (st.kind === 'boxed' || st.kind === 'taco') {
      const m = C.sandwichMeats.find(x => x.id === S.smeat) || C.sandwichMeats[0];
      const per = st.base + m.up;
      if (st.kind === 'boxed' && !S.boxSide) complete = false;
      const sub = st.kind === 'boxed' ? `${m.n} sandwich and ${S.boxSide ? S.boxSide.toLowerCase() : 'a side (choose one)'}. Includes ${st.includes.toLowerCase()}` : `${m.n}. ${st.blurb} Includes ${st.includes.toLowerCase()}`;
      lines.push({ n: st.kind === 'boxed' ? `Boxed lunches` : 'BBQ taco bar', q: g, each: per, t: g * per, sub: sub + (m.up ? ` Brisket +$${m.up}.` : '') });
      total += g * per;
    } else {
      starting = true;
      lines.push({ n: `${st.n.replace('Formal: ', 'Formal catering, ')}`, q: g, each: st.base, t: g * st.base, sub: st.fixed.join(', ') + '. Starting price per person.' });
      total += g * st.base;
    }
    if (st.kind !== 'formal' && S.pudding) { lines.push({ n: 'Banana pudding for everyone', q: g, each: C.pudding, t: g * C.pudding }); total += g * C.pudding; }
    if (st.kind === 'formal' && S.dessertAsk) lines.push({ n: 'Desserts', sub: 'Ask Strick’s about dessert options and pricing.', ask: true });
    for (const x of C.extras) {
      const e = S.extras[x.id]; if (!e || !e.q) continue;
      lines.push({ n: x.n + (e.pick ? ` (${e.pick})` : ''), q: e.q, each: x.p, t: e.q * x.p, unit: x.u }); total += e.q * x.p;
    }
    if (g < st.min) { complete = false; notes.push(`${st.short} needs at least ${st.min} ${st.kind === 'boxed' ? 'boxes' : 'guests'}.`); }
    return { lines, total, complete, starting, notes, per: g ? total / g : 0 };
  }
  function dateNotes() {
    if (!S.date) return [];
    const out = [], p = SB.parseKey(S.date), cl = SB.closureFor(S.date);
    if (S.date <= today) out.push({ err: true, t: 'Pick a date after today.' });
    else {
      const diff = Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(...today.split('-').map((v, i) => i === 1 ? v - 1 : +v))) / 864e5);
      if (diff <= 3) out.push({ t: 'That’s coming up fast. Call Strick’s soon to check availability, since catering needs plenty of notice.' });
      if (cl) out.push({ t: `Strick’s is closed for the ${cl.label} on that date. Call to ask about catering.` });
      else if (p.dow === 0 || p.dow === 1) out.push({ t: 'The restaurant is closed Sundays and Mondays. Ask about catering on this date when you call.' });
    }
    return out;
  }

  /* ---------- request text (copy, email) ---------- */
  function requestText() {
    const st = style(), r = calc(), ev = evType();
    const L = ["CATERING REQUEST for Strick's BBQ & Catering", ''];
    L.push(`Event: ${ev ? ev.n : 'Not chosen yet'}`);
    L.push(`Date: ${S.date ? SB.longDate(S.date) + ', ' + S.date.slice(0, 4) : 'Not chosen yet'}${S.time ? ', serving around ' + S.time : ''}`);
    L.push(`Guests: ${S.guests}`, '');
    L.push(`Menu: ${st ? st.n : 'Not chosen yet'}`);
    r.lines.forEach(l => { L.push(`- ${l.n}${l.ask ? '' : `: ${l.q} x ${money(l.each)}${l.unit ? ' / ' + l.unit : ''} = ${money(l.t)}`}`); if (l.sub) L.push(`  ${l.sub}`); });
    L.push('', `${r.starting ? 'Starting estimate' : 'Estimate'}: ${money(r.total)} before tax (from the published catering menu)`);
    if (S.name || S.phone || S.email) { L.push(''); if (S.name) L.push(`Name: ${S.name}`); if (S.phone) L.push(`Phone: ${S.phone}`); if (S.email) L.push(`Email: ${S.email}`); }
    if (S.notes) L.push('', `Notes: ${S.notes}`);
    return L.join('\n');
  }

  /* ---------- rendering ---------- */
  const choice = (type, name, value, checked, title, sub, extra = '') => `<label class="choice"><input type="${type}" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}${extra}><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span></label>`;
  const stepper = (id, val, label, min = 0, max = 99) => `<div class="stepper stepper--sm" data-x="${id}"><button type="button" data-d="-1" aria-label="One less ${esc(label)}">−</button><input type="number" min="${min}" max="${max}" value="${val}" inputmode="numeric" aria-label="How many: ${esc(label)}"><button type="button" data-d="1" aria-label="One more ${esc(label)}">+</button></div>`;
  function stepBody() {
    const st = style(), ev = evType(), g = S.guests;
    switch (S.step) {
      case 0: return `<h3 class="step-h"><b>1</b>Your event</h3><p class="step-p">What are you celebrating, how many are coming, and when?</p>
        <fieldset style="border:0;margin:0;padding:0"><legend class="grp-h">Event type</legend><div class="choice-grid">${C.eventTypes.map(e => choice('radio', 'type', e.id, S.type === e.id, esc(e.n))).join('')}</div></fieldset>
        <div class="row2">
          <div class="fld"><span id="lbl-guests">Guests</span><div class="stepper" data-guests><button type="button" data-d="-5" aria-label="5 fewer guests">−</button><input type="number" min="1" max="5000" value="${g}" inputmode="numeric" aria-labelledby="lbl-guests" name="guests"><button type="button" data-d="5" aria-label="5 more guests">+</button></div><small class="small" style="color:var(--ink-2)">Packages start at 10. Formal menus start at 50.</small></div>
          <div class="fld"><label class="fld"><span>Preferred date</span><input class="inp" type="date" name="date" min="${SB.addDays(today, 1)}" value="${esc(S.date)}"></label>
          <label class="fld" style="margin-top:12px"><span>Serving time (optional)</span><select class="inp" name="time"><option value="">Not sure yet</option>${['10 am', '11 am', '11:30 am', '12 pm', '1 pm', '2 pm', '3 pm', '4 pm', '5 pm', '5:30 pm', '6 pm', '6:30 pm', '7 pm', '8 pm'].map(t => `<option${S.time === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
        </div>
        <div data-date-msg>${dateNotes().map(n => `<p class="msg${n.err ? ' msg--err' : ''}">${esc(n.t)}</p>`).join('')}</div>`;
      case 1: return `<h3 class="step-h"><b>2</b>Choose a menu</h3><p class="step-p">${ev && ev.suggest.length ? `Marked picks suit a ${esc(ev.n.toLowerCase())}.` : 'Every option comes from Strick’s catering menu.'} You have ${g} guest${g === 1 ? '' : 's'}.</p>
        <div class="choice-grid style-grid">${C.styles.map(s => { const low = g < s.min; return choice('radio', 'style', s.id, S.style === s.id, esc(s.n), `${esc(s.price)}. ${esc(s.blurb || s.fixed.join(', '))}${low ? `<br><span class="up">Needs ${s.min}+ ${s.kind === 'boxed' ? 'boxes' : 'guests'}</span>` : ''}${ev && ev.suggest.includes(s.id) ? '</small><small class="sugg">Good fit' : ''}`); }).join('')}</div>
        ${g < 10 ? `<p class="msg">Catering starts at 10 guests. For a smaller group, a <a class="textlink" href="../menu/#family">family meal</a> feeds 5 or 10.</p>` : ''}`;
      case 2:
        if (!st) return need();
        if (st.kind === 'buffet') { const n = S.meats.length; return `<h3 class="step-h"><b>3</b>Pick your meats</h3><p class="step-p">Choose 1, 2 or 3. The package price follows the count: $14, $16 or $18 a person. Ribs add $1 and sliced brisket adds $2 a person.</p>
          <div class="choice-grid">${C.meats.map(m => choice('checkbox', 'meat', m.id, S.meats.includes(m.id), esc(m.n), m.up ? `<span class="up">+$${m.up} a person</span>` : 'No upcharge', !S.meats.includes(m.id) && n >= 3 ? ' disabled' : '')).join('')}</div>
          <p class="msg" data-live>${n ? `${n} meat${n > 1 ? 's' : ''}: $${st.tiers[n]} a person${S.meats.reduce((a, id) => a + C.meats.find(m => m.id === id).up, 0) ? ` + $${S.meats.reduce((a, id) => a + C.meats.find(m => m.id === id).up, 0)} upcharge` : ''}.` : 'Pick at least one meat.'}</p>`; }
        if (st.kind === 'boxed' || st.kind === 'taco') return `<h3 class="step-h"><b>3</b>Pick the meat</h3><p class="step-p">${st.kind === 'boxed' ? 'Every box gets a BBQ sandwich.' : 'The taco bar is built on one meat.'}</p>
          <div class="choice-grid">${C.sandwichMeats.map(m => choice('radio', 'smeat', m.id, S.smeat === m.id, esc(m.n), m.up ? `<span class="up">+$${m.up} a person</span>` : 'Included')).join('')}</div>`;
        return `<h3 class="step-h"><b>3</b>The menu</h3><p class="step-p">${esc(st.n.replace('Formal: ', ''))} is a set menu. Packages may be altered, so add any changes in the notes on the last step.</p><ul class="fixed-menu">${st.fixed.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`;
      case 3:
        if (!st) return need();
        if (st.kind === 'buffet') return `<h3 class="step-h"><b>4</b>Pick 2 sides</h3><p class="step-p">Both sides come with the package.</p>
          <div class="choice-grid">${C.sides.map(s => choice('checkbox', 'side', s, S.sides.includes(s), esc(s), '', !S.sides.includes(s) && S.sides.length >= 2 ? ' disabled' : '')).join('')}</div>
          <p class="msg" data-live>${S.sides.length === 2 ? 'Two sides picked.' : `Pick ${2 - S.sides.length} more.`}</p>`;
        if (st.kind === 'boxed') return `<h3 class="step-h"><b>4</b>Pick the side</h3><p class="step-p">One side goes in each box. Want a mix? Say so in the notes.</p><div class="choice-grid">${C.sides.map(s => choice('radio', 'boxside', s, S.boxSide === s, esc(s))).join('')}</div>`;
        if (st.kind === 'taco') return `<h3 class="step-h"><b>4</b>Sides</h3><p class="step-p">Chips and queso come with the taco bar, along with Mexican corn, cheese, lettuce, chipotle sauce and sour cream. Add sides by the quart or pan on the next step.</p>`;
        return `<h3 class="step-h"><b>4</b>Sides</h3><p class="step-p">The sides are part of the ${esc(st.short.toLowerCase())} menu: ${esc(st.fixed.slice(1).join(', ').toLowerCase())}.</p>`;
      case 4: {
        if (!st) return need();
        const groups = [...new Set(C.extras.map(x => x.g))];
        return `<h3 class="step-h"><b>5</b>Anything else?</h3><p class="step-p">Add dessert, extra meat, sides, tea or bread at Strick’s catering prices.</p>
          ${st.kind !== 'formal' ? `<label class="toggle"><input type="checkbox" name="pudding"${S.pudding ? ' checked' : ''}><span><b>Banana pudding for everyone</b><small>$2.50 a person, ${money(C.pudding * g)} for ${g} guests.</small></span></label>`
            : `<label class="toggle"><input type="checkbox" name="dessertAsk"${S.dessertAsk ? ' checked' : ''}><span><b>Ask about desserts</b><small>Desserts are available with formal menus. Strick’s will price them when you call.</small></span></label>`}
          ${groups.map(gname => `<p class="grp-h">${esc(gname)}</p><div class="extra-list">${C.extras.filter(x => x.g === gname).map(x => { const e = S.extras[x.id] || { q: 0 }; const picks = x.pick ? C.picks[x.pick] : null; return `<div class="extra"><div class="extra-n"><b>${esc(x.n)}</b><small>${money(x.p)} / ${esc(x.u)}${x.d ? '. ' + esc(x.d) : ''}</small></div>${stepper(x.id, e.q, x.n)}${picks ? `<div class="extra-pick"${e.q ? '' : ' hidden'} data-pick="${x.id}">${picks.map((p, i) => `<label><input type="radio" name="pick-${x.id}" value="${esc(p)}"${(e.pick || picks[0]) === p ? ' checked' : ''}><span>${esc(p)}</span></label>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`).join('')}
          <p class="small" style="color:var(--ink-2)">Planning by the pound: ⅓ lb a person for small appetites, ½ lb for hungry, ¾ lb for starving.</p>`;
      }
      case 5: return `<h3 class="step-h"><b>6</b>Your ticket</h3><p class="step-p">Add your details so Strick’s knows who’s calling. Catering orders are placed by phone at ${D.phone}, and questions can go to ${D.email}.</p>
        <div class="row2"><label class="fld"><span>Name</span><input class="inp" name="name" autocomplete="name" value="${esc(S.name)}" placeholder="Jordan Pine"></label><label class="fld"><span>Phone</span><input class="inp" name="phone" type="tel" autocomplete="tel" value="${esc(S.phone)}" placeholder="601-555-0142"></label></div>
        <div class="row2"><label class="fld"><span>Email</span><input class="inp" name="email" type="email" autocomplete="email" value="${esc(S.email)}" placeholder="jordan@example.com"></label><span></span></div>
        <label class="fld" style="margin-bottom:18px"><span>Notes for Strick’s</span><textarea class="inp" name="notes" placeholder="Location, setup, allergies, a mix of sides, changes to a formal menu…">${esc(S.notes)}</textarea></label>`;
    }
  }
  const need = () => `<p class="msg msg--err">Choose a menu first.</p><button class="btn btn--sm" type="button" data-go="1">Choose a menu</button>`;
  function canLeave(step) {
    const st = style();
    if (step === 0) { if (!S.type) return 'Pick the kind of event.'; if (!(S.guests >= 1)) return 'Enter how many guests.'; if (S.date && S.date <= today) return 'Pick a date after today.'; return ''; }
    if (step === 1) { if (!st) return 'Choose a menu.'; if (S.guests < st.min) return `${st.short} needs at least ${st.min} ${st.kind === 'boxed' ? 'boxes' : 'guests'}. Go back to change the headcount, or pick another menu.`; return ''; }
    if (step === 2 && st && st.kind === 'buffet' && !S.meats.length) return 'Pick at least one meat.';
    if (step === 3 && st && st.kind === 'buffet' && S.sides.length !== 2) return 'Pick 2 sides.';
    if (step === 3 && st && st.kind === 'boxed' && !S.boxSide) return 'Pick a side for the boxes.';
    return '';
  }
  const reached = () => { let i = 0; while (i < 5 && !canLeave(i)) i++; return i; };

  function ticketHTML(full) {
    const r = calc(), st = style(), ev = evType();
    return `<div class="tk">
      <div class="tk-top"><img src="../assets/img/logo-ink.png" width="465" height="477" alt=""><b>Catering request</b><span>Strick’s BBQ & Catering, <span class="nw">${D.phone}</span></span></div>
      ${r.starting ? '<span class="tk-stamp">Starting at</span>' : ''}
      <dl class="tk-meta"><dt>Event</dt><dd>${ev ? esc(ev.n) : '–'}</dd><dt>Date</dt><dd>${S.date ? esc(SB.longDate(S.date)) : 'Not picked'}${S.time ? ', ' + esc(S.time) : ''}</dd><dt>Guests</dt><dd>${S.guests}</dd><dt>Menu</dt><dd>${st ? esc(st.short) : '–'}</dd></dl>
      ${r.lines.length ? `<ul class="tk-lines">${r.lines.map(l => `<li class="tk-line"><b>${esc(l.n)}</b><span>${l.ask ? 'Ask' : money(l.t)}</span>${!l.ask ? `<small>${l.q} × ${money(l.each)}${l.unit ? ' / ' + esc(l.unit) : ''}${l.sub ? '. ' + esc(l.sub) : ''}</small>` : `<small>${esc(l.sub)}</small>`}</li>`).join('')}</ul>` : `<p class="tk-empty">Your menu shows up here as you build it.</p>`}
      ${r.notes.map(n => `<p class="msg msg--err" style="margin:12px 0 0">${esc(n)}</p>`).join('')}
      <div class="tk-total"><b>${r.starting ? 'Starting estimate' : 'Estimate'}</b><strong data-total>${money(r.total)}</strong></div>
      ${r.total && S.guests ? `<p class="tk-pp">About ${money(r.per)} a guest</p>` : ''}
      <p class="tk-fine">From Strick’s published catering prices, before tax.${r.starting ? ' Formal menus list a starting price per person, so your final price may be higher.' : ''} Strick’s confirms the final total, and any other charges, when you call to place the order.</p>
      ${full ? `<div class="tk-actions">
        <a class="btn btn--red" href="tel:${D.tel}">${A.ui.phone}Call ${D.phone} to order</a>
        <a class="btn" data-email href="${mailto()}">${A.ui.mail}Email this request</a>
        <div class="row"><button class="btn btn--line" type="button" data-copy>${A.ui.copy}Copy</button><button class="btn btn--line" type="button" data-print>${A.ui.print}Print</button></div>
        <button class="back" type="button" data-reset style="background:none;border:0;padding:8px 0;color:var(--ink-2);text-decoration:underline;cursor:pointer;font:400 1.1rem/1 var(--f-sign);letter-spacing:.06em;text-transform:uppercase">Start a new plan</button>
      </div>` : ''}
    </div>`;
  }
  const mailto = () => { const ev = evType(); return `mailto:${D.email}?subject=${encodeURIComponent(`Catering request: ${ev ? ev.n : 'event'}${S.date ? ', ' + SB.longDate(S.date) : ''}, ${S.guests} guests`)}&body=${encodeURIComponent(requestText())}`; };

  root.innerHTML = `<div class="planner">
    <div>
      <ol class="steps-nav" aria-label="Planner steps">${STEPS.map((s, i) => `<li><button type="button" data-step="${i}"><b>${i + 1}</b>${s}</button></li>`).join('')}</ol>
      <form class="step" novalidate data-form></form>
    </div>
    <aside class="tk-wrap" aria-label="Your catering ticket" data-ticket></aside>
  </div>
  <p class="sr" aria-live="polite" data-sr-total></p>
  <div class="tk-bar" data-bar><div class="tk-bar-sum"><b data-bar-total>$0.00</b><span data-bar-sub>Estimate so far</span></div><a class="btn btn--sm" href="#tk-anchor" data-bar-go>View ticket</a></div>`;
  document.body.classList.add('has-tkbar');
  const form = $('[data-form]'), tkBox = $('[data-ticket]');
  tkBox.id = 'tk-anchor';

  /* phone bar: only while the planner form is on screen and the ticket itself is not */
  let inPlanner = false, tkOn = false;
  const syncBar = () => { $('[data-bar]').dataset.hide = S.step === 5 || !inPlanner || tkOn ? '1' : '0'; };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { inPlanner = es[0].isIntersecting; syncBar(); }).observe(form);
    new IntersectionObserver(es => { tkOn = es[0].isIntersecting; syncBar(); }, { threshold: .25 }).observe(tkBox);
  } else inPlanner = true;
  function paintTicket() {
    tkBox.innerHTML = ticketHTML(S.step === 5);
    const r = calc();
    $('[data-bar-total]').textContent = money(r.total);
    const srT = `${r.starting ? 'Starting estimate' : 'Estimate'} ${money(r.total)}`; if ($('[data-sr-total]').textContent !== srT) $('[data-sr-total]').textContent = srT;
    $('[data-bar-sub]').textContent = r.starting ? 'Starting estimate' : (r.complete ? 'Estimate' : 'Estimate so far');
    syncBar();
    const reach = reached();
    $$('.steps-nav button').forEach((b, i) => { b.setAttribute('aria-current', i === S.step ? 'step' : 'false'); b.disabled = i > reach && i !== S.step; b.classList.toggle('done', i < S.step); });
  }
  function render(focus) {
    form.innerHTML = stepBody() + `<p class="msg msg--err" data-err role="alert"></p><div class="step-foot">${S.step > 0 ? '<button class="back" type="button" data-back>Back</button>' : '<span></span>'}${S.step < 5 ? `<button class="btn" type="submit">${S.step === 4 ? 'See my ticket' : 'Next'}</button>` : ''}</div>`;
    paintTicket(); save();
    if (focus) { const h = $('.step-h', form); h.tabIndex = -1; h.focus({ preventScroll: true }); const top = root.getBoundingClientRect().top + scrollY - 130; if (scrollY > top) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  const go = (i) => { S.step = Math.max(0, Math.min(5, i)); render(true); };

  form.addEventListener('submit', (e) => { e.preventDefault(); const err = canLeave(S.step); if (err) { $('[data-err]', form).textContent = err; return; } go(S.step + 1); });
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.matches('[data-back]')) go(S.step - 1);
    else if (t.matches('[data-step]')) go(+t.dataset.step);
    else if (t.matches('[data-go]')) go(+t.dataset.go);
    else if (t.closest('[data-guests]') && t.dataset.d) { S.guests = Math.max(1, Math.min(5000, (S.guests || 0) + +t.dataset.d)); $('[data-guests] input').value = S.guests; paintTicket(); save(); }
    else if (t.closest('[data-x]') && t.dataset.d) { const id = t.closest('[data-x]').dataset.x; const e2 = S.extras[id] || { q: 0 }; e2.q = Math.max(0, Math.min(99, e2.q + +t.dataset.d)); S.extras[id] = e2; t.parentNode.querySelector('input').value = e2.q; syncPick(id); paintTicket(); save(); }
    else if (t.matches('[data-copy]')) { const txt = requestText(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Request copied'), () => { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Request copied'); } catch (x) { toast('Copy failed. Select the ticket text instead.'); } ta.remove(); }); }
    else if (t.matches('[data-print]')) window.print();
    else if (t.matches('[data-reset]')) { S = blank(); render(true); toast('Started a new plan'); }
    else if (t.matches('[data-bar-go]')) { e.preventDefault(); tkBox.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  function syncPick(id) { const p = $(`[data-pick="${id}"]`); if (p) { p.hidden = !(S.extras[id] && S.extras[id].q); if (S.extras[id] && !S.extras[id].pick) { const c = p.querySelector('input:checked'); if (c) S.extras[id].pick = c.value; } } }
  root.addEventListener('change', (e) => {
    const t = e.target, n = t.name;
    if (n === 'type') { S.type = t.value; }
    else if (n === 'guests') { S.guests = Math.max(1, Math.min(5000, parseInt(t.value, 10) || 1)); t.value = S.guests; }
    else if (n === 'date') { S.date = t.value; $('[data-date-msg]').innerHTML = dateNotes().map(x => `<p class="msg${x.err ? ' msg--err' : ''}">${esc(x.t)}</p>`).join(''); }
    else if (n === 'time') S.time = t.value;
    else if (n === 'style') { S.style = t.value; }
    else if (n === 'meat') {
      S.meats = $$('input[name=meat]:checked', form).map(x => x.value).slice(0, 3);
      $$('input[name=meat]', form).forEach(i => { i.disabled = !i.checked && S.meats.length >= 3; });
      const st = style(), k = S.meats.length, up = S.meats.reduce((a, id) => a + C.meats.find(m => m.id === id).up, 0);
      $('[data-live]', form).textContent = k ? `${k} meat${k > 1 ? 's' : ''}: $${st.tiers[k]} a person${up ? ` + $${up} upcharge` : ''}.` : 'Pick at least one meat.';
    }
    else if (n === 'side') {
      S.sides = $$('input[name=side]:checked', form).map(x => x.value).slice(0, 2);
      $$('input[name=side]', form).forEach(i => { i.disabled = !i.checked && S.sides.length >= 2; });
      $('[data-live]', form).textContent = S.sides.length === 2 ? 'Two sides picked.' : `Pick ${2 - S.sides.length} more.`;
    }
    else if (n === 'smeat') S.smeat = t.value;
    else if (n === 'boxside') S.boxSide = t.value;
    else if (n === 'pudding') S.pudding = t.checked;
    else if (n === 'dessertAsk') S.dessertAsk = t.checked;
    else if (n && n.startsWith('pick-')) { const id = n.slice(5); S.extras[id] = S.extras[id] || { q: 0 }; S.extras[id].pick = t.value; }
    else if (t.closest('[data-x]')) { const id = t.closest('[data-x]').dataset.x; const e2 = S.extras[id] || { q: 0 }; e2.q = Math.max(0, Math.min(99, parseInt(t.value, 10) || 0)); t.value = e2.q; S.extras[id] = e2; syncPick(id); }
    else return;
    const er = $('[data-err]', form); if (er) er.textContent = '';
    paintTicket(); save();
  });
  root.addEventListener('input', (e) => { const t = e.target; if (['name', 'phone', 'email', 'notes'].includes(t.name)) { S[t.name] = t.value; save(); const em = $('[data-email]'); if (em) em.href = mailto(); } });
  render(false);
})();
