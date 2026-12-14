/* Owner portal (demonstration). Reads and writes the shared demo state in store.js.
   "Signing in" is choosing a sample owner; the choice lives in sessionStorage. This is not authentication. */
(function () {
  const { esc, fmt, day } = MYC;
  const WHO = 'myc-portal-owner';
  const view = document.getElementById('view');
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  let ownerId = null; try { ownerId = sessionStorage.getItem(WHO); } catch (e) {}
  let docQ = '', cur = null, map = null, mapRO = null;

  const ICON = {
    home: 'M4 11l8-6.5 8 6.5M6.5 9.5V19h11V9.5',
    slip: 'M12 3c3 2.5 4.5 6 4.5 10v6.5h-9V13C7.5 9 9 5.5 12 3zM7.5 15h9',
    maintenance: 'M8 4.5h8v3H8zM7.5 6H5.5v14h13V6h-2M9 13l2 2 4-4.5',
    messages: 'M3.5 6h17v12h-17zM3.5 6.5l8.5 6.5 8.5-6.5',
    documents: 'M6.5 3.5h8l3 3v14h-11zM14.5 3.5v3h3M9 11h6M9 14.5h6',
    guests: 'M8.5 11a3 3 0 100-6 3 3 0 000 6zM3 19c.4-3 2.6-5 5.5-5s5.1 2 5.5 5M16 11.5a2.5 2.5 0 100-5M17.5 14.2c2 .6 3.2 2.3 3.5 4.8',
    account: 'M12 12a3.8 3.8 0 100-7.6 3.8 3.8 0 000 7.6zM4.5 20c.6-3.8 3.6-6 7.5-6s6.9 2.2 7.5 6',
    more: 'M4 7h16M4 12h16M4 17h16',
  };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  const SECTIONS = [
    { k: 'home', label: 'Home', title: 'Home' },
    { k: 'slip', label: 'My slip', title: 'My slip' },
    { k: 'documents', label: 'Documents', title: 'Documents', perm: 'documents' },
    { k: 'maintenance', label: 'Requests', title: 'Maintenance requests', perm: 'maintenance' },
    { k: 'messages', label: 'Messages', title: 'Messages', perm: 'messages' },
    { k: 'guests', label: 'Guests and vessel', title: 'Guests and vessel', perm: 'guests' },
    { k: 'account', label: 'Account', title: 'Account' },
  ];
  const TAB_ORDER = ['home', 'slip', 'maintenance', 'messages', 'documents', 'account', 'guests'];

  const S = () => MYC.get();
  const me = () => S().owners.find(o => o.id === ownerId) || null;
  const mySlips = () => { const o = me(); return o ? o.slips.map(id => S().slips.find(s => s.id === id)).filter(Boolean) : []; };
  const dockName = id => (S().docks.find(d => d.id === id) || {}).name || ('Dock ' + id);
  const allowed = sec => { const o = me(); return !sec.perm || !o || !o.perms || o.perms[sec.perm] !== false; };
  const first = n => String(n || '').trim().split(/\s+/)[0] || 'there';
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const chip = st => `<span class="chip st-${st}">${esc(MYC.STATUS[st] || st)}</span>`;
  const tone = (t, k) => `<span class="chip tone-${k}">${esc(t)}</span>`;
  const mTone = st => tone(st, { New: 'info', Scheduled: 'warn', 'In progress': 'warn', 'Waiting on vendor': 'mute', Completed: 'good' }[st] || 'mute');
  const dTone = st => tone(st, st === 'On file' ? 'good' : (st === 'Expires soon' ? 'warn' : 'bad'));
  const money = n => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const head = (title, sub) => `<header class="pv-h"><h1 tabindex="-1">${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
  const annHtml = a => `<article class="ann"><div class="ann-h"><b>${esc(a.title)}</b>${a.priority === 'Urgent' ? tone('Urgent', 'bad') : a.priority === 'Important' ? tone('Important', 'warn') : ''}</div>
    <p class="ann-meta">${esc(a.type)}, posted ${fmt(a.publish)}</p><p>${esc(a.body)}</p></article>`;
  const HULLS = { sport: 'Sportfish or motor yacht', console: 'Center console', cruiser: 'Cruiser or express', sail: 'Sailboat' };

  // ---------- dialogs ----------
  let dlg = null;
  function closeDlg() { if (dlg) { const d = dlg; dlg = null; try { d.close(); } catch (e) {} d.remove(); } }
  function openDlg(o) {
    closeDlg();
    dlg = document.createElement('dialog'); dlg.className = 'modal pd';
    dlg.innerHTML = `<div class="dlg-h"><div><h2>${esc(o.title)}</h2>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button type="button" class="dlg-x" aria-label="Close">&times;</button></div>
      <form class="dlg-b" novalidate>${o.body || ''}</form>${o.foot ? `<div class="dlg-f">${o.foot}</div>` : ''}`;
    document.body.appendChild(dlg);
    $('.dlg-x', dlg).addEventListener('click', closeDlg);
    dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
    dlg.addEventListener('close', () => { if (dlg) { dlg.remove(); dlg = null; } });
    $('form', dlg).addEventListener('submit', e => e.preventDefault());
    dlg.showModal();
    if (matchMedia('(pointer:coarse)').matches) { dlg.setAttribute('tabindex', '-1'); dlg.focus(); }
    if (o.onMount) o.onMount(dlg);
    return dlg;
  }
  const vals = root => { const o = {}; $$('[name]', root).forEach(i => { if (i.type === 'file') return; o[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); return o; };

  // ---------- chrome ----------
  function chrome() {
    const o = me();
    document.body.classList.toggle('is-choosing', !o);
    if (!o) { $('#p-nav').innerHTML = ''; $('#p-tabs').innerHTML = ''; $('#p-who').innerHTML = ''; return; }
    const on = SECTIONS.filter(allowed);
    $('#p-nav').innerHTML = on.map(s => `<a href="#/${s.k}"${cur === s.k ? ' aria-current="page"' : ''}>${esc(s.label)}</a>`).join('');
    $('#p-who').innerHTML = `<p>Viewing as<br><b>${esc(o.name)}</b></p><button type="button" class="btn btn-quiet btn-sm" data-switch>Switch sample owner</button>`;
    const tabs = TAB_ORDER.map(k => on.find(s => s.k === k)).filter(Boolean).slice(0, 4);
    $('#p-tabs').innerHTML = tabs.map(s => `<a href="#/${s.k}"${cur === s.k ? ' aria-current="page"' : ''}>${svg(s.k)}<span>${esc(s.label)}</span></a>`).join('') +
      `<button type="button" data-more aria-haspopup="dialog">${svg('more')}<span>More</span></button>`;
  }
  function moreMenu() {
    const on = SECTIONS.filter(allowed);
    openDlg({
      title: 'More',
      body: `<nav class="more-list" aria-label="All sections">${on.map(s => `<a href="#/${s.k}">${svg(s.k)}<span>${esc(s.title)}</span></a>`).join('')}
        <button type="button" data-switch>${svg('account')}<span>Switch sample owner</span></button><a href="index.html">${svg('home')}<span>Public website</span></a></nav>`,
      onMount: d => d.addEventListener('click', e => { if (e.target.closest('a')) closeDlg(); }),
    });
  }
  function choose(id) {
    ownerId = id; try { id ? sessionStorage.setItem(WHO, id) : sessionStorage.removeItem(WHO); } catch (e) {}
    closeDlg();
    if (id && !/^#\/home/.test(location.hash)) { location.hash = '#/home'; return; }
    draw(false);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-switch]')) return choose(null);
    if (e.target.closest('[data-more]')) return moreMenu();
    const c = e.target.closest('[data-choose]'); if (c) return choose(c.dataset.choose);
  });
  $('#reset-demo').addEventListener('click', () => { MYC.reset(); MYC.toast('Demonstration data reset'); });

  // ---------- sections ----------
  function chooser() {
    const owners = S().owners;
    view.innerHTML = `<div class="choose" style="display:grid;gap:24px">
      ${head('Owner portal demonstration', 'A production portal would ask each owner to sign in securely with their own account. This demonstration has no sign-in, so you can look around as any of the sample owners below.')}
      <section class="plate plate-key" aria-labelledby="ch-h"><h2 id="ch-h">Choose a sample owner to continue</h2>
        <div class="choose-list">${owners.map((o, i) => `<button type="button" data-choose="${esc(o.id)}"${i === 0 ? ' class="is-first"' : ''}>
          <span><b>${esc(o.name)}</b><span>${o.slips.length > 1 ? 'Slips ' : 'Slip '}${esc(list(o.slips))}</span></span>
          ${i === 0 ? '<span class="hint">Suggested for a first look</span>' : (o.status !== 'Active' ? `<span class="tag">${esc(o.status)} account</span>` : '')}</button>`).join('')}</div>
        <p class="soft">Every owner, vessel and slip assignment here is fictional.</p></section></div>`;
  }

  function statusNotice(o) {
    if (o.status === 'Invited') return `<p class="notice"><b>This sample account is marked Invited.</b> In a live portal, an invited owner would confirm their details and finish setting up before statements and requests are available.</p>`;
    if (o.status === 'Suspended') return `<p class="notice notice-bad"><b>This sample account is marked Suspended.</b> In a live portal, a suspended account could not sign in. It opens here only so you can see how the status is shown.</p>`;
    return '';
  }

  const R = {};
  R.home = o => {
    const s = S(), slips = mySlips(), hr = new Date().getHours();
    const anns = MYC.announcements('owners').slice(0, 3);
    const meets = s.events.filter(e => e.type === 'meeting' && e.date >= day(0)).sort((a, b) => (a.date < b.date ? -1 : 1));
    const reqs = s.maintenance.filter(m => m.by === o.id && m.status !== 'Completed');
    const docs = Object.entries(o.docs || {}).filter(([, v]) => v !== 'On file');
    const email = (s.site && s.site.contact && s.site.contact.email) || '';
    return `${head(`Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}, ${first(o.name)}`, fmt(day(0), 'long'))}
      ${statusNotice(o)}
      <section class="plate plate-key" aria-labelledby="h-slip"><div class="plate-h"><h2 id="h-slip">${slips.length > 1 ? 'Your slips' : 'Your slip'}</h2><a href="#/slip">See slip details</a></div>
        ${slips.map(x => { const v = s.vessels.find(v => v.id === x.vesselId && v.ownerId === o.id); return `<div class="slip-sum"><div><p class="big">Slip ${esc(x.label)}</p><p class="who">${esc(dockName(x.dock))}${v ? `, ${esc(v.name)}` : ''}</p></div>${chip(x.status)}</div>`; }).join('') || '<p class="none">No slip is assigned to this account.</p>'}
      </section>
      <section class="plate" aria-labelledby="h-ann"><div class="plate-h"><h2 id="h-ann">Recent announcements</h2>${allowed(SECTIONS[4]) ? '<a href="#/messages">All announcements</a>' : ''}</div>
        <div>${anns.map(annHtml).join('') || '<p class="none">There are no announcements right now.</p>'}</div></section>
      <div class="pair">
        <section class="plate" aria-labelledby="h-meet"><h2 id="h-meet">Upcoming meetings</h2>
          <ul class="rows">${meets.map(e => `<li><div class="r-main"><b>${esc(e.title)}</b><span>${fmt(e.date, 'long')}${e.time ? ', ' + esc(e.time) : ''}</span></div></li>`).join('') || '<li><p class="none">No meetings are scheduled.</p></li>'}</ul></section>
        <section class="plate" aria-labelledby="h-docs"><h2 id="h-docs">Document reminders</h2>
          ${docs.length ? `<ul class="rows">${docs.map(([k, v]) => `<li><div class="r-main"><b>${esc(k)}</b><span>${v === 'Expires soon' ? 'Please send an updated copy to management.' : 'Management does not have a current copy.'}</span></div>${dTone(v)}</li>`).join('')}</ul>` : '<p class="none">Everything is on file. Nothing is needed from you.</p>'}</section>
      </div>
      ${allowed(SECTIONS[3]) ? `<section class="plate" aria-labelledby="h-req"><div class="plate-h"><h2 id="h-req">Your open requests</h2><a href="#/maintenance">Report a problem</a></div>
        <ul class="rows">${reqs.map(m => `<li><div class="r-main"><b>${esc(m.title)}</b><span>${esc(whereText(m.loc))}, sent ${fmt(m.submitted)}</span></div>${mTone(m.status)}</li>`).join('') || '<li><p class="none">You have no open maintenance requests.</p></li>'}</ul></section>` : ''}
      <section class="plate" aria-labelledby="h-con"><h2 id="h-con">Contact marina management</h2>
        <p>Questions about your slip, a document or a statement go to the management office.</p>
        <div class="actions">${allowed(SECTIONS[4]) ? '<a class="btn btn-primary btn-lg" href="#/messages">Send a message</a>' : ''}${email ? `<a class="btn btn-lg" href="mailto:${esc(email)}">Email ${esc(email)}</a>` : ''}</div></section>`;
  };

  const whereText = loc => (/^[A-Z]\d+$/.test(loc) ? 'Slip ' + loc : loc);
  const nearMaint = x => S().maintenance.filter(m => m.status !== 'Completed' && (m.loc === x.id || m.loc === dockName(x.dock) || m.loc === 'Dock ' + x.dock || (!/^[A-Z]\d+$/.test(m.loc) && !/^Dock /.test(m.loc))));

  R.slip = o => {
    const s = S(), slips = mySlips();
    if (!slips.length) return `${head('My slip')}<section class="plate"><p class="none">No slip is assigned to this account. Contact management if that looks wrong.</p></section>`;
    return `${head('My slip', slips.length > 1 ? `You have ${slips.length} slips at Marbella Yacht Club.` : '')}
      <section class="plate" aria-labelledby="s-map"><h2 id="s-map">Where ${slips.length > 1 ? 'your slips sit' : 'your slip sits'}</h2>
        <div class="slipmap" id="p-map"></div>
        <p class="sr">${slips.map(x => `Slip ${esc(x.label)} is on ${esc(dockName(x.dock))}.`).join(' ')} The drawing shows every slip by status only.</p>
        <div class="map-legend" aria-hidden="true"><span><i class="sw sw-mine"></i>Your slip</span>${Object.keys(MYC.STATUS).map(k => `<span><i class="sw sw-${k}"></i>${esc(MYC.STATUS[k])}</span>`).join('')}</div>
        ${slips.length > 1 ? `<div class="actions">${slips.map(x => `<button type="button" class="btn btn-quiet" data-center="${esc(x.id)}">Show slip ${esc(x.label)}</button>`).join('')}</div>` : ''}
        <p class="soft">An illustrative drawing, not to scale and not for navigation. Other slips are shown by status only.</p></section>
      ${slips.map(x => {
        const v = s.vessels.find(v => v.id === x.vesselId && v.ownerId === o.id), near = nearMaint(x), rent = x.ownerRental || 'Not requested';
        return `<section class="plate plate-key" aria-labelledby="s-${esc(x.id)}"><div class="plate-h"><h2 id="s-${esc(x.id)}">Slip ${esc(x.label)}, ${esc(dockName(x.dock))}</h2>${chip(x.status)}</div>
          <dl class="kv"><dt>Longest vessel</dt><dd>${esc(x.len)} ft</dd><dt>Widest beam</dt><dd>${esc(x.beam)} ft</dd><dt>Recorded draft</dt><dd>${esc(x.draft)} ft</dd>
            <dt>Shore power</dt><dd>${esc(x.power || 'Ask management')}</dd><dt>Water</dt><dd>${x.water ? 'At the slip' : 'Ask management'}</dd><dt>Season</dt><dd>${esc(x.seasonal || 'Year round')}</dd></dl>
          <h3>Vessel on record</h3>
          ${v ? `<dl class="kv"><dt>Name</dt><dd>${esc(v.name)}</dd><dt>Make and model</dt><dd>${esc(v.make)} ${esc(v.model)}</dd><dt>Type</dt><dd>${esc(HULLS[v.type] || v.type)}</dd>
            <dt>Length, beam, draft</dt><dd>${esc(v.len)} ft, ${esc(v.beam)} ft, ${esc(v.draft)} ft</dd><dt>Registration</dt><dd>${esc(v.reg)}</dd><dt>Insurance document</dt><dd>${esc(v.ins)}</dd></dl>` : '<p class="none">No vessel of yours is recorded in this slip.</p>'}
          <h3>Upcoming maintenance near this slip</h3>
          <ul class="rows">${near.map(m => `<li><div class="r-main"><b>${esc(m.title)}</b><span>${esc(whereText(m.loc))}${m.scheduled ? ', planned for ' + fmt(m.scheduled) : ''}</span></div>${mTone(m.status)}</li>`).join('') || '<li><p class="none">Nothing is planned near this slip.</p></li>'}</ul>
          <h3>Renting this slip through the marina office</h3>
          <dl class="kv"><dt>Rental status</dt><dd>${esc(rent)}</dd>${x.status === 'reserved' && x.resFrom ? `<dt>Reserved dates</dt><dd>${fmt(x.resFrom)} to ${fmt(x.resTo)}</dd>` : ''}</dl>
          ${rent === 'Not requested' || rent === 'Declined' ? `<div class="actions"><button type="button" class="btn btn-lg" data-rent="${esc(x.id)}">Request to offer this slip for rental</button></div>` : (rent === 'Requested' ? '<p class="soft">Your request is with management. They would confirm before the slip is offered.</p>' : '')}
          <p class="soft">Dimensions, utilities and rental details are sample data for this demonstration.</p></section>`;
      }).join('')}`;
  };

  R.documents = () => `${head('Documents', 'Association documents shared with your account.')}
      <section class="plate"><label class="field"><span>Search documents</span><input type="search" id="doc-q" value="${esc(docQ)}" placeholder="Search by title" autocomplete="off"></label>
        <div id="doc-list">${docList()}</div>
        <p class="soft">These entries are placeholders. No association document has been written or reproduced for this demonstration.</p></section>`;
  function docList() {
    const q = docQ.toLowerCase();
    const docs = S().documents.filter(d => (d.access === 'owners' || d.access === 'public') && (!q || d.title.toLowerCase().includes(q) || d.cat.toLowerCase().includes(q)));
    if (!docs.length) return `<p class="none">${q ? 'No document matches that search. Try a shorter word.' : 'No documents have been shared with this account yet.'}</p>`;
    const cats = MYC.DOC_CATS.concat([...new Set(docs.map(d => d.cat))].filter(c => !MYC.DOC_CATS.includes(c)));
    return cats.map(c => { const ds = docs.filter(d => d.cat === c); return ds.length ? `<div class="doc-cat"><h3>${esc(c)}</h3><ul class="rows">${ds.map(d => `<li><div class="r-main"><b>${esc(d.title)}</b><span>${esc(d.kind)}, ${esc(d.size)}, added ${fmt(d.added)}</span></div><button type="button" class="btn" data-doc="${esc(d.id)}">Open</button></li>`).join('')}</ul></div>` : ''; }).join('');
  }

  R.maintenance = o => {
    const s = S(), slips = mySlips(), docks = [...new Set(slips.map(x => x.dock))];
    const mine = s.maintenance.filter(m => m.by === o.id).sort((a, b) => ((a.status === 'Completed') - (b.status === 'Completed')) || (a.submitted < b.submitted ? 1 : -1));
    return `${head('Maintenance requests', 'Tell management about something that needs attention, and follow it here until it is done.')}
      <section class="plate plate-key" aria-labelledby="m-new"><h2 id="m-new">Report a problem</h2>
        <form id="m-form" data-keep novalidate><div class="fgrid">
          <label class="field full"><span>What is wrong?</span><input name="title" required maxlength="90" placeholder="For example, loose cleat on the port side" autocomplete="off"></label>
          <label class="field"><span>Where is it?</span><select name="loc">${slips.map(x => `<option value="${esc(x.id)}">My slip ${esc(x.label)}</option>`).join('')}${docks.map(d => `<option value="${esc(dockName(d))}">${esc(dockName(d))} walkway</option>`).join('')}<option value="Common areas">Common areas</option></select></label>
          <label class="field"><span>What kind of problem?</span><select name="category">${MYC.MAINT_CATS.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
          <label class="field full"><span>Describe what you see</span><textarea name="desc" required placeholder="A sentence or two is plenty"></textarea></label>
          <label class="field full"><span>Photo <small>optional</small></span><input type="file" name="photo" accept="image/*" id="m-photo"><small class="file-note" id="m-photo-note">Nothing is uploaded in this demonstration. Only the file name is shown.</small></label>
        </div>
        <p class="form-err" role="alert" hidden></p>
        <div class="actions" style="margin-top:16px"><button type="submit" class="btn btn-primary btn-lg">Send request</button></div></form></section>
      <section class="plate" aria-labelledby="m-list"><h2 id="m-list">Your requests</h2>
        <div>${mine.map(m => {
          const i = Math.max(0, MYC.MAINT_STATUS.indexOf(m.status)), n = MYC.MAINT_STATUS.length, ups = (m.updates || []).filter(u => u.pub === true);
          return `<article class="req" data-req="${esc(m.id)}"><div class="req-h"><h3>${esc(m.title)}</h3><span>${esc(whereText(m.loc))}, sent ${fmt(m.submitted)}</span></div>
            <div class="trk" role="img" aria-label="Status: ${esc(m.status)}, step ${i + 1} of ${n}">${MYC.MAINT_STATUS.map((_, k) => `<i class="${m.status === 'Completed' || k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>
            <div class="trk-labels" aria-hidden="true">${MYC.MAINT_STATUS.map((l, k) => `<span class="${k === i ? 'now' : ''}">${esc(l)}</span>`).join('')}</div>
            <p class="trk-now"><b class="req-status">${esc(m.status)}</b>, step ${i + 1} of ${n}${m.scheduled && m.status !== 'Completed' ? `. Planned for ${fmt(m.scheduled)}` : ''}${m.completed ? `. Completed ${fmt(m.completed)}` : ''}</p>
            <ul class="upd">${ups.map(u => `<li><time>${fmt(u.date, 'md')}</time><span>${esc(u.text)}</span></li>`).join('')}</ul></article>`;
        }).join('') || '<p class="none">You have not sent any requests. Use the form above when something needs attention.</p>'}</div></section>`;
  };

  function prefsHtml(o) {
    const p = o.prefs || {};
    return `<div class="prefs" data-prefs><label class="switch"><span>Email</span><input type="checkbox" data-pref="email"${p.email ? ' checked' : ''}></label>
      <label class="switch"><span>Text message</span><input type="checkbox" data-pref="text"${p.text ? ' checked' : ''}></label>
      <label class="switch"><span>Postal mail</span><input type="checkbox" data-pref="mail"${p.mail ? ' checked' : ''}></label></div>`;
  }

  R.messages = o => {
    const s = S(), anns = MYC.announcements('owners');
    const thread = s.messages.filter(m => m.ownerId === o.id).sort((a, b) => (a.date < b.date ? -1 : 1));
    return `${head('Messages', 'Announcements from the association and your conversation with marina management.')}
      <section class="plate" aria-labelledby="g-ann"><h2 id="g-ann">Association announcements</h2><div>${anns.map(annHtml).join('') || '<p class="none">There are no announcements right now.</p>'}</div></section>
      <section class="plate plate-key" aria-labelledby="g-thr"><h2 id="g-thr">Your messages with management</h2>
        <div class="thread">${thread.map(m => `<div class="msg ${m.from === 'staff' ? 'staff' : 'owner'}"><p class="m-who"><span>${m.from === 'staff' ? 'Marina management' : 'You'}</span><time>${fmt(m.date, 'time')}</time></p>${m.subject ? `<p class="m-sub">${esc(m.subject)}</p>` : ''}<p class="m-body">${esc(m.body)}</p></div>`).join('') || '<p class="none">No messages yet. Write to management below.</p>'}</div>
        <form id="g-form" data-keep novalidate><h3 style="margin:8px 0 12px">Write to management</h3><div class="fgrid">
          <label class="field full"><span>What is it about?</span><select name="subject">${['General question', 'My slip', 'A document', 'A statement', 'Something else'].map(t => `<option>${t}</option>`).join('')}</select></label>
          <label class="field full"><span>Your message</span><textarea name="body" required placeholder="Write your message here"></textarea></label></div>
          <p class="form-err" role="alert" hidden></p>
          <div class="actions" style="margin-top:16px"><button type="submit" class="btn btn-primary btn-lg">Send message</button></div>
          <p class="soft" style="margin-top:12px">Messages stay in this browser. Nothing is emailed in the demonstration.</p></form></section>
      <section class="plate" aria-labelledby="g-pref"><h2 id="g-pref">How should the association reach you?</h2>${prefsHtml(o)}</section>`;
  };

  const GK = {
    Guest: { btn: 'Register a guest', name: 'Who is visiting?', ph: 'Guest name or party size', dates: true },
    'Vessel update': { btn: 'Update vessel information', name: 'What has changed?', ph: 'For example, new registration on file', dates: false },
    'Temporary vessel': { btn: 'Temporary vessel change', name: 'Which vessel will use the slip?', ph: 'Make, model and length', dates: true },
    Contractor: { btn: 'Contractor access request', name: 'Contractor or company', ph: 'Who will be working on board', dates: true },
  };
  R.guests = o => {
    const mine = S().guests.filter(g => g.ownerId === o.id);
    return `${head('Guests and vessel')}
      <div class="proposed"><b>Proposed features, pending management approval</b>These forms show how requests could work if the association chooses to offer them. Nothing on this page reflects a current Marbella Yacht Club procedure.</div>
      <section class="plate plate-key" aria-labelledby="q-new"><h2 id="q-new">What would you like to do?</h2>
        <div class="opts">${Object.keys(GK).map(k => `<button type="button" class="btn btn-lg" data-guest="${esc(k)}">${GK[k].btn}</button>`).join('')}</div>
        <p class="soft">Gate and access details are never shown in this portal. Management would share them with you directly.</p></section>
      <section class="plate" aria-labelledby="q-list"><h2 id="q-list">Your requests</h2>
        <ul class="rows">${mine.map(g => `<li data-guest-row="${esc(g.id)}"><div class="r-main"><b>${esc(g.name)}</b><span>${esc(GK[g.kind] ? GK[g.kind].btn : g.kind)}${g.from ? `, ${fmt(g.from)}${g.to && g.to !== g.from ? ' to ' + fmt(g.to) : ''}` : ''}</span>${g.note ? `<p>${esc(g.note)}</p>` : ''}</div>${tone(g.status, g.status === 'Approved' ? 'good' : g.status === 'Declined' ? 'bad' : 'warn')}</li>`).join('') || '<li><p class="none">You have not sent any requests.</p></li>'}</ul></section>`;
  };

  R.account = o => {
    const st = (S().statements || {})[o.id] || [], slips = mySlips(), showSt = !o.perms || o.perms.statements !== false;
    return `${head('Account')}
      ${statusNotice(o)}
      <section class="plate plate-key" aria-labelledby="a-con"><div class="plate-h"><h2 id="a-con">Contact information</h2>${tone(o.status + ' account', o.status === 'Active' ? 'good' : o.status === 'Invited' ? 'warn' : 'bad')}</div>
        <form id="a-form" data-keep novalidate><div class="fgrid">
          <label class="field full"><span>Name</span><input name="name" required value="${esc(o.name)}" autocomplete="off"></label>
          <label class="field"><span>Email</span><input name="email" type="email" required value="${esc(o.email)}" autocomplete="off"></label>
          <label class="field"><span>Phone</span><input name="phone" type="tel" value="${esc(o.phone)}" autocomplete="off"></label></div>
          <p class="form-err" role="alert" hidden></p>
          <div class="actions" style="margin-top:16px"><button type="submit" class="btn btn-primary btn-lg">Save changes</button></div></form></section>
      <section class="plate" aria-labelledby="a-pref"><h2 id="a-pref">Notification preferences</h2>${prefsHtml(o)}</section>
      <section class="plate" aria-labelledby="a-slips"><div class="plate-h"><h2 id="a-slips">Associated slips</h2><a href="#/slip">See slip details</a></div>
        <ul class="rows">${slips.map(x => `<li><div class="r-main"><b>Slip ${esc(x.label)}</b><span>${esc(dockName(x.dock))}, up to ${esc(x.len)} ft</span></div>${chip(x.status)}</li>`).join('') || '<li><p class="none">No slip is assigned to this account.</p></li>'}</ul></section>
      <section class="plate" aria-labelledby="a-docs"><h2 id="a-docs">Documents on file</h2>
        <ul class="rows">${Object.entries(o.docs || {}).map(([k, v]) => `<li><div class="r-main"><b>${esc(k)}</b></div>${dTone(v)}</li>`).join('')}</ul></section>
      ${showSt ? `<section class="plate" aria-labelledby="a-st"><h2 id="a-st">Sample statement history</h2>
        <p class="notice">These are sample figures, not association financial information. This demonstration does not take payments.</p>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Date</th><th scope="col">Description</th><th scope="col" class="num">Amount</th><th scope="col">Status</th></tr></thead>
          <tbody>${st.map(r => `<tr><td>${fmt(r.date)}</td><td>${esc(r.desc)}</td><td class="num">${money(r.amount)}</td><td>${tone(r.status, r.status === 'Paid' ? 'good' : 'warn')}</td></tr>`).join('') || '<tr><td colspan="4" class="none">No sample statements for this account.</td></tr>'}</tbody></table></div></section>`
        : `<section class="plate"><h2>Statements</h2><p class="none">Statements are not enabled for this account.</p></section>`}`;
  };

  // ---------- map on My slip ----------
  function mountMap() {
    const host = $('#p-map'); if (mapRO) { mapRO.disconnect(); mapRO = null; } map = null;
    if (!host || !window.MYCMap) return;
    const o = me(), mine = o.slips.slice();
    const getSlips = () => {
      const s = S();
      return MYC.publicSlips().map(p => {           // status-only projection; no names or vessel records for other slips
        const x = { id: p.id, dock: p.dock, label: p.label, len: p.len, beam: p.beam, status: p.status, end: p.end, hull: p.hull || null };
        if (mine.includes(p.id)) { const full = s.slips.find(z => z.id === p.id), v = full && s.vessels.find(v => v.id === full.vesselId && v.ownerId === o.id); if (v) { x.hull = v.type; x.hullLen = v.len; } }
        return x;
      });
    };
    const NS = 'http://www.w3.org/2000/svg';
    const mark = () => {
      $$('.pm-ring', host).forEach(n => n.remove());
      $$('.mmap-slip', host).forEach(g => {
        const is = mine.includes(g.dataset.id);
        g.classList.toggle('is-mine', is); g.classList.remove('is-sel'); g.setAttribute('tabindex', '-1'); g.removeAttribute('role'); g.removeAttribute('aria-pressed');
        if (is) { const b = $('.mmap-berth', g), r = document.createElementNS(NS, 'rect'); ['x', 'y', 'width', 'height'].forEach(a => r.setAttribute(a, +b.getAttribute(a) + (a === 'x' || a === 'y' ? -6 : 12))); r.setAttribute('class', 'pm-ring'); b.parentNode.appendChild(r); }
      });
      const sv = $('svg', host); if (sv) sv.setAttribute('aria-hidden', 'true');
    };
    try {
      map = MYCMap.mount(host, { mode: 'admin', mini: true, getSlips, getDocks: () => MYC.publicDocks(), onSelect: () => setTimeout(mark, 0) });
    } catch (e) { console.error(e); host.innerHTML = '<p class="none" style="padding:20px">The map could not be drawn.</p>'; return; }
    mark();
    let target = mine[0], t;
    const center = () => { if (map && target) map.focusSlip(target); };
    setTimeout(center, 150);
    mapRO = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(center, 160); }); mapRO.observe(host);
    host._center = id => { target = id; center(); };
  }

  // ---------- render + live refresh ----------
  function capture() {
    const o = { vals: {}, active: null, y: window.scrollY };
    $$('form[data-keep]', view).forEach(f => $$('[name]', f).forEach(i => { if (i.type !== 'file') o.vals[f.id + '|' + i.name] = i.value; }));
    const a = document.activeElement;
    if (a && view.contains(a)) { const f = a.closest('form[data-keep]'); if (f && a.name) o.active = f.id + '|' + a.name; else if (a.id) o.activeId = a.id; try { o.sel = [a.selectionStart, a.selectionEnd]; } catch (e) {} }
    return o;
  }
  function restore(o) {
    $$('form[data-keep]', view).forEach(f => $$('[name]', f).forEach(i => { const k = f.id + '|' + i.name; if (i.type !== 'file' && k in o.vals && (i.tagName !== 'SELECT' || [...i.options].some(op => op.value === o.vals[k]))) i.value = o.vals[k]; }));
    let a = null;
    if (o.active) { const [fid, name] = o.active.split('|'); a = $(`#${fid} [name="${name}"]`, view); } else if (o.activeId) a = document.getElementById(o.activeId);
    if (a) { a.focus({ preventScroll: true }); try { if (o.sel && o.sel[0] != null) a.setSelectionRange(o.sel[0], o.sel[1]); } catch (e) {} }
    window.scrollTo(0, o.y);
  }
  function draw(keep) {
    const o = me();
    if (ownerId && !o) { ownerId = null; try { sessionStorage.removeItem(WHO); } catch (e) {} }
    if (!me()) { cur = null; chrome(); chooser(); document.title = 'Owner portal | Marbella Yacht Club (demonstration)'; if (!keep) { window.scrollTo(0, 0); } return; }
    const key = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'home';
    const sec = SECTIONS.find(s => s.k === key) || SECTIONS[0];
    const snap = keep && cur === sec.k ? capture() : null;
    cur = sec.k;
    view.className = 'pv pv-' + sec.k;
    view.innerHTML = allowed(sec) ? R[sec.k](me()) : `${head(sec.title)}<section class="plate"><h2>Not enabled for this account</h2><p>Management has not switched this section on for this sample account. Contact the management office if you need it.</p><div class="actions"><a class="btn btn-lg" href="#/home">Back to home</a></div></section>`;
    chrome();
    document.title = sec.title + ' | Marbella Yacht Club owner portal (demonstration)';
    if (sec.k === 'slip' && allowed(sec)) mountMap();
    if (snap) restore(snap);
    else { window.scrollTo(0, 0); const h = $('h1', view); if (h) h.focus({ preventScroll: true }); }
  }

  // ---------- actions ----------
  const fail = (form, msg, el) => { const e = $('.form-err', form); e.textContent = msg; e.hidden = false; if (el) el.focus(); };
  view.addEventListener('submit', e => {
    const f = e.target; e.preventDefault(); const o = me(); if (!o) return;
    const d = vals(f);
    if (f.id === 'm-form') {
      if (!d.title) return fail(f, 'Please say what is wrong.', $('[name=title]', f));
      if (!d.desc) return fail(f, 'Please describe what you see.', $('[name=desc]', f));
      f.reset();
      MYC.set(s => {
        s.maintenance.unshift({ id: MYC.uid('m'), title: d.title, loc: d.loc, category: d.category, priority: 'Normal', desc: d.desc, assignee: 'Unassigned', status: 'New', submitted: day(0), scheduled: null, completed: null, by: o.id, photo: 'default', notes: '', updates: [{ date: day(0), text: 'Request received.', pub: true }] });
        MYC.log(`${o.name} submitted a maintenance request: ${d.title}`, 'maintenance');
      });
      MYC.toast('Request sent'); const l = $('#m-list'); if (l) l.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    } else if (f.id === 'g-form') {
      if (!d.body) return fail(f, 'Please write a message before sending.', $('[name=body]', f));
      f.reset();
      MYC.set(s => { s.messages.push({ id: MYC.uid('g'), ownerId: o.id, from: 'owner', date: new Date().toISOString(), subject: d.subject, body: d.body, read: false }); MYC.log(`${o.name} sent a message to management: ${d.subject}`, 'message'); });
      MYC.toast('Message sent');
    } else if (f.id === 'a-form') {
      if (!d.name) return fail(f, 'Please enter a name.', $('[name=name]', f));
      if (!/^\S+@\S+\.\S+$/.test(d.email)) return fail(f, 'Please enter an email address like name@example.com.', $('[name=email]', f));
      MYC.set(s => { const x = s.owners.find(z => z.id === o.id); x.name = d.name; x.email = d.email; x.phone = d.phone; MYC.log(`${d.name} updated their contact information`, 'owner'); });
      MYC.toast('Changes saved');
    }
  });
  view.addEventListener('change', e => {
    const p = e.target.closest('[data-pref]');
    if (p) { const o = me(), k = p.dataset.pref, v = p.checked; MYC.set(s => { const x = s.owners.find(z => z.id === o.id); x.prefs = x.prefs || {}; x.prefs[k] = v; }); MYC.toast('Preferences saved'); return; }
    if (e.target.id === 'm-photo') { const n = e.target.files && e.target.files[0]; $('#m-photo-note').textContent = n ? `Selected: ${n.name}. Nothing is uploaded in this demonstration.` : 'Nothing is uploaded in this demonstration. Only the file name is shown.'; }
  });
  view.addEventListener('input', e => { if (e.target.id === 'doc-q') { docQ = e.target.value.trim(); $('#doc-list').innerHTML = docList(); } });
  view.addEventListener('click', e => {
    const o = me(); if (!o) return;
    const c = e.target.closest('[data-center]'); if (c) { const h = $('#p-map'); if (h && h._center) h._center(c.dataset.center); return; }
    const r = e.target.closest('[data-rent]');
    if (r) { const id = r.dataset.rent; MYC.set(s => { const x = s.slips.find(z => z.id === id); if (x && o.slips.includes(id)) { x.ownerRental = 'Requested'; MYC.log(`${o.name} asked to offer slip ${id} for rental`, 'slip'); } }); MYC.toast('Request sent to management'); return; }
    const d = e.target.closest('[data-doc]');
    if (d) {
      const doc = S().documents.find(x => x.id === d.dataset.doc && x.access !== 'board'); if (!doc) return;
      openDlg({ title: doc.title, sub: `${esc(doc.cat)}, ${esc(doc.kind)}, ${esc(doc.size)}`, body: `<div class="sheet"><b>Placeholder</b><p>The association's actual document would appear here.</p><p>No document text has been written for this demonstration.</p></div>`, foot: '<button type="button" class="btn btn-lg" data-close>Close</button>', onMount: dl => $('[data-close]', dl).addEventListener('click', closeDlg) });
      return;
    }
    const g = e.target.closest('[data-guest]');
    if (g) {
      const kind = g.dataset.guest, k = GK[kind];
      openDlg({
        title: k.btn, sub: 'Proposed feature, pending management approval',
        body: `<label class="field"><span>${k.name}</span><input name="name" required maxlength="90" placeholder="${esc(k.ph)}" autocomplete="off"></label>
          ${k.dates ? `<div class="fgrid"><label class="field"><span>From</span><input type="date" name="from" required min="${day(0)}" value="${day(1)}"></label><label class="field"><span>To</span><input type="date" name="to" required min="${day(0)}" value="${day(1)}"></label></div>` : ''}
          <label class="field"><span>Anything management should know <small>optional</small></span><textarea name="note"></textarea></label>
          <p class="soft">No gate or access codes are shown or collected here.</p><p class="form-err" role="alert" hidden></p>`,
        foot: '<button type="button" class="btn btn-quiet btn-lg" data-close>Cancel</button><button type="button" class="btn btn-primary btn-lg" data-send>Send request</button>',
        onMount: dl => {
          $('[data-close]', dl).addEventListener('click', closeDlg);
          $('[data-send]', dl).addEventListener('click', () => {
            const v = vals(dl), f = $('form', dl);
            if (!v.name) return fail(f, 'Please fill in the first box.', $('[name=name]', dl));
            if (k.dates && (!v.from || !v.to)) return fail(f, 'Please choose both dates.', $('[name=from]', dl));
            if (k.dates && v.to < v.from) return fail(f, 'The end date is before the start date.', $('[name=to]', dl));
            MYC.set(s => { s.guests.push({ id: MYC.uid('r'), ownerId: o.id, kind, name: v.name, from: v.from || null, to: v.to || null, status: 'Requested', note: v.note || '' }); MYC.log(`${o.name} sent a request: ${k.btn}`, 'owner'); });
            closeDlg(); MYC.toast('Request sent');
          });
        },
      });
    }
  });

  window.addEventListener('hashchange', () => { closeDlg(); draw(false); });
  MYC.on(() => draw(true));
  draw(false);
})();
