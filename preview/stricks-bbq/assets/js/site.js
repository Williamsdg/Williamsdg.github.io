/* Strick's concept: shared behaviour (status sign, drawer, menu search + tabs, rail, starter form). */
(function () {
  const D = window.STRICKS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- Hattiesburg clock. ?now=2026-12-27T12:00 pins the wall clock for testing ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return { y, m, d, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; };
  const addDays = (k, n) => { const { y, m, d } = parseKey(k); const t = new Date(Date.UTC(y, m - 1, d + n)); return keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); };
  const NOW_Q = new URLSearchParams(location.search).get('now');
  function now() {
    const q = NOW_Q;
    const m = q && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(q);
    if (m) { const k = `${m[1]}-${m[2]}-${m[3]}`; return { key: k, h: +m[4] + +m[5] / 60, dow: parseKey(k).dow }; }
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: D.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const k = `${p.year}-${p.month}-${p.day}`; return { key: k, h: +p.hour + +p.minute / 60, dow: parseKey(k).dow };
  }
  const closureFor = (k) => D.closures.find(c => k >= c.from && k <= c.to);
  const hoursFor = (k) => { if (closureFor(k)) return null; if (D.special[k]) return D.special[k]; return D.hours[parseKey(k).dow] || null; };
  const fmtH = (h) => { const hr = Math.floor(h), mi = Math.round((h - hr) * 60); const s = (hr % 12 || 12) + (mi ? ':' + pad(mi) : ''); return s + (hr < 12 ? ' am' : ' pm'); };
  const longDate = (k) => { const p = parseKey(k); return `${DAYS[p.dow]}, ${MONTHS[p.m - 1]} ${p.d}`; };
  function status(n = now()) {
    const today = hoursFor(n.key), cl = closureFor(n.key);
    if (today && n.h >= today[0] && n.h < today[1]) {
      const reg = D.hours[n.dow], sp = !!D.special[n.key] && !(reg && reg[0] === today[0] && reg[1] === today[1]);
      return { open: true, tiny: `Open till ${fmtH(today[1])}`, word: 'Open', line: `till ${fmtH(today[1])}${today[1] >= 17 ? ' tonight' : ' today'}`, short: `Open now until ${fmtH(today[1])}`, long: `Open now until ${fmtH(today[1])}${sp ? ' (holiday hours)' : ''}` };
    }
    if (today && n.h < today[0]) return { open: false, tiny: `Opens ${fmtH(today[0])} today`, word: 'Closed', line: `Opens today ${fmtH(today[0])}`, short: `Closed now. Opens today at ${fmtH(today[0])}`, long: `Closed now. Opens today at ${fmtH(today[0])}` };
    for (let i = 1; i < 40; i++) {
      const k = addDays(n.key, i), h = hoursFor(k); if (!h) continue;
      const when = i === 1 ? 'tomorrow' : DAYS[parseKey(k).dow];
      if (cl) { const p = parseKey(k); return { open: false, tiny: `Closed till ${MONTHS[p.m - 1].slice(0, 3)} ${p.d}`, word: 'Closed', line: `${cl.label}. Back ${DAYS[p.dow].slice(0, 3)}, ${MONTHS[p.m - 1].slice(0, 3)} ${p.d}`, short: `Closed for the ${cl.label}. Back ${longDate(k)}`, long: `Closed for the ${cl.label}. Back ${longDate(k)} at ${fmtH(h[0])}` }; }
      return { open: false, tiny: `Closed. Opens ${when === 'tomorrow' ? 'tomorrow' : when.slice(0, 3)} ${fmtH(h[0])}`, word: 'Closed', line: `Opens ${when === 'tomorrow' ? 'tomorrow' : when.slice(0, 3)} ${fmtH(h[0])}`, short: `Closed now. Opens ${when} at ${fmtH(h[0])}`, long: `Closed now. Opens ${when} at ${fmtH(h[0])}` };
    }
    return { open: false, tiny: 'Closed now', word: 'Closed', line: 'Call for hours', short: 'Closed now', long: 'Closed now. Call for hours.' };
  }
  function paintStatus() {
    const n = now(), s = status(n);
    $$('[data-status-strip],[data-status-sign]').forEach(el => el.setAttribute('data-open', s.open ? '1' : '0'));
    $$('[data-status-short]').forEach(el => { el.textContent = s.short; });
    $$('[data-status-long]').forEach(el => { el.textContent = s.long; });
    $$('[data-status-tiny]').forEach(el => { el.textContent = s.tiny; });
    $$('[data-status-word]').forEach(el => { el.textContent = s.word; });
    $$('[data-status-line]').forEach(el => { el.textContent = s.line; });
    const sign = $('[data-status-sign]'); if (sign) sign.setAttribute('aria-label', `Strick's is ${s.long.charAt(0).toLowerCase() + s.long.slice(1)}. See hours and directions.`);
    $$('.hours tr[data-days]').forEach(tr => tr.classList.toggle('is-today', tr.dataset.days.split(',').includes(String(n.dow))));
    const show = D.holidayNotice.show; $$('[data-holiday-notice]').forEach(el => { el.hidden = !(n.key >= show.from && n.key <= show.to); });
  }
  paintStatus(); setInterval(paintStatus, 60000);
  window.SB = { now, status, hoursFor, closureFor, addDays, parseKey, keyOf, longDate, fmtH, DAYS, MONTHS };

  /* ---------- toast ---------- */
  const toastEl = $('.toast'); let tt;
  window.toast = (msg) => { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2400); };

  /* ---------- drawer ---------- */
  const drawer = $('#drawer'), menuBtn = $('.menu-btn');
  function setDrawer(open) {
    if (!drawer) return; drawer.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('.drawer-x', drawer).focus(); else menuBtn.focus();
  }
  menuBtn && menuBtn.addEventListener('click', () => setDrawer(true));
  drawer && drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('.drawer-x')) setDrawer(false); });
  document.addEventListener('keydown', (e) => {
    if (!drawer || drawer.hidden) return;
    if (e.key === 'Escape') setDrawer(false);
    if (e.key === 'Tab') { const f = $$('a,button', drawer).filter(x => x.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
  $$('#drawer nav a').forEach(a => a.addEventListener('click', () => setDrawer(false)));

  /* ---------- smoke + bulbs pause off-screen ---------- */
  const hero = $('.hero');
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => hero.classList.toggle('paused', !e.isIntersecting)).observe(hero);
  document.addEventListener('visibilitychange', () => hero && hero.classList.toggle('paused', document.hidden));

  /* ---------- popular rail ---------- */
  const track = $('[data-rail-track]');
  if (track) {
    const btns = $$('[data-rail]');
    const upd = () => { btns[0].disabled = track.scrollLeft < 8; btns[1].disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8; };
    btns.forEach(b => b.addEventListener('click', () => track.scrollBy({ left: +b.dataset.rail * track.clientWidth * .8, behavior: 'smooth' })));
    track.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------- menu: tabs + search ---------- */
  const board = $('[data-menu]');
  if (board) {
    const mode = board.dataset.mode, input = $('[data-menu-search]'), clear = $('[data-search-clear]'), empty = $('[data-menu-empty]');
    const tabs = $$('.tab[data-tab]'), cats = $$('.cat', board);
    let current = cats[0] && cats[0].dataset.cat;
    $$('.mi-n, .mi-d, .side-list li', board).forEach(el => { el.dataset.html = el.innerHTML; });
    const showTab = (id, focus) => {
      current = id;
      tabs.forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      cats.forEach(c => { c.hidden = c.dataset.cat !== id; });
    };
    if (mode === 'tabs') {
      cats.forEach(c => c.setAttribute('aria-labelledby', 'tab-' + c.dataset.cat));
      showTab(current);
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => { if (input.value) { input.value = ''; runSearch(); } showTab(t.dataset.tab); });
        t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; showTab(n.dataset.tab, true); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
      });
    } else {
      /* jump bar: mark the section in view */
      const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) tabs.forEach(t => t.classList.toggle('is-on', t.dataset.tab === e.target.dataset.cat)); }), { rootMargin: '-35% 0px -60% 0px' });
      cats.forEach(c => io.observe(c));
    }
    const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const mark = (el, words) => { el.innerHTML = el.dataset.html; if (!words.length) return; const re = new RegExp('(' + words.map(escRe).join('|') + ')', 'gi'); const walk = (n) => { if (n.nodeType === 3) { if (re.test(n.data)) { re.lastIndex = 0; const span = document.createElement('span'); span.innerHTML = n.data.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(re, '<mark>$1</mark>'); n.replaceWith(...span.childNodes); } re.lastIndex = 0; } else if (n.nodeType === 1 && n.tagName !== 'MARK') [...n.childNodes].forEach(walk); }; walk(el); };
    function runSearch() {
      const q = input.value.trim().toLowerCase(); clear.hidden = !q;
      const words = q.split(/\s+/).filter(Boolean);
      let total = 0;
      cats.forEach(c => {
        let n = 0;
        $$('[data-s]', c).forEach(it => { const hit = words.every(w => it.dataset.s.includes(w)); it.hidden = !hit; if (hit) n++; });
        $$('.mi-n, .mi-d, .side-list li', c).forEach(el => mark(el, words));
        const any = n > 0; total += n;
        if (q) { c.hidden = !any; const sizes = $('.sizes', c); if (sizes) sizes.hidden = !any; const plus = $('.side-plus', c); if (plus) plus.hidden = !$$('.side-plus [data-s]', c).some(x => !x.hidden); const note = $('.cat-note', c); if (note) note.hidden = false; }
        else { $$('.sizes, .side-plus', c).forEach(x => { x.hidden = false; }); }
        const tab = tabs.find(t => t.dataset.tab === c.dataset.cat); const cnt = tab && $('.count', tab);
        if (cnt) { cnt.hidden = !q || !any; cnt.textContent = n; } if (tab) tab.style.opacity = q && !any ? '.45' : '';
      });
      if (!q) { if (mode === 'tabs') showTab(current); else cats.forEach(c => { c.hidden = false; }); }
      empty.hidden = !q || total > 0;
      if (q && !total) empty.textContent = `Nothing on the menu matches “${input.value.trim()}”. Try brisket, wings or pudding, or call ${D.phone}.`;
    }
    input.addEventListener('input', runSearch);
    clear.addEventListener('click', () => { input.value = ''; runSearch(); input.focus(); });
  }

  /* ---------- catering starter (homepage) ---------- */
  const st = $('[data-starter]');
  if (st) { const dt = $('input[type=date]', st); dt.min = addDays(now().key, 1); }
})();
