// Contact: demo form. Nothing is sent from this concept.
(function () {
  const GD = window.GD, { $ } = GD;
  const f = $('[data-demo-form]');
  if (!f) return;
  const s = GD.state;
  if (s.date) f.date.value = s.date;
  if (s.event && GD.EVENTS[s.event]) {
    const want = { birthday: 'Birthday party', school: 'School event', church: 'Church event', company: 'Company event', private: 'Private or backyard party', festival: 'Something else' }[s.event];
    [...f.type.options].forEach(o => { if (o.text === want) o.selected = true; });
  }
  if (GD.count()) $('[data-attach-party]', f).checked = true;
  f.addEventListener('submit', e => {
    e.preventDefault();
    const note = $('[data-form-note]', f);
    const missing = [f.name, f.contact].filter(i => !i.value.trim());
    [f.name, f.contact].forEach(i => i.setAttribute('aria-invalid', !i.value.trim()));
    if (missing.length) { note.hidden = false; note.textContent = 'Add your name and a phone number or email so Groovy Dawg can reply.'; missing[0].focus(); return; }
    note.hidden = false;
    note.innerHTML = `<b>Preview only:</b> on the live site this message${$('[data-attach-party]', f).checked && GD.count() ? ' and your party list' : ''} would go to Groovy Dawg&rsquo;s inbox. Nothing was sent from this concept.`;
    GD.toast('Message ready (preview only)');
  });
})();
