/* Rental inquiry form (public). Demonstration only: writes to the shared demo state, sends nothing.
   MYCInquiry.mount(container, { slipId, vessel:{type,len,beam,draft,from,to,duration}, onDone }) */
(function () {
  const { esc } = MYC;
  const F = (name, label, attrs, hint) => `<label class="field"><span>${label}${hint ? ` <small>${hint}</small>` : ''}</span><input name="${name}" ${attrs || ''}></label>`;

  function mount(box, opt) {
    opt = opt || {}; const v = opt.vessel || {};
    const avail = MYC.publicSlips().filter(s => s.status === 'available');
    box.innerHTML = `
    <form class="inq" novalidate>
      <p class="inq-demo"><b>Demonstration form.</b> Nothing is emailed and nothing is stored beyond this browser. Please use made-up details. An inquiry is a request to management, not a reservation.</p>
      <fieldset><legend>About you</legend><div class="fgrid">
        ${F('name', 'Name', 'required autocomplete="off" placeholder="Jordan Avery"')}
        ${F('email', 'Email', 'type="email" required autocomplete="off" placeholder="jordan@example.com"')}
        ${F('phone', 'Phone', 'type="tel" autocomplete="off" placeholder="(850) 555-0142"')}
      </div></fieldset>
      <fieldset><legend>Your vessel</legend><div class="fgrid">
        <label class="field full"><span>Make and model</span><input name="make" required placeholder="Make and model" value="${esc(v.make || '')}"></label>
        <label class="field"><span>Vessel type</span><select name="type">${[['console', 'Center console'], ['cruiser', 'Cruiser or express'], ['sport', 'Sportfish or motor yacht'], ['sail', 'Sailboat']].map(([k, l]) => `<option value="${k}"${v.type === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        ${F('len', 'Length overall', `type="number" inputmode="decimal" min="10" max="200" step="0.1" required value="${esc(v.len || '')}"`, 'feet')}
        ${F('beam', 'Beam', `type="number" inputmode="decimal" min="4" max="40" step="0.1" required value="${esc(v.beam || '')}"`, 'feet')}
        ${F('draft', 'Draft', `type="number" inputmode="decimal" min="0" max="15" step="0.1" required value="${esc(v.draft || '')}"`, 'feet')}
      </div></fieldset>
      <fieldset><legend>Your stay</legend><div class="fgrid">
        ${F('from', 'Requested arrival', `type="date" required min="${MYC.day(0)}" value="${esc(v.from || '')}"`)}
        ${F('to', 'Requested departure', `type="date" required min="${MYC.day(0)}" value="${esc(v.to || '')}"`)}
        <label class="field"><span>Rental term</span><select name="duration">${['Transient', 'Weekly', 'Monthly', 'Seasonal', 'Annual'].map(d => `<option${v.duration === d ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
        <label class="field"><span>Preferred slip <small>optional</small></span><select name="slipId"><option value="">No preference</option>${avail.map(s => `<option value="${s.id}"${opt.slipId === s.id ? ' selected' : ''}>Slip ${s.label}${s.showDims ? `, up to ${s.len} ft` : ''}</option>`).join('')}</select></label>
        <label class="field full"><span>Additional requirements <small>optional</small></span><textarea name="needs" placeholder="Shore power, water, arrival details"></textarea></label>
      </div></fieldset>
      <p class="inq-err" role="alert" hidden></p>
      <div class="inq-foot"><button class="btn btn-solid" type="submit">Send demonstration inquiry</button><span>Management would confirm vessel fit and availability before anything is agreed.</span></div>
    </form>`;
    const form = box.querySelector('form'), err = box.querySelector('.inq-err');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form).entries());
      const bad = [...form.querySelectorAll('[required]')].find(i => !i.value.trim() || !i.checkValidity());
      let msg = '';
      if (bad) msg = `Please check "${bad.closest('.field').querySelector('span').childNodes[0].textContent.trim()}".`;
      else if (d.to < d.from) msg = 'The departure date is before the arrival date.';
      if (msg) { err.textContent = msg; err.hidden = false; if (bad) bad.focus(); return; }
      err.hidden = true;
      const id = MYC.uid('q');
      MYC.set(s => {
        s.inquiries.unshift({ id, created: new Date().toISOString(), name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim(), make: d.make.trim(), type: d.type, len: +d.len, beam: +d.beam, draft: +d.draft, from: d.from, to: d.to, duration: d.duration, needs: d.needs.trim(), slipId: d.slipId || null, assigned: null, stage: 'new', followUp: MYC.day(1), agreement: 'Not sent', arrive: null, depart: null, notes: '', source: 'Website' });
        const slip = d.slipId && s.slips.find(x => x.id === d.slipId);
        if (slip && slip.status === 'available') slip.status = 'pending';
        MYC.log(`New inquiry from ${d.name.trim()}` + (d.slipId ? ` for slip ${d.slipId}` : ''), 'inquiry');
      });
      box.innerHTML = `<div class="inq-done" tabindex="-1">
        <h3>Inquiry received</h3>
        <p>This is a demonstration, so nothing was emailed and no slip was reserved.${d.slipId ? ` Slip ${esc(d.slipId)} now shows as Pending inquiry on the map. In a live system, management decides when a slip's status changes.` : ''}</p>
        <p>The inquiry is already in the management dashboard, under Rentals.</p>
        <div class="inq-foot"><a class="btn btn-solid" href="admin.html#/rentals">Open the management dashboard</a><a class="btn" href="marina.html">Back to the slip map</a></div></div>`;
      box.querySelector('.inq-done').focus();
      if (opt.onDone) opt.onDone(id);
    });
  }
  window.MYCInquiry = { mount };
})();
