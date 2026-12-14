/* Management dashboard, part B: Maintenance, Owners, Documents, Announcements, Website, Reports.
   Uses the shell (admin-shell.js) and the shared demonstration state (store.js). Sample data only. */
(function () {
  const A = MYCAdmin, { esc, fmt, day } = MYC;
  const S = () => MYC.get();
  const clone = o => JSON.parse(JSON.stringify(o == null ? null : o));
  const opts = (list, sel) => list.map(v => { const [val, label] = Array.isArray(v) ? v : [v, v]; return `<option value="${esc(val)}"${String(val) === String(sel == null ? '' : sel) ? ' selected' : ''}>${esc(label)}</option>`; }).join('');
  const fld = (label, inner, cls, hint) => `<label class="field${cls ? ' ' + cls : ''}"><span>${label}${hint ? ` <small>${hint}</small>` : ''}</span>${inner}</label>`;
  const txt = (name, val, attrs) => `<input name="${name}" value="${esc(val == null ? '' : val)}" ${attrs || ''}>`;
  const area = (name, val, attrs) => `<textarea name="${name}" ${attrs || ''}>${esc(val == null ? '' : val)}</textarea>`;
  const sw = (name, label, on) => `<label class="switch"><span>${label}</span><input type="checkbox" name="${name}"${on ? ' checked' : ''}></label>`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;
  const $ = (s, r) => (r || document).querySelector(s);
  // Deep links (#/section/param) open once, then the address is tidied so a later redraw does not reopen the sheet.
  // The short wait lets a sheet that is closing finish first (its late 'close' event would otherwise take the new one with it).
  function deep(base, params, fn) { if (!params.length) return; const p = params[0]; history.replaceState(null, '', '#/' + base); setTimeout(() => fn(p), 90); }
  const fail = (dlg, msg) => { const e = $('.b-err', dlg); if (e) { e.textContent = msg; e.hidden = !msg; if (msg) e.scrollIntoView({ block: 'nearest' }); } return false; };
  const ERR = '<p class="b-err" role="alert" hidden></p>';

  /* ───────────────────────── Maintenance ───────────────────────── */
  const PRI = ['Low', 'Normal', 'High', 'Urgent'], PRI_TONE = { Urgent: 'bad', High: 'warn', Normal: 'info', Low: 'mute' }, PRI_RANK = { Urgent: 0, High: 1, Normal: 2, Low: 3 };
  const MT_TONE = { 'New': 'info', 'Scheduled': 'warn', 'In progress': 'warn', 'Waiting on vendor': 'bad', 'Completed': 'good' };
  const mt = { view: 'board', q: '', cat: '', pri: '', status: '', sort: { key: 'submitted', dir: -1 } };
  const who = (m, s) => (!m.by || m.by === 'staff') ? 'Staff' : ((s.owners.find(o => o.id === m.by) || {}).name || 'Owner');
  const ART = {
    decking: '<path d="M12 30h136M12 46h136M12 62h136M12 78h136M52 30v16M104 46v16M70 62v16"/><path d="M84 46l5 5-6 4 6 7" stroke-width="2"/><circle cx="20" cy="22" r="4"/><circle cx="140" cy="22" r="4"/>',
    pedestal: '<rect x="62" y="20" width="36" height="62" rx="3"/><path d="M62 36h36M70 68h20M52 82h56M72 20a8 8 0 0 1 16 0"/><circle cx="72" cy="52" r="5"/><circle cx="88" cy="52" r="5"/>',
    light: '<rect x="72" y="42" width="16" height="40"/><path d="M68 42h24l-4-13H72zM58 82h44M58 30l-9-5M102 30l9-5M80 19v-9"/>',
    water: '<path d="M38 42h52a10 10 0 0 1 10 10v8M92 60h16M60 42V30M50 30h20"/><path d="M100 70c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z"/>',
    gate: '<rect x="56" y="12" width="48" height="76" rx="3"/><rect x="64" y="20" width="32" height="12"/><path d="M68 44h.01M80 44h.01M92 44h.01M68 56h.01M80 56h.01M92 56h.01M68 68h.01M80 68h.01M92 68h.01M80 79h.01" stroke-width="4" stroke-linecap="round"/>',
    walk: '<path d="M20 84L62 26h36l42 58zM51 52h58M37 68h86M112 18l14-8M114 25l17-3"/>',
    cleat: '<path d="M28 70h104M54 70V56h52v14M34 48c0 8 10 8 18 8h56c8 0 18 0 18-8zM34 48h92"/>',
    drain: '<circle cx="80" cy="54" r="27"/><circle cx="80" cy="54" r="9"/><path d="M80 45v18M71 54h18M38 18h84"/>',
    default: '<path d="M104 24a15 15 0 0 0-19 19L46 82l10 10 39-39a15 15 0 0 0 19-19l-9 9-8-2-2-8z"/>',
  };
  const art = k => `<svg viewBox="0 0 160 100" role="img" aria-label="Line illustration, not a photograph" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ART[k] || ART.default}</svg>`;

  function mtSetStatus(m, status) {
    if (m.status === status) return false;
    m.status = status; m.completed = status === 'Completed' ? day(0) : null;
    m.updates = m.updates || [];
    m.updates.push({ date: day(0), text: status === 'Completed' ? 'Work completed.' : `Status changed to ${status}.`, pub: true });
    MYC.log(`Maintenance: ${m.title} moved to ${status}`, 'maintenance');
    return true;
  }
  const mtRows = () => { const q = mt.q.toLowerCase(), s = S(); return s.maintenance.filter(m => (!q || `${m.title} ${m.loc} ${m.assignee} ${m.desc} ${m.category}`.toLowerCase().includes(q)) && (!mt.cat || m.category === mt.cat) && (!mt.pri || m.priority === mt.pri) && (mt.view === 'board' || !mt.status || m.status === mt.status)); };

  function mtDraw() {
    const host = $('#mt-host'); if (!host) return; const s = S(), rows = mtRows();
    if (mt.view === 'board') {
      A.kanban(host, {
        cols: MYC.MAINT_STATUS.map(k => ({ key: k, label: k })), items: rows.slice().sort((a, b) => PRI_RANK[a.priority] - PRI_RANK[b.priority] || (a.submitted < b.submitted ? 1 : -1)), colOf: m => m.status,
        card: m => `<b>${esc(m.title)}</b><span class="sub">${esc(m.loc)}${m.loc === m.category ? '' : ', ' + esc(m.category)}</span><span class="mt-meta">${A.tone(m.priority, PRI_TONE[m.priority])}${m.by && m.by !== 'staff' ? '<span class="tag">Owner request</span>' : ''}</span><span class="sub">${esc(m.assignee || 'Unassigned')}, ${m.status === 'Completed' && m.completed ? 'completed ' + fmt(m.completed, 'md') : 'submitted ' + fmt(m.submitted, 'md')}</span>`,
        onMove: (id, col) => MYC.set(st => { const m = st.maintenance.find(x => x.id === id); if (m && mtSetStatus(m, col)) MYC.toast(`Moved to ${col}`); }),
        onOpen: id => mtEdit(id),
      });
    } else {
      A.table(host, {
        sort: mt.sort, rows, onRow: m => mtEdit(m.id), empty: '<b>No requests match.</b>Clear a filter or log a new request.',
        cols: [
          { key: 'title', label: 'Request', render: m => `<b>${esc(m.title)}</b><span class="sub">${esc(m.loc)}${m.by && m.by !== 'staff' ? ', from ' + esc(who(m, s)) : ''}</span>` },
          { key: 'category', label: 'Category' },
          { key: 'priority', label: 'Priority', get: m => PRI_RANK[m.priority], render: m => A.tone(m.priority, PRI_TONE[m.priority]) },
          { key: 'assignee', label: 'Assigned to' },
          { key: 'status', label: 'Status', get: m => MYC.MAINT_STATUS.indexOf(m.status), render: m => A.tone(m.status, MT_TONE[m.status]) },
          { key: 'submitted', label: 'Submitted', render: m => fmt(m.submitted, 'md') },
          { key: 'completed', label: 'Completed', render: m => m.completed ? fmt(m.completed, 'md') : '' },
        ],
      });
    }
  }
  function mtRender(root, params) {
    const s = S(), open = s.maintenance.filter(m => m.status !== 'Completed').length;
    root.innerHTML = A.head('Maintenance', `${plural(open, 'open request')} from staff and owners. Sample records.`, '<button type="button" class="btn btn-primary" id="mt-new">Log a request</button>') +
      `<div class="toolbar"><div class="seg" role="group" aria-label="View"><button type="button" id="mt-v-board" data-view="board" aria-pressed="${mt.view === 'board'}">Board</button><button type="button" id="mt-v-table" data-view="table" aria-pressed="${mt.view === 'table'}">Table</button></div>
        <input class="inp grow" id="mt-q" type="search" placeholder="Search requests" aria-label="Search requests" value="${esc(mt.q)}">
        <select class="inp" id="mt-cat" aria-label="Category"><option value="">All categories</option>${opts(MYC.MAINT_CATS, mt.cat)}</select>
        <select class="inp" id="mt-pri" aria-label="Priority"><option value="">All priorities</option>${opts(PRI.slice().reverse(), mt.pri)}</select>
        ${mt.view === 'table' ? `<select class="inp" id="mt-st" aria-label="Status"><option value="">All statuses</option>${opts(MYC.MAINT_STATUS, mt.status)}</select>` : ''}</div>
      <div id="mt-host"></div>`;
    mtDraw();
    $('#mt-new', root).onclick = () => mtEdit(null);
    $('.seg', root).onclick = e => { const b = e.target.closest('[data-view]'); if (b && b.dataset.view !== mt.view) { mt.view = b.dataset.view; A.rerender(); } };
    $('#mt-q', root).oninput = e => { mt.q = e.target.value; mtDraw(); };
    $('#mt-cat', root).onchange = e => { mt.cat = e.target.value; mtDraw(); };
    $('#mt-pri', root).onchange = e => { mt.pri = e.target.value; mtDraw(); };
    if ($('#mt-st', root)) $('#mt-st', root).onchange = e => { mt.status = e.target.value; mtDraw(); };
    deep('maintenance', params, p => { if (p === 'new') mtEdit(null); else if (S().maintenance.find(m => m.id === p)) mtEdit(p); });
  }
  function mtEdit(id) {
    const s = S(), isNew = !id;
    const m = isNew ? { title: '', loc: '', category: MYC.MAINT_CATS[0], priority: 'Normal', desc: '', assignee: 'Harbor office', status: 'New', submitted: day(0), scheduled: null, completed: null, by: 'staff', photo: 'default', notes: '', updates: [] } : s.maintenance.find(x => x.id === id);
    if (!m) return;
    const places = s.slips.map(x => x.id).concat(s.docks.map(d => d.name), ['Common areas', 'Parking gate', 'Fish cleaning station', 'Restrooms']);
    const people = [...new Set(s.maintenance.map(x => x.assignee).filter(Boolean).concat(['Harbor office']))];
    const updates = () => (S().maintenance.find(x => x.id === id) || m).updates.slice().reverse().map(u => `<li><time>${fmt(u.date, 'md')}</time><div>${esc(u.text)} <span class="tag">${u.pub ? 'Owner can see' : 'Internal'}</span></div></li>`).join('') || '<li><time></time><div>No updates yet.</div></li>';
    const body = `${isNew ? '' : `
      <div class="mt-quick"><p class="mt-by">${A.tone(m.status, MT_TONE[m.status])} ${A.tone(m.priority, PRI_TONE[m.priority])} <span>Submitted by ${esc(who(m, s))} on ${fmt(m.submitted)}</span></p>
        <div class="fgrid">${fld('Status', `<select name="qstatus">${opts(MYC.MAINT_STATUS, m.status)}</select>`)}${fld('Update', '<input name="qtext" placeholder="What changed?" autocomplete="off">', '', 'optional')}</div>
        <label class="check"><input type="checkbox" name="qpub" checked><span>Visible to the owner in the portal</span></label>
        <button type="button" class="btn btn-primary" data-act="post">Post update</button></div>
      <h3>Progress updates</h3><ul class="tl" id="mt-updates">${updates()}</ul>`}
      <h3>Request</h3><div class="fgrid">
        ${fld('Title', txt('title', m.title, 'required placeholder="Short description of the issue"'), 'full')}
        ${fld('Dock or slip location', txt('loc', m.loc, 'list="mt-places" required placeholder="C2, Dock B, Common areas"') + `<datalist id="mt-places">${places.map(p => `<option value="${esc(p)}">`).join('')}</datalist>`)}
        ${fld('Issue category', `<select name="category">${opts(MYC.MAINT_CATS, m.category)}</select>`)}
        ${fld('Priority', `<select name="priority">${opts(PRI, m.priority)}</select>`)}
        ${fld('Assigned staff or vendor', txt('assignee', m.assignee, 'list="mt-people"') + `<datalist id="mt-people">${people.map(p => `<option value="${esc(p)}">`).join('')}</datalist>`)}
        ${fld('Description', area('desc', m.desc), 'full')}</div>
      <h3>Schedule</h3><div class="fgrid fgrid-3">
        ${isNew ? fld('Status', `<select name="status">${opts(MYC.MAINT_STATUS, m.status)}</select>`) : ''}
        ${fld('Submitted', txt('submitted', m.submitted, 'type="date"'))}${fld('Scheduled', txt('scheduled', m.scheduled, 'type="date"'))}${fld('Completed', txt('completed', m.completed, 'type="date"'))}</div>
      ${fld('Internal notes', area('notes', m.notes, 'placeholder="Staff only"'), '', 'never shown to owners')}
      <h3>Photographs</h3>
      <figure class="mt-photo">${art(m.photo)}<figcaption>Sample illustration. Staff photos would appear here.</figcaption></figure>
      <label class="field"><span>Attach a photo</span><input type="file" accept="image/*" id="mt-file"></label>
      <p class="note-demo" id="mt-file-note">Nothing is uploaded in the demonstration.</p>${ERR}`;
    A.drawer({
      title: isNew ? 'Log a maintenance request' : m.title, sub: isNew ? 'Sample record, saved in this browser only.' : `${esc(m.loc)}, ${esc(m.category)}`, body,
      foot: `${isNew ? '' : '<button type="button" class="btn btn-danger spacer" data-act="remove">Remove</button>'}<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save">${isNew ? 'Log request' : 'Save changes'}</button>`,
      onMount: dlg => {
        $('#mt-file', dlg).onchange = e => { const f = e.target.files[0]; $('#mt-file-note', dlg).textContent = f ? `${f.name} selected. Nothing is uploaded in the demonstration.` : 'Nothing is uploaded in the demonstration.'; };
        dlg.addEventListener('click', async e => {
          const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act, v = A.values(dlg);
          if (act === 'cancel') return A.close();
          if (act === 'post') {
            const text = v.qtext; let changed = false;
            MYC.set(st => { const x = st.maintenance.find(i => i.id === id); if (!x) return; changed = mtSetStatus(x, v.qstatus); if (text) { x.updates.push({ date: day(0), text, pub: v.qpub }); if (!changed) MYC.log(`Maintenance update added: ${x.title}`, 'maintenance'); } });
            if (!changed && !text) return MYC.toast('Choose a new status or write an update');
            $('#mt-updates', dlg).innerHTML = updates(); $('[name=qtext]', dlg).value = '';
            const x = S().maintenance.find(i => i.id === id); $('[name=completed]', dlg).value = x.completed || '';
            $('.mt-by', dlg).innerHTML = `${A.tone(x.status, MT_TONE[x.status])} ${A.tone(x.priority, PRI_TONE[x.priority])} <span>Submitted by ${esc(who(x, S()))} on ${fmt(x.submitted)}</span>`;
            return MYC.toast('Update posted');
          }
          if (act === 'remove') { if (await A.confirm(`Remove "${m.title}"?`, 'Remove')) { MYC.set(st => { st.maintenance = st.maintenance.filter(i => i.id !== id); MYC.log(`Maintenance request removed: ${m.title}`, 'maintenance'); }); A.close(); MYC.toast('Request removed'); } return; }
          if (act === 'save') {
            if (!v.title) return fail(dlg, 'Give the request a title.');
            if (!v.loc) return fail(dlg, 'Add the dock or slip location.');
            MYC.set(st => {
              let x = isNew ? null : st.maintenance.find(i => i.id === id);
              if (isNew) { x = Object.assign({}, m, { id: MYC.uid('m'), updates: [{ date: day(0), text: 'Request received.', pub: true }] }); st.maintenance.unshift(x); MYC.log(`Maintenance request logged: ${v.title}`, 'maintenance'); }
              Object.assign(x, { title: v.title, loc: v.loc, category: v.category, priority: v.priority, assignee: v.assignee, desc: v.desc, notes: v.notes, submitted: v.submitted || x.submitted, scheduled: v.scheduled || null });
              const want = isNew ? v.status : x.status;
              if (isNew) { x.status = want; x.completed = want === 'Completed' ? (v.completed || day(0)) : null; }
              else if (x.status === 'Completed') x.completed = v.completed || x.completed || day(0);
              else if (v.completed) { mtSetStatus(x, 'Completed'); x.completed = v.completed; }
            });
            A.close(); MYC.toast(isNew ? 'Request logged' : 'Request saved');
          }
        });
      },
    });
  }
  A.register('maintenance', { title: 'Maintenance', group: 'Operations', mobile: true, icon: '<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.1-.6-.6-2.1z"/>', badge: () => S().maintenance.filter(m => m.status === 'New').length, render: mtRender });

  /* ───────────────────────── Owners ───────────────────────── */
  const ow = { q: '', sort: { key: 'name', dir: 1 } };
  const OW_TONE = { Active: 'good', Invited: 'info', Suspended: 'bad' };
  const DOC_STATES = ['On file', 'Expires soon', 'Missing', 'Expired'];
  const DOC_KEYS = ['Proof of insurance', 'Vessel registration', 'Owner contact form'];
  const PERMS = [['documents', 'Documents'], ['maintenance', 'Maintenance requests'], ['messages', 'Messages'], ['guests', 'Guest and vessel requests'], ['statements', 'Sample statements']];
  const docsBad = o => Object.values(o.docs || {}).filter(v => v !== 'On file').length;
  function owRender(root, params) {
    const s = S();
    root.innerHTML = A.head('Owners', `${plural(s.owners.length, 'owner account')}. Every name and record here is fictional sample data.`, '<button type="button" class="btn btn-primary" id="ow-new">Add an owner</button>') +
      `<div class="toolbar"><input class="inp grow" id="ow-q" type="search" placeholder="Search by name, email or slip" aria-label="Search owners" value="${esc(ow.q)}"></div><div class="panel" id="ow-host"></div>`;
    const draw = () => {
      const q = ow.q.toLowerCase();
      A.table($('#ow-host', root), {
        sort: ow.sort, rows: S().owners.filter(o => !q || `${o.name} ${o.email} ${o.slips.join(' ')}`.toLowerCase().includes(q)), onRow: o => owEdit(o.id), empty: '<b>No owners match.</b>Try a different search.',
        cols: [
          { key: 'name', label: 'Owner', render: o => `<b>${esc(o.name)}</b><span class="sub">${esc(o.email)}</span>` },
          { key: 'slips', label: 'Slips', get: o => o.slips.join(' '), render: o => o.slips.map(x => `<span class="tag">${esc(x)}</span>`).join(' ') || '<span class="sub">None assigned</span>' },
          { key: 'status', label: 'Account', render: o => A.tone(o.status, OW_TONE[o.status]) },
          { key: 'docs', label: 'Documents', get: docsBad, render: o => { const n = docsBad(o); return n ? A.tone(`${n} need attention`, 'warn') : A.tone('All on file', 'good'); } },
          { key: 'perms', label: 'Portal access', get: o => PERMS.filter(p => o.perms && o.perms[p[0]]).length, render: o => `${PERMS.filter(p => o.perms && o.perms[p[0]]).length} of ${PERMS.length} areas` },
        ],
      });
    };
    draw();
    $('#ow-q', root).oninput = e => { ow.q = e.target.value; draw(); };
    $('#ow-new', root).onclick = () => owEdit(null);
    deep('owners', params, p => { if (p === 'new') owEdit(null); else if (S().owners.find(o => o.id === p)) owEdit(p); });
  }
  function owEdit(id) {
    const s = S(), isNew = !id;
    const o = isNew ? { name: '', email: '', phone: '', slips: [], status: 'Invited', since: new Date().getFullYear(), prefs: { email: true, text: false, mail: false }, docs: Object.fromEntries(DOC_KEYS.map(k => [k, 'Missing'])), perms: { documents: true, maintenance: true, messages: true, guests: false, statements: false }, history: [] } : s.owners.find(x => x.id === id);
    if (!o) return;
    const hist = () => {
      const st = S(), x = st.owners.find(i => i.id === id) || o;
      const items = (x.history || []).map(h => ({ date: h.date, kind: h.kind, text: h.text })).concat(st.messages.filter(g => g.ownerId === id).map(g => ({ date: g.date, kind: g.from === 'owner' ? 'Message from owner' : 'Reply from staff', text: (g.subject ? g.subject + ': ' : '') + g.body })));
      items.sort((a, b) => (a.date < b.date ? 1 : -1));
      return items.map(h => `<li><time>${fmt(h.date, 'md')}</time><div><span class="tag">${esc(h.kind)}</span> ${esc(h.text)}</div></li>`).join('') || '<li><time></time><div>No history yet.</div></li>';
    };
    const reqs = s.maintenance.filter(m => m.by === id);
    const docKeys = Object.keys(o.docs || {});
    const body = `<h3>Profile</h3><div class="fgrid">
        ${fld('Name', txt('name', o.name, 'required autocomplete="off" placeholder="Jordan Avery"'), 'full')}
        ${fld('Email', txt('email', o.email, 'type="email" autocomplete="off" placeholder="jordan@example.com"'))}${fld('Phone', txt('phone', o.phone, 'type="tel" autocomplete="off" placeholder="(850) 555-0142"'))}
        ${fld('Owner since', txt('since', o.since, 'type="number" min="1980" max="2100"'))}${fld('Account status', `<select name="status">${opts(['Active', 'Invited', 'Suspended'], o.status)}</select>`)}</div>
      <h3>Assigned slips</h3><div class="ow-slips" role="group" aria-label="Assigned slips">${s.slips.map(x => { const other = x.ownerId && x.ownerId !== id ? s.owners.find(i => i.id === x.ownerId) : null; return `<label class="ow-slip${other ? ' is-other' : ''}"${other ? ` title="Currently assigned to ${esc(other.name)}"` : ''}><input type="checkbox" data-slip="${esc(x.id)}"${o.slips.includes(x.id) ? ' checked' : ''}><span>${esc(x.label)}</span></label>`; }).join('')}</div>
      <p class="note-demo">Slips shown with a dotted edge belong to another sample owner. Ticking one moves it to this owner.</p>
      <h3>Contact preferences</h3><div>${sw('pref_email', 'Email', o.prefs.email)}${sw('pref_text', 'Text message', o.prefs.text)}${sw('pref_mail', 'Postal mail', o.prefs.mail)}</div>
      <h3>Document checklist</h3><div class="fgrid">${docKeys.map((k, i) => fld(esc(k), `<select name="doc_${i}">${opts(DOC_STATES, o.docs[k])}</select>`)).join('')}</div>
      <h3>Portal permissions</h3><div>${PERMS.map(([k, l]) => sw('perm_' + k, l, o.perms && o.perms[k])).join('')}</div>
      ${isNew ? '' : `<h3>Maintenance requests</h3>${reqs.length ? `<ul class="list-rows ow-reqs">${reqs.map(m => `<a href="#/maintenance/${esc(m.id)}"><span class="what">${esc(m.title)}<small>${esc(m.loc)}, submitted ${fmt(m.submitted, 'md')}</small></span>${A.tone(m.status, MT_TONE[m.status])}</a>`).join('')}</ul>` : '<p class="ow-none">No requests from this owner.</p>'}
      <h3>Communication history</h3><ul class="tl" id="ow-hist">${hist()}</ul>
      <div class="ow-add">${fld('Add a note', '<input name="note" placeholder="Phone call, conversation at the dock" autocomplete="off">')}<button type="button" class="btn" data-act="note">Add note</button></div>
      <div class="ow-add">${fld('Reply to the owner', '<textarea name="reply" placeholder="Shown in the owner portal under Messages"></textarea>', '', 'demonstration, nothing is emailed')}<button type="button" class="btn" data-act="reply">Send reply</button></div>`}${ERR}`;
    A.drawer({
      title: isNew ? 'Add an owner' : o.name, sub: 'Fictional sample account.', body,
      foot: `<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save">${isNew ? 'Add owner' : 'Save changes'}</button>`,
      onMount: dlg => dlg.addEventListener('click', e => {
        const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act, v = A.values(dlg);
        if (act === 'cancel') return A.close();
        if (act === 'note') { if (!v.note) return MYC.toast('Write the note first'); MYC.set(st => { const x = st.owners.find(i => i.id === id); (x.history = x.history || []).unshift({ date: day(0), kind: 'Note', text: v.note }); }); $('[name=note]', dlg).value = ''; $('#ow-hist', dlg).innerHTML = hist(); return MYC.toast('Note added'); }
        if (act === 'reply') {
          if (!v.reply) return MYC.toast('Write the reply first');
          MYC.set(st => { const last = st.messages.filter(g => g.ownerId === id).slice(-1)[0]; st.messages.push({ id: MYC.uid('g'), ownerId: id, from: 'staff', date: new Date().toISOString(), subject: last ? last.subject : 'Message from the harbor office', body: v.reply, read: false }); MYC.log(`Reply sent to ${o.name}`, 'message'); });
          $('[name=reply]', dlg).value = ''; $('#ow-hist', dlg).innerHTML = hist(); return MYC.toast('Reply sent to the portal');
        }
        if (act === 'save') {
          if (!v.name) return fail(dlg, 'Add the owner\'s name.');
          const picked = [...dlg.querySelectorAll('[data-slip]:checked')].map(i => i.dataset.slip);
          MYC.set(st => {
            let x = isNew ? null : st.owners.find(i => i.id === id);
            if (isNew) { x = Object.assign({}, o, { id: MYC.uid('o') }); st.owners.push(x); st.statements[x.id] = []; MYC.log(`Owner added: ${v.name}`, 'owner'); }
            Object.assign(x, { name: v.name, email: v.email, phone: v.phone, since: v.since || x.since, status: v.status });
            x.prefs = { email: v.pref_email, text: v.pref_text, mail: v.pref_mail };
            docKeys.forEach((k, i) => { x.docs[k] = v['doc_' + i]; });
            x.perms = Object.fromEntries(PERMS.map(([k]) => [k, v['perm_' + k]]));
            st.slips.forEach(sl => {
              if (picked.includes(sl.id)) { if (sl.ownerId && sl.ownerId !== x.id) { const prev = st.owners.find(i => i.id === sl.ownerId); if (prev) prev.slips = prev.slips.filter(z => z !== sl.id); } sl.ownerId = x.id; }
              else if (sl.ownerId === x.id) sl.ownerId = null;
            });
            x.slips = picked;
          });
          A.close(); MYC.toast(isNew ? 'Owner added' : 'Owner saved');
        }
      }),
    });
  }
  A.register('owners', { title: 'Owners', group: 'Association', icon: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5M16 5.2a3 3 0 0 1 0 5.6M17.5 14.3c1.9.7 3.1 2.3 3.5 4.7"/>', render: owRender });

  /* ───────────────────────── Documents ───────────────────────── */
  const dc = { cat: '', q: '', access: '', sort: { key: 'added', dir: -1 } };
  const ACC = [['public', 'Public'], ['owners', 'Owners'], ['board', 'Board only']];
  const accName = k => (ACC.find(a => a[0] === k) || [k, k])[1];
  const size = n => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  function dcRender(root, params) {
    const s = S(), n = c => s.documents.filter(d => d.cat === c).length;
    root.innerHTML = A.head('Documents', 'Association documents by category, with who may open each one. The records here are placeholders, not Marbella Yacht Club documents.', '<button type="button" class="btn btn-primary" id="dc-up">Upload a document</button>') +
      `<div class="dc-wrap"><nav class="panel dc-cats" aria-label="Document categories"><button type="button" id="dc-c-all" data-cat="" aria-pressed="${!dc.cat}"><span>All documents</span><b class="num">${s.documents.length}</b></button>${MYC.DOC_CATS.map((c, i) => `<button type="button" id="dc-c-${i}" data-cat="${esc(c)}" aria-pressed="${dc.cat === c}"><span>${esc(c)}</span><b class="num">${n(c)}</b></button>`).join('')}</nav>
        <div class="stack"><div class="toolbar"><select class="inp dc-catsel" id="dc-catsel" aria-label="Category"><option value="">All documents (${s.documents.length})</option>${MYC.DOC_CATS.map(c => `<option value="${esc(c)}"${dc.cat === c ? ' selected' : ''}>${esc(c)} (${n(c)})</option>`).join('')}</select>
          <input class="inp grow" id="dc-q" type="search" placeholder="Search documents" aria-label="Search documents" value="${esc(dc.q)}">
          <select class="inp" id="dc-acc" aria-label="Access"><option value="">Any access</option>${opts(ACC, dc.access)}</select></div>
          <div class="panel" id="dc-host"></div></div></div>`;
    const draw = () => {
      const q = dc.q.toLowerCase(), host = $('#dc-host', root);
      A.table(host, {
        sort: dc.sort, rows: S().documents.filter(d => (!dc.cat || d.cat === dc.cat) && (!dc.access || d.access === dc.access) && (!q || `${d.title} ${d.cat}`.toLowerCase().includes(q))), onRow: d => dcOpen(d.id),
        empty: '<b>No documents here yet.</b>Upload one, or choose another category.',
        cols: [
          { key: 'title', label: 'Title', render: d => `<b>${esc(d.title)}</b><span class="sub">${d.sample ? 'Placeholder record' : 'Added in this demonstration'}</span>` },
          { key: 'cat', label: 'Category' },
          { key: 'access', label: 'Access', render: d => `<select class="dc-acc" data-acc="${esc(d.id)}" aria-label="Access for ${esc(d.title)}">${opts(ACC, d.access)}</select>` },
          { key: 'added', label: 'Added', render: d => fmt(d.added) },
          { key: 'size', label: 'Size', num: true, get: d => parseFloat(d.size) * (/MB/.test(d.size) ? 1024 : 1), render: d => esc(d.size) },
        ],
      });
      host.onchange = e => { const sel = e.target.closest('[data-acc]'); if (sel) { MYC.set(st => { const d = st.documents.find(x => x.id === sel.dataset.acc); if (d) { d.access = sel.value; MYC.log(`Document access changed: ${d.title} is now ${accName(sel.value)}`, 'document'); } }); MYC.toast('Access updated'); } };
    };
    draw();
    $('.dc-cats', root).onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { dc.cat = b.dataset.cat; A.rerender(); } };
    $('#dc-catsel', root).onchange = e => { dc.cat = e.target.value; A.rerender(); };
    $('#dc-q', root).oninput = e => { dc.q = e.target.value; draw(); };
    $('#dc-acc', root).onchange = e => { dc.access = e.target.value; draw(); };
    $('#dc-up', root).onclick = dcUpload;
    deep('documents', params, p => { if (p === 'upload') dcUpload(); else if (S().documents.find(d => d.id === p)) dcOpen(p); });
  }
  function dcOpen(id) {
    const d = S().documents.find(x => x.id === id); if (!d) return;
    A.modal({
      title: d.title, sub: `${esc(d.cat)}, ${esc(accName(d.access))}`,
      body: `<div class="dc-sheet">${d.sample ? '<b>Placeholder.</b> The association\'s actual document would be uploaded here by management.' : `<b>${esc(d.file || d.title)}</b> Only the file name and size were recorded. The file itself is not stored in the demonstration.`}</div>
        <div class="fgrid">${fld('Title', txt('title', d.title, 'required'), 'full')}${fld('Category', `<select name="cat">${opts(MYC.DOC_CATS, d.cat)}</select>`)}${fld('Who may open it', `<select name="access">${opts(ACC, d.access)}</select>`)}</div>
        <dl class="kv"><dt>Added</dt><dd>${fmt(d.added)}</dd><dt>Size</dt><dd>${esc(d.size)}</dd><dt>Type</dt><dd>${esc(d.kind || 'File')}</dd></dl>${ERR}`,
      foot: '<button type="button" class="btn btn-danger spacer" data-act="remove">Remove</button><button type="button" class="btn btn-quiet" data-act="cancel">Close</button><button type="button" class="btn btn-primary" data-act="save">Save changes</button>',
      onMount: dlg => dlg.addEventListener('click', async e => {
        const b = e.target.closest('[data-act]'); if (!b) return; const v = A.values(dlg);
        if (b.dataset.act === 'cancel') return A.close();
        if (b.dataset.act === 'remove') { if (await A.confirm(`Remove "${d.title}"?`, 'Remove')) { MYC.set(st => { st.documents = st.documents.filter(x => x.id !== id); MYC.log(`Document removed: ${d.title}`, 'document'); }); A.close(); MYC.toast('Document removed'); } return; }
        if (!v.title) return fail(dlg, 'Give the document a title.');
        MYC.set(st => Object.assign(st.documents.find(x => x.id === id), { title: v.title, cat: v.cat, access: v.access }));
        A.close(); MYC.toast('Document saved');
      }),
    });
  }
  function dcUpload() {
    let file = null;
    A.modal({
      title: 'Upload a document', sub: 'Only the file name and size are read. The file itself is not stored in the demonstration.',
      body: `<label class="field"><span>File</span><input type="file" id="dc-file"></label>
        <div class="fgrid">${fld('Title', txt('title', '', 'required placeholder="Shown to owners"'), 'full')}${fld('Category', `<select name="cat">${opts(MYC.DOC_CATS, dc.cat || MYC.DOC_CATS[3])}</select>`)}${fld('Who may open it', `<select name="access">${opts(ACC, 'owners')}</select>`)}</div>${ERR}`,
      foot: '<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="add">Add document</button>',
      onMount: dlg => {
        $('#dc-file', dlg).onchange = e => { file = e.target.files[0] || null; const t = $('[name=title]', dlg); if (file && !t.value) t.value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '); };
        dlg.addEventListener('click', e => {
          const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'cancel') return A.close();
          const v = A.values(dlg);
          if (!file) return fail(dlg, 'Choose a file to add.');
          if (!v.title) return fail(dlg, 'Give the document a title.');
          const ext = (/\.([^.]+)$/.exec(file.name) || [, 'file'])[1].toUpperCase().slice(0, 5);
          MYC.set(st => { st.documents.unshift({ id: MYC.uid('d'), title: v.title, cat: v.cat, access: v.access, added: day(0), size: size(file.size), kind: ext, sample: false, file: file.name }); MYC.log(`Document added: ${v.title}`, 'document'); });
          A.close(); MYC.toast('Document added');
        });
      },
    });
  }
  A.register('documents', { title: 'Documents', group: 'Association', icon: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>', render: dcRender });

  /* ───────────────────────── Announcements ───────────────────────── */
  const AN_TONE = { Live: 'good', Scheduled: 'info', Draft: 'mute', Expired: 'mute' }, AN_PRI = { Urgent: 'bad', Important: 'warn' };
  function anWhere(a) {
    const st = MYC.annState(a), pub = a.audience === 'public';
    const span = `from ${fmt(a.publish, 'md')}${a.expires ? ' to ' + fmt(a.expires, 'md') : ', with no end date'}`;
    if (st === 'Draft') return 'Not shown: saved as a draft.';
    if (st === 'Expired') return `Not shown: expired on ${fmt(a.expires, 'md')}.`;
    if (st === 'Scheduled') return pub ? `Scheduled. Will show on the public website and in the owner portal ${span}.` : `Owners only. Scheduled to show in the owner portal ${span}.`;
    return pub ? `Shows on the public website and in the owner portal ${span}.` : `Owners only. Shows in the owner portal ${span}.`;
  }
  function anRender(root, params) {
    const s = S(), groups = ['Live', 'Scheduled', 'Draft', 'Expired'];
    const item = a => `<button type="button" data-an="${esc(a.id)}"><span class="what"><b>${esc(a.title)}</b><small>${esc(a.type)}. ${esc(anWhere(a))}</small></span><span class="an-chips">${a.priority !== 'Normal' ? A.tone(a.priority, AN_PRI[a.priority]) : ''}${A.tone(a.audience === 'public' ? 'Public' : 'Owners only', a.audience === 'public' ? 'info' : 'mute')}</span></button>`;
    const seen = aud => { const l = MYC.announcements(aud); return l.length ? `<ul class="an-seen">${l.map(a => `<li><b>${esc(a.title)}</b>${a.priority !== 'Normal' ? ' ' + A.tone(a.priority, AN_PRI[a.priority]) : ''}<p>${esc(a.body)}</p><small>${a.expires ? 'Until ' + fmt(a.expires, 'md') : 'No end date'}</small></li>`).join('')}</ul>` : '<div class="empty">Nothing is showing right now.</div>'; };
    root.innerHTML = A.head('Announcements', 'Post an update for the public website, for owners, or both. Expired announcements come down on their own.', '<button type="button" class="btn btn-primary" id="an-new">New announcement</button>') +
      `<div class="cols-main"><div class="stack">${groups.map(g => { const l = s.announcements.filter(a => MYC.annState(a) === g).sort((a, b) => (a.publish < b.publish ? 1 : -1)); return `<section class="panel"><div class="panel-h"><h2>${g} ${A.tone(String(l.length), AN_TONE[g])}</h2></div>${l.length ? `<div class="list-rows an-list">${l.map(item).join('')}</div>` : `<div class="empty">No ${g.toLowerCase()} announcements.</div>`}</section>`; }).join('')}</div>
        <aside class="stack"><section class="panel"><div class="panel-h"><h2>What visitors see now</h2><a href="index.html" target="_blank" rel="noopener">Open the website</a></div>${seen('public')}</section>
          <section class="panel"><div class="panel-h"><h2>What owners see now</h2><a href="portal.html" target="_blank" rel="noopener">Open the portal</a></div>${seen('owners')}</section></aside></div>`;
    $('#an-new', root).onclick = () => anEdit(null);
    root.onclick = e => { const b = e.target.closest('[data-an]'); if (b) anEdit(b.dataset.an); };
    deep('announcements', params, p => { if (p === 'new') anEdit(null); else if (S().announcements.find(a => a.id === p)) anEdit(p); });
  }
  function anEdit(id, copy) {
    const isNew = !id, src = copy || (isNew ? null : S().announcements.find(x => x.id === id));
    const a = src ? clone(src) : { title: '', body: '', type: MYC.ANN_TYPES[0], audience: 'owners', priority: 'Normal', publish: day(0), expires: day(7), draft: false };
    const read = dlg => { const v = A.values(dlg); return { title: v.title, body: v.body, type: v.type, audience: v.audience, priority: v.priority, publish: v.publish || day(0), expires: v.expires || null, draft: v.draft }; };
    A.drawer({
      title: isNew ? 'New announcement' : 'Edit announcement', sub: 'Demonstration. Nothing is emailed or texted.',
      body: `${fld('Title', txt('title', a.title, 'required autocomplete="off" placeholder="Short and specific"'))}${fld('Message', area('body', a.body, 'placeholder="What owners or visitors need to know"'))}
        <div class="fgrid">${fld('Who sees it', `<select name="audience">${opts([['owners', 'Owners only'], ['public', 'Public website and owners']], a.audience)}</select>`)}${fld('Priority', `<select name="priority">${opts(['Normal', 'Important', 'Urgent'], a.priority)}</select>`)}
          ${fld('Type', `<select name="type">${opts(MYC.ANN_TYPES, a.type)}</select>`, 'full')}
          ${fld('Publish date', txt('publish', a.publish, 'type="date"'))}${fld('Expiration date', txt('expires', a.expires, 'type="date"'), '', 'optional')}</div>
        ${sw('draft', 'Save as a draft', a.draft)}
        <p class="an-where" id="an-where" role="status">${esc(anWhere(a))}</p>${ERR}`,
      foot: `${isNew ? '' : '<button type="button" class="btn btn-danger" data-act="remove">Remove</button><button type="button" class="btn btn-quiet spacer" data-act="dup">Duplicate</button>'}<button type="button" class="btn btn-quiet" data-act="cancel">Cancel</button><button type="button" class="btn btn-primary" data-act="save" id="an-save">${a.draft ? 'Save draft' : (isNew ? 'Publish' : 'Save changes')}</button>`,
      onMount: dlg => {
        const sync = () => { const v = read(dlg), stt = MYC.annState(v); $('#an-where', dlg).textContent = anWhere(v); $('#an-save', dlg).textContent = stt === 'Draft' ? 'Save draft' : !isNew ? 'Save changes' : stt === 'Expired' ? 'Save' : stt === 'Scheduled' ? 'Schedule' : 'Publish'; };
        dlg.addEventListener('input', sync); dlg.addEventListener('change', sync); sync();
        dlg.addEventListener('click', async e => {
          const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act, v = read(dlg);
          if (act === 'cancel') return A.close();
          if (act === 'remove') { if (await A.confirm(`Remove "${a.title}"?`, 'Remove')) { MYC.set(st => { st.announcements = st.announcements.filter(x => x.id !== id); MYC.log(`Announcement removed: ${a.title}`, 'announcement'); }); A.close(); MYC.toast('Announcement removed'); } return; }
          if (act === 'dup') { A.close(); return anEdit(null, Object.assign({}, v, { title: (v.title || a.title) + ' (copy)', draft: true })); }
          if (!v.title) return fail(dlg, 'Give the announcement a title.');
          if (v.expires && v.expires < v.publish) return fail(dlg, 'The expiration date is before the publish date.');
          MYC.set(st => {
            if (isNew) st.announcements.unshift(Object.assign({ id: MYC.uid('n') }, v)); else Object.assign(st.announcements.find(x => x.id === id), v);
            const state = MYC.annState(v); MYC.log(`Announcement ${state === 'Live' ? 'published' : state === 'Scheduled' ? 'scheduled' : state === 'Draft' ? 'saved as a draft' : 'saved'}: ${v.title}`, 'announcement');
          });
          A.close(); const state = MYC.annState(v); MYC.toast(state === 'Live' ? 'Published' : state === 'Scheduled' ? 'Scheduled' : state === 'Draft' ? 'Draft saved' : 'Saved. It has already expired');
        });
      },
    });
  }
  A.register('announcements', { title: 'Announcements', group: 'Association', icon: '<path d="M4 10v4h3l7 4V6l-7 4zM17 9.5a3.5 3.5 0 0 1 0 5M8 14.5l1 4.5"/>', render: anRender });

  /* ───────────────────────── Website content ───────────────────────── */
  const WEB = [['home', 'Homepage', ['heroTitle', 'heroSub', 'heroImg']], ['glance', 'Marina at a glance', ['glance']], ['rentals', 'Rentals and questions', ['rentalInfo', 'faqs']], ['contact', 'Contact and webcam', ['contact', 'webcamUrl', 'webcamNote']], ['gallery', 'Photo gallery', ['gallery']], ['places', 'Local destinations', ['destinations']]];
  const web = { tab: 'home', draft: null, dirty: new Set() };
  const SHAPE = { heroTitle: '', heroSub: '', heroImg: '', glance: [], rentalInfo: '', contact: { email: '', phone: '', address: '' }, webcamUrl: '', webcamNote: '', faqs: [], gallery: [], destinations: [] };
  const defaults = () => Object.assign(clone(SHAPE), clone(window.MYC_SITE_DEFAULTS || {}));
  function webSync() {
    const site = Object.assign(clone(SHAPE), clone(S().site || {}));
    site.contact = Object.assign({ email: '', phone: '', address: '' }, site.contact || {});
    if (!web.draft) web.draft = site;
    WEB.forEach(([g, , keys]) => { if (!web.dirty.has(g)) keys.forEach(k => { web.draft[k] = site[k]; }); });
  }
  const getP = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setP = (o, path, val) => { const ks = path.split('.'), last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = val; };
  const pin = (path, attrs) => `<input data-p="${path}" value="${esc(getP(web.draft, path) || '')}" ${attrs || ''}>`;
  const parea = (path, attrs) => `<textarea data-p="${path}" ${attrs || ''}>${esc(getP(web.draft, path) || '')}</textarea>`;
  const rowBtns = (list, i, n) => `<div class="web-rowbtn"><button type="button" class="btn btn-quiet btn-sm" data-up="${list}.${i}" aria-label="Move up"${i === 0 ? ' disabled' : ''}>Up</button><button type="button" class="btn btn-quiet btn-sm" data-down="${list}.${i}" aria-label="Move down"${i === n - 1 ? ' disabled' : ''}>Down</button><button type="button" class="btn btn-danger btn-sm" data-del="${list}.${i}">Remove</button></div>`;
  function webBody() {
    const d = web.draft, photos = window.MYC_PHOTOS || [];
    if (web.tab === 'home') return `${fld('Headline', parea('heroTitle', 'rows="2" class="web-short"'))}${fld('Supporting text', parea('heroSub', 'placeholder="One or two sentences introducing the marina"'))}
      <div class="field"><span>Hero photograph</span>${photos.length ? `<div class="web-photos" role="radiogroup" aria-label="Hero photograph">${photos.map(p => `<label class="web-photo"><input type="radio" name="heroImg" data-p="heroImg" value="${esc(p.src)}"${d.heroImg === p.src ? ' checked' : ''}><img src="${esc(p.src)}" alt="" loading="lazy"><span>${esc(p.label || p.src)}</span></label>`).join('')}</div>` : '<p class="web-none">No photographs have been added to the library yet. Once photographs are loaded, choose the homepage image here.</p>'}</div>`;
    if (web.tab === 'glance') return `<p class="web-help">Short facts shown on the homepage. Use only details the club has confirmed.</p><div class="web-list">${d.glance.map((r, i) => `<div class="web-row"><div class="fgrid">${fld('Label', pin(`glance.${i}.k`))}${fld('Detail', parea(`glance.${i}.v`, 'rows="2" class="web-short"'))}</div>${rowBtns('glance', i, d.glance.length)}</div>`).join('') || '<p class="web-none">No rows yet.</p>'}</div><button type="button" class="btn" data-add="glance">Add a row</button>`;
    if (web.tab === 'rentals') return `${fld('Rental information', parea('rentalInfo', 'rows="5" placeholder="How rentals work and who to contact"'))}<h3 class="web-h">Frequently asked questions</h3><div class="web-list">${d.faqs.map((r, i) => `<div class="web-row"><div class="fgrid">${fld('Question', pin(`faqs.${i}.q`), 'full')}${fld('Answer', parea(`faqs.${i}.a`), 'full')}</div>${rowBtns('faqs', i, d.faqs.length)}</div>`).join('') || '<p class="web-none">No questions yet.</p>'}</div><button type="button" class="btn" data-add="faqs">Add a question</button>`;
    if (web.tab === 'contact') return `<div class="fgrid">${fld('Email', pin('contact.email', 'type="email"'))}${fld('Phone', pin('contact.phone', 'type="tel"'))}${fld('Address', parea('contact.address', 'rows="2" class="web-short"'), 'full')}
      ${fld('Webcam link', pin('webcamUrl', 'type="url" placeholder="https://"'), 'full', 'the page visitors are sent to')}${fld('Webcam note', parea('webcamNote', 'rows="2" class="web-short"'), 'full', 'optional')}</div>`;
    if (web.tab === 'gallery') {
      const free = photos.filter(p => !d.gallery.some(g => g.src === p.src));
      return `<p class="web-help">Switch a photograph off to hide it from the public site without deleting it.</p><div class="web-list">${d.gallery.map((g, i) => `<div class="web-row web-gal"><img src="${esc(g.src)}" alt="" loading="lazy"><div class="stack">${fld('Caption', pin(`gallery.${i}.cap`))}<label class="switch"><span>Show on the website</span><input type="checkbox" data-p="gallery.${i}.on"${g.on !== false ? ' checked' : ''}></label></div></div>`).join('') || '<p class="web-none">The gallery has no photographs yet.</p>'}</div>
        ${free.length ? `<div class="web-addrow"><select class="inp" id="web-galpick" aria-label="Photograph to add">${free.map(p => `<option value="${esc(p.src)}">${esc(p.label || p.src)}</option>`).join('')}</select><button type="button" class="btn" data-add="gallery">Add from the library</button></div>` : ''}`;
    }
    return `<p class="web-help">Nearby places shown in the harbor guide. They are not operated by Marbella Yacht Club.</p><div class="web-list">${d.destinations.map((g, i) => `<div class="web-row"><div class="fgrid">${fld('Name', pin(`destinations.${i}.name`), 'full')}${fld('Description', parea(`destinations.${i}.text`), 'full')}</div><label class="switch"><span>Show on the website</span><input type="checkbox" data-p="destinations.${i}.on"${g.on !== false ? ' checked' : ''}></label></div>`).join('') || '<p class="web-none">No destinations yet.</p>'}</div><button type="button" class="btn" data-add="destinations">Add a destination</button>`;
  }
  function webRender(root) {
    webSync();
    const grp = WEB.find(w => w[0] === web.tab), dirty = web.dirty.has(web.tab);
    root.innerHTML = A.head('Website content', 'Change the public website here. No code needed.', '<a class="btn" href="index.html" target="_blank" rel="noopener">View the public website</a>') +
      `<div class="web-wrap"><div class="stack"><div class="web-tabs" role="tablist" aria-label="Website content groups">${WEB.map(([k, l]) => `<button type="button" role="tab" id="web-tab-${k}" data-tab="${k}" aria-selected="${web.tab === k}">${l}${web.dirty.has(k) ? '<i aria-label="unsaved changes"></i>' : ''}</button>`).join('')}</div>
        <select class="inp web-tabsel" id="web-tabsel" aria-label="Content group">${WEB.map(([k, l]) => `<option value="${k}"${web.tab === k ? ' selected' : ''}>${l}${web.dirty.has(k) ? ' (unsaved)' : ''}</option>`).join('')}</select>
        <section class="panel"><div class="panel-h"><h2>${grp[1]}</h2><span class="web-state" id="web-state">${dirty ? 'Unsaved changes' : 'Saved'}</span></div><div class="panel-b web-form" id="web-form">${webBody()}</div>
          <div class="dlg-f web-foot"><button type="button" class="btn btn-quiet spacer" id="web-restore">Restore the original text</button><button type="button" class="btn btn-primary" id="web-save">Save changes</button></div></section></div>
        <aside class="panel web-side"><div class="panel-h"><h2>Edited elsewhere</h2></div><div class="list-rows"><a href="#/slips"><span class="what">Public slip availability<small>Statuses and what each slip shows publicly</small></span></a><a href="#/announcements"><span class="what">Announcements<small>Public and owner notices, with expiry</small></span></a><a href="marina.html" target="_blank" rel="noopener"><span class="what">Open the public slip map</span></a></div></aside></div>`;
    const form = $('#web-form', root), touch = () => { web.dirty.add(web.tab); $('#web-state', root).textContent = 'Unsaved changes'; };
    const onEdit = e => { const i = e.target.closest('[data-p]'); if (!i) return; if (i.type === 'radio' && !i.checked) return; setP(web.draft, i.dataset.p, i.type === 'checkbox' ? i.checked : i.value); touch(); };
    form.oninput = onEdit; form.onchange = onEdit;
    form.onclick = e => {
      const mv = (path, dir) => { const [list, i] = path.split('.'), a = web.draft[list], j = +i + dir; if (j < 0 || j >= a.length) return; [a[+i], a[j]] = [a[j], a[+i]]; touch(); form.innerHTML = webBody(); const again = form.querySelector(`[data-${dir < 0 ? 'up' : 'down'}="${list}.${j}"]:not([disabled])`) || form.querySelector(`[data-${dir < 0 ? 'down' : 'up'}="${list}.${j}"]`); if (again) again.focus(); };
      let b;
      if ((b = e.target.closest('[data-up]'))) return mv(b.dataset.up, -1);
      if ((b = e.target.closest('[data-down]'))) return mv(b.dataset.down, 1);
      if ((b = e.target.closest('[data-del]'))) { const [list, i] = b.dataset.del.split('.'); web.draft[list].splice(+i, 1); touch(); form.innerHTML = webBody(); return; }
      if ((b = e.target.closest('[data-add]'))) {
        const k = b.dataset.add;
        if (k === 'glance') web.draft.glance.push({ k: '', v: '' }); else if (k === 'faqs') web.draft.faqs.push({ q: '', a: '' }); else if (k === 'destinations') web.draft.destinations.push({ name: '', text: '', on: true });
        else if (k === 'gallery') { const src = $('#web-galpick', form).value, p = (window.MYC_PHOTOS || []).find(x => x.src === src); if (p) web.draft.gallery.push({ src: p.src, cap: p.label || '', on: true }); }
        touch(); form.innerHTML = webBody(); const rows = form.querySelectorAll('.web-row'), f = rows.length && rows[rows.length - 1].querySelector('input,textarea'); if (f) f.focus();
      }
    };
    const pick = k => { web.tab = k; A.rerender(); };
    $('.web-tabs', root).onclick = e => { const b = e.target.closest('[data-tab]'); if (b) pick(b.dataset.tab); };
    $('#web-tabsel', root).onchange = e => pick(e.target.value);
    $('#web-save', root).onclick = () => {
      const keys = grp[2];
      if (web.tab === 'glance') web.draft.glance = web.draft.glance.filter(r => (r.k || '').trim() || (r.v || '').trim());
      if (web.tab === 'rentals') web.draft.faqs = web.draft.faqs.filter(r => (r.q || '').trim() || (r.a || '').trim());
      if (web.tab === 'places') web.draft.destinations = web.draft.destinations.filter(r => (r.name || '').trim() || (r.text || '').trim());
      web.dirty.delete(web.tab);
      MYC.set(st => { st.site = st.site || {}; keys.forEach(k => { st.site[k] = clone(web.draft[k]); }); MYC.log(`Website updated: ${grp[1]}`, 'website'); });
      MYC.toast('Website updated');
    };
    $('#web-restore', root).onclick = async () => {
      if (!(await A.confirm(`Restore the original ${grp[1].toLowerCase()} content? Your edits to this group will be replaced.`, 'Restore'))) return;
      const def = defaults(); web.dirty.delete(web.tab);
      MYC.set(st => { st.site = st.site || {}; grp[2].forEach(k => { st.site[k] = clone(def[k]); }); MYC.log(`Website content restored: ${grp[1]}`, 'website'); });
      MYC.toast('Original text restored');
    };
  }
  A.register('website', { title: 'Website content', group: 'Website', icon: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><path d="M3 9h18M7 6.8h.01M10 6.8h.01"/>', render: webRender });

  /* ───────────────────────── Reports ───────────────────────── */
  // Series colours checked with the dataviz palette validator against the paper surface (#FCFAF5): both pass every check.
  const C1 = '#2A6FA0', C2 = '#B8862D';
  let rpAnimated = false, rpRO = null;
  const months = () => { const out = [], d = new Date(); for (let i = 11; i >= 0; i--) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push({ short: m.toLocaleDateString('en-US', { month: 'short' }), long: m.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) }); } return out; };
  const ticks = max => { const raw = Math.max(max, 1) / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw - 1e-9), top = Math.ceil(max / step - 1e-9) * step, t = []; for (let v = 0; v <= top + 1e-9; v += step) t.push(+v.toFixed(4)); return t; };
  const svgEl = (tag, attrs) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  // Time-series chart (line or column) drawn at the host's real pixel width so type stays legible on phones.
  function tsChart(host, o) {
    const M = months(), n = 12, fv = o.fmt || (v => v.toLocaleString());
    host.classList.add('rp-chart'); host.innerHTML = '';
    const tip = document.createElement('div'); tip.className = 'rp-tip'; tip.setAttribute('aria-hidden', 'true');
    let svg = null, geom = null, idx = -1;
    function draw() {
      const w = Math.max(240, Math.floor(host.clientWidth)), h = 220, ml = 40, mr = o.kind === 'col' ? 10 : 46, mt_ = 16, mb = 26;
      const tk = o.yTicks || ticks(Math.max(...o.series.flatMap(s => s.values))), top = tk[tk.length - 1], iw = w - ml - mr, ih = h - mt_ - mb;
      const x = i => (o.kind === 'col' ? ml + iw * (i + .5) / n : ml + iw * i / (n - 1)), y = v => mt_ + ih * (1 - v / top);
      const every = iw / n < 22 ? 3 : iw / n < 34 ? 2 : 1;
      if (svg) svg.remove();
      svg = svgEl('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}`, tabindex: 0, role: 'img', 'aria-label': o.label + ' Use the left and right arrow keys to read each month.' });
      let g = '';
      tk.forEach(t => { g += `<line x1="${ml}" x2="${w - mr}" y1="${y(t)}" y2="${y(t)}" class="rp-grid${t === 0 ? ' rp-base' : ''}"/><text x="${ml - 7}" y="${y(t) + 4}" text-anchor="end" class="rp-tick">${esc((o.fmtTick || fv)(t))}</text>`; });
      M.forEach((m, i) => { if ((n - 1 - i) % every === 0) g += `<text x="${x(i)}" y="${h - 7}" text-anchor="middle" class="rp-tick">${m.short}</text>`; });
      const ends = [];
      o.series.forEach((s, si) => {
        if (o.kind === 'col') {
          const bw = Math.min(24, iw / n * .62), peak = s.values.indexOf(Math.max(...s.values));
          s.values.forEach((v, i) => { const x0 = x(i) - bw / 2, x1 = x(i) + bw / 2, yt = y(v), yb = y(0), r = Math.min(4, (yb - yt) / 2); g += `<path class="rp-bar" data-i="${i}" style="--i:${i}" fill="${s.color}" d="M${x0} ${yb}V${yt + r}Q${x0} ${yt} ${x0 + r} ${yt}H${x1 - r}Q${x1} ${yt} ${x1} ${yt + r}V${yb}Z"/>`; });
          g += `<text x="${x(peak)}" y="${y(s.values[peak]) - 6}" text-anchor="middle" class="rp-end">${esc(fv(s.values[peak]))}</text>`;
        } else {
          const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
          if (o.area && si === 0) g += `<path class="rp-area" fill="${s.color}" d="${d}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z"/>`;
          g += `<path class="rp-line" style="--i:${si}" stroke="${s.color}" pathLength="1" d="${d}"/><circle class="rp-dot" cx="${x(n - 1)}" cy="${y(s.values[n - 1])}" r="4.5" fill="${s.color}"/>`;
          ends.push({ y: y(s.values[n - 1]), text: fv(s.values[n - 1]) });
        }
      });
      ends.sort((a, b) => a.y - b.y).forEach((e, i, a) => { if (i && e.y - a[i - 1].y < 14) return; g += `<text x="${x(n - 1) + 9}" y="${e.y + 4}" class="rp-end">${esc(e.text)}</text>`; });
      g += `<line class="rp-cross" x1="0" x2="0" y1="${mt_}" y2="${mt_ + ih}" visibility="hidden"/>` + o.series.map((s, si) => (o.kind === 'col' ? '' : `<circle class="rp-dot rp-hover" data-s="${si}" r="4.5" fill="${s.color}" visibility="hidden"/>`)).join('') + `<rect class="rp-hit" x="${ml}" y="${mt_}" width="${iw}" height="${ih}" fill="transparent"/>`;
      svg.innerHTML = g; host.insertBefore(svg, host.firstChild); host.appendChild(tip);
      geom = { w, ml, iw, x, y };
      const at = e => { const r = svg.getBoundingClientRect(), px = e.clientX - r.left; return Math.max(0, Math.min(n - 1, o.kind === 'col' ? Math.floor((px - ml) / iw * n) : Math.round((px - ml) / iw * (n - 1)))); };
      svg.addEventListener('pointermove', e => show(at(e))); svg.addEventListener('pointerdown', e => show(at(e)));
      svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide);
      svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) show(idx < 0 ? n - 1 : idx); });
      svg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(Math.max(0, Math.min(n - 1, (idx < 0 ? n - 1 : idx) + (e.key === 'ArrowLeft' ? -1 : 1)))); } else if (e.key === 'Escape') hide(); });
    }
    function show(i) {
      idx = i; const cx = geom.x(i), cross = svg.querySelector('.rp-cross');
      cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', o.kind === 'col' ? 'hidden' : 'visible');
      svg.querySelectorAll('.rp-hover').forEach(c => { const s = o.series[+c.dataset.s]; c.setAttribute('cx', cx); c.setAttribute('cy', geom.y(s.values[i])); c.setAttribute('visibility', 'visible'); });
      svg.querySelectorAll('.rp-bar').forEach(b => b.classList.toggle('is-on', +b.dataset.i === i));
      tip.textContent = ''; const t = document.createElement('p'); t.textContent = M[i].long; tip.appendChild(t);
      o.series.forEach(s => { const row = document.createElement('div'), key = document.createElement('i'), val = document.createElement('b'), nm = document.createElement('span'); key.style.background = s.color; val.textContent = fv(s.values[i]); nm.textContent = s.name; row.append(key, val, nm); tip.appendChild(row); });
      tip.classList.add('on'); const tw = tip.offsetWidth; tip.style.left = (cx + 12 + tw > geom.w ? Math.max(0, cx - 12 - tw) : cx + 12) + 'px';
    }
    function hide() { if (!svg) return; tip.classList.remove('on'); svg.querySelector('.rp-cross').setAttribute('visibility', 'hidden'); svg.querySelectorAll('.rp-hover').forEach(c => c.setAttribute('visibility', 'hidden')); svg.querySelectorAll('.rp-bar.is-on').forEach(b => b.classList.remove('is-on')); }
    draw(); host._draw = draw; host._w = host.clientWidth;
  }
  const dataTable = (cols, rows) => `<details class="rp-data"><summary>View the data</summary><div class="tbl-wrap"><table class="tbl"><thead><tr>${cols.map((c, i) => `<th scope="col"${i ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => (i ? `<td class="num">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  const legend = items => `<p class="rp-legend">${items.map(([name, color, kind]) => `<span><i class="${kind === 'bar' ? 'rp-key-bar' : 'rp-key-line'}" style="background:${color}"></i>${esc(name)}</span>`).join('')}</p>`;
  const card = (id, title, summary, extra, table, wide) => `<section class="panel rp-card${wide ? ' rp-wide' : ''}"><div class="panel-h"><h2>${esc(title)}</h2><span class="tag">Demonstration data</span></div><div class="panel-b"><p class="rp-sum">${summary}</p>${extra || ''}<div id="${id}"></div>${table}</div></section>`;

  function rpRender(root) {
    const s = S(), R = s.reports, M = months(), sum = a => a.reduce((x, y) => x + y, 0), last = a => a[a.length - 1];
    const total = s.slips.length, cnt = k => s.slips.filter(x => x.status === k).length, inUse = cnt('occupied') + cnt('owner') + cnt('reserved');
    const occNow = total ? Math.round(inUse / total * 100) : 0, inq = sum(R.inquiries), conf = sum(R.confirmed), rate = inq ? Math.round(conf / inq * 100) : 0;
    const openM = s.maintenance.filter(m => m.status !== 'Completed'), peakO = R.occupancy.indexOf(Math.max(...R.occupancy)), peakI = R.inquiries.indexOf(Math.max(...R.inquiries));
    const statusRows = Object.keys(MYC.STATUS).map(k => [k, MYC.STATUS[k], cnt(k)]), maxS = Math.max(1, ...statusRows.map(r => r[2]));
    const t0 = day(0), t60 = day(60);
    const opening = s.slips.filter(x => x.resTo && x.resTo >= t0 && x.resTo <= t60).map(x => ({ slip: x.label, what: 'Reservation ends', date: x.resTo }))
      .concat(s.vessels.filter(v => v.depart && v.depart >= t0 && v.depart <= t60).map(v => ({ slip: v.slipId, what: `${v.name} departs`, date: v.depart }))).sort((a, b) => (a.date < b.date ? -1 : 1));
    const cats = MYC.MAINT_CATS.map(c => { const l = s.maintenance.filter(m => m.category === c); return [c, l.filter(m => m.status !== 'Completed').length, l.filter(m => m.status === 'Completed').length]; }), maxC = Math.max(1, ...cats.map(c => c[1] + c[2]));
    const hrs = v => `${v} hrs`;

    root.classList.toggle('rp-anim', !rpAnimated);
    root.innerHTML = A.head('Reports', '<b class="rp-flag">All figures are demonstration data.</b> The monthly series are samples. Slip and maintenance figures are read from the sample records in this browser, so they change as you edit them.') +
      `<div class="stats">
        <div class="stat"><span>Slips in use now</span><b>${occNow}%</b><small>${inUse} of ${total} sample slips</small></div>
        <div class="stat"><span>Inquiries, last 12 months</span><b>${inq}</b><small>Sample series</small></div>
        <div class="stat"><span>Inquiries confirmed</span><b>${rate}%</b><small>${conf} of ${inq}</small></div>
        <div class="stat"><span>Average first response</span><b>${last(R.response)} hrs</b><small>${M[11].long}</small></div>
        <div class="stat"><span>Open maintenance requests</span><b>${openM.length}</b><small>${openM.filter(m => m.priority === 'Urgent' || m.priority === 'High').length} high or urgent</small></div>
      </div>
      <div class="rp-grid-wrap">
        ${card('rp-occ', 'Slip occupancy over time', `Occupancy peaked at ${Math.max(...R.occupancy)}% in ${M[peakO].long} and stands at ${last(R.occupancy)}% for ${M[11].long}.`, '', dataTable(['Month', 'Occupancy'], M.map((m, i) => [m.long, R.occupancy[i] + '%'])), true)}
        ${card('rp-inq', 'Rental inquiry volume', `${inq} inquiries in twelve months. The busiest month was ${M[peakI].long} with ${R.inquiries[peakI]}.`, '', dataTable(['Month', 'Inquiries'], M.map((m, i) => [m.long, R.inquiries[i]])))}
        ${card('rp-conv', 'Inquiry conversion', `${conf} of ${inq} inquiries ended in a confirmed stay, a rate of ${rate}%.`, legend([['Inquiries', C1], ['Confirmed stays', C2]]), dataTable(['Month', 'Inquiries', 'Confirmed', 'Rate'], M.map((m, i) => [m.long, R.inquiries[i], R.confirmed[i], Math.round(R.confirmed[i] / R.inquiries[i] * 100) + '%'])))}
        <section class="panel rp-card"><div class="panel-h"><h2>Upcoming availability</h2><span class="tag">Live sample records</span></div><div class="panel-b">
          <p class="rp-sum">${plural(cnt('available'), 'slip is', 'slips are')} available now. ${opening.length ? `${plural(opening.length, 'more opens', 'more open')} within 60 days.` : 'No reservations end within 60 days.'}</p>
          <div class="rp-hbars">${statusRows.map(([k, l, v]) => `<div class="rp-row" title="${esc(l)}: ${v}"><span class="rp-lab"><i class="sw sw-${k}"></i>${esc(l)}</span><span class="rp-track"><i style="width:${v / maxS * 100}%;background:${C1}"></i></span><b class="num">${v}</b></div>`).join('')}</div>
          <h3 class="rp-h3">Opening within 60 days</h3>${opening.length ? `<ul class="tl rp-open">${opening.map(o => `<li><time>${fmt(o.date, 'md')}</time><div>Slip ${esc(o.slip)}. ${esc(o.what)}.</div></li>`).join('')}</ul>` : '<p class="rp-none">Nothing scheduled to open.</p>'}
          ${dataTable(['Status', 'Slips'], statusRows.map(r => [r[1], r[2]]))}</div></section>
        <section class="panel rp-card"><div class="panel-h"><h2>Maintenance activity</h2><span class="tag">Live sample records</span></div><div class="panel-b">
          <p class="rp-sum">${plural(openM.length, 'request is', 'requests are')} open and ${s.maintenance.length - openM.length} completed. ${MYC.MAINT_STATUS.filter(k => k !== 'Completed').map(k => `${k}: ${s.maintenance.filter(m => m.status === k).length}`).join(', ')}.</p>
          ${legend([['Open', C1, 'bar'], ['Completed', C2, 'bar']])}
          <div class="rp-hbars">${cats.map(([c, o, d]) => `<div class="rp-row" title="${esc(c)}: ${o} open, ${d} completed"><span class="rp-lab">${esc(c)}</span><span class="rp-track rp-stack">${o ? `<i style="width:${o / maxC * 100}%;background:${C1}"></i>` : ''}${d ? `<i style="width:${d / maxC * 100}%;background:${C2}"></i>` : ''}</span><b class="num">${o + d}</b></div>`).join('')}</div>
          ${dataTable(['Category', 'Open', 'Completed'], cats)}</div></section>
        ${card('rp-resp', 'Average inquiry response time', `First replies went out in ${last(R.response)} hours on average in ${M[11].long}, down from ${R.response[0]} hours a year earlier.`, '', dataTable(['Month', 'Hours to first reply'], M.map((m, i) => [m.long, R.response[i]])))}
        ${card('rp-web', 'Website engagement', `${sum(R.visits).toLocaleString()} visits in twelve months, and the slip map was opened ${sum(R.mapViews).toLocaleString()} times.`, legend([['Website visits', C1], ['Slip map views', C2]]), dataTable(['Month', 'Visits', 'Slip map views'], M.map((m, i) => [m.long, R.visits[i].toLocaleString(), R.mapViews[i].toLocaleString()])))}
      </div>`;
    tsChart($('#rp-occ', root), { kind: 'line', area: true, label: 'Line chart of slip occupancy by month.', yTicks: [0, 25, 50, 75, 100], fmt: v => v + '%', series: [{ name: 'Occupancy', color: C1, values: R.occupancy }] });
    tsChart($('#rp-inq', root), { kind: 'col', label: 'Column chart of rental inquiries by month.', series: [{ name: 'Inquiries', color: C1, values: R.inquiries }] });
    tsChart($('#rp-conv', root), { kind: 'line', label: 'Line chart of inquiries and confirmed stays by month.', series: [{ name: 'Inquiries', color: C1, values: R.inquiries }, { name: 'Confirmed stays', color: C2, values: R.confirmed }] });
    tsChart($('#rp-resp', root), { kind: 'line', label: 'Line chart of average hours to first reply by month.', fmt: hrs, fmtTick: v => String(v), series: [{ name: 'Hours to first reply', color: C1, values: R.response }] });
    tsChart($('#rp-web', root), { kind: 'line', label: 'Line chart of website visits and slip map views by month.', series: [{ name: 'Website visits', color: C1, values: R.visits }, { name: 'Slip map views', color: C2, values: R.mapViews }] });
    if (rpRO) rpRO.disconnect();
    rpRO = new ResizeObserver(es => es.forEach(e => { const h = e.target, w = h.clientWidth; if (w && Math.abs(w - h._w) > 2) { h._w = w; h._draw(); } }));
    root.querySelectorAll('.rp-chart').forEach(h => rpRO.observe(h));
    if (!rpAnimated) { rpAnimated = true; setTimeout(() => root.classList.remove('rp-anim'), 2200); }
  }
  A.register('reports', { title: 'Reports', group: 'Website', icon: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>', render: rpRender });
})();
