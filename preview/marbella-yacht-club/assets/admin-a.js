/* Management dashboard, operations half: Overview, Slips, Rentals, Calendar, Vessels.
   Uses the shell helpers in admin-shell.js and the shared demonstration state in store.js. */
(function () {
  const A = MYCAdmin, { esc, fmt, day } = MYC;
  const S = () => MYC.get();
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('myc-adm-' + k); localStorage.setItem('myc-adm-' + k, v); } catch (e) {} return null; };
  const opt = (v, label, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(label)}</option>`;
  const sel = (name, list, cur, attrs) => `<select name="${name}" ${attrs || ''}>${list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return opt(v, l, String(v) === String(cur == null ? '' : cur)); }).join('')}</select>`;
  const inp = (name, val, attrs) => `<input name="${name}" value="${esc(val == null ? '' : val)}" ${attrs || ''}>`;
  const field = (label, inner, cls, hint) => `<label class="field${cls ? ' ' + cls : ''}"><span>${label}${hint ? ` <small>${hint}</small>` : ''}</span>${inner}</label>`;
  const num = (name, val, max) => inp(name, val, `type="number" inputmode="decimal" min="0" max="${max || 200}" step="0.1"`);
  const range = (a, b) => (a && b ? `${fmt(a, 'md')} to ${fmt(b, 'md')}` : (a ? `From ${fmt(a, 'md')}` : ''));
  const slipOf = id => S().slips.find(x => x.id === id), vesselOf = id => S().vessels.find(x => x.id === id), ownerOf = id => S().owners.find(x => x.id === id);
  const dockName = id => (S().docks.find(d => d.id === id) || {}).name || '';
  const slipKey = s => s.dock + String(parseInt(s.id.replace(/^\D+/, ''), 10) || 0).padStart(3, '0');
  const TYPES = { console: 'Center console', cruiser: 'Cruiser', sport: 'Sportfish', sail: 'Sailboat' };
  const STAGE_TONE = { new: 'info', review: 'info', awaiting: 'warn', approved: 'good', agreement: 'warn', confirmed: 'good', completed: 'mute', declined: 'bad' };
  const REG_TONE = { Current: 'good', Pending: 'warn', Expired: 'bad' }, INS_TONE = { 'On file': 'good', 'Expires soon': 'warn', Missing: 'bad' };
  const seg = (name, list, cur) => `<div class="seg" role="group" aria-label="View">${list.map(([k, l]) => `<button type="button" data-${name}="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
  const mapSlips = () => S().slips.map(s => { const v = s.vesselId && vesselOf(s.vesselId); return { id: s.id, dock: s.dock, label: s.label, len: s.len, beam: s.beam, status: s.status, end: !!s.end, hull: v ? v.type : null, hullLen: v ? v.len : null }; });
  const mapDocks = () => S().docks.map(d => ({ id: d.id, name: d.name, slips: d.slips.slice() }));
  const legend = () => { const n = {}; S().slips.forEach(s => (n[s.status] = (n[s.status] || 0) + 1)); return Object.keys(MYC.STATUS).map(k => `<span><i class="sw sw-${k}"></i>${MYC.STATUS[k]} <b class="num">${n[k] || 0}</b></span>`).join(''); };

  // Shell workaround: each dialog's 'close' listener in admin-shell.js removes whichever dialog is current, so the late
  // close event of a dialog that was just replaced (A.close() then A.drawer/A.modal) tears down the new one. Stop the
  // stale event before it reaches that listener. Proper fix belongs in admin-shell.js open(): compare against the dialog it created.
  let liveDlg = null;
  ['drawer', 'modal'].forEach(k => {
    const orig = A[k];
    A[k] = o => { const d = orig(o); liveDlg = d; d.addEventListener('close', e => { if (liveDlg !== d) e.stopImmediatePropagation(); else liveDlg = null; }, true); return d; };
  });

  // ---- deep links: #/section/id opens a record once; closing it puts the hash back to #/section ----
  let opened = null;
  window.addEventListener('hashchange', () => { opened = null; });
  function deep(section, id, fn) { const k = section + '/' + id; if (opened === k) return; opened = k; fn(id); }
  function track(dlg, section, id) {
    if (!dlg) return;
    const k = section + '/' + id; opened = k;
    if (location.hash !== '#/' + k) history.replaceState(null, '', '#/' + k);
    dlg.addEventListener('close', () => { if (opened === k) opened = null; if (location.hash === '#/' + k) history.replaceState(null, '', '#/' + section); });
  }

  function setStatus(id, st) {
    let from = '';
    MYC.set(s => {
      const x = s.slips.find(v => v.id === id); if (!x || x.status === st) return;
      from = MYC.STATUS[x.status]; x.status = st;
      if (st === 'available') { x.resFrom = null; x.resTo = null; }
      MYC.log(`Slip ${x.label} changed from ${from} to ${MYC.STATUS[st]}`, 'slip');
    });
    if (from) MYC.toast(`Slip ${id} is now ${MYC.STATUS[st]}`);
  }
  const statusButtons = cur => `<div class="sl-status" role="group" aria-label="Status">${Object.keys(MYC.STATUS).map(k => `<button type="button" data-st="${k}" aria-pressed="${cur === k}"><i class="sw sw-${k}"></i>${MYC.STATUS[k]}</button>`).join('')}</div>`;

  /* ============================== OVERVIEW ============================== */
  function calSource(item) {
    const s = S(), r = item.ref;
    if (s.events.some(e => e.id === r)) return { ev: r };
    if (s.inquiries.some(q => q.id === r)) return { href: '#/rentals/' + r };
    if (s.vessels.some(v => v.id === r)) return { href: '#/vessels/' + r };
    if (s.maintenance.some(m => m.id === r)) return { href: '#/maintenance/' + r };
    if (s.slips.some(x => x.id === r)) return { href: '#/slips/' + r };
    return {};
  }
  function quickStatus() {
    const s = S();
    A.modal({
      title: "Change a slip's status", sub: 'Choose a slip, then tap its new status. The public map updates straight away.',
      body: `${field('Slip', `<select name="slip">${s.docks.map(d => `<optgroup label="${esc(d.name)}">${d.slips.map(id => { const x = slipOf(id); return x ? opt(id, `${x.label}, ${MYC.STATUS[x.status]}`) : ''; }).join('')}</optgroup>`).join('')}</select>`)}<div id="qs-btns"></div>`,
      onMount(d) {
        const pick = d.querySelector('[name=slip]'), box = d.querySelector('#qs-btns');
        const draw = () => { const x = slipOf(pick.value); box.innerHTML = x ? statusButtons(x.status) : ''; };
        pick.addEventListener('change', draw); draw();
        box.addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (!b) return; const id = pick.value; setStatus(id, b.dataset.st); A.close(); });
      },
    });
  }
  A.register('overview', {
    title: 'Overview', mobile: true, icon: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
    render(root) {
      root = root.appendChild(document.createElement('div'));
      const s = S(), t = day(0), t14 = day(14), cal = MYC.calendar();
      const n = st => s.slips.filter(x => x.status === st).length;
      const arr = cal.filter(e => e.type === 'arrival' && e.date >= t && e.date <= t14), dep = cal.filter(e => e.type === 'departure' && e.date >= t && e.date <= t14);
      const pend = s.inquiries.filter(q => ['new', 'review', 'awaiting'].includes(q.stage)), fresh = pend.filter(q => q.stage === 'new').length;
      const openM = s.maintenance.filter(m => m.status !== 'Completed'), urgent = openM.filter(m => m.priority === 'Urgent' || m.priority === 'High').length;
      const anns = s.announcements.map(a => ({ a, st: MYC.annState(a) })).filter(x => x.st === 'Live' || x.st === 'Scheduled');
      const live = anns.filter(x => x.st === 'Live').length;
      const meets = s.events.filter(e => e.type === 'meeting' && e.date >= t).sort((a, b) => (a.date < b.date ? -1 : 1));
      const moves = cal.filter(e => (e.type === 'arrival' || e.type === 'departure') && e.date >= t).slice(0, 6);
      root.innerHTML = A.head('Overview', `${esc(fmt(t, 'long'))}. A sample marina of ${s.slips.length} demonstration slips.`) + `
        <div class="stats">
          <a class="stat" href="#/slips"><span>Demonstration slips</span><b>${s.slips.length}</b><small>${s.docks.length} docks</small></a>
          <a class="stat" href="#/slips" data-slf="available"><span>Available</span><b>${n('available')}</b><small>Open to inquiries</small></a>
          <a class="stat" href="#/slips" data-slf="occupied"><span>Occupied</span><b>${n('occupied')}</b><small>Plus ${n('owner')} in owner use</small></a>
          <a class="stat" href="#/rentals"><span>Pending inquiries</span><b>${pend.length}</b><small>${fresh} new</small></a>
          <a class="stat" href="#/calendar"><span>Arrivals, 14 days</span><b>${arr.length}</b><small>${arr[0] ? 'First on ' + esc(fmt(arr[0].date, 'md')) : 'None scheduled'}</small></a>
          <a class="stat" href="#/calendar"><span>Departures, 14 days</span><b>${dep.length}</b><small>${dep[0] ? 'First on ' + esc(fmt(dep[0].date, 'md')) : 'None scheduled'}</small></a>
          <a class="stat" href="#/maintenance"><span>Open maintenance</span><b>${openM.length}</b><small>${urgent} high or urgent</small></a>
        </div>
        <div class="cols-main">
          <div class="stack">
            <section class="panel"><div class="panel-h"><h2>Marina today</h2><a href="#/slips">Manage slips</a></div>
              <div class="panel-b"><div class="ov-map" id="ov-map"></div><p class="ov-legend">${legend()}</p></div></section>
            <section class="panel"><div class="panel-h"><h2>Next arrivals and departures</h2><a href="#/calendar">Open the calendar</a></div>
              ${moves.length ? `<div class="list-rows">${moves.map(m => `<a href="${calSource(m).href || '#/calendar'}"><span class="when">${esc(fmt(m.date, 'md'))}</span><span class="what">${esc(m.title)}<small>${m.slip ? 'Slip ' + esc(m.slip) : 'No slip assigned'}</small></span>${A.tone(m.type === 'arrival' ? 'Arrival' : 'Departure', m.type === 'arrival' ? 'good' : 'info')}</a>`).join('')}</div>` : '<div class="empty"><b>No arrivals or departures ahead.</b>Confirmed rentals appear here with their dates.</div>'}</section>
            <section class="panel"><div class="panel-h"><h2>Recent activity</h2></div><div class="panel-b">
              ${s.activity.length ? `<ul class="tl">${s.activity.slice(0, 8).map(a => `<li><time>${esc(fmt(a.date, 'time'))}</time><span>${esc(a.text)}</span></li>`).join('')}</ul>` : '<div class="empty">Changes you make will be listed here.</div>'}</div></section>
          </div>
          <div class="stack">
            <section class="panel"><div class="panel-h"><h2>Quick actions</h2></div><div class="panel-b ov-quick">
              <button type="button" class="btn btn-primary" id="ov-qs">Change a slip's status</button>
              <a class="btn" href="#/rentals/new">Add an inquiry</a>
              <a class="btn" href="#/maintenance/new">Log a maintenance request</a>
              <a class="btn" href="#/announcements/new">Publish an announcement</a>
              <a class="btn btn-quiet" href="marina.html" target="_blank" rel="noopener">Open the public slip map</a></div></section>
            <section class="panel"><div class="panel-h"><h2>Announcements <span class="ov-count">${live} live</span></h2><a href="#/announcements">Manage</a></div>
              ${anns.length ? `<div class="list-rows">${anns.map(({ a, st }) => `<a href="#/announcements/${esc(a.id)}"><span class="what">${esc(a.title)}<small>${a.audience === 'public' ? 'Public' : 'Owners only'}${a.expires ? ', until ' + esc(fmt(a.expires, 'md')) : ''}</small></span>${A.tone(st, st === 'Live' ? 'good' : 'warn')}</a>`).join('')}</div>` : '<div class="empty"><b>Nothing is published.</b>Post a marina update or a weather notice.</div>'}</section>
            <section class="panel"><div class="panel-h"><h2>Upcoming meetings</h2><a href="#/calendar">Calendar</a></div>
              ${meets.length ? `<div class="list-rows">${meets.map(e => `<a href="#/calendar"><span class="when">${esc(fmt(e.date, 'md'))}</span><span class="what">${esc(e.title)}<small>${esc(e.time || 'Time to be set')}</small></span></a>`).join('')}</div>` : '<div class="empty">No meetings are on the calendar.</div>'}</section>
          </div>
        </div>`;
      MYCMap.mount($('#ov-map', root), { mode: 'admin', mini: true, getSlips: mapSlips, getDocks: mapDocks, onSelect: id => A.go('slips/' + id) });
      $('#ov-qs', root).onclick = quickStatus;
      root.addEventListener('click', e => { const a = e.target.closest('[data-slf]'); if (a) { slUI.status = a.dataset.slf; slUI.view = 'table'; slUI.q = ''; slUI.dock = ''; } });
    },
  });

  /* ============================== SLIPS ============================== */
  const slUI = { view: pref('slview') === 'table' ? 'table' : 'map', q: '', status: '', dock: '', sort: { key: 'id', dir: 1 } };
  function pubSummary(p) { const on = [p.dims && 'Size', p.utilities && 'Utilities', p.rate && 'Rate', p.notes && 'Notes'].filter(Boolean); return on.length ? on.join(', ') : 'Status only'; }
  function slipPreview(v) {
    const bits = [`Slip ${v.label}`, MYC.STATUS[v.status]];
    if (v.pub_dims) bits.push(`up to ${v.len || 0} ft long, ${v.beam || 0} ft beam, ${v.draft || 0} ft draft`); else bits.push('size on inquiry');
    if (v.pub_utilities) bits.push(`${v.power}${v.water ? ', water at the slip' : ''}`);
    bits.push(v.pub_rate && v.rate ? `$${Number(v.rate).toLocaleString()} per month` : 'rate on inquiry');
    if (v.pub_notes && v.notes) bits.push(`note: "${v.notes}"`);
    return bits.join('; ') + '.';
  }
  function openSlip(id) {
    const x = slipOf(id); if (!x) { MYC.toast('That slip is no longer in the list'); return; }
    const s = S(), own = x.ownerId && ownerOf(x.ownerId), p = x.pub || {};
    const free = s.vessels.filter(v => !v.slipId || v.slipId === x.id);
    let status = x.status;
    const d = A.drawer({
      title: `Slip ${x.label}`, sub: `${esc(dockName(x.dock))}${x.end ? ', end tie' : ''}. ${own ? `Owner on file: ${esc(own.name)} (sample).` : 'No owner on file.'}`,
      body: `
        <h3>Status</h3>${statusButtons(x.status)}
        <p class="sl-hint">Tap a status to change it now. The public slip map updates straight away.</p>
        <h3>Vessel fit</h3>
        <div class="fgrid fgrid-3">${field('Maximum length', num('len', x.len), '', 'feet')}${field('Beam limit', num('beam', x.beam, 60), '', 'feet')}${field('Draft', num('draft', x.draft, 20), '', 'feet')}</div>
        <h3>Utilities and rental</h3>
        <div class="fgrid">${field('Shore power', sel('power', ['30 amp', '50 amp', '30 / 50 amp', 'None'], x.power))}${field('Seasonal availability', sel('seasonal', ['Year round', 'Spring and summer', 'Fall and winter', 'By arrangement'], x.seasonal || 'Year round'))}
          <label class="switch full"><span>Water at the slip</span><input type="checkbox" name="water"${x.water ? ' checked' : ''}></label>
          <div class="full sl-rent"><span>Rental options</span>${[['rent_long', 'Long term'], ['rent_short', 'Short term'], ['rent_trans', 'Transient']].map(([k, l]) => `<label class="check"><input type="checkbox" name="${k}"${(x.rental || []).includes(l) ? ' checked' : ''}>${l}</label>`).join('')}</div>
          ${field('Monthly rate', inp('rate', x.rate, 'type="number" inputmode="numeric" min="0" step="5"'), '', 'dollars')}
          <p class="note-demo sl-ratenote">Sample rate for this demonstration. Not a Marbella Yacht Club price.</p></div>
        <h3>Occupancy</h3>
        <div class="fgrid">${field('Assigned vessel', sel('vesselId', [['', 'No vessel assigned']].concat(free.map(v => [v.id, `${v.name}, ${v.len} ft`])), x.vesselId || ''), 'full')}
          ${field('Reserved from', inp('resFrom', x.resFrom, 'type="date"'))}${field('Reserved to', inp('resTo', x.resTo, 'type="date"'))}</div>
        <h3>Notes</h3>
        ${field('Public note', `<textarea name="notes">${esc(x.notes || '')}</textarea>`, '', 'shown on the map when switched on below')}
        ${field('Internal note', `<textarea name="internal">${esc(x.internal || '')}</textarea>`, '', 'staff only')}
        <h3>Shown on the public map</h3>
        <div>${[['pub_dims', 'Vessel size limits', p.dims], ['pub_utilities', 'Shore power and water', p.utilities], ['pub_rate', 'Monthly rate', p.rate], ['pub_notes', 'Public note', p.notes]].map(([k, l, on]) => `<label class="switch"><span>${l}</span><input type="checkbox" name="${k}"${on ? ' checked' : ''}></label>`).join('')}</div>
        <p class="sl-preview" id="sl-preview" aria-live="polite"></p>
        <p class="note-demo">Owner names, vessel names and internal notes never appear on the public map.</p>`,
      foot: `<button type="button" class="btn btn-danger spacer" data-act="remove">Remove slip</button><button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save">Save slip</button>`,
      onMount(dlg) {
        const prev = () => { const v = A.values(dlg); v.label = x.label; v.status = status; $('#sl-preview', dlg).textContent = 'The public sees: ' + slipPreview(v); };
        dlg.addEventListener('input', prev); dlg.addEventListener('change', prev); prev();
        dlg.addEventListener('click', async e => {
          const sb = e.target.closest('[data-st]');
          if (sb) { status = sb.dataset.st; $$('[data-st]', dlg).forEach(b => b.setAttribute('aria-pressed', b === sb)); setStatus(x.id, status); prev(); return; }
          const act = (e.target.closest('[data-act]') || {}).dataset; if (!act) return;
          if (act.act === 'cancel') return A.close();
          if (act.act === 'remove') {
            if (!(await A.confirm(`Remove slip ${x.label} from the marina? It disappears from the public map.`, 'Remove slip'))) return;
            MYC.set(st => {
              st.slips = st.slips.filter(v => v.id !== x.id);
              st.docks.forEach(k => { k.slips = k.slips.filter(v => v !== x.id); });
              st.vessels.forEach(v => { if (v.slipId === x.id) v.slipId = null; });
              st.owners.forEach(o => { o.slips = (o.slips || []).filter(v => v !== x.id); });
              st.inquiries.forEach(q => { if (q.slipId === x.id) q.slipId = null; if (q.assigned === x.id) q.assigned = null; });
              MYC.log(`Slip ${x.label} removed`, 'slip');
            });
            MYC.toast(`Slip ${x.label} removed`); return A.close();
          }
          if (act.act === 'save') {
            const v = A.values(dlg);
            if (!v.len || !v.beam) { MYC.toast('Enter a maximum length and a beam limit'); return; }
            if (v.resFrom && v.resTo && v.resTo < v.resFrom) { MYC.toast('The reservation ends before it starts'); return; }
            MYC.set(st => {
              const k = st.slips.find(q => q.id === x.id); if (!k) return;
              Object.assign(k, { len: v.len, beam: v.beam, draft: v.draft || 0, power: v.power, seasonal: v.seasonal, water: v.water, rate: v.rate || 0, resFrom: v.resFrom || null, resTo: v.resTo || null, notes: v.notes, internal: v.internal,
                rental: [v.rent_long && 'Long term', v.rent_short && 'Short term', v.rent_trans && 'Transient'].filter(Boolean), pub: { dims: v.pub_dims, utilities: v.pub_utilities, rate: v.pub_rate, notes: v.pub_notes } });
              const nv = v.vesselId || null;
              if (nv !== (k.vesselId || null)) {
                st.vessels.forEach(q => { if (q.slipId === k.id) q.slipId = null; });
                const ves = nv && st.vessels.find(q => q.id === nv);
                if (ves) { st.slips.forEach(q => { if (q.vesselId === nv) q.vesselId = null; }); ves.slipId = k.id; }
                k.vesselId = ves ? nv : null;
              }
              MYC.log(`Slip ${k.label} updated`, 'slip');
            });
            MYC.toast(`Slip ${x.label} saved`); A.close();
          }
        });
      },
    });
    track(d, 'slips', id);
  }
  function addSlip() {
    const s = S();
    const d = A.modal({
      title: 'Add a slip', sub: 'The pier on the map grows to make room for it.',
      body: `<div class="fgrid">${field('Dock', sel('dock', s.docks.map(k => [k.id, k.name]), slUI.dock || s.docks[0].id))}${field('Status', sel('status', Object.entries(MYC.STATUS), 'available'))}
        ${field('Maximum length', num('len', 30), '', 'feet')}${field('Beam limit', num('beam', 12, 60), '', 'feet')}${field('Draft', num('draft', 3.5, 20), '', 'feet')}${field('Shore power', sel('power', ['30 amp', '50 amp', '30 / 50 amp', 'None'], '30 amp'))}</div>
        <p class="note-demo">Sample dimensions for this demonstration.</p>`,
      foot: `<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="add">Add slip</button>`,
      onMount(dlg) {
        dlg.addEventListener('click', e => {
          const act = (e.target.closest('[data-act]') || {}).dataset; if (!act) return;
          if (act.act === 'cancel') return A.close();
          const v = A.values(dlg); if (!v.len || !v.beam) { MYC.toast('Enter a maximum length and a beam limit'); return; }
          let id = '';
          MYC.set(st => {
            const k = st.docks.find(q => q.id === v.dock); if (!k) return;
            let n = 1 + Math.max(0, ...st.slips.filter(q => q.dock === k.id).map(q => parseInt(q.id.replace(/^\D+/, ''), 10) || 0));
            while (st.slips.some(q => q.id === k.id + n)) n++;
            id = k.id + n;
            st.slips.push({ id, dock: k.id, label: id, len: v.len, beam: v.beam, draft: v.draft || 0, power: v.power, water: true, status: v.status, rate: Math.round(v.len * 21 / 5) * 5, rental: ['Long term', 'Short term'], pub: { dims: true, utilities: true, rate: false, notes: true }, notes: '', internal: '', vesselId: null, ownerId: null, resFrom: null, resTo: null, seasonal: 'Year round' });
            const end = k.slips.findIndex(q => (st.slips.find(z => z.id === q) || {}).end);
            end < 0 ? k.slips.push(id) : k.slips.splice(end, 0, id);
            MYC.log(`Slip ${id} added to ${k.name}`, 'slip');
          });
          if (id) { MYC.toast(`Slip ${id} added`); A.close(); }
        });
      },
    });
    track(d, 'slips', 'new');
  }
  A.register('slips', {
    title: 'Slips', mobile: true, icon: '<path d="M3 5h18M7 5v14M12 5v14M17 5v14M7 10h3M7 15h3M14 10h3M14 15h3"/>',
    render(root, params) {
      root = root.appendChild(document.createElement('div'));
      const s = S();
      root.innerHTML = A.head('Slips', `${s.slips.length} demonstration slips on ${s.docks.length} docks. Changes here show on the public slip map straight away.`, '<button type="button" class="btn btn-primary" id="sl-add">Add a slip</button>') + `
        <div class="toolbar">${seg('view', [['map', 'Map'], ['table', 'Table']], slUI.view)}
          <input class="inp grow" id="sl-q" type="search" placeholder="Search slip, vessel or owner" aria-label="Search slips" value="${esc(slUI.q)}">
          <select class="inp" id="sl-st" aria-label="Status">${opt('', 'All statuses', !slUI.status)}${Object.entries(MYC.STATUS).map(([k, l]) => opt(k, l, slUI.status === k)).join('')}</select>
          <select class="inp" id="sl-dk" aria-label="Dock">${opt('', 'All docks', !slUI.dock)}${s.docks.map(k => opt(k.id, k.name, slUI.dock === k.id)).join('')}</select></div>
        <div id="sl-body"></div>`;
      const body = $('#sl-body', root);
      const hay = x => { const v = x.vesselId && vesselOf(x.vesselId), o = x.ownerId && ownerOf(x.ownerId); return [x.label, dockName(x.dock), MYC.STATUS[x.status], v && v.name, o && o.name].filter(Boolean).join(' ').toLowerCase(); };
      const pass = x => (!slUI.status || x.status === slUI.status) && (!slUI.dock || x.dock === slUI.dock) && (!slUI.q || hay(x).includes(slUI.q.toLowerCase()));
      function draw() {
        const st = S(), rows = st.slips.filter(pass), any = slUI.status || slUI.dock || slUI.q;
        if (slUI.view === 'map') {
          body.innerHTML = `<div class="sl-map" id="sl-map"></div><p class="sl-legend">${legend()}</p><p class="sl-tip">${any ? `${rows.length} of ${st.slips.length} slips match. ` : ''}Tap a slip to change its status or edit it. Vessel outlines show the vessel on file for each slip.</p>`;
          const ids = new Set(rows.map(x => x.id));
          const m = MYCMap.mount($('#sl-map', body), { mode: 'admin', getSlips: mapSlips, getDocks: mapDocks, onSelect: openSlip });
          if (any) m.setFilter(x => ids.has(x.id));
        } else {
          body.innerHTML = '<div class="panel" id="sl-tbl"></div><p class="note-demo sl-ratenote">Rates and dimensions are sample figures for this demonstration.</p>';
          A.table($('#sl-tbl', body), {
            rows, sort: slUI.sort, onRow: x => openSlip(x.id), empty: '<b>No slips match.</b>Clear the search or a filter to see more.',
            cols: [
              { key: 'id', label: 'Slip', get: slipKey, render: x => `<b>${esc(x.label)}</b>${x.end ? '<span class="sub">End tie</span>' : ''}` },
              { key: 'dock', label: 'Dock', get: x => dockName(x.dock) },
              { key: 'len', label: 'Max length', num: true, render: x => `${x.len} ft` }, { key: 'beam', label: 'Beam', num: true, render: x => `${x.beam} ft` }, { key: 'draft', label: 'Draft', num: true, render: x => `${x.draft} ft` },
              { key: 'power', label: 'Power' }, { key: 'status', label: 'Status', get: x => MYC.STATUS[x.status], render: x => A.chip(x.status) },
              { key: 'occ', label: 'Occupant', get: x => (x.vesselId && vesselOf(x.vesselId) || {}).name || '', render: x => { const v = x.vesselId && vesselOf(x.vesselId), o = x.ownerId && ownerOf(x.ownerId); return (v ? esc(v.name) : '<span class="sub">None</span>') + (o ? `<span class="sub">${esc(o.name)}</span>` : ''); } },
              { key: 'rate', label: 'Monthly rate', num: true, render: x => (x.rate ? '$' + x.rate.toLocaleString() : '') },
              { key: 'pub', label: 'On the public map', get: x => pubSummary(x.pub || {}), render: x => `<span class="sub">${esc(pubSummary(x.pub || {}))}</span>` },
            ],
          });
        }
      }
      root.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) { slUI.view = b.dataset.view; pref('slview', slUI.view); $$('[data-view]', root).forEach(n => n.setAttribute('aria-pressed', n === b)); draw(); } });
      $('#sl-q', root).addEventListener('input', e => { slUI.q = e.target.value.trim(); draw(); });
      $('#sl-st', root).addEventListener('change', e => { slUI.status = e.target.value; draw(); });
      $('#sl-dk', root).addEventListener('change', e => { slUI.dock = e.target.value; draw(); });
      $('#sl-add', root).onclick = addSlip;
      draw();
      if (params[0]) deep('slips', params[0], id => (id === 'new' ? addSlip() : openSlip(id)));
    },
  });

  /* ============================== RENTALS ============================== */
  const rnUI = { view: pref('rnview') === 'table' ? 'table' : 'board', q: '', stage: '', sort: { key: 'created', dir: -1 } };
  // Slip effects when an inquiry changes stage. Only ever touches the slip assigned to the inquiry.
  function stageEffects(st, q) {
    const k = q.assigned && st.slips.find(x => x.id === q.assigned); if (!k) return '';
    if (q.stage === 'confirmed') { k.status = 'reserved'; k.resFrom = q.from; k.resTo = q.to; q.arrive = q.arrive || q.from; q.depart = q.depart || q.to; return ` Slip ${k.label} is now Reserved.`; }
    if (q.stage === 'declined' || q.stage === 'completed') {
      const mine = k.status === 'pending' || (k.status === 'reserved' && (k.resFrom === q.from || k.resFrom === q.arrive));
      if (mine) { k.status = 'available'; k.resFrom = null; k.resTo = null; return ` Slip ${k.label} is Available again.`; }
    }
    return '';
  }
  function moveStage(id, stage) {
    let msg = '';
    MYC.set(st => {
      const q = st.inquiries.find(x => x.id === id); if (!q || q.stage === stage) return;
      q.stage = stage; if (stage === 'declined' || stage === 'completed') q.followUp = null;
      const fx = stageEffects(st, q); msg = `${q.name} moved to ${MYC.stageName(stage)}.${fx}`;
      MYC.log(`${q.name}: inquiry moved to ${MYC.stageName(stage)}.${fx}`, 'inquiry');
    });
    if (msg) MYC.toast(msg);
  }
  function fitLine(v) {
    const k = v.assigned && slipOf(v.assigned); if (!k) return 'No slip assigned yet.';
    const over = [v.len > k.len && `length by ${Math.round((v.len - k.len) * 10) / 10} ft`, v.beam > k.beam && `beam by ${Math.round((v.beam - k.beam) * 10) / 10} ft`, v.draft > k.draft && `draft by ${Math.round((v.draft - k.draft) * 10) / 10} ft`].filter(Boolean);
    return `Slip ${k.label} is recorded for ${k.len} ft long, ${k.beam} ft beam, ${k.draft} ft draft, and is ${MYC.STATUS[k.status].toLowerCase()}. ` + (over.length ? `This vessel is over on ${over.join(' and ')}.` : 'This vessel is within those figures.');
  }
  function openInquiry(id) {
    const isNew = id === 'new', s = S();
    const q = isNew ? { id: '', name: '', email: '', phone: '', make: '', type: 'cruiser', len: '', beam: '', draft: '', from: day(7), to: day(14), duration: 'Weekly', needs: '', slipId: '', assigned: '', stage: 'new', followUp: day(1), agreement: 'Not sent', arrive: '', depart: '', notes: '', source: 'Staff entry' } : s.inquiries.find(x => x.id === id);
    if (!q) { MYC.toast('That inquiry is no longer in the list'); return; }
    const slipOpts = [['', 'None']].concat(s.slips.slice().sort((a, b) => (slipKey(a) < slipKey(b) ? -1 : 1)).map(x => [x.id, `${x.label}, ${x.len} ft, ${MYC.STATUS[x.status]}`]));
    const d = A.drawer({
      title: isNew ? 'Add an inquiry' : q.name, sub: isNew ? 'For a call or a walk-in. Sample details only.' : `Received ${esc(fmt(q.created, 'time'))}. Source: ${esc(q.source || 'Website')}.`,
      body: `
        <p class="note-demo">An inquiry is a request. Nothing here is a binding reservation and no payment is taken in this concept.</p>
        <h3>Status</h3>
        <div class="fgrid">${field('Stage', sel('stage', MYC.STAGES, q.stage))}${field('Follow up on', inp('followUp', q.followUp, 'type="date"'))}
          ${field('Assigned slip', sel('assigned', slipOpts, q.assigned || ''))}${field('Rental agreement', sel('agreement', ['Not sent', 'Sent', 'Signed'], q.agreement))}
          <p class="rn-fit full" id="rn-fit" aria-live="polite"></p></div>
        <h3>Contact</h3>
        <div class="fgrid">${field('Name', inp('name', q.name, 'autocomplete="off"'), 'full')}${field('Email', inp('email', q.email, 'type="email" autocomplete="off"'))}${field('Phone', inp('phone', q.phone, 'type="tel" autocomplete="off"'))}</div>
        <h3>Vessel</h3>
        <div class="fgrid">${field('Make and model', inp('make', q.make), 'full')}${field('Type', sel('type', Object.entries(TYPES), q.type))}${field('Length overall', num('len', q.len), '', 'feet')}${field('Beam', num('beam', q.beam, 60), '', 'feet')}${field('Draft', num('draft', q.draft, 20), '', 'feet')}</div>
        <h3>Requested stay</h3>
        <div class="fgrid">${field('Requested arrival', inp('from', q.from, 'type="date"'))}${field('Requested departure', inp('to', q.to, 'type="date"'))}${field('Rental term', sel('duration', ['Transient', 'Weekly', 'Monthly', 'Seasonal', 'Annual'], q.duration))}${field('Preferred slip', sel('slipId', slipOpts, q.slipId || ''))}
          ${field('Additional requirements', `<textarea name="needs">${esc(q.needs || '')}</textarea>`, 'full')}</div>
        <h3>Arrival and departure</h3>
        <div class="fgrid">${field('Arrival', inp('arrive', q.arrive, 'type="date"'), '', 'once agreed')}${field('Departure', inp('depart', q.depart, 'type="date"'), '', 'once agreed')}</div>
        <h3>Internal notes</h3>
        ${field('Notes', `<textarea name="notes">${esc(q.notes || '')}</textarea>`, '', 'staff only')}`,
      foot: `${isNew ? '' : '<button type="button" class="btn btn-danger spacer" data-act="remove">Remove inquiry</button>'}<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save">${isNew ? 'Add inquiry' : 'Save inquiry'}</button>`,
      onMount(dlg) {
        const fit = () => { $('#rn-fit', dlg).textContent = fitLine(A.values(dlg)); };
        dlg.addEventListener('input', fit); dlg.addEventListener('change', fit); fit();
        dlg.addEventListener('click', async e => {
          const act = (e.target.closest('[data-act]') || {}).dataset; if (!act) return;
          if (act.act === 'cancel') return A.close();
          if (act.act === 'remove') {
            if (!(await A.confirm(`Remove the inquiry from ${q.name}?`, 'Remove inquiry'))) return;
            MYC.set(st => { st.inquiries = st.inquiries.filter(x => x.id !== q.id); const k = q.assigned && st.slips.find(x => x.id === q.assigned); if (k && k.status === 'pending') k.status = 'available'; MYC.log(`Inquiry from ${q.name} removed`, 'inquiry'); });
            MYC.toast('Inquiry removed'); return A.close();
          }
          const v = A.values(dlg);
          if (!v.name || !v.make) { MYC.toast('Enter a name and the vessel make and model'); return; }
          if (v.from && v.to && v.to < v.from) { MYC.toast('The departure date is before the arrival date'); return; }
          let fx = '';
          MYC.set(st => {
            let k = isNew ? null : st.inquiries.find(x => x.id === q.id);
            const before = k ? { stage: k.stage, assigned: k.assigned } : { stage: null, assigned: null };
            if (!k) { k = { id: MYC.uid('q'), created: new Date().toISOString(), source: 'Staff entry' }; st.inquiries.unshift(k); }
            Object.assign(k, { name: v.name, email: v.email, phone: v.phone, make: v.make, type: v.type, len: v.len || 0, beam: v.beam || 0, draft: v.draft || 0, from: v.from, to: v.to, duration: v.duration, needs: v.needs, slipId: v.slipId || null, assigned: v.assigned || null, stage: v.stage, followUp: v.followUp || null, agreement: v.agreement, arrive: v.arrive || null, depart: v.depart || null, notes: v.notes });
            if (before.assigned !== k.assigned) {
              const old = before.assigned && st.slips.find(x => x.id === before.assigned);
              if (old && old.status === 'pending' && !st.inquiries.some(x => x !== k && (x.assigned === old.id || x.slipId === old.id) && !['completed', 'declined'].includes(x.stage))) old.status = 'available';
              const nw = k.assigned && st.slips.find(x => x.id === k.assigned);
              if (nw && nw.status === 'available' && !['completed', 'declined'].includes(k.stage)) { nw.status = 'pending'; fx = ` Slip ${nw.label} now shows Pending inquiry.`; }
            }
            if (before.stage !== k.stage || before.assigned !== k.assigned) fx = stageEffects(st, k) || fx;
            MYC.log(isNew ? `Inquiry added for ${k.name}` : `Inquiry from ${k.name} updated${before.stage !== k.stage ? ': ' + MYC.stageName(k.stage) : ''}`, 'inquiry');
          });
          MYC.toast((isNew ? 'Inquiry added.' : 'Inquiry saved.') + fx); A.close();
        });
      },
    });
    track(d, 'rentals', id);
  }
  A.register('rentals', {
    title: 'Rentals', mobile: true, badge: () => S().inquiries.filter(q => q.stage === 'new').length,
    icon: '<path d="M4 13l2.5-8h11L20 13v6H4zM4 13h5a3 3 0 006 0h5"/>',
    render(root, params) {
      root = root.appendChild(document.createElement('div'));
      const s = S(), open = s.inquiries.filter(q => !['completed', 'declined'].includes(q.stage)).length;
      root.innerHTML = A.head('Rentals', `${open} open ${open === 1 ? 'inquiry' : 'inquiries'}. Inquiries sent from the public site arrive here as New inquiry. None of them is a binding reservation.`, '<button type="button" class="btn btn-primary" id="rn-add">Add an inquiry</button>') + `
        <div class="toolbar">${seg('view', [['board', 'Pipeline'], ['table', 'Table']], rnUI.view)}
          <input class="inp grow" id="rn-q" type="search" placeholder="Search name, vessel or slip" aria-label="Search inquiries" value="${esc(rnUI.q)}">
          <select class="inp" id="rn-st" aria-label="Stage">${opt('', 'All stages', !rnUI.stage)}${MYC.STAGES.map(([k, l]) => opt(k, l, rnUI.stage === k)).join('')}</select></div>
        <div id="rn-body"></div>`;
      const body = $('#rn-body', root), t = day(0);
      const pass = q => (!rnUI.stage || q.stage === rnUI.stage) && (!rnUI.q || [q.name, q.make, q.assigned, q.slipId, q.email].filter(Boolean).join(' ').toLowerCase().includes(rnUI.q.toLowerCase()));
      const slipTag = q => (q.assigned ? `<span class="tag">Slip ${esc(q.assigned)}</span>` : (q.slipId ? `<span class="tag">Prefers ${esc(q.slipId)}</span>` : '<span class="tag">No slip yet</span>'));
      function draw() {
        const rows = S().inquiries.filter(pass);
        if (rnUI.view === 'board') {
          body.innerHTML = '<div id="rn-kan"></div><p class="rn-tip">Drag a card to another stage, or use the menu on the card. Moving an inquiry to Confirmed marks its assigned slip Reserved for the requested dates.</p>';
          A.kanban($('#rn-kan', body), {
            cols: MYC.STAGES.map(([key, label]) => ({ key, label })), items: rows, colOf: q => q.stage, onMove: moveStage, onOpen: openInquiry,
            card: q => `<b>${esc(q.name)}</b><span class="sub">${esc(q.make)}, ${q.len} ft</span><span class="sub">${esc(range(q.from, q.to))}</span>
              <span class="rn-meta">${slipTag(q)}${q.followUp ? `<span class="sub${q.followUp < t ? ' rn-late' : ''}">Follow up ${esc(fmt(q.followUp, 'md'))}</span>` : ''}</span>`,
          });
        } else {
          body.innerHTML = '<div class="panel" id="rn-tbl"></div>';
          A.table($('#rn-tbl', body), {
            rows, sort: rnUI.sort, onRow: q => openInquiry(q.id), empty: '<b>No inquiries match.</b>Clear the search or the stage filter.',
            cols: [
              { key: 'created', label: 'Received', render: q => esc(fmt(q.created, 'md')) },
              { key: 'name', label: 'Name', render: q => `<b>${esc(q.name)}</b><span class="sub">${esc(q.email)}</span>` },
              { key: 'make', label: 'Vessel', render: q => `${esc(q.make)}<span class="sub">${q.len} ft long, ${q.beam} ft beam, ${q.draft} ft draft</span>` },
              { key: 'from', label: 'Requested dates', render: q => `${esc(range(q.from, q.to))}<span class="sub">${esc(q.duration || '')}</span>` },
              { key: 'slip', label: 'Slip', get: q => q.assigned || q.slipId || '', render: slipTag },
              { key: 'stage', label: 'Stage', get: q => MYC.STAGES.findIndex(x => x[0] === q.stage), render: q => A.tone(MYC.stageName(q.stage), STAGE_TONE[q.stage]) },
              { key: 'followUp', label: 'Follow up', render: q => (q.followUp ? `<span class="${q.followUp < t ? 'rn-late' : ''}">${esc(fmt(q.followUp, 'md'))}</span>` : '') },
              { key: 'agreement', label: 'Agreement', render: q => A.tone(q.agreement, q.agreement === 'Signed' ? 'good' : (q.agreement === 'Sent' ? 'warn' : 'mute')) },
            ],
          });
        }
        $('#rn-st', root).hidden = false;
      }
      root.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) { rnUI.view = b.dataset.view; pref('rnview', rnUI.view); $$('[data-view]', root).forEach(n => n.setAttribute('aria-pressed', n === b)); draw(); } });
      $('#rn-q', root).addEventListener('input', e => { rnUI.q = e.target.value.trim(); draw(); });
      $('#rn-st', root).addEventListener('change', e => { rnUI.stage = e.target.value; draw(); });
      $('#rn-add', root).onclick = () => openInquiry('new');
      draw();
      if (params[0]) deep('rentals', params[0], openInquiry);
    },
  });

  /* ============================== CALENDAR ============================== */
  const CT = { arrival: 'Arrival', departure: 'Departure', reservation: 'Reservation', maintenance: 'Maintenance', meeting: 'Meeting', community: 'Community event', reminder: 'Reminder' };
  const now = new Date();
  const calUI = { y: now.getFullYear(), m: now.getMonth(), types: new Set(), dock: '', slip: '', view: pref('calview') === 'agenda' ? 'agenda' : 'month' };
  const pad = n => String(n).padStart(2, '0'), isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const to24 = t => { const m = /^(\d{1,2}):(\d{2})\s*([AP]M)$/i.exec(t || ''); if (!m) return ''; let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; return pad(h) + ':' + m[2]; };
  const to12 = t => { const m = /^(\d{2}):(\d{2})$/.exec(t || ''); if (!m) return ''; const h = +m[1]; return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`; };
  const mark = t => `<i class="cal-m cal-m-${t}" aria-hidden="true"></i>`;
  function openEvent(id, date) {
    const e = id ? S().events.find(x => x.id === id) : { id: '', type: 'meeting', date: date || day(0), time: '', title: '' };
    if (!e) return;
    A.modal({
      title: id ? 'Edit calendar entry' : 'Add to calendar', sub: 'Meetings, community events and management reminders. Arrivals, reservations and maintenance come from their own records.',
      body: `<div class="fgrid">${field('Title', inp('title', e.title), 'full')}${field('Type', sel('type', [['meeting', 'Association meeting'], ['community', 'Community event'], ['reminder', 'Management reminder']], e.type))}
        ${field('Date', inp('date', e.date, 'type="date"'))}${field('Time', inp('time', to24(e.time), 'type="time"'), '', 'optional')}</div>`,
      foot: `${id ? '<button type="button" class="btn btn-danger spacer" data-act="remove">Remove</button>' : ''}<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save">${id ? 'Save entry' : 'Add to calendar'}</button>`,
      onMount(dlg) {
        dlg.addEventListener('click', ev => {
          const act = (ev.target.closest('[data-act]') || {}).dataset; if (!act) return;
          if (act.act === 'cancel') return A.close();
          if (act.act === 'remove') { MYC.set(st => { st.events = st.events.filter(x => x.id !== id); MYC.log(`Calendar entry removed: ${e.title}`, 'calendar'); }); MYC.toast('Calendar entry removed'); return A.close(); }
          const v = A.values(dlg); if (!v.title || !v.date) { MYC.toast('Enter a title and a date'); return; }
          MYC.set(st => {
            let k = id && st.events.find(x => x.id === id);
            if (!k) { k = { id: MYC.uid('e') }; st.events.push(k); }
            Object.assign(k, { title: v.title, type: v.type, date: v.date, time: to12(v.time) });
            MYC.log(`Calendar entry ${id ? 'updated' : 'added'}: ${v.title}`, 'calendar');
          });
          const d = new Date(v.date + 'T12:00:00'); calUI.y = d.getFullYear(); calUI.m = d.getMonth();
          MYC.toast(id ? 'Calendar entry saved' : 'Added to the calendar'); A.close(); A.rerender();
        });
      },
    });
  }
  A.register('calendar', {
    title: 'Calendar', icon: '<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    render(root) {
      root = root.appendChild(document.createElement('div'));
      const s = S(), t = day(0);
      const first = new Date(calUI.y, calUI.m, 1, 12), mStart = isoOf(first), mEnd = isoOf(new Date(calUI.y, calUI.m + 1, 0, 12));
      const pass = e => (!calUI.types.size || calUI.types.has(e.type)) && (!calUI.dock || e.dock === calUI.dock) && (!calUI.slip || e.slip === calUI.slip);
      const items = MYC.calendar().filter(pass), by = {};
      items.forEach((e, i) => { e._i = i; (by[e.date] = by[e.date] || []).push(e); });
      const isNow = calUI.y === now.getFullYear() && calUI.m === now.getMonth();
      const sub = e => [CT[e.type], e.slip ? 'Slip ' + e.slip : (e.where || ''), e.time, e.end ? 'through ' + fmt(e.end, 'md') : ''].filter(Boolean).join(', ');
      const itemBtn = e => `<button type="button" class="cal-it" data-i="${e._i}">${mark(e.type)}<span class="sr">${CT[e.type]}: </span><span class="cal-t">${esc(e.title)}</span></button>`;
      // month grid
      const start = new Date(first); start.setDate(1 - first.getDay());
      const weeks = Math.ceil((first.getDay() + new Date(calUI.y, calUI.m + 1, 0).getDate()) / 7);
      let cells = '';
      for (let i = 0; i < weeks * 7; i++) {
        const d = new Date(start); d.setDate(start.getDate() + i); const k = isoOf(d), list = by[k] || [], out = d.getMonth() !== calUI.m;
        cells += `<div class="cal-cell${out ? ' is-out' : ''}${k === t ? ' is-today' : ''}"><button type="button" class="cal-d" data-day="${k}" aria-label="${esc(fmt(k, 'long'))}, ${list.length} ${list.length === 1 ? 'entry' : 'entries'}">${d.getDate()}</button>${list.slice(0, 3).map(itemBtn).join('')}${list.length > 3 ? `<button type="button" class="cal-more" data-day="${k}">${list.length - 3} more</button>` : ''}</div>`;
      }
      // agenda
      const from = isNow ? t : mStart, days = Object.keys(by).filter(k => k >= from && k <= mEnd).sort();
      const agenda = days.length ? days.map(k => `<section class="cal-day"><h3>${esc(fmt(k, 'long').replace(/, \d{4}$/, ''))}${k === t ? ' <span>Today</span>' : ''}</h3><div class="list-rows">${by[k].map(e => `<button type="button" data-i="${e._i}">${mark(e.type)}<span class="what">${esc(e.title)}<small>${esc(sub(e))}</small></span></button>`).join('')}</div></section>`).join('')
        : `<div class="empty"><b>Nothing ${isNow ? 'left this month' : 'in this month'} for these filters.</b>Try the next month, or clear a filter.</div>`;
      const slipsIn = s.slips.filter(x => !calUI.dock || x.dock === calUI.dock).sort((a, b) => (slipKey(a) < slipKey(b) ? -1 : 1));
      root.innerHTML = A.head('Calendar', 'Arrivals, departures, reservations, maintenance work, meetings and reminders in one place.', '<button type="button" class="btn btn-primary" id="cal-add">Add to calendar</button>') + `
        <div class="toolbar cal-bar">
          <div class="cal-nav"><button type="button" class="btn btn-quiet btn-sm" data-nav="-1" aria-label="Previous month">Previous</button><button type="button" class="btn btn-quiet btn-sm" data-nav="0">Today</button><button type="button" class="btn btn-quiet btn-sm" data-nav="1" aria-label="Next month">Next</button></div>
          <h2 class="cal-month-name" id="cal-title">${esc(first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))}</h2>
          <div class="right cal-viewseg">${seg('view', [['month', 'Month'], ['agenda', 'Agenda']], calUI.view)}</div></div>
        <div class="toolbar"><div class="cal-types" role="group" aria-label="Show activity types">${Object.keys(CT).map(k => `<button type="button" class="cal-type" data-type="${k}" aria-pressed="${calUI.types.has(k)}">${mark(k)}${CT[k]}</button>`).join('')}</div></div>
        <div class="toolbar"><select class="inp" id="cal-dock" aria-label="Dock">${opt('', 'All docks', !calUI.dock)}${s.docks.map(k => opt(k.id, k.name, calUI.dock === k.id)).join('')}</select>
          <select class="inp" id="cal-slip" aria-label="Slip">${opt('', 'All slips', !calUI.slip)}${slipsIn.map(x => opt(x.id, 'Slip ' + x.label, calUI.slip === x.id)).join('')}</select>
          ${calUI.types.size || calUI.dock || calUI.slip ? '<button type="button" class="btn btn-quiet btn-sm" id="cal-clear">Clear filters</button>' : ''}</div>
        <div class="cal cal-v-${calUI.view}">
          <div class="cal-month panel" aria-labelledby="cal-title"><div class="cal-dow">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span>${d}</span>`).join('')}</div><div class="cal-grid">${cells}</div></div>
          <div class="cal-agenda">${agenda}</div></div>`;
      const go = e => { const src = calSource(e); if (src.ev) openEvent(src.ev); else if (src.href) location.hash = src.href; };
      const dayList = k => {
        const list = by[k] || [];
        A.modal({
          title: fmt(k, 'long'), body: (list.length ? `<div class="list-rows cal-daylist">${list.map(e => `<button type="button" data-i="${e._i}">${mark(e.type)}<span class="what">${esc(e.title)}<small>${esc(sub(e))}</small></span></button>`).join('')}</div>` : '<div class="empty">Nothing on this day for these filters.</div>'),
          foot: `<button type="button" class="btn btn-quiet" data-act="close">Close</button><button type="button" class="btn btn-primary" data-act="add">Add to this day</button>`,
          onMount(dlg) { dlg.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) { A.close(); return go(items[+b.dataset.i]); } const a = (ev.target.closest('[data-act]') || {}).dataset; if (!a) return; if (a.act === 'add') openEvent(null, k); else A.close(); }); },
        });
      };
      root.addEventListener('click', e => {
        const nav = e.target.closest('[data-nav]');
        if (nav) { const n = +nav.dataset.nav; if (!n) { calUI.y = now.getFullYear(); calUI.m = now.getMonth(); } else { const d = new Date(calUI.y, calUI.m + n, 1); calUI.y = d.getFullYear(); calUI.m = d.getMonth(); } return A.rerender(); }
        const v = e.target.closest('[data-view]'); if (v) { calUI.view = v.dataset.view; pref('calview', calUI.view); return A.rerender(); }
        const ty = e.target.closest('[data-type]'); if (ty) { const k = ty.dataset.type; calUI.types.has(k) ? calUI.types.delete(k) : calUI.types.add(k); return A.rerender(); }
        const it = e.target.closest('[data-i]'); if (it) return go(items[+it.dataset.i]);
        const dd = e.target.closest('[data-day]'); if (dd) return dayList(dd.dataset.day);
        if (e.target.closest('#cal-clear')) { calUI.types.clear(); calUI.dock = ''; calUI.slip = ''; return A.rerender(); }
        if (e.target.closest('#cal-add')) openEvent(null, isNow ? t : mStart);
      });
      $('#cal-dock', root).addEventListener('change', e => { calUI.dock = e.target.value; calUI.slip = ''; A.rerender(); });
      $('#cal-slip', root).addEventListener('change', e => { calUI.slip = e.target.value; A.rerender(); });
    },
  });

  /* ============================== VESSELS ============================== */
  const vsUI = { q: '', doc: '', sort: { key: 'name', dir: 1 } };
  function openVessel(id) {
    const isNew = id === 'new', s = S();
    const v = isNew ? { id: '', name: '', type: 'cruiser', make: '', model: '', len: '', beam: '', draft: '', slipId: '', ownerId: '', reg: 'Pending', ins: 'Missing', arrive: '', depart: '', notes: '' } : vesselOf(id);
    if (!v) { MYC.toast('That vessel is no longer in the list'); return; }
    const slips = s.slips.filter(x => !x.vesselId || x.vesselId === v.id).sort((a, b) => (slipKey(a) < slipKey(b) ? -1 : 1));
    const d = A.drawer({
      title: isNew ? 'Add a vessel' : v.name, sub: isNew ? 'Sample record. Use made-up details.' : `${esc(v.make)} ${esc(v.model)}. Fictional demonstration record.`,
      body: `
        <h3>Vessel</h3>
        <div class="fgrid">${field('Vessel name', inp('name', v.name), 'full')}${field('Type', sel('type', Object.entries(TYPES), v.type))}${field('Manufacturer', inp('make', v.make))}${field('Model', inp('model', v.model))}
          ${field('Length', num('len', v.len), '', 'feet')}${field('Beam', num('beam', v.beam, 60), '', 'feet')}${field('Draft', num('draft', v.draft, 20), '', 'feet')}</div>
        <h3>Slip and owner</h3>
        <div class="fgrid">${field('Assigned slip', sel('slipId', [['', 'Not assigned']].concat(slips.map(x => [x.id, `${x.label}, ${x.len} ft, ${MYC.STATUS[x.status]}`])), v.slipId || ''))}
          ${field('Owner account', sel('ownerId', [['', 'None, rental guest']].concat(s.owners.map(o => [o.id, o.name])), v.ownerId || ''))}</div>
        <h3>Documents</h3>
        <div class="fgrid">${field('Registration', sel('reg', ['Current', 'Pending', 'Expired'], v.reg))}${field('Insurance document', sel('ins', ['On file', 'Expires soon', 'Missing'], v.ins))}</div>
        <h3>Stay</h3>
        <div class="fgrid">${field('Arrival', inp('arrive', v.arrive, 'type="date"'))}${field('Departure', inp('depart', v.depart, 'type="date"'))}</div>
        <h3>Internal notes</h3>
        ${field('Notes', `<textarea name="notes">${esc(v.notes || '')}</textarea>`, '', 'staff only')}`,
      foot: `${isNew ? '' : '<button type="button" class="btn btn-danger spacer" data-act="remove">Remove vessel</button>'}<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save">${isNew ? 'Add vessel' : 'Save vessel'}</button>`,
      onMount(dlg) {
        dlg.addEventListener('click', async e => {
          const act = (e.target.closest('[data-act]') || {}).dataset; if (!act) return;
          if (act.act === 'cancel') return A.close();
          if (act.act === 'remove') {
            if (!(await A.confirm(`Remove ${v.name} from the vessel list?`, 'Remove vessel'))) return;
            MYC.set(st => { st.vessels = st.vessels.filter(x => x.id !== v.id); st.slips.forEach(x => { if (x.vesselId === v.id) x.vesselId = null; }); MYC.log(`Vessel removed: ${v.name}`, 'vessel'); });
            MYC.toast('Vessel removed'); return A.close();
          }
          const f = A.values(dlg);
          if (!f.name || !f.len) { MYC.toast('Enter the vessel name and its length'); return; }
          if (f.arrive && f.depart && f.depart < f.arrive) { MYC.toast('The departure date is before the arrival date'); return; }
          MYC.set(st => {
            let k = isNew ? null : st.vessels.find(x => x.id === v.id);
            if (!k) { k = { id: MYC.uid('v'), slipId: null }; st.vessels.push(k); }
            const was = k.slipId || null, to = f.slipId || null;
            Object.assign(k, { name: f.name, type: f.type, make: f.make, model: f.model, len: f.len, beam: f.beam || 0, draft: f.draft || 0, ownerId: f.ownerId || null, reg: f.reg, ins: f.ins, arrive: f.arrive || null, depart: f.depart || null, notes: f.notes, slipId: to });
            if (was !== to) { st.slips.forEach(x => { if (x.vesselId === k.id) x.vesselId = null; }); const ns = to && st.slips.find(x => x.id === to); if (ns) ns.vesselId = k.id; else k.slipId = null; }
            MYC.log(isNew ? `Vessel added: ${k.name}` : `Vessel updated: ${k.name}`, 'vessel');
          });
          MYC.toast(isNew ? 'Vessel added' : `${f.name} saved`); A.close();
        });
      },
    });
    track(d, 'vessels', id);
  }
  A.register('vessels', {
    title: 'Vessels', icon: '<path d="M3 15h18l-2.5 4h-13zM6 15V9h7l3 6M12 9V4"/>',
    render(root, params) {
      root = root.appendChild(document.createElement('div'));
      const s = S(), flag = s.vessels.filter(v => v.reg !== 'Current' || v.ins !== 'On file').length;
      root.innerHTML = A.head('Vessels', `${s.vessels.length} fictional vessel records. ${flag} ${flag === 1 ? 'needs' : 'need'} a registration or insurance follow-up.`, '<button type="button" class="btn btn-primary" id="vs-add">Add a vessel</button>') + `
        <div class="toolbar"><input class="inp grow" id="vs-q" type="search" placeholder="Search name, make, model or slip" aria-label="Search vessels" value="${esc(vsUI.q)}">
          <select class="inp" id="vs-doc" aria-label="Documents">${[['', 'All document statuses'], ['attention', 'Needs attention'], ['reg', 'Registration not current'], ['ins', 'Insurance not on file'], ['ok', 'All documents in order']].map(([k, l]) => opt(k, l, vsUI.doc === k)).join('')}</select></div>
        <div class="panel" id="vs-tbl"></div>`;
      const pass = v => {
        const r = v.reg !== 'Current', i = v.ins !== 'On file';
        if (vsUI.doc === 'attention' && !(r || i)) return false; if (vsUI.doc === 'reg' && !r) return false; if (vsUI.doc === 'ins' && !i) return false; if (vsUI.doc === 'ok' && (r || i)) return false;
        return !vsUI.q || [v.name, v.make, v.model, v.slipId, TYPES[v.type], (v.ownerId && ownerOf(v.ownerId) || {}).name].filter(Boolean).join(' ').toLowerCase().includes(vsUI.q.toLowerCase());
      };
      const draw = () => A.table($('#vs-tbl', root), {
        rows: S().vessels.filter(pass), sort: vsUI.sort, onRow: v => openVessel(v.id), empty: '<b>No vessels match.</b>Clear the search or the document filter.',
        cols: [
          { key: 'name', label: 'Vessel', render: v => `<b>${esc(v.name)}</b>${v.ownerId && ownerOf(v.ownerId) ? `<span class="sub">${esc(ownerOf(v.ownerId).name)}</span>` : '<span class="sub">Rental guest</span>'}` },
          { key: 'type', label: 'Type', get: v => TYPES[v.type] || v.type },
          { key: 'make', label: 'Make and model', get: v => `${v.make} ${v.model}` },
          { key: 'len', label: 'Length', num: true, render: v => `${v.len} ft` }, { key: 'beam', label: 'Beam', num: true, render: v => `${v.beam} ft` }, { key: 'draft', label: 'Draft', num: true, render: v => `${v.draft} ft` },
          { key: 'slipId', label: 'Slip', get: v => { const x = v.slipId && slipOf(v.slipId); return x ? slipKey(x) : ''; }, render: v => (v.slipId ? `<span class="tag">${esc(v.slipId)}</span>` : '<span class="sub">None</span>') },
          { key: 'reg', label: 'Registration', render: v => A.tone(v.reg, REG_TONE[v.reg]) }, { key: 'ins', label: 'Insurance', render: v => A.tone(v.ins, INS_TONE[v.ins]) },
          { key: 'arrive', label: 'Arrival', render: v => esc(fmt(v.arrive, 'short')) }, { key: 'depart', label: 'Departure', render: v => esc(fmt(v.depart, 'short')) },
        ],
      });
      $('#vs-q', root).addEventListener('input', e => { vsUI.q = e.target.value.trim(); draw(); });
      $('#vs-doc', root).addEventListener('change', e => { vsUI.doc = e.target.value; draw(); });
      $('#vs-add', root).onclick = () => openVessel('new');
      draw();
      if (params[0]) deep('vessels', params[0], openVessel);
    },
  });
})();
