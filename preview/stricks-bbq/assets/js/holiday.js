/* Strick's holiday order list: totals from the published holiday menu, pickup at least a week out, ordered by phone. */
(function () {
  const D = window.STRICKS, H = D.holiday, A = window.ART, SB = window.SB;
  const root = document.querySelector('[data-holiday]'); if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const KEY = 'stricks-holiday-v1';
  /* every orderable line, keyed by the ids the page was built with */
  const ITEMS = {};
  H.packages.forEach(p => { ITEMS[p.id] = { n: p.n, p: p.p }; });
  H.meats.forEach(m => { ITEMS[m.id] = { n: m.n, p: m.p }; });
  ITEMS['h-custom'] = { n: 'Custom smoking', p: H.custom.p, u: 'lb' };
  H.byPound.forEach(m => { ITEMS[m.id] = { n: m.n, p: m.p, u: m.u }; });
  H.sides.names.forEach(n => H.sides.sizes.forEach(s => { ITEMS[`h-side-${n.toLowerCase().replace(/[^a-z]+/g, '-')}-${s.id}`] = { n: `${n}, ${s.n.toLowerCase()}`, p: s.p }; }));
  H.extras.forEach(e => { ITEMS[e.id] = { n: e.n, p: e.p }; });
  H.sweets.forEach(e => { ITEMS[e.id] = { n: e.n, p: e.p }; });
  const blank = () => ({ q: {}, pick: {}, date: '', name: '', phone: '' });
  let S = Object.assign(blank(), (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const today = SB.now().key, earliest = SB.addDays(today, H.leadDays);

  let tkSeen = false;
  const lines = () => Object.keys(ITEMS).filter(id => S.q[id] > 0).map(id => { const it = ITEMS[id]; return { id, n: it.n + (S.pick[id] ? ` (${S.pick[id]})` : ''), q: S.q[id], each: it.p, u: it.u, t: S.q[id] * it.p }; });
  const total = () => lines().reduce((a, l) => a + l.t, 0);
  function dateMsg() {
    if (!S.date) return { t: `Pick a pickup date on or after ${SB.longDate(earliest)}.` };
    if (S.date < earliest) return { err: true, t: `Holiday orders need at least one week. The earliest pickup is ${SB.longDate(earliest)}.` };
    const cl = SB.closureFor(S.date), dow = SB.parseKey(S.date).dow;
    if (cl) return { err: true, t: `Strick’s is closed for the ${cl.label} that day. Pick another date.` };
    if (!SB.hoursFor(S.date)) return { err: true, t: 'Strick’s is closed Sundays and Mondays. Pick a Tuesday through Saturday.' };
    const h = SB.hoursFor(S.date); return { t: `Pickup ${SB.longDate(S.date)}. Strick’s is open ${SB.fmtH(h[0])} to ${SB.fmtH(h[1])} that day.` };
  }
  const text = () => {
    const L = ["HOLIDAY ORDER for Strick's BBQ & Catering", ''];
    L.push(`Pickup: ${S.date ? SB.longDate(S.date) + ', ' + S.date.slice(0, 4) : 'Not picked yet'}`);
    if (S.name) L.push(`Name: ${S.name}`); if (S.phone) L.push(`Phone: ${S.phone}`); L.push('');
    lines().forEach(l => L.push(`- ${l.q} x ${l.n}${l.u ? ' (per ' + l.u + ')' : ''} @ ${money(l.each)} = ${money(l.t)}`));
    L.push('', `Total from the holiday menu: ${money(total())} before tax`);
    return L.join('\n');
  };

  const tk = $('[data-h-ticket]'); tk.id = 'h-ticket';
  function paint() {
    const ls = lines(), m = dateMsg();
    tk.innerHTML = `<div class="tk">
      <div class="tk-top"><img src="../assets/img/logo-ink.png" width="465" height="477" alt=""><b>Holiday order</b><span>Call <span class="nw">${D.phone}</span> to place it</span></div>
      <label class="fld" style="margin-bottom:10px"><span>Pickup date</span><input class="inp" type="date" data-hdate min="${earliest}" value="${esc(S.date)}" style="border-color:var(--ink)"></label>
      <p class="msg${m.err ? ' msg--err' : ''}" data-hmsg>${esc(m.t)}</p>
      <div class="row2" style="margin-bottom:12px"><label class="fld"><span>Name</span><input class="inp" data-hname autocomplete="name" value="${esc(S.name)}" placeholder="Jordan Pine" style="border-color:var(--ink)"></label><label class="fld"><span>Phone</span><input class="inp" data-hphone type="tel" autocomplete="tel" value="${esc(S.phone)}" placeholder="601-555-0142" style="border-color:var(--ink)"></label></div>
      ${ls.length ? `<ul class="tk-lines">${ls.map(l => `<li class="tk-line"><b>${l.q} × ${esc(l.n)}</b><span>${money(l.t)}</span><small>${money(l.each)}${l.u ? ' / ' + esc(l.u) : ' each'}</small></li>`).join('')}</ul>` : '<p class="tk-empty">Add items with the + buttons.</p>'}
      <div class="tk-total"><b>Total</b><strong data-htotal>${money(total())}</strong></div>
      <p class="tk-fine">From Strick’s holiday menu prices, before tax. Holiday orders are placed by phone at least one week before pickup.</p>
      <div class="tk-actions">
        <a class="btn btn--red" href="tel:${D.tel}">${A.ui.phone}Call ${D.phone} to order</a>
        <div class="row"><button class="btn btn--line" type="button" data-hcopy>${A.ui.copy}Copy</button><button class="btn btn--line" type="button" data-hprint>${A.ui.print}Print</button></div>
        ${ls.length ? '<button type="button" data-hclear style="background:none;border:0;padding:8px 0;color:var(--ink-2);text-decoration:underline;cursor:pointer;font:400 1.1rem/1 var(--f-sign);letter-spacing:.06em;text-transform:uppercase">Clear the list</button>' : ''}
      </div></div>`;
    const bar = document.querySelector('[data-hbar]'); if (bar) { bar.querySelector('b').textContent = money(total()); const n = ls.reduce((a, l) => a + l.q, 0); bar.querySelector('span').textContent = `${n} item${n === 1 ? '' : 's'}`; bar.dataset.empty = n ? '0' : '1'; bar.dataset.hide = n && !tkSeen ? '0' : '1'; }
    save();
  }
  function syncRows() {
    $$('[data-qty]').forEach(w => { const id = w.dataset.qty; w.querySelector('input').value = S.q[id] || 0; const pk = $(`[data-pick-for="${id}"]`); if (pk) { pk.hidden = !(S.q[id] > 0); if (S.pick[id]) { const r = pk.querySelector(`input[value="${S.pick[id]}"]`); if (r) r.checked = true; } } });
  }
  const setQ = (id, v) => { S.q[id] = Math.max(0, Math.min(99, v)); const pk = $(`[data-pick-for="${id}"]`); if (pk) { pk.hidden = !(S.q[id] > 0); if (S.q[id] > 0 && !S.pick[id]) S.pick[id] = pk.querySelector('input:checked').value; if (!S.q[id]) delete S.pick[id]; } };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.d && b.closest('[data-qty]')) { const w = b.closest('[data-qty]'), id = w.dataset.qty; setQ(id, (S.q[id] || 0) + +b.dataset.d); w.querySelector('input').value = S.q[id]; paint(); }
    else if (b.matches('[data-hcopy]')) { const t = text(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Order list copied'), () => toast('Copy failed. Select the list text instead.')); }
    else if (b.matches('[data-hprint]')) window.print();
    else if (b.matches('[data-hclear]')) { S.q = {}; S.pick = {}; syncRows(); paint(); toast('List cleared'); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.closest('[data-qty]')) { const id = t.closest('[data-qty]').dataset.qty; setQ(id, parseInt(t.value, 10) || 0); t.value = S.q[id]; paint(); }
    else if (t.name && t.name.startsWith('pk-')) { S.pick[t.name.slice(3)] = t.value; paint(); }
    else if (t.matches('[data-hdate]')) { S.date = t.value; const m = dateMsg(), el = $('[data-hmsg]'); el.textContent = m.t; el.className = 'msg' + (m.err ? ' msg--err' : ''); save(); }
  });
  root.addEventListener('input', (e) => { const t = e.target; if (t.matches('[data-hname]')) { S.name = t.value; save(); } if (t.matches('[data-hphone]')) { S.phone = t.value; save(); } });
  /* phone: total bar */
  const bar = document.createElement('div'); bar.className = 'tk-bar'; bar.setAttribute('data-hbar', ''); bar.innerHTML = '<div class="tk-bar-sum"><b>$0.00</b><span>0 items</span></div><a class="btn btn--sm" href="#h-ticket">View order</a>';
  document.body.appendChild(bar); document.body.classList.add('has-tkbar');
  /* the bar steps aside while the order ticket itself is on screen, and stays away until something is added */
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { tkSeen = es[0].isIntersecting; bar.dataset.hide = bar.dataset.empty === '0' && !tkSeen ? '0' : '1'; }).observe(tk);
  syncRows(); paint();
})();
