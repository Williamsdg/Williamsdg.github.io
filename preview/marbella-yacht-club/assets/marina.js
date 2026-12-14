/* marina.html: interactive slip map, filters, slip panel, matching tool, list view. Public data only (MYC.publicSlips). */
(function () {
  const { esc, STATUS } = MYC;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const mapEl = $('#marina-map'); if (!mapEl) return;
  const panel = $('#slip-panel'), legend = $('#legend'), listBody = $('#slip-rows'), counts = $('#status-counts');
  const filt = { status: new Set(), minLen: 0, dock: '', fit: null };
  let slips = MYC.publicSlips(), current = null;

  const passes = s => (!filt.status.size || filt.status.has(s.status)) && (!filt.minLen || s.len >= filt.minLen) && (!filt.dock || s.dock === filt.dock) && (!filt.fit || filt.fit.has(s.id));
  const map = MYCMap.mount(mapEl, { mode: 'public', getSlips: () => slips, getDocks: () => MYC.publicDocks(), onSelect: id => { show(id); map.focusSlip(id, matchMedia('(max-width:980px)').matches); }, streetName: mapEl.dataset.street || '', north: +mapEl.dataset.north || 0,
    inset: () => (current && matchMedia('(min-width:981px)').matches ? panel.offsetWidth + 30 : 0), aerial: mapEl.dataset.aerial || '' });
  const vc = $('#v-chart'), va = $('#v-aerial');
  const setBase = on => { map.setAerial(on); vc.setAttribute('aria-pressed', !on); va.setAttribute('aria-pressed', !!on); };
  vc.addEventListener('click', () => setBase(false)); va.addEventListener('click', () => setBase(true));

  // ---- legend doubles as the status filter ----
  function drawLegend() {
    const n = {}; slips.forEach(s => (n[s.status] = (n[s.status] || 0) + 1));
    legend.innerHTML = Object.keys(STATUS).map(k => `<button type="button" class="lg" data-st="${k}" aria-pressed="${filt.status.has(k)}"><i class="sw sw-${k}"></i>${STATUS[k]} <b class="num">${n[k] || 0}</b></button>`).join('');
    if (counts) counts.textContent = `${n.available || 0} of ${slips.length} sample slips show as available`;
  }
  legend.addEventListener('click', e => {
    const b = e.target.closest('.lg'); if (!b) return;
    const k = b.dataset.st; filt.status.has(k) ? filt.status.delete(k) : filt.status.add(k); refresh();
  });
  $('#f-len').addEventListener('change', e => { filt.minLen = +e.target.value; refresh(); });
  $('#f-dock').addEventListener('change', e => { filt.dock = e.target.value; refresh(); });
  $('#f-clear').addEventListener('click', () => { filt.status.clear(); filt.minLen = 0; filt.dock = ''; filt.fit = null; $('#f-len').value = '0'; $('#f-dock').value = ''; refresh(); });

  function refresh() {
    slips = MYC.publicSlips();
    const any = filt.status.size || filt.minLen || filt.dock || filt.fit;
    map.setFilter(any ? passes : null);
    drawLegend(); drawList();
    $('#f-clear').hidden = !any;
    $('#f-note').textContent = any ? `${slips.filter(passes).length} slips match` + (filt.fit ? ' your vessel and the filters' : '') : '';
    const docks = MYC.publicDocks(), sel = $('#f-dock'), v = sel.value;
    sel.innerHTML = '<option value="">All docks</option>' + docks.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join(''); sel.value = v;
    if (current) { const s = slips.find(x => x.id === current); s ? show(current, true) : closePanel(); }
  }

  // ---- slip panel ----
  const ft = n => `${n} ft`;
  function show(id, keep) {
    const s = slips.find(x => x.id === id); if (!s) return;
    current = id; if (!keep) map.select(id, { quiet: true });
    const open = s.status === 'available';
    const dock = MYC.publicDocks().find(d => d.id === s.dock);
    panel.innerHTML = `
      <div class="sp-top"><div><p class="sp-dock">${esc(dock ? dock.name : '')}${s.end ? ', end tie' : ''}</p><h2>Slip ${esc(s.label)}</h2></div><button type="button" class="sp-x" aria-label="Close slip details">&times;</button></div>
      <p><span class="chip st-${s.status}">${STATUS[s.status]}</span></p>
      <dl class="sp-kv">
        ${s.showDims ? `<dt>Maximum vessel length</dt><dd>${ft(s.len)}</dd><dt>Beam limit</dt><dd>${ft(s.beam)}</dd><dt>Draft</dt><dd>Recorded for up to ${ft(s.draft)}. Confirm depth with management.</dd>` : '<dt>Vessel dimensions</dt><dd>Provided by management on inquiry.</dd>'}
        ${s.power ? `<dt>Shore power</dt><dd>${esc(s.power)}</dd><dt>Water</dt><dd>${s.water ? 'At the slip' : 'Ask management'}</dd>` : ''}
        <dt>Rental options</dt><dd>${s.rental.length ? esc(s.rental.join(', ')) : 'Ask management'}</dd>
        <dt>Rate</dt><dd>${s.rate ? `$${s.rate.toLocaleString()} per month` : 'Provided by management on inquiry.'}</dd>
        ${s.notes ? `<dt>Notes</dt><dd>${esc(s.notes)}</dd>` : ''}
      </dl>
      <p class="sp-demo">Sample data for this concept. Not Marbella Yacht Club's records.</p>
      ${open ? `<button type="button" class="btn btn-solid sp-go" data-inq="${esc(s.id)}">Inquire about slip ${esc(s.label)}</button>` : `<p class="sp-closed">This slip is not open for inquiries right now.</p><button type="button" class="btn sp-go" data-inq="">Ask about similar slips</button>`}`;
    panel.hidden = false; panel.classList.add('on'); document.body.classList.add('sp-open');
    $$('#slip-rows tr').forEach(r => r.classList.toggle('is-sel', r.dataset.id === id));
    if (!keep && history.replaceState) history.replaceState(null, '', '#slip=' + id);
  }
  function closePanel() { current = null; setTimeout(() => map.reset(), 0); panel.classList.remove('on'); panel.hidden = true; document.body.classList.remove('sp-open'); map.select(null); panel.innerHTML = ''; $$('#slip-rows tr').forEach(r => r.classList.remove('is-sel')); }
  panel.addEventListener('click', e => {
    if (e.target.closest('.sp-x')) return closePanel();
    const b = e.target.closest('[data-inq]'); if (b) openInquiry(b.dataset.inq);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && current && !$('#inq-dlg').open) closePanel(); });

  // ---- inquiry dialog ----
  const dlg = $('#inq-dlg'); let lastVessel = null;
  function openInquiry(slipId) {
    $('#inq-title').textContent = slipId ? `Inquire about slip ${slipId}` : 'Slip rental inquiry';
    MYCInquiry.mount($('#inq-body'), { slipId: slipId || '', vessel: lastVessel || {} });
    dlg.showModal();
  }
  $('#inq-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-open-inq]'); if (b) { e.preventDefault(); openInquiry(b.dataset.openInq || ''); } });

  // ---- list view ----
  function drawList() {
    const rows = slips.filter(passes);
    listBody.innerHTML = rows.map(s => `<tr data-id="${s.id}" tabindex="0" class="${current === s.id ? 'is-sel' : ''}">
      <th scope="row">${esc(s.label)}</th><td>${esc((MYC.publicDocks().find(d => d.id === s.dock) || {}).name || '')}</td>
      <td class="num">${s.showDims ? ft(s.len) : 'Ask'}</td><td class="num">${s.showDims ? ft(s.beam) : 'Ask'}</td><td>${esc(s.power || 'Ask')}</td>
      <td><span class="chip st-${s.status}">${STATUS[s.status]}</span></td></tr>`).join('') || '<tr><td colspan="6" class="empty">No slips match these filters. Clear a filter to see more.</td></tr>';
  }
  const pick = tr => { if (!tr || !tr.dataset.id) return; show(tr.dataset.id); map.focusSlip(tr.dataset.id, true); mapEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };
  listBody.addEventListener('click', e => pick(e.target.closest('tr')));
  listBody.addEventListener('keydown', e => { if (e.key === 'Enter') pick(e.target.closest('tr')); });

  // ---- matching tool ----
  const mf = $('#match-form'), mout = $('#match-out');
  mf.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(mf).entries()), L = +d.len, B = +d.beam, Dr = +d.draft;
    if (!L || !B || isNaN(Dr) || d.draft === '') { mout.innerHTML = '<p class="match-err" role="alert">Enter your vessel\'s length, beam and draft to see matching slips.</p>'; return; }
    if (d.from && d.to && d.to < d.from) { mout.innerHTML = '<p class="match-err" role="alert">The departure date is before the arrival date.</p>'; return; }
    const term = { Transient: 'Transient', Weekly: 'Short term', Monthly: 'Short term', Seasonal: 'Long term', Annual: 'Long term' }[d.duration];
    const fits = s => s.showDims && s.len >= L && s.beam >= B && s.draft >= Dr && (d.power === 'any' || !s.power || s.power.includes(d.power)) && (!d.water || s.water) && (!s.rental.length || s.rental.includes(term));
    const all = slips.filter(fits).sort((a, b) => (a.len - L) - (b.len - L) || a.beam - b.beam);
    const open = all.filter(s => s.status === 'available'), later = all.filter(s => s.status !== 'available');
    lastVessel = { type: d.type, len: d.len, beam: d.beam, draft: d.draft, from: d.from, to: d.to, duration: d.duration };
    filt.fit = new Set(open.map(s => s.id)); refresh();
    const dates = d.from && d.to ? ` for ${MYC.fmt(d.from, 'md')} to ${MYC.fmt(d.to, 'md')}` : '';
    mout.innerHTML = `<h3 tabindex="-1">${open.length ? `${open.length} sample ${open.length === 1 ? 'slip fits' : 'slips fit'} a ${L} ft vessel${dates}` : `No available sample slip fits a ${L} ft vessel right now`}</h3>
      <ol class="match-list">${open.map(s => `<li><div><b>Slip ${esc(s.label)}</b><span>${ft(s.len)} long, ${ft(s.beam)} beam, ${esc(s.power || '')}</span><span class="fit">${(s.len - L) < 1 ? 'A close fit on length' : `${Math.round((s.len - L) * 10) / 10} ft of length to spare`}, ${Math.round((s.beam - B) * 10) / 10} ft of beam to spare</span></div>
        <div class="match-act"><button type="button" class="btn btn-sm" data-view="${s.id}">View on map</button><button type="button" class="btn btn-sm btn-solid" data-open-inq="${s.id}">Inquire</button></div></li>`).join('')}</ol>
      ${later.length ? `<p class="match-later">${later.length} more ${later.length === 1 ? 'slip is' : 'slips are'} the right size but not available now: ${later.map(s => esc(s.label)).join(', ')}.</p>` : ''}
      ${!open.length ? '<p><button type="button" class="btn" data-open-inq="">Send an inquiry without choosing a slip</button></p>' : ''}
      <p class="match-note">These matches use sample dimensions. Vessel compatibility, water depth and availability must be confirmed by marina management.</p>`;
    mout.querySelector('h3').focus();
  });
  mout.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) pick({ dataset: { id: b.dataset.view } }); });
  mf.addEventListener('reset', () => { mout.innerHTML = ''; filt.fit = null; lastVessel = null; setTimeout(refresh, 0); });

  // ---- view toggle (phones start on the map; list is always in the page below) ----
  MYC.on(() => refresh());
  refresh();
  const m = /slip=([A-Za-z0-9-]+)/.exec(location.hash); if (m && slips.find(s => s.id === m[1])) { show(m[1]); map.focusSlip(m[1], true); }
  if (/inquire/.test(location.hash)) openInquiry('');
})();
