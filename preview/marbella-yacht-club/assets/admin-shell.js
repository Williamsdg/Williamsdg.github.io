/* Management dashboard shell: navigation, router and shared helpers. Sections register themselves.
   const A = MYCAdmin;
   A.register(key, { title, group:'Operations'|'Association'|'Website', icon:'<path…>', render(root, params), badge?:()=>number, mobile?:true })
   A.go('slips/A2')                       route: #/key/param/param
   A.drawer({ title, sub, body, foot, onMount(dlg) }) -> dialog   (side sheet; full screen on phones)
   A.modal({ title, sub, body, foot, onMount(dlg) }) -> dialog    (centered)
   A.close()                              close the open drawer/modal
   A.confirm('Remove slip A2?', 'Remove') -> Promise<boolean>
   A.values(formOrDialog) -> { name: value }   (checkboxes -> boolean, number inputs -> number|null)
   A.table(host, { cols:[{key,label,num?,get?(row),render?(row)}], rows, onRow?(row), sort?:{key,dir}, empty? })
   A.kanban(host, { cols:[{key,label}], items, colOf(item), card(item)->html, onMove(id,colKey), onOpen(id) })
   A.chip(status) slip status chip · A.tone(text, 'good'|'warn'|'bad'|'info'|'mute') · A.head(title, sub, actionsHtml) page header html
   A.rerender() redraw the current section. The shell also redraws after every MYC.set(). */
(function () {
  const { esc } = MYC;
  const sections = {}, order = [];
  let cur = null, params = [];
  const view = () => document.getElementById('view');

  const A = {
    register(key, def) { sections[key] = Object.assign({ key, group: 'Operations' }, def); order.push(key); },
    go(path) { location.hash = '#/' + path; },
    chip: st => `<span class="chip st-${st}">${esc(MYC.STATUS[st] || st)}</span>`,
    tone: (text, t) => `<span class="chip tone-${t || 'mute'}">${esc(text)}</span>`,
    head: (title, sub, actions) => `<header class="pg-h"><div><h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${actions ? `<div class="pg-act">${actions}</div>` : ''}</header>`,
    rerender() { route(true); },
  };

  // ---- dialogs ----
  let dlg = null;
  function open(kind, o) {
    A.close();
    dlg = document.createElement('dialog'); dlg.className = kind;
    dlg.innerHTML = `<div class="dlg-h"><div><h2>${esc(o.title || '')}</h2>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button type="button" class="dlg-x" aria-label="Close">&times;</button></div>
      <form class="dlg-b" method="dialog" novalidate>${o.body || ''}</form>${o.foot ? `<div class="dlg-f">${o.foot}</div>` : ''}`;
    document.body.appendChild(dlg);
    dlg.querySelector('.dlg-x').addEventListener('click', () => A.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) A.close(); });
    const me = dlg;
    me.addEventListener('close', () => { me.remove(); if (dlg === me) dlg = null; });
    dlg.querySelector('form').addEventListener('submit', e => e.preventDefault());
    dlg.showModal();
    if (matchMedia('(pointer:coarse)').matches) { dlg.setAttribute('tabindex', '-1'); dlg.focus(); }
    if (o.onMount) o.onMount(dlg);
    return dlg;
  }
  A.drawer = o => open('drawer', o);
  A.modal = o => open('modal', o);
  A.close = () => { if (dlg) { const d = dlg; dlg = null; try { d.close(); } catch (e) {} d.remove(); } };
  A.confirm = (text, ok) => new Promise(res => {
    const d = document.createElement('dialog'); d.className = 'modal';
    d.innerHTML = `<div class="dlg-b"><p style="font-size:16px">${esc(text)}</p></div><div class="dlg-f"><button type="button" class="btn btn-quiet" data-v="0">Cancel</button><button type="button" class="btn btn-danger" data-v="1">${esc(ok || 'Confirm')}</button></div>`;
    document.body.appendChild(d); d.showModal();
    d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { d.close(); d.remove(); res(b.dataset.v === '1'); } });
    d.addEventListener('cancel', () => { d.remove(); res(false); });
  });
  A.values = root => {
    const out = {};
    root.querySelectorAll('[name]').forEach(i => {
      if (i.type === 'checkbox') out[i.name] = i.checked;
      else if (i.type === 'radio') { if (i.checked) out[i.name] = i.value; }
      else if (i.type === 'number') out[i.name] = i.value === '' ? null : +i.value;
      else out[i.name] = i.value.trim();
    });
    return out;
  };

  // ---- sortable table ----
  A.table = (host, o) => {
    const st = o.sort || (o.sort = { key: null, dir: 1 });
    const val = (c, r) => (c.get ? c.get(r) : r[c.key]);
    function draw() {
      let rows = o.rows.slice();
      const c = o.cols.find(x => x.key === st.key);
      if (c) rows.sort((a, b) => { const x = val(c, a), y = val(c, b); return (x == null ? 1 : y == null ? -1 : x < y ? -1 : x > y ? 1 : 0) * st.dir; });
      host.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr>${o.cols.map(c => `<th scope="col"${st.key === c.key ? ` aria-sort="${st.dir > 0 ? 'ascending' : 'descending'}"` : ''}${c.num ? ' class="num"' : ''}>${c.nosort ? esc(c.label) : `<button type="button" data-sort="${c.key}">${esc(c.label)}</button>`}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r, i) => `<tr data-i="${i}"${o.onRow ? ' tabindex="0"' : ''}>${o.cols.map(c => `<td${c.num ? ' class="num"' : ''}>${c.render ? c.render(r) : esc(val(c, r))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        ${rows.length ? '' : `<div class="empty">${o.empty || 'Nothing to show yet.'}</div>`}`;
      host._rows = rows;
    }
    host.onclick = e => {
      const s = e.target.closest('[data-sort]');
      if (s) { st.dir = st.key === s.dataset.sort ? -st.dir : 1; st.key = s.dataset.sort; draw(); return; }
      if (e.target.closest('button,a,select,input,label')) return;
      const tr = e.target.closest('tbody tr'); if (tr && o.onRow) o.onRow(host._rows[+tr.dataset.i]);
    };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('tbody tr') && o.onRow) o.onRow(host._rows[+e.target.dataset.i]); };
    draw();
  };

  // ---- kanban: drag with a mouse, or use each card's "Move to" menu (keyboard and touch) ----
  A.kanban = (host, o) => {
    host.innerHTML = `<div class="kan" role="list">${o.cols.map(c => {
      const items = o.items.filter(i => o.colOf(i) === c.key);
      return `<section class="kan-col" data-col="${esc(c.key)}" role="listitem" aria-label="${esc(c.label)}"><h3>${esc(c.label)} <span class="num">${items.length}</span></h3><div class="kan-list">${items.map(i => `<article class="kan-card" draggable="true" data-id="${esc(i.id)}" tabindex="0">${o.card(i)}
        <label class="kan-move"><span class="sr">Move to</span><select data-move="${esc(i.id)}" aria-label="Move to">${o.cols.map(x => `<option value="${esc(x.key)}"${x.key === c.key ? ' selected' : ''}>${x.key === c.key ? esc(x.label) : 'Move to ' + esc(x.label)}</option>`).join('')}</select></label></article>`).join('') || '<p class="kan-empty">None</p>'}</div></section>`;
    }).join('')}</div>`;
    let drag = null;
    host.ondragstart = e => { const c = e.target.closest('.kan-card'); if (c) { drag = c.dataset.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', drag); } catch (_) {} c.classList.add('is-drag'); } };
    host.ondragend = () => { drag = null; host.querySelectorAll('.is-drag,.is-over').forEach(n => n.classList.remove('is-drag', 'is-over')); };
    host.ondragover = e => { const c = e.target.closest('.kan-col'); if (c && drag) { e.preventDefault(); host.querySelectorAll('.is-over').forEach(n => n !== c && n.classList.remove('is-over')); c.classList.add('is-over'); } };
    host.ondrop = e => { const c = e.target.closest('.kan-col'); if (c && drag) { e.preventDefault(); const id = drag; drag = null; o.onMove(id, c.dataset.col); } };
    host.onchange = e => { const s = e.target.closest('[data-move]'); if (s) o.onMove(s.dataset.move, s.value); };
    host.onclick = e => { if (e.target.closest('.kan-move')) return; const c = e.target.closest('.kan-card'); if (c && o.onOpen) o.onOpen(c.dataset.id); };
    host.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('.kan-card') && o.onOpen) o.onOpen(e.target.dataset.id); };
  };

  // ---- navigation + router ----
  function nav() {
    const groups = ['Operations', 'Association', 'Website'];
    const item = k => { const s = sections[k], n = s.badge ? s.badge() : 0; return `<a href="#/${k}"${cur === k ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${s.icon || ''}</svg><span>${esc(s.title)}</span>${n ? `<b class="num">${n}</b>` : ''}</a>`; };
    document.getElementById('side-nav').innerHTML = groups.map(g => { const ks = order.filter(k => sections[k].group === g); return ks.length ? `<div class="nav-g"><p>${g}</p>${ks.map(item).join('')}</div>` : ''; }).join('');
    const tabs = order.filter(k => sections[k].mobile).slice(0, 4);
    document.getElementById('tab-bar').innerHTML = tabs.map(item).join('') + `<button type="button" id="more-btn" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>More</span></button>`;
    document.getElementById('more-btn').onclick = () => A.modal({ title: 'All sections', body: `<nav class="more-nav">${order.map(item).join('')}<a href="index.html"><span>View the public website</span></a><a href="portal.html"><span>Open the owner portal</span></a></nav>`, onMount: d => d.addEventListener('click', e => { if (e.target.closest('a')) A.close(); }) });
    const t = document.getElementById('top-title'); if (t && sections[cur]) t.textContent = sections[cur].title;
  }
  function route(keep) {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    const key = sections[parts[0]] ? parts[0] : order[0]; if (!key) return;
    const y = keep && key === cur ? window.scrollY : 0;
    const active = keep && document.activeElement && document.activeElement.id;
    cur = key; params = parts.slice(1);
    const root = view(); root.innerHTML = ''; root.className = 'main view view-' + key;
    try { sections[key].render(root, params); } catch (e) { console.error(e); root.innerHTML = `<div class="empty"><b>This section could not be drawn.</b>${esc(e.message)}</div>`; }
    nav(); document.title = sections[key].title + ' | Marbella Yacht Club management (demonstration)';
    window.scrollTo(0, y);
    if (active) { const n = document.getElementById(active); if (n) n.focus({ preventScroll: true }); }
    if (!keep) { const h = root.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }
  A.start = () => {
    window.addEventListener('hashchange', () => { A.close(); route(false); });
    MYC.on(() => route(true));
    document.getElementById('reset-demo').onclick = async () => { if (await A.confirm('Reset all demonstration data to its starting point?', 'Reset')) { MYC.reset(); MYC.toast('Demonstration data reset'); } };
    route(false);
  };
  window.MYCAdmin = A;
})();
