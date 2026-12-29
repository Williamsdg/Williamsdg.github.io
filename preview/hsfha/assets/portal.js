/* js/core.js */
/* HSFHA concept: shared data layer.
   Base archive (data/archive.json + data/games.json, read-only) + a demo overlay in localStorage
   (patches, additions, deletions, workflow records, audit log). Every page, the portal and the admin
   read through HS.* so one game record feeds both schools' pages, rivalry stats, brackets and search. */
(function () {
  const HS = window.HS = window.HS || {};
  const KEY = 'hsfha-demo-v1', VER = 3;
  /* ---------- utils ---------- */
  const U = HS.u = {};
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.n = v => v == null || isNaN(v) ? '—' : Number(v).toLocaleString('en-US');
  U.pct = (v, d = 3) => v == null || isNaN(v) ? '—' : (d === 3 ? v.toFixed(3).replace(/^0/, '') : (v * 100).toFixed(d) + '%');
  U.p1 = v => v == null || isNaN(v) ? '—' : (v * 100).toFixed(1) + '%';
  U.debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
  U.qp = () => Object.fromEntries(new URLSearchParams(location.search));
  U.setqp = (obj, replace = true) => { const p = new URLSearchParams(location.search); for (const [k, v] of Object.entries(obj)) { if (v == null || v === '' || v === false) p.delete(k); else p.set(k, v); } const u = location.pathname + (p.toString() ? '?' + p : '') + location.hash; history[replace ? 'replaceState' : 'pushState'](null, '', u); };
  U.MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  U.MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  U.date = (d, style) => { if (!d) return 'Date not documented'; const [y, m, dd] = d.split('-').map(Number); if (!m) return String(y); const wd = new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }); return style === 'short' ? U.MO[m - 1] + ' ' + dd + ', ' + y : style === 'md' ? U.MO[m - 1] + ' ' + dd : wd + ', ' + U.MON[m - 1] + ' ' + dd + ', ' + y; };
  U.ts = t => { const d = new Date(t); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  U.ago = t => { const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' hr ago'; const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago'; };
  U.uid = p => (p || 'x') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  U.rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  U.hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  U.norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  U.plural = (n, w, p) => U.n(n) + ' ' + (n === 1 ? w : (p || w + 's'));
  U.poss = s => s + (/s$/i.test(s) ? '’' : '’s');
  U.copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) { } ta.remove(); return ok; } };
  U.download = (name, text, type) => { const b = new Blob([text], { type: type || 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400); };
  U.csv = rows => rows.map(r => r.map(c => { const s = c == null ? '' : String(c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');
  U.parseCSV = text => { const rows = []; let row = [], f = '', q = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c; } if (f !== '' || row.length) { row.push(f); rows.push(row); } return rows.filter(r => r.some(c => c.trim() !== '')); };
  U.contrastOn = hex => { const h = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); const L = .2126 * r + .7152 * g + .0722 * b; return L > .36 ? '#0C192B' : '#FFFFFF'; };
  U.lum = hex => { const h = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  U.today = () => new Date().toISOString().slice(0, 10);

  /* ---------- base data ---------- */
  HS.db = null; HS.ready = false;
  const fetchJSON = (url, ms = 15000) => Promise.race([
    fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(url.split('/').pop() + ' returned ' + r.status); return r.json(); }),
    new Promise((_, rej) => setTimeout(() => rej(new Error('Timed out loading ' + url.split('/').pop())), ms))
  ]);
  HS.dataBase = (document.currentScript && document.currentScript.dataset.base) || '';
  HS.fetchJSON = (f, ms) => fetchJSON(HS.dataBase + 'data/' + f + (f.endsWith('.json') ? '' : '.json') + (HS.V ? '?v=' + HS.V : ''), ms);
  const GK = ['id', 'd', 'y', 'st', 'h', 'a', 'hs', 'as', 'res', 'site', 'v', 'rd', 'cls', 'q', 'stt', 'vf', 'src', 'n', 'alt', 'ff', 'an', 'reg', 'x'];
  // games.json is columnar: school ids and sources are indexes into lookup tables (keeps 10k+ rows small)
  const expander = (S, X) => r => { const g = {}; GK.forEach((k, i) => { if (r[i] !== undefined && r[i] !== null) g[k] = r[i]; });
    if (typeof g.h === 'number') g.h = S[g.h]; if (typeof g.a === 'number') g.a = S[g.a]; if (typeof g.ff === 'number') g.ff = S[g.ff];
    if (g.src) g.src = g.src.map(i => X[i]); if (g.alt) g.alt = g.alt.map(a => Object.assign({}, a, { src: X[a.src] }));
    if (g.x) { Object.assign(g, g.x); delete g.x; }
    if (g.y == null && g.d) g.y = +g.d.slice(0, 4); if (!g.vf) g.vf = 'd'; if (!g.site) g.site = 'H';
    if (!g.res && g.hs != null && g.as != null) g.res = g.hs > g.as ? 'W' : g.hs < g.as ? 'L' : 'T'; return g; };
  HS.load = async function () {
    if (HS.ready) return HS.db;
    const [a, g] = await Promise.all([HS.fetchJSON('archive'), HS.fetchJSON('games')]);
    const X = a.srcs || []; a.games = g.rows.map(expander(g.S || [], X));
    a.champs.forEach(c => { if (typeof c.src === 'number') c.src = X[c.src]; if (c.alt) c.alt.forEach(x => { if (typeof x.src === 'number') x.src = X[x.src]; }); });
    HS.db = a; HS.base = {
      games: new Map(a.games.map(x => [x.id, x])),
      schools: new Map(a.schools.map(x => [x.id, x])),
      coaches: new Map(a.coaches.map(x => [x.id, x])),
      stadiums: new Map(a.stadiums.map(x => [x.id, x]))
    };
    a.games.forEach(x => { if (!x.st) { const s = HS.base.schools.get(x.h) || HS.base.schools.get(x.a); x.st = s ? s.st : null; } });
    HS.state = readState();
    if (!HS.state || HS.state.v !== VER) { HS.state = blankState(); HS.seed && HS.seed(HS.state); writeState(); }
    rebuild(); HS.ready = true;
    window.addEventListener('storage', e => { if (e.key === KEY) { HS.state = readState() || blankState(); rebuild(); emit('sync'); } });
    return HS.db;
  };

  /* ---------- overlay state ---------- */
  function blankState() {
    return { v: VER, created: Date.now(), role: 'public', user: null, game: {}, gameAdd: {}, gameDel: {}, school: {}, schoolAdd: {}, coach: {}, coachAdd: {}, ss: {}, stadium: {},
      audit: [], corrections: [], assignments: [], imports: [], accounts: [], notes: [], notifications: [], mine: [], favorites: { schools: [], coaches: [], rivalries: [], seasons: [], games: [] },
      media: [], stories: {}, homepage: {}, settings: { tickerPaused: false }, perm: {}, contributors: [], dq: {}, drafts: {} };
  }
  function readState() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function writeState() { try { localStorage.setItem(KEY, JSON.stringify(HS.state)); } catch (e) { console.warn('Demo storage full or blocked', e); HS.ui && HS.ui.toast && HS.ui.toast('Your browser blocked demo storage, so changes will last only until you leave this page.', 'bad'); } }
  HS.persist = (why) => { writeState(); rebuild(); emit(why || 'change'); };
  HS.reset = () => { localStorage.removeItem(KEY); HS.state = blankState(); HS.seed && HS.seed(HS.state); writeState(); rebuild(); emit('reset'); };
  const subs = new Set(); HS.on = f => (subs.add(f), () => subs.delete(f)); const emit = why => subs.forEach(f => { try { f(why); } catch (e) { console.error(e); } });

  /* ---------- merged accessors ---------- */
  const merged = (base, patch, add, del) => { const out = new Map(); for (const [id, x] of base) { if (del && del[id]) continue; out.set(id, patch[id] ? Object.assign({}, x, patch[id]) : x); } for (const id in (add || {})) if (!(del && del[id])) out.set(id, patch[id] ? Object.assign({}, add[id], patch[id]) : add[id]); return out; };
  let M = {};
  function rebuild() {
    const S = HS.state;
    M.games = merged(HS.base.games, S.game, S.gameAdd, S.gameDel);
    M.schools = merged(HS.base.schools, S.school, S.schoolAdd);
    M.coaches = merged(HS.base.coaches, S.coach, S.coachAdd);
    M.stadiums = merged(HS.base.stadiums, S.stadium, {});
    // championship edits (keyed state|year|class) and permission changes made in the admin
    if (!HS._ch0) HS._ch0 = HS.db.champs; const CP = S.champ || {}; HS.db.champs = Object.keys(CP).length ? HS._ch0.map(c => { const k = c.st + '|' + c.y + '|' + c.cls; return CP[k] ? Object.assign({}, c, CP[k]) : c; }) : HS._ch0;
    if (HS.ROLES) { if (!HS._roles0) HS._roles0 = JSON.parse(JSON.stringify(HS.ROLES)); Object.keys(HS.ROLES).forEach(k => { const base = HS._roles0[k].can.slice(); const P = (S.perm || {})[k] || {}; HS.ROLES[k].can = base.filter(c => P[c] !== false).concat(Object.keys(P).filter(c => P[c] === true && !base.includes(c))); }); }
    const bySchool = new Map(), byPair = new Map(), byMD = new Map(), byDate = new Map(), bySeason = new Map();
    const push = (m, k, v) => { let a = m.get(k); if (!a) m.set(k, a = []); a.push(v); };
    const list = Array.from(M.games.values()).sort((x, y) => (x.d || x.y + '-00-00').localeCompare(y.d || y.y + '-00-00'));
    for (const g of list) {
      push(bySchool, g.h, g); if (g.a) push(bySchool, g.a, g);
      if (g.a) push(byPair, pairKey(g.h, g.a), g);
      if (g.d) { push(byMD, g.d.slice(5), g); push(byDate, g.d, g); }
      push(bySeason, g.h + '|' + g.y, g); if (g.a) push(bySeason, g.a + '|' + g.y, g);
    }
    M.list = list; M.bySchool = bySchool; M.byPair = byPair; M.byMD = byMD; M.byDate = byDate; M.bySeason = bySeason; M.cache = new Map();
    HS.M = M;
  }
  const pairKey = HS.pairKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  HS.game = id => M.games.get(id) || null;
  HS.school = id => M.schools.get(id) || null;
  HS.coach = id => M.coaches.get(id) || null;
  HS.stadium = id => M.stadiums.get(id) || null;
  HS.games = () => M.list;
  HS.schools = () => Array.from(M.schools.values());
  HS.coaches = () => Array.from(M.coaches.values());
  HS.stadiums = () => Array.from(M.stadiums.values());
  HS.gamesOf = id => M.bySchool.get(id) || [];
  HS.meetings = (a, b) => M.byPair.get(pairKey(a, b)) || [];
  HS.gamesOn = md => M.byMD.get(md) || [];
  HS.gamesDate = d => M.byDate.get(d) || [];
  HS.seasonGames = (id, y) => M.bySeason.get(id + '|' + y) || [];
  HS.stateOf = ab => HS.db.states.find(s => s.ab === ab);
  HS.ssKey = (id, y) => id + '|' + y;
  HS.seasonMeta = (id, y) => { const b = (HS.db.ss[id] || {})[y] || null; const p = HS.state.ss[HS.ssKey(id, y)]; return p ? Object.assign({}, b || {}, p) : b; };
  HS.sname = (id, fallback) => { const s = HS.school(id); return s ? s.n : (fallback || 'Unknown opponent'); };
  HS.nameIn = (s, y) => { if (!s) return 'Unknown'; if (s.names && y) { const n = s.names.find(x => y >= x.from && y <= (x.to || 9999)); if (n) return n.n; } return s.n; };

  /* ---------- game logic ---------- */
  // result for a given school: 'W','L','T', null (unknown), 'C' (cancelled)
  HS.resFor = (g, id) => {
    if (g.stt === 'C') return 'C';
    if (g.stt === 'FF' && g.ff) return g.ff === id ? 'W' : 'L';
    let r = g.res; if (!r && g.hs != null && g.as != null) r = g.hs > g.as ? 'W' : g.hs < g.as ? 'L' : 'T';
    if (!r) return null;
    if (id === g.h) return r; return r === 'W' ? 'L' : r === 'L' ? 'W' : 'T';
  };
  HS.ptsFor = (g, id) => id === g.h ? g.hs : g.as;
  HS.ptsAg = (g, id) => id === g.h ? g.as : g.hs;
  HS.opp = (g, id) => id === g.h ? g.a : g.h;
  HS.oppName = (g, id) => { const o = HS.opp(g, id); return o ? HS.nameIn(HS.school(o), g.y) : (g.an || 'Unknown opponent'); };
  HS.ha = (g, id) => g.site === 'N' ? 'N' : id === g.h ? 'H' : 'A';
  HS.scoreText = (g, id) => { if (g.stt === 'C') return 'Cancelled'; if (g.hs == null || g.as == null) { const r = HS.resFor(g, id || g.h); return r ? r + ', score unknown' : 'Score unknown'; } const a = id ? HS.ptsFor(g, id) : g.hs, b = id ? HS.ptsAg(g, id) : g.as; return a + '–' + b + (g.stt === 'FF' ? ' (forfeit)' : ''); };
  HS.ROUNDS = { R32: 'First round', R16: 'Second round', QF: 'Quarterfinal', SF: 'Semifinal', F: 'State final' };
  HS.RORD = { R32: 1, R16: 2, QF: 3, SF: 4, F: 5 };
  HS.roundName = (g) => { if (!g.rd) return ''; const b = HS.bracketOf && HS.bracketOf(g); if (b && g.rd !== 'F' && g.rd !== 'SF') { const RS = { 2: ['F'], 4: ['SF', 'F'], 8: ['QF', 'SF', 'F'], 16: ['R16', 'QF', 'SF', 'F'], 32: ['R32', 'R16', 'QF', 'SF', 'F'] }[b.size]; const i = RS.indexOf(g.rd); if (i === 0) return 'First round'; if (i === 1 && g.rd === 'R16') return 'Second round'; } return HS.ROUNDS[g.rd]; };
  const memo = (k, f) => { if (M.cache.has(k)) return M.cache.get(k); const v = f(); M.cache.set(k, v); return v; };
  HS.rec = (games, id) => { let w = 0, l = 0, t = 0, pf = 0, pa = 0, scored = 0, unk = 0; for (const g of games) { const r = HS.resFor(g, id); if (r === 'C') continue; if (r === 'W') w++; else if (r === 'L') l++; else if (r === 'T') t++; else unk++; const a = HS.ptsFor(g, id), b = HS.ptsAg(g, id); if (a != null && b != null && g.stt !== 'FF') { pf += a; pa += b; scored++; } } const gp = w + l + t; return { w, l, t, gp, pf, pa, scored, unk, pct: gp ? (w + t / 2) / gp : null }; };
  HS.recText = r => r.w + '–' + r.l + (r.t ? '–' + r.t : '');
  HS.seasons = id => memo('seasons:' + id, () => {
    const by = new Map(); for (const g of HS.gamesOf(id)) { let a = by.get(g.y); if (!a) by.set(g.y, a = []); a.push(g); }
    const out = [];
    for (const [y, gs] of by) {
      const r = HS.rec(gs, id); const meta = HS.seasonMeta(id, y) || {};
      let best = null, champ = false;
      for (const g of gs) if (g.rd) { if (!best || HS.RORD[g.rd] > HS.RORD[best.rd]) best = g; }
      let finish = null; if (best) { const rr = HS.resFor(best, id); if (best.rd === 'F' && rr === 'W') { finish = 'State champion'; champ = true; } else if (best.rd === 'F') finish = 'State runner-up'; else finish = rr === 'W' ? HS.ROUNDS[best.rd] + ' (won)' : 'Lost ' + HS.ROUNDS[best.rd].toLowerCase(); }
      const ch = HS.db.champs.find(c => c.y === y && (c.ch === id || (c.co || []).includes(id)));
      if (ch && !champ) { champ = true; finish = finish || 'State champion'; }
      const reg = gs.filter(g => !g.rd);
      out.push(Object.assign({ y, games: gs.length, coach: meta.c || null, cls: meta.cls || null, reg: meta.reg || null, finish, champ, champRec: ch || null, undefeated: r.l === 0 && r.gp >= 5 && r.unk === 0, vfCoach: meta.vf, regRec: HS.rec(reg, id), demo: gs.every(g => g.vf !== 'v') }, r));
    }
    return out.sort((a, b) => a.y - b.y);
  });
  HS.career = id => memo('career:' + id, () => { const ss = HS.seasons(id); const r = { w: 0, l: 0, t: 0, pf: 0, pa: 0, gp: 0 }; ss.forEach(s => { r.w += s.w; r.l += s.l; r.t += s.t; r.pf += s.pf; r.pa += s.pa; r.gp += s.gp; }); r.pct = r.gp ? (r.w + r.t / 2) / r.gp : null; r.titles = ss.filter(s => s.champ).length; r.undef = ss.filter(s => s.undefeated).length; r.playoffs = ss.filter(s => s.finish).length; r.first = ss.length ? ss[0].y : null; r.last = ss.length ? ss[ss.length - 1].y : null; r.seasons = ss.length; return r; });
  HS.coachSeasons = cid => memo('cs:' + cid, () => { const out = []; const c = HS.coach(cid); if (!c) return out; for (const st of (c.stints || [])) { if (!st.s || !HS.school(st.s)) continue; const ss = HS.seasons(st.s).filter(s => s.y >= st.from && s.y <= (st.to || 2026) && (s.coach === cid)); ss.forEach(s => out.push(Object.assign({ school: st.s }, s))); } return out.sort((a, b) => a.y - b.y); });
  HS.coachRec = cid => memo('cr:' + cid, () => { const ss = HS.coachSeasons(cid); const r = { w: 0, l: 0, t: 0, gp: 0, titles: 0, undef: 0, playoffs: 0, seasons: ss.length, schools: [...new Set(ss.map(s => s.school))] }; ss.forEach(s => { r.w += s.w; r.l += s.l; r.t += s.t; r.gp += s.gp; if (s.champ) r.titles++; if (s.undefeated) r.undef++; if (s.finish) r.playoffs++; }); r.pct = r.gp ? (r.w + r.t / 2) / r.gp : null; return r; });
  HS.coachOf = (id, y) => { const m = HS.seasonMeta(id, y); return m && m.c ? HS.coach(m.c) : null; };
  HS.series = (a, b, opts = {}) => {
    let gs = HS.meetings(a, b).filter(g => g.stt !== 'C');
    if (opts.from) gs = gs.filter(g => g.y >= opts.from); if (opts.to) gs = gs.filter(g => g.y <= opts.to);
    if (opts.post === 'post') gs = gs.filter(g => g.rd); else if (opts.post === 'reg') gs = gs.filter(g => !g.rd);
    const r = HS.rec(gs, a); const known = gs.filter(g => g.hs != null && g.as != null && g.stt !== 'FF');
    let streak = null, cur = null, longest = { who: null, n: 0, from: null, to: null }, run = null;
    for (const g of gs) { const res = HS.resFor(g, a); if (res !== 'W' && res !== 'L') { run = null; continue; } const who = res === 'W' ? a : b; if (run && run.who === who) { run.n++; run.to = g.y; } else run = { who, n: 1, from: g.y, to: g.y }; if (run.n > longest.n) longest = Object.assign({}, run); }
    cur = run;
    const margin = g => Math.abs(g.hs - g.as);
    const big = known.slice().sort((x, y) => margin(y) - margin(x))[0] || null;
    const close = known.filter(g => margin(g) <= 3).sort((x, y) => margin(x) - margin(y) || y.y - x.y).slice(0, 5);
    const avgA = known.length ? known.reduce((s, g) => s + HS.ptsFor(g, a), 0) / known.length : null;
    const avgB = known.length ? known.reduce((s, g) => s + HS.ptsFor(g, b), 0) / known.length : null;
    const homeA = HS.rec(gs.filter(g => HS.ha(g, a) === 'H'), a), awayA = HS.rec(gs.filter(g => HS.ha(g, a) === 'A'), a), neutral = HS.rec(gs.filter(g => g.site === 'N'), a);
    const post = gs.filter(g => g.rd), finals = gs.filter(g => g.rd === 'F');
    return { games: gs, rec: r, first: gs[0] || null, last: gs[gs.length - 1] || null, cur, longest, big, close, avgA, avgB, homeA, awayA, neutral, post, finals, unknownScores: gs.length - known.length, demo: gs.filter(g => g.vf !== 'v').length };
  };

  /* ---------- mutations (all audited) ---------- */
  HS.actor = () => { const S = HS.state; const r = HS.ROLES && HS.ROLES[S.role]; return { name: (S.user && S.user.name) || (r ? r.demoName : 'Visitor'), role: S.role }; };
  HS.audit = (type, ref, action, before, after, note, extra) => { const a = HS.actor(); const e = Object.assign({ id: U.uid('au'), ts: Date.now(), type, ref, action, before: before || null, after: after || null, note: note || '', actor: a.name, role: a.role }, extra || {}); HS.state.audit.unshift(e); if (HS.state.audit.length > 600) HS.state.audit.length = 600; return e; };
  const diffObj = (a, b) => { const out = {}; const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]); keys.forEach(k => { if (JSON.stringify((a || {})[k]) !== JSON.stringify((b || {})[k])) out[k] = true; }); return out; };
  HS.diff = diffObj;
  HS.saveGame = (g, meta = {}) => {
    const S = HS.state; const before = HS.game(g.id); const isAdd = !before && !HS.base.games.has(g.id);
    const clean = Object.assign({}, g); Object.keys(clean).forEach(k => { if (clean[k] === undefined || clean[k] === '') delete clean[k]; });
    if (isAdd) { S.gameAdd[g.id] = clean; delete S.gameDel[g.id]; }
    else { const base = HS.base.games.get(g.id) || S.gameAdd[g.id] || {}; const p = {}; const keys = new Set([...Object.keys(base), ...Object.keys(clean)]); keys.forEach(k => { if (JSON.stringify(base[k]) !== JSON.stringify(clean[k])) p[k] = clean[k] === undefined ? null : clean[k]; }); if (S.gameAdd[g.id]) { S.gameAdd[g.id] = clean; delete S.game[g.id]; } else S.game[g.id] = p; }
    const e = HS.audit('game', g.id, isAdd ? 'create' : (meta.action || 'update'), before, clean, meta.note, meta.extra); if (!meta.silent) HS.persist('game'); return e;
  };
  HS.deleteGame = (id, meta = {}) => { const before = HS.game(id); if (!before) return; if (HS.state.gameAdd[id]) delete HS.state.gameAdd[id]; else HS.state.gameDel[id] = true; delete HS.state.game[id]; const e = HS.audit('game', id, 'delete', before, null, meta.note, meta.extra); if (!meta.silent) HS.persist('game'); return e; };
  HS.saveSchool = (s, meta = {}) => { const S = HS.state; const before = HS.school(s.id); if (!before) S.schoolAdd[s.id] = s; else if (S.schoolAdd[s.id]) S.schoolAdd[s.id] = s; else { const base = HS.base.schools.get(s.id); const p = {}; Object.keys(s).forEach(k => { if (JSON.stringify(base[k]) !== JSON.stringify(s[k])) p[k] = s[k]; }); S.school[s.id] = p; } const e = HS.audit('school', s.id, before ? 'update' : 'create', before, s, meta.note); if (!meta.silent) HS.persist('school'); return e; };
  HS.saveCoach = (c, meta = {}) => { const S = HS.state; const before = HS.coach(c.id); if (!before) S.coachAdd[c.id] = c; else if (S.coachAdd[c.id]) S.coachAdd[c.id] = c; else S.coach[c.id] = c; const e = HS.audit('coach', c.id, before ? 'update' : 'create', before, c, meta.note); if (!meta.silent) HS.persist('coach'); return e; };
  HS.saveSeasonMeta = (id, y, patch, meta = {}) => { const k = HS.ssKey(id, y); const before = HS.seasonMeta(id, y); HS.state.ss[k] = Object.assign({}, HS.state.ss[k] || {}, patch); const e = HS.audit('season', k, 'update', before, HS.seasonMeta(id, y), meta.note); if (!meta.silent) HS.persist('season'); return e; };
  // restore an audited change to its "before" value
  HS.restore = auditId => {
    const e = HS.state.audit.find(x => x.id === auditId); if (!e) return null;
    let r;
    if (e.type === 'game') { if (!e.before) r = HS.deleteGame(e.ref, { silent: true, note: 'Restored: undid creation', extra: { restoreOf: e.id } }); else r = HS.saveGame(e.before, { silent: true, action: 'restore', note: 'Restored version from ' + U.ts(e.ts), extra: { restoreOf: e.id } }); }
    else if (e.type === 'season') { const [id, y] = e.ref.split('|'); HS.state.ss[e.ref] = Object.assign({}, e.before || {}); r = HS.audit('season', e.ref, 'restore', e.after, e.before, 'Restored version from ' + U.ts(e.ts), { restoreOf: e.id }); }
    else if (e.type === 'school' && e.before) { r = HS.saveSchool(e.before, { silent: true, note: 'Restored version from ' + U.ts(e.ts) }); }
    else if (e.type === 'coach' && e.before) { r = HS.saveCoach(e.before, { silent: true, note: 'Restored version from ' + U.ts(e.ts) }); }
    HS.persist('restore'); return r;
  };
  HS.notify = (to, text, link) => { HS.state.notifications.unshift({ id: U.uid('nt'), ts: Date.now(), to, text, link: link || null, read: false }); };

  /* ---------- favorites ---------- */
  HS.fav = { has: (k, id) => HS.state.favorites[k].includes(id), toggle: (k, id) => { const a = HS.state.favorites[k]; const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.unshift(id); HS.persist('fav'); return i < 0; } };

  /* ---------- roles (demo only) ---------- */
  HS.ROLES = {
    national_admin: { label: 'National Administrator', demoName: 'Demo National Admin', scope: 'all', can: ['view', 'fav', 'submit', 'claim', 'upload', 'review', 'edit', 'publish', 'import', 'assign', 'accounts', 'restore', 'perm', 'settings', 'homepage'] },
    state_admin: { label: 'State Administrator', demoName: 'Demo Alabama Admin', scope: ['AL'], can: ['view', 'fav', 'submit', 'claim', 'upload', 'review', 'edit', 'publish', 'import', 'assign', 'accounts', 'restore'] },
    chapter_editor: { label: 'Chapter Editor', demoName: 'Demo Georgia Editor', scope: ['GA'], can: ['view', 'fav', 'submit', 'claim', 'upload', 'review', 'edit', 'assign'] },
    researcher: { label: 'Historical Researcher', demoName: 'Demo Researcher', scope: ['AL', 'GA'], can: ['view', 'fav', 'submit', 'claim', 'upload'] },
    volunteer: { label: 'Volunteer Contributor', demoName: 'Demo Volunteer', scope: ['AL', 'GA'], can: ['view', 'fav', 'submit', 'claim', 'upload'] },
    member: { label: 'Registered Member', demoName: 'Demo Member', scope: [], can: ['view', 'fav', 'submit'] },
    public: { label: 'Public Visitor', demoName: 'Visitor', scope: [], can: ['view'] }
  };
  HS.can = (cap, st) => { const r = HS.ROLES[HS.state.role] || HS.ROLES.public; if (!r.can.includes(cap)) return false; if (!st || r.scope === 'all') return true; return Array.isArray(r.scope) && r.scope.includes(st); };
  HS.setRole = role => { HS.state.role = role; const r = HS.ROLES[role]; HS.state.user = role === 'public' ? null : { name: r.demoName, role }; HS.persist('role'); };
})();

;
/* js/ui.js */
/* HSFHA concept: shared UI (header, nav, search, footer, demo dock, components). */
(function () {
  const HS = window.HS, U = HS.u, { esc } = U;
  const ui = HS.ui = {};
  const I = ui.icon = (n, c) => {
    const P = {
      search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>', down: '<path d="M6 9l6 6 6-6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
      star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>', share: '<path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>',
      bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>', print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>', copy: '<rect x="9" y="9" width="11" height="11"/><path d="M5 15V4h11"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
      check: '<path d="M4 12l5 5L20 6"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', pause: '<path d="M9 5v14M15 5v14"/>', play: '<path d="M7 5l12 7-12 7z"/>', left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>',
      upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>', map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', bell: '<path d="M6 16V11a6 6 0 1112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>', file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', image: '<rect x="3" y="5" width="18" height="14"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-8 7"/>',
      zoomin: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>', zoomout: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/>', link: '<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>',
      plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>', filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
    };
    return `<svg class="ico ${c || ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
  };
  ui.tag = (k, label, title) => { const L = { v: 'Verified', d: 'Demo', m: 'Missing', x: 'Disputed', u: 'Unverified', n: '' }; return `<span class="tag tag-${k}"${title ? ` title="${esc(title)}"` : ''}>${k === 'v' ? '✓ ' : ''}${esc(label || L[k])}</span>`; };
  ui.vtag = (obj, title) => obj && obj.vf === 'v' ? ui.tag('v', 'Verified', title || (obj.src && obj.src[0] && obj.src[0].t)) : obj && obj.vf === 'u' ? ui.tag('u', 'Pending review') : ui.tag('d', 'Demo', 'Demonstration data generated for this concept');
  ui.srcLink = s => !s ? '' : (Array.isArray(s) ? s : [s]).map(x => x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t || x.label || x.url)}</a>` : esc(x.t || x.label || '')).join('; ');

  /* ---------- brand marks ---------- */
  ui.emblem = (opts = {}) => {
    const stars = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.12 + i * (0.76 / 10)); const x = 50 + Math.cos(a) * 33, y = 40 + Math.sin(a) * 25; return `<use href="#hs-star" x="${(x - 2.6).toFixed(2)}" y="${(y - 2.6).toFixed(2)}"/>`; }).join('');
    return `<svg viewBox="0 0 100 112" role="img" aria-label="${esc(opts.label || 'HSFHA emblem')}" class="${opts.cls || ''}"><defs><path id="hs-star" transform="scale(.26)" fill="#D9BE86" d="M10 0l2.4 7.2H20l-6.1 4.5 2.3 7.3L10 14.5 3.8 19l2.3-7.3L0 7.2h7.6z"/><clipPath id="hs-sh"><path d="M50 3l45 9v43c0 28-21 45-45 54C26 100 5 83 5 55V12z"/></clipPath></defs>
      <path d="M50 3l45 9v43c0 28-21 45-45 54C26 100 5 83 5 55V12z" fill="#0C192B"/>
      <g clip-path="url(#hs-sh)"><rect x="0" y="0" width="100" height="31" fill="#A42432"/><path d="M0 31h100" stroke="#BC9653" stroke-width="1.6"/>
      ${[20, 30, 40, 50, 60, 70, 80].map(x => `<path d="M${x} 34v74" stroke="#F5F1E7" stroke-opacity=".08" stroke-width=".8"/>`).join('')}</g>
      ${stars}
      <g transform="translate(50 63) rotate(-32)"><path d="M-25 0C-17-13 17-13 25 0 17 13-17 13-25 0z" fill="#F5F1E7"/><path d="M-25 0C-17-13 17-13 25 0" fill="none" stroke="#0C192B" stroke-width="1"/><path d="M-19 -4.5c2 3 2 6 0 9M19 -4.5c-2 3-2 6 0 9" fill="none" stroke="#A42432" stroke-width="1.6"/><path d="M-9 0h18" stroke="#0C192B" stroke-width="1.5"/>${[-6, -3, 0, 3, 6].map(x => `<path d="M${x} -2.6v5.2" stroke="#0C192B" stroke-width="1.3"/>`).join('')}</g>
      ${opts.ribbon ? `<path d="M14 86h72l-4 7 4 7H14l4-7z" fill="#BC9653"/><text x="50" y="96.2" text-anchor="middle" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="900" font-size="9.5" letter-spacing="1.2" fill="#0C192B">EST. 2003</text>` : ''}
      <path d="M50 3l45 9v43c0 28-21 45-45 54C26 100 5 83 5 55V12z" fill="none" stroke="#BC9653" stroke-width="2.6"/><path d="M50 7.4l41 8.2v39.4c0 25.5-19 41.2-41 49.6C28 96.2 9 80.5 9 55V15.6z" fill="none" stroke="#BC9653" stroke-width=".7" stroke-dasharray="1.6 1.4"/></svg>`;
  };
  ui.brand = (href = 'index.html') => `<a class="brand" href="${href}" aria-label="High School Football Historians Association home">${ui.emblem()}<span class="brand-t"><b>High School Football</b><span>Historians Association</span></span></a>`;
  ui.initials = s => { if (s.ini) return s.ini; const w = s.n.replace(/\(.*?\)/g, '').replace(/[^A-Za-z\- ]/g, '').split(/[\s-]+/).filter(x => x && !/^(High|School|Academy|County|City|The|of)$/i.test(x)); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 1)).toUpperCase(); };
  ui.mono = (s, size = 40) => {
    if (!s) return `<svg class="mono" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#E1D7C1"/><text x="20" y="27" text-anchor="middle" font-family="Big Shoulders Display,sans-serif" font-weight="900" font-size="19" fill="#6E7278">?</text></svg>`;
    const c1 = (s.c && s.c[0]) || '#6E7278', c2 = (s.c && s.c[1]) || '#E1D7C1', t = ui.initials(s), fs = t.length > 1 ? 17 : 24;
    const fg = U.lum(c1) > .5 ? '#0C192B' : c1, bg = s.c ? (U.lum(c2) > .7 ? c2 : '#F5F1E7') : '#E1D7C1';
    return `<svg class="mono" width="${size}" height="${size}" viewBox="0 0 40 40" role="img" aria-label="${esc(s.n)} mark (concept monogram; official emblem shown when authorized)"><path d="M5 0h30l5 5v30l-5 5H5l-5-5V5z" fill="${s.c ? c1 : '#C9C1AE'}"/><path d="M6.5 3h27L37 6.5v27L33.5 37h-27L3 33.5v-27z" fill="${bg}"/><text x="20" y="${t.length > 1 ? 26.5 : 29}" text-anchor="middle" font-family="Big Shoulders Display,sans-serif" font-weight="900" font-size="${fs}" fill="${s.c ? fg : '#6E7278'}" stroke="${s.c ? (U.lum(c2) > .7 ? c1 : c2) : 'none'}" stroke-width="${s.c ? 0.9 : 0}" paint-order="stroke" letter-spacing="-.5">${esc(t)}</text></svg>`;
  };
  ui.sil = (ab, opts = {}) => { const st = HS.db && HS.db.states.find(s => s.ab === ab); if (!st || !st.sil) return ''; return `<svg viewBox="${st.sil.vb}" class="${opts.cls || ''}" role="img" aria-label="${esc(st.name)} outline" preserveAspectRatio="xMidYMid meet"><path d="${st.sil.d}" fill="${opts.fill || 'currentColor'}" stroke="${opts.stroke || 'none'}" stroke-width="${opts.sw || 0}" vector-effect="non-scaling-stroke"/></svg>`; };
  ui.digits = (str, cls) => `<span class="dg ${cls || ''}" aria-label="${esc(str)}">${String(str).split('').map(ch => /[0-9]/.test(ch) ? `<span aria-hidden="true">${ch}</span>` : `<span class="sep" aria-hidden="true">${esc(ch)}</span>`).join('')}</span>`;
  ui.countUp = (root) => {
    const els = U.$$('[data-count]', root || document); if (!els.length) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = el => { const end = +el.dataset.count, fmt = el.dataset.fmt || 'n', dur = 1400, t0 = performance.now(); const put = v => { const s = fmt === 'n' ? Math.round(v).toLocaleString('en-US') : String(Math.round(v)); el.innerHTML = ui.digits(s); el.setAttribute('aria-label', el.dataset.label || s); }; if (reduce) return put(end); const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); put(end * e); if (p < 1) requestAnimationFrame(step); else put(end); }; requestAnimationFrame(step); };
    if (!('IntersectionObserver' in window)) return els.forEach(run);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold: .3 }); els.forEach(el => io.observe(el));
    setTimeout(() => els.forEach(el => { if (!el.querySelector('.dg')) { io.unobserve(el); el.innerHTML = ui.digits(Number(el.dataset.count).toLocaleString('en-US')); } }), 4000);
  };
  ui.schoolLink = (id, y, opts = {}) => { const s = HS.school(id); if (!s) return `<span class="unk">${esc(opts.fallback || 'Unknown opponent')}</span>`; const nm = HS.nameIn(s, y); return `<a class="school-chip" href="school.html?id=${encodeURIComponent(id)}">${opts.mono === false ? '' : ui.mono(s, opts.size || 22)}<span>${esc(nm)}</span></a>`; };
  ui.coachLink = (cid, fallbackText) => { const c = cid && HS.coach(cid); return c ? `<a href="coach.html?id=${encodeURIComponent(c.id)}">${esc(c.n)}</a>` : `<span class="tag tag-m" title="Head coach not documented">${esc(fallbackText || 'Missing')}</span>`; };
  ui.res = r => r ? `<span class="res res-${r === 'C' ? 'C' : r}" title="${({ W: 'Win', L: 'Loss', T: 'Tie', C: 'Cancelled' })[r]}">${r === 'C' ? '–' : r}</span>` : '<span class="res res-U" title="Result not documented">?</span>';

  /* ---------- modal / toast ---------- */
  ui.modal = ({ title, body, foot, wide, onClose, id }) => {
    const d = document.createElement('dialog'); d.className = 'mod' + (wide ? ' wide' : ''); if (id) d.id = id; d.setAttribute('aria-labelledby', 'mh-' + (id || 'x'));
    d.innerHTML = `<div class="mod-h"><h2 id="mh-${id || 'x'}">${esc(title)}</h2><button class="x" type="button" aria-label="Close">${I('x')}</button></div><div class="mod-b">${body || ''}</div>${foot ? `<div class="mod-f">${foot}</div>` : ''}`;
    document.body.appendChild(d);
    const close = () => { d.close(); };
    d.addEventListener('close', () => { d.remove(); onClose && onClose(); });
    d.querySelector('.x').addEventListener('click', close);
    d.addEventListener('click', e => { if (e.target === d) close(); });
    d.showModal(); return d;
  };
  ui.toast = (msg, kind, link) => { let w = U.$('.toasts'); if (!w) { w = document.createElement('div'); w.className = 'toasts'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); } const t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.innerHTML = `<span>${esc(msg)}</span>${link ? `<a href="${esc(link.href)}">${esc(link.label)}</a>` : ''}`; w.appendChild(t); setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 320); }, link ? 6500 : 3800); };
  ui.confirm = (title, text, okLabel = 'Confirm', danger) => new Promise(res => { let ok = false; const d = ui.modal({ title, body: `<p>${esc(text)}</p>`, foot: `<button class="btn btn-ghost" data-x>Cancel</button><button class="btn ${danger ? 'btn-red' : ''}" data-ok>${esc(okLabel)}</button>`, onClose: () => res(ok) }); d.querySelector('[data-x]').onclick = () => d.close(); d.querySelector('[data-ok]').onclick = () => { ok = true; d.close(); }; });

  /* ---------- table ---------- */
  // cols: [{k, label, r (right), sort:fn|key, render:fn(row), cls, w}] ; opts: {rows, pageSize, sortKey, sortDir, rowHref, empty, caption, id}
  ui.table = (host, cols, rows, opts = {}) => {
    const st = { sort: opts.sortKey || null, dir: opts.sortDir || 'desc', page: 1, size: opts.pageSize || 0, rows };
    const val = (c, r) => typeof c.sort === 'function' ? c.sort(r) : r[c.sort || c.k];
    function draw() {
      let rs = st.rows.slice();
      if (st.sort) { const c = cols.find(x => x.k === st.sort); if (c) rs.sort((a, b) => { const x = val(c, a), y = val(c, b); if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; const v = typeof x === 'string' ? x.localeCompare(y) : x - y; return st.dir === 'asc' ? v : -v; }); }
      const total = rs.length, pages = st.size ? Math.max(1, Math.ceil(total / st.size)) : 1; if (st.page > pages) st.page = pages;
      const view = st.size ? rs.slice((st.page - 1) * st.size, st.page * st.size) : rs;
      const head = cols.map(c => `<th scope="col" class="${c.r ? 'r' : ''} ${c.cls || ''}" ${st.sort === c.k ? `aria-sort="${st.dir === 'asc' ? 'ascending' : 'descending'}"` : ''} ${c.w ? `style="width:${c.w}"` : ''}>${c.nosort ? esc(c.label) : `<button type="button" data-k="${c.k}">${esc(c.label)}</button>`}</th>`).join('');
      const body = view.length ? view.map((r, i) => `<tr class="${opts.rowHref ? 'click' : ''} ${opts.rowCls ? opts.rowCls(r) : ''}" ${opts.rowHref ? `data-href="${esc(opts.rowHref(r))}"` : ''}>${cols.map(c => `<td class="${c.r ? 'r' : ''} ${c.cls || ''}">${c.render ? c.render(r, i + (st.page - 1) * (st.size || 0)) : esc(r[c.k])}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}"><div class="empty" style="border:0"><h3>${esc((opts.empty && opts.empty.title) || 'Nothing matches')}</h3><p>${(opts.empty && opts.empty.text) || 'Try widening the filters.'}</p></div></td></tr>`;
      host.innerHTML = `<div class="tscroll" ${opts.maxH ? `style="max-height:${opts.maxH};overflow:auto"` : ''}><table class="ledger ${opts.cls || ''}">${opts.caption ? `<caption class="sr">${esc(opts.caption)}</caption>` : ''}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>` +
        (st.size && total > st.size ? `<div class="pager"><span>Showing ${U.n((st.page - 1) * st.size + 1)}–${U.n(Math.min(total, st.page * st.size))} of ${U.n(total)}</span><div class="pg"><button type="button" data-p="prev" ${st.page === 1 ? 'disabled' : ''} aria-label="Previous page">${I('left')}</button>${pagesList(st.page, pages).map(p => p === '…' ? '<span style="padding:8px 4px">…</span>' : `<button type="button" data-p="${p}" ${p === st.page ? 'aria-current="page"' : ''}>${p}</button>`).join('')}<button type="button" data-p="next" ${st.page === pages ? 'disabled' : ''} aria-label="Next page">${I('right')}</button></div></div>` : (total && opts.countLabel ? `<div class="pager"><span>${U.n(total)} ${esc(opts.countLabel)}</span></div>` : ''));
      U.$$('th button', host).forEach(b => b.onclick = () => { const k = b.dataset.k; if (st.sort === k) st.dir = st.dir === 'asc' ? 'desc' : 'asc'; else { st.sort = k; st.dir = (cols.find(c => c.k === k) || {}).first || 'desc'; } st.page = 1; draw(); opts.onSort && opts.onSort(st.sort, st.dir); });
      U.$$('.pager button', host).forEach(b => b.onclick = () => { const p = b.dataset.p; st.page = p === 'prev' ? st.page - 1 : p === 'next' ? st.page + 1 : +p; draw(); host.scrollIntoView({ block: 'nearest' }); });
      if (opts.rowHref) U.$$('tr[data-href]', host).forEach(tr => tr.addEventListener('click', e => { if (e.target.closest('a,button,input,select')) return; location.href = tr.dataset.href; }));
      opts.after && opts.after(host, view);
    }
    const pagesList = (p, n) => { if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1); const out = [1]; if (p > 3) out.push('…'); for (let i = Math.max(2, p - 1); i <= Math.min(n - 1, p + 1); i++) out.push(i); if (p < n - 2) out.push('…'); out.push(n); return out; };
    draw();
    return { set rows(r) { st.rows = r; st.page = 1; draw(); }, redraw: draw, state: st };
  };

  /* ---------- navigation ---------- */
  const SL = HS.STATES_ORDER = ['AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'OK', 'SC', 'TN', 'TX'];
  ui.NAV = () => {
    const D = HS.db, st = D ? D.states : [];
    const feat = D ? D.schools.filter(s => s.ft) : [];
    return [
      { k: 'states', label: 'Explore States', href: 'states.html', cols: [
        { h: 'Member states', html: `<ul class="mini-st">${st.map(s => `<li><a href="state.html?s=${s.ab}">${ui.sil(s.ab, { fill: '#0C192B' })}${esc(s.name)}</a></li>`).join('')}</ul>`, span: 2 },
        { h: 'Start here', items: [['states.html', 'Interactive state map'], ['state.html?s=AL', 'Alabama archive', 'Featured'], ['state.html?s=GA', 'Georgia archive', 'Featured'], ['states.html#interest', 'Research a state we don’t cover']] },
        { feat: true, h: 'Eleven states, one archive', p: 'Founded in 2003. Today the archive holds nearly 1.9 million games across the South and Southwest.', btn: ['states.html', 'Open the state map'] }] },
      { k: 'schools', label: 'Schools', href: 'schools.html', cols: [
        { h: 'Find a school', items: [['schools.html', 'School directory'], ['schools.html?st=AL', 'Alabama schools'], ['schools.html?st=GA', 'Georgia schools'], ['venues.html', 'Stadium directory']] },
        { h: 'Featured programs', html: `<ul>${feat.slice(0, 10).map(s => `<li><a href="school.html?id=${s.id}"><i class="swatch" style="--a:${s.c[0]};--b:${s.c[1]}"></i>${esc(s.n)} ${esc(s.m || '')}<small>${s.st}</small></a></li>`).join('')}</ul>`, span: 2 },
        { feat: true, h: 'My football history', p: 'Save the schools, coaches and rivalries you follow and come back to them.', btn: ['my-history.html', 'Open my saved list'] }] },
      { k: 'seasons', label: 'Seasons', href: 'scoreboard.html', cols: [
        { h: 'Jump to a decade', html: `<div class="dec-row">${[1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map(d => `<a href="research.html?from=${d}&to=${d + 9}">${d}s</a>`).join('')}</div>` },
        { h: 'Season tools', items: [['scoreboard.html', 'Historical scoreboard'], ['state.html?s=AL&y=1998', 'Alabama, 1998 season'], ['state.html?s=GA&y=1966', 'Georgia, 1966 season'], ['index.html#this-day', 'This day in history']] },
        { h: 'Research', items: [['research.html', 'Advanced research tools'], ['research.html?ask=1', 'Ask the research assistant'], ['research.html?q=undefeated', 'Undefeated seasons']] },
        { feat: true, h: 'Any Friday, any year', p: 'Pick a date and see the documented results from that night in a scoreboard layout.', btn: ['scoreboard.html', 'Open the scoreboard'] }] },
      { k: 'coaches', label: 'Coaches', href: 'coaches.html', cols: [
        { h: 'Coaching history', items: [['coaches.html', 'Coach directory'], ['coaches.html?view=moves&st=GA&y=1966', 'Coaching moves by season'], ['coaches.html?view=moves&st=GA&y=1966&school=ga-thomasville', 'Thomasville, Georgia in 1966'], ['coaches.html?view=missing', 'Missing head coaches']] },
        { h: 'Record holders', items: (D ? D.states.slice(0, 6) : []).map(s => ['records.html?cat=coaches&st=' + s.ab, s.coachAll[0], s.ab]) },
        { feat: true, h: 'Where they came from, where they went', p: 'The coaching movement map follows every documented hire and departure across state lines.', btn: ['coaches.html?view=moves&st=GA&y=1966', 'See the 1966 moves'], span: 2 }] },
      { k: 'records', label: 'Records', href: 'records.html', cols: [
        { h: 'The record book', items: [['records.html?cat=programs', 'Winningest programs'], ['records.html?cat=coaches', 'Winningest coaches'], ['records.html?cat=streaks', 'Longest active win streaks'], ['records.html?cat=titles', 'Most state championships'], ['records.html?cat=scoring', 'Highest-scoring teams'], ['records.html?cat=undefeated', 'Most undefeated seasons']] },
        { h: 'By state', html: `<ul class="mini-st">${st.map(s => `<li><a href="records.html?st=${s.ab}">${esc(s.name)}</a></li>`).join('')}</ul>`, span: 2 },
        { feat: true, h: 'Valdosta: 984 wins', p: 'The most wins of any program in Georgia, as listed in the archive.', btn: ['school.html?id=ga-valdosta', 'Open Valdosta'] }] },
      { k: 'champs', label: 'Championships', href: 'championships.html', cols: [
        { h: 'Championship center', items: [['championships.html', 'Champions by state and year'], ['championships.html?view=trophy', 'Trophy room'], ['championships.html?view=leaders', 'All-time title leaders'], ['bracket.html', 'Playoff brackets']] },
        { h: '2026 champions', items: [['championships.html?st=AL&y=2026', 'Alabama (AHSAA)'], ['championships.html?st=GA&y=2026', 'Georgia (GHSA)'], ['championships.html?y=2026', 'All eleven states']] },
        { h: 'Featured seasons', items: [['championships.html?st=AL&y=1998', '1998 Alabama championships'], ['bracket.html?st=AL&y=2026&c=6A', '2026 AHSAA 6A bracket'], ['bracket.html?st=GA&y=2026&c=6A', '2026 GHSA 6A bracket']] },
        { feat: true, h: 'Banners in the rafters', p: 'Every documented title, hung by year and classification.', btn: ['championships.html?view=trophy', 'Enter the trophy room'] }] },
      { k: 'rivals', label: 'Rivalries', href: 'rivalry.html', cols: [
        { h: 'Matchup center', items: [['rivalry.html', 'Head-to-head tool'], ['media-guide.html', 'Game day media guide'], ['rivalry.html?graphic=1', 'Generate a matchup graphic']] },
        { h: 'Featured rivalries', items: (D ? D.rivalries : []).map(r => ['rivalry.html?a=' + r.a + '&b=' + r.b, r.label]), span: 2 },
        { feat: true, h: 'Built for broadcasters', p: 'Series history, last ten meetings and sourced facts in a printable packet.', btn: ['media-guide.html?a=ga-valdosta&b=ga-lowndes', 'Build a media guide'] }] },
      { k: 'history', label: 'History', href: 'about.html', cols: [
        { h: 'The association', items: [['about.html', 'About HSFHA'], ['about.html#use', 'Data use and attribution'], ['about.html#integration', 'How this concept connects to the archive']] },
        { h: 'From the archives', items: [['stories.html', 'Stories and features'], ['media.html', 'Media library'], ['index.html#this-day', 'This day in history']] },
        { h: 'Tools', items: [['embed.html', 'School history widget'], ['scoreboard.html', 'Historical scoreboard'], ['research.html', 'Research tools']] },
        { feat: true, h: 'Since 2003', p: 'A free, volunteer-built archive of high school football history.', btn: ['about.html', 'Read the history'] }] },
      { k: 'contribute', label: 'Contribute', href: 'contribute.html', cols: [
        { h: 'Help preserve the game', items: [['contribute.html', 'Ways to help'], ['contribute.html#gaps', 'Find missing information'], ['contribute.html#request', 'Request an account'], ['media.html#submit', 'Submit historical materials']] },
        { h: 'For members', items: [['portal.html', 'Historian portal'], ['portal.html#assignments', 'Research assignments'], ['portal.html#submit', 'Submit a correction']] },
        { feat: true, h: 'Every correction makes the record better', p: 'Volunteers fill in scores, coaches and venues. A couple of hours a month helps.', btn: ['contribute.html', 'Start contributing'], span: 2 }] }
    ];
  };
  const megaHTML = n => `<div class="wrap">${n.cols.map(c => c.feat ? `<div class="mega-feat" style="${c.span ? 'grid-column:span ' + c.span : ''}"><div class="h3">${esc(c.h)}</div><p>${esc(c.p)}</p><a class="btn btn-gold btn-sm" href="${c.btn[0]}">${esc(c.btn[1])}</a></div>` : `<div style="${c.span ? 'grid-column:span ' + c.span : ''}"><h4>${esc(c.h)}</h4>${c.html || `<ul>${c.items.map(i => `<li><a href="${i[0]}">${esc(i[1])}${i[2] ? `<small>${esc(i[2])}</small>` : ''}</a></li>`).join('')}</ul>`}</div>`).join('')}</div>`;

  ui.header = (page) => {
    const top = U.$('#top'); if (!top) return;
    const D = HS.db, T = D ? D.totals : null;
    const nav = ui.NAV();
    const tickItems = HS.tickerItems ? HS.tickerItems() : [];
    const logged = HS.state && HS.state.role !== 'public';
    top.innerHTML = `<div class="tick ${HS.state && HS.state.settings.tickerPaused ? 'tick-paused' : ''}" role="region" aria-label="Archive updates"><div class="wrap">
        <span class="tick-live"><i></i><span>Archive wire</span></span>
        <div class="tick-rail"><div class="tick-track">${tickItems.concat(tickItems).map((t, i) => `<a class="tick-item" href="${esc(t.href)}" ${i >= tickItems.length ? 'aria-hidden="true" tabindex="-1"' : ''}><b>${esc(t.k)}</b>${esc(t.t)}</a>`).join('')}</div></div>
        <button class="tick-ctl" type="button" aria-label="${HS.state && HS.state.settings.tickerPaused ? 'Play' : 'Pause'} the archive wire">${I(HS.state && HS.state.settings.tickerPaused ? 'play' : 'pause')}</button>
        <div class="tick-acts">${logged ? `<a href="portal.html">${esc(HS.state.user.name)}</a>` : `<a href="login.html" data-login>Member login</a><a class="hide-s" href="contribute.html#request">Request an account</a>`}</div></div></div>
      <header class="mast" id="mast"><div class="wrap mast-top">${ui.brand()}
        <div class="mast-util"><form class="qs" role="search" action="search.html"><label class="sr" for="qs-in">Search the archive</label><input id="qs-in" name="q" type="search" autocomplete="off" placeholder="Search schools, coaches, seasons…" aria-autocomplete="list" aria-controls="qs-ac" aria-expanded="false"><button class="qs-go" aria-label="Search">${I('search')}</button><div class="ac" id="qs-ac" role="listbox" hidden></div></form>
        <a class="btn btn-sm btn-red" href="${logged ? 'portal.html' : 'login.html'}" ${logged ? '' : 'data-login'} style="white-space:nowrap">${logged ? 'Portal' : 'Member login'}</a>
        <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">${I('menu')}</button></div></div>
        <nav class="nav" aria-label="Main"><div class="wrap"><ul class="nav-l">${nav.map(n => `<li><button class="nav-b ${page && n.k === page ? 'on' : ''}" type="button" aria-expanded="false" aria-controls="mega-${n.k}" data-k="${n.k}">${esc(n.label)}${I('down')}</button></li>`).join('')}</ul>
        <div class="nav-r"><a class="nav-b" href="search.html" aria-label="Search page">${I('search')}</a></div></div>
        ${nav.map(n => `<div class="mega" id="mega-${n.k}" hidden>${megaHTML(n)}</div>`).join('')}</nav></header>`;
    // ticker pause
    U.$('.tick-ctl', top).onclick = () => { HS.state.settings.tickerPaused = !HS.state.settings.tickerPaused; HS.persist('ticker'); };
    // mega menus
    let open = null; const closeAll = () => { U.$$('.mega', top).forEach(m => m.hidden = true); U.$$('.nav-b[aria-expanded]', top).forEach(b => b.setAttribute('aria-expanded', 'false')); open = null; };
    const openK = k => { closeAll(); const m = U.$('#mega-' + k); const b = U.$(`.nav-b[data-k="${k}"]`, top); if (!m) return; m.hidden = false; b.setAttribute('aria-expanded', 'true'); open = k; };
    let hoverT;
    U.$$('.nav-l .nav-b', top).forEach(b => {
      b.addEventListener('click', () => open === b.dataset.k ? closeAll() : openK(b.dataset.k));
      b.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) { clearTimeout(hoverT); hoverT = setTimeout(() => openK(b.dataset.k), 120); } });
      b.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); openK(b.dataset.k); const a = U.$('#mega-' + b.dataset.k + ' a'); a && a.focus(); } });
    });
    const navEl = U.$('.nav', top); navEl.addEventListener('mouseleave', () => { clearTimeout(hoverT); if (matchMedia('(hover:hover)').matches) hoverT = setTimeout(closeAll, 200); });
    navEl.addEventListener('mouseenter', () => clearTimeout(hoverT));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { const k = open; closeAll(); const b = U.$(`.nav-b[data-k="${k}"]`, top); b && b.focus(); } });
    document.addEventListener('click', e => { if (open && !e.target.closest('.nav')) closeAll(); });
    // drawer
    const burger = U.$('.burger', top);
    burger.onclick = () => ui.drawer(nav, burger);
    // search
    ui.autocomplete(U.$('#qs-in', top), U.$('#qs-ac', top));
    U.$$('[data-login]', top).forEach(a => a.addEventListener('click', e => { e.preventDefault(); ui.login(); }));
  };
  ui.drawer = (nav, opener) => {
    const d = document.createElement('div'); d.className = 'drawer'; d.id = 'drawer';
    const logged = HS.state.role !== 'public';
    d.innerHTML = `<div class="drawer-p" role="dialog" aria-modal="true" aria-label="Menu"><div class="drawer-h">${ui.brand()}<button class="x" type="button" aria-label="Close menu">${I('x')}</button></div>
      <div class="drawer-b"><form role="search" action="search.html" style="position:relative;margin:4px 0 10px"><label class="sr" for="dr-q">Search the archive</label><input id="dr-q" class="inp" name="q" type="search" placeholder="Search a school, coach, season…" autocomplete="off"><div class="ac" id="dr-ac" role="listbox" hidden></div></form>
      ${nav.map(n => `<details><summary>${esc(n.label)}${I('down')}</summary><ul><li><a href="${n.href}">Overview</a></li>${n.cols.flatMap(c => c.items || (c.btn ? [c.btn] : [])).map(i => `<li><a href="${i[0]}">${esc(i[1])}</a></li>`).join('')}</ul></details>`).join('')}</div>
      <div class="drawer-f">${logged ? `<a class="btn btn-red" href="portal.html">Historian portal</a><a class="btn btn-ghost" href="admin.html">Admin</a>` : `<a class="btn btn-red" href="login.html" data-login>Member login</a><a class="btn btn-ghost" href="contribute.html#request">Request account</a>`}</div></div>`;
    document.body.appendChild(d); document.body.style.overflow = 'hidden'; opener.setAttribute('aria-expanded', 'true');
    const close = () => { d.remove(); document.body.style.overflow = ''; opener.setAttribute('aria-expanded', 'false'); opener.focus(); };
    U.$('.x', d).onclick = close; d.addEventListener('click', e => { if (e.target === d) close(); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const f = U.$$('a,button,input,summary', d).filter(x => x.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
    U.$$('[data-login]', d).forEach(a => a.addEventListener('click', e => { e.preventDefault(); close(); ui.login(); }));
    ui.autocomplete(U.$('#dr-q', d), U.$('#dr-ac', d));
    U.$('.x', d).focus();
  };

  /* ---------- search ---------- */
  ui.autocomplete = (input, box, opts = {}) => {
    if (!input || !box) return;
    let items = [], sel = -1;
    const render = () => {
      const q = input.value.trim();
      if (q.length < 2) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
      const res = (HS.search ? HS.search(q, opts.filter ? 40 : 9) : []).filter(opts.filter || (() => true)).slice(0, 9);
      items = res;
      const groups = {}; res.forEach(r => (groups[r.g] = groups[r.g] || []).push(r));
      const hl = t => { const nq = q.toLowerCase(); const i = t.toLowerCase().indexOf(nq); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
      let k = 0;
      box.innerHTML = res.length ? Object.entries(groups).map(([g, rs]) => `<div class="ac-g">${esc(g)}</div>` + rs.map(r => `<a class="ac-i" role="option" id="${box.id}-o${k}" data-i="${k++}" href="${esc(r.href)}" aria-selected="false">${r.ico || ''}<span>${hl(r.t)}</span><span class="sub">${esc(r.sub || '')}</span></a>`).join('')).join('') + (opts.noAll ? '' : `<a class="ac-all" href="search.html?q=${encodeURIComponent(q)}">See all results for “${esc(q)}”</a>`)
        : `<div class="ac-empty">${opts.filter ? `No schools match “${esc(q)}”. Try the town or the mascot.` : `No schools, coaches or seasons match “${esc(q)}”. Try a mascot, a city or a year.`}</div>`;
      box.hidden = false; input.setAttribute('aria-expanded', 'true'); sel = -1;
      U.$$('.ac-i', box).forEach(a => a.addEventListener('mousedown', e => { if (opts.onPick) { e.preventDefault(); opts.onPick(items[+a.dataset.i]); box.hidden = true; } }));
    };
    input.addEventListener('input', U.debounce(render, 90));
    input.addEventListener('focus', () => { if (input.value.trim().length >= 2) render(); });
    input.addEventListener('blur', () => setTimeout(() => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); }, 160));
    input.addEventListener('keydown', e => {
      const opts2 = U.$$('.ac-i', box); if (box.hidden || !opts2.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + opts2.length) % opts2.length; opts2.forEach((o, i) => o.setAttribute('aria-selected', i === sel ? 'true' : 'false')); input.setAttribute('aria-activedescendant', opts2[sel].id); opts2[sel].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); if (opts.onPick) { opts.onPick(items[sel]); box.hidden = true; } else location.href = opts2[sel].getAttribute('href'); }
      else if (e.key === 'Escape') { box.hidden = true; }
    });
  };

  /* ---------- login (demo) ---------- */
  ui.login = () => {
    const d = ui.modal({ title: 'Member login', id: 'login', body: `<p class="note" style="margin-bottom:14px"><b>Demonstration.</b> No password is checked and nothing leaves your browser. Choose a demo role to see what that member would see.</p>
      <form id="lg-f" class="stack"><label class="fld"><span>Username or email</span><input class="inp" name="u" autocomplete="off" placeholder="historian@example.org"></label>
      <label class="fld"><span>Demo role</span><select class="inp" name="role">${Object.entries(HS.ROLES).filter(([k]) => k !== 'public').map(([k, r]) => `<option value="${k}" ${k === 'volunteer' ? 'selected' : ''}>${esc(r.label)}${r.scope === 'all' ? ' (all states)' : r.scope.length ? ' (' + r.scope.join(', ') + ')' : ''}</option>`).join('')}</select></label>
      <div class="row"><button class="btn btn-red" type="submit">Sign in to the demo</button><a href="contribute.html#request">Request an account</a></div></form>` });
    U.$('#lg-f', d).onsubmit = e => { e.preventDefault(); const role = e.target.role.value; HS.setRole(role); d.close(); ui.toast('Signed in as ' + HS.ROLES[role].label + ' (demo).', 'ok', { href: ['national_admin', 'state_admin', 'chapter_editor'].includes(role) ? 'admin.html' : 'portal.html', label: ['national_admin', 'state_admin', 'chapter_editor'].includes(role) ? 'Open admin' : 'Open portal' }); };
  };

  /* ---------- footer + dock ---------- */
  ui.footer = () => {
    const f = U.$('#foot'); if (!f) return; const D = HS.db;
    const attr = D ? D.attribution.replace('{url}', 'https://hsfha.org/').replace('{date}', new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })) : '';
    f.innerHTML = `<footer class="foot"><div class="wrap"><div class="foot-top">
      <div class="foot-brand">${ui.brand()}<p>A free, volunteer-built archive of high school football history: every game, score, season, coach, venue and championship we can find, from the 1890s to last Friday night.</p><div class="row"><a class="btn btn-gold btn-sm" href="contribute.html">Help preserve the game</a><a class="btn btn-ghost lt btn-sm" href="portal.html">Historian portal</a></div></div>
      <div><h4>States</h4><div class="foot-states">${(D ? D.states : []).map(s => `<a href="state.html?s=${s.ab}">${esc(s.name)}</a>`).join('')}</div></div>
      <div><h4>Research</h4><ul><li><a href="schools.html">School directory</a></li><li><a href="coaches.html">Coaches</a></li><li><a href="records.html">Record book</a></li><li><a href="championships.html">Championships</a></li><li><a href="rivalry.html">Rivalries</a></li><li><a href="research.html">Research tools</a></li><li><a href="scoreboard.html">Historical scoreboard</a></li></ul></div>
      <div class="hide-s"><h4>The association</h4><ul><li><a href="about.html">About HSFHA</a></li><li><a href="stories.html">Stories</a></li><li><a href="media.html">Media library</a></li><li><a href="embed.html">School history widget</a></li><li><a href="about.html#use">Use policy</a></li><li><a href="about.html#contact">Contact</a></li></ul></div>
      <div><h4>Members</h4><ul><li><a href="login.html" data-login>Member login</a></li><li><a href="contribute.html#request">Request an account</a></li><li><a href="portal.html">Historian portal</a></li><li><a href="admin.html">Administration</a></li><li><a href="my-history.html">My football history</a></li></ul></div></div>
      <div class="foot-attr"><div><b style="color:var(--cream)">How to cite the archive.</b> ${esc(D ? D.policy : '')}<code>${esc(attr)}</code></div><div><b style="color:var(--cream)">About this page.</b> This is a private Williams Digital redesign concept, not the official HSFHA website. Figures marked Verified are cited to their public source. Everything marked Demo is illustrative sample data and is not a historical record.</div></div>
      <div class="foot-bot"><span>Concept for the High School Football Historians Association, ${new Date().getFullYear()}.</span><span class="demo-note">Demonstration data is stored only in this browser.</span><a href="about.html#use">Use policy</a><a href="about.html#integration">Production notes</a></div></div></footer>`;
    U.$$('[data-login]', f).forEach(a => a.addEventListener('click', e => { e.preventDefault(); ui.login(); }));
  };
  ui.dock = (ctx) => {
    if (U.$('.dock')) U.$('.dock').remove();
    const d = document.createElement('div'); d.className = 'dock no-print';
    const role = HS.state.role;
    d.innerHTML = `<button class="dock-b" type="button" aria-expanded="false" aria-controls="dock-p"><i></i>Concept demo</button>
      <div class="dock-p" id="dock-p" hidden role="dialog" aria-label="Demo controls"><h3>Presenter guide</h3><p class="small muted" style="margin:0 0 6px">Private Williams Digital concept. Demo records live only in this browser.</p>
      <label for="dk-role">Viewing as</label><select class="inp" id="dk-role">${Object.entries(HS.ROLES).map(([k, r]) => `<option value="${k}" ${k === role ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}</select>
      <p class="small muted" style="margin:6px 0 0">Role switching is simulated in your browser for the presentation. It is not security; production would check permissions on the server.</p>
      <label>Demonstration workflows</label><ol>
        <li><a href="state.html?s=AL">Map → Alabama → Auburn → season → game → rivalry</a></li>
        <li><a href="rivalry.html?a=al-hoover&b=al-vestavia-hills">Compare two schools → graphic → media guide</a></li>
        <li><a href="portal.html#assignments">Portal: claim → submit → admin approves → public page</a></li>
        <li><a href="admin.html#states">Admin: state completeness → missing coaches → assign</a></li>
        <li><a href="admin.html#imports">Admin: CSV import → validate → confirm → roll back</a></li></ol>
      <div class="row"><a class="btn btn-sm" href="admin.html">Admin</a><a class="btn btn-sm btn-ghost" href="portal.html">Portal</a><button class="btn btn-sm btn-red" type="button" id="dk-reset">Reset demo data</button></div></div>`;
    document.body.appendChild(d);
    const b = U.$('.dock-b', d), p = U.$('.dock-p', d);
    b.onclick = () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { p.hidden = true; b.setAttribute('aria-expanded', 'false'); b.focus(); } });
    U.$('#dk-role', d).onchange = e => { HS.setRole(e.target.value); ui.toast('Now viewing as ' + HS.ROLES[e.target.value].label + ' (demo).', 'ok'); };
    U.$('#dk-reset', d).onclick = async () => { if (await ui.confirm('Reset demonstration data?', 'This clears every demo edit, approval, import and saved item in this browser and restores the original sample data.', 'Reset demo data', true)) { HS.reset(); ui.toast('Demo data reset.', 'ok'); setTimeout(() => location.reload(), 600); } };
  };

  /* ---------- shared bits ---------- */
  ui.loading = () => `<div class="wrap loading" aria-busy="true" aria-label="Loading the archive"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>`;
  ui.error = (err, retry) => `<div class="wrap" style="padding:60px var(--gut)"><div class="errbox" role="alert"><h3>The archive didn’t load</h3><p>${esc(err && err.message || err)}. Check your connection, then try again.</p><button class="btn btn-red" type="button" id="retry">Try again</button></div></div>`;
  ui.ph = ({ crumbs, title, deck, right, cls, style }) => `<section class="ph ${cls || ''}" ${style ? `style="${style}"` : ''}><div class="wrap">${crumbs ? `<ol class="crumbs">${crumbs.map(c => `<li>${c[1] ? `<a href="${c[1]}">${esc(c[0])}</a>` : esc(c[0])}</li>`).join('')}</ol>` : ''}<div class="row" style="align-items:flex-end;gap:20px"><div style="flex:1;min-width:260px"><h1 class="h1">${title}</h1>${deck ? `<p class="deck">${deck}</p>` : ''}</div>${right || ''}</div></div></section>`;
  ui.share = async (title) => { const url = location.href; if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title, url }); return; } catch (e) { } } (await U.copy(url)) ? ui.toast('Link copied. Anyone with it sees this exact view.', 'ok') : ui.toast('Copy this link: ' + url); };
  ui.favBtn = (k, id, label) => { const on = HS.fav.has(k, id); return `<button class="btn btn-sm ${on ? 'btn-gold' : 'btn-ghost'}" type="button" data-fav="${k}" data-id="${esc(id)}" aria-pressed="${on}">${I('bookmark')}${on ? 'Saved' : esc(label || 'Save')}</button>`; };
  ui.bindFav = root => U.$$('[data-fav]', root).forEach(b => b.onclick = () => { if (!HS.can('fav')) { HS.state.role === 'public' ? (localFav(b)) : ui.toast('Your role can’t save items.'); return; } localFav(b); });
  const localFav = b => { const on = HS.fav.toggle(b.dataset.fav, b.dataset.id); b.setAttribute('aria-pressed', on); b.className = 'btn btn-sm ' + (on ? 'btn-gold' : 'btn-ghost'); b.innerHTML = I('bookmark') + (on ? 'Saved' : 'Save'); ui.toast(on ? 'Saved to My football history.' : 'Removed from My football history.', 'ok', on ? { href: 'my-history.html', label: 'View saved' } : null); };
  ui.cite = (what, url) => { const d = new Date(); const s = `${what}. ` + HS.db.attribution.replace('{url}', url || location.href).replace('{date}', d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })) + '.'; return s; };
  ui.citeBtn = (what) => `<button class="btn btn-sm btn-ghost" type="button" data-cite="${esc(what)}">${I('copy')}Copy citation</button>`;
  ui.bindCite = root => U.$$('[data-cite]', root).forEach(b => b.onclick = async () => { const t = ui.cite(b.dataset.cite); (await U.copy(t)) ? ui.toast('Citation copied.', 'ok') : ui.modal({ title: 'Citation', body: `<p>${esc(t)}</p>` }); });
})();

;
/* js/charts.js */
/* HSFHA concept: small SVG chart kit (line, cumulative lead, grouped bars, stacked bars). Each chart
   gets role="img", an aria-label summary, keyboard-reachable points with tooltips, and a table toggle. */
(function () {
  const HS = window.HS, U = HS.u, esc = U.esc;
  const C = HS.chart = {};
  let tip;
  const showTip = (html, x, y) => { if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); } tip.innerHTML = html; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x + 12)) + 'px'; tip.style.top = Math.max(8, y - h - 12) + 'px'; };
  const hideTip = () => { if (tip) tip.hidden = true; };
  const bindTips = svg => U.$$('[data-tip]', svg).forEach(el => {
    el.addEventListener('mousemove', e => showTip(el.dataset.tip, e.clientX, e.clientY));
    el.addEventListener('mouseleave', hideTip);
    el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); showTip(el.dataset.tip, r.left + r.width / 2, r.top); });
    el.addEventListener('blur', hideTip);
    el.addEventListener('click', () => { if (el.dataset.href) location.href = el.dataset.href; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && el.dataset.href) location.href = el.dataset.href; });
  });
  C.bindTips = bindTips;
  const ticks = (min, max, n) => { const span = max - min || 1; const step = Math.pow(10, Math.floor(Math.log10(span / n))); const err = span / n / step; const s = step * (err >= 7.5 ? 10 : err >= 3 ? 5 : err >= 1.5 ? 2 : 1); const out = []; for (let v = Math.ceil(min / s) * s; v <= max + 1e-9; v += s) out.push(+v.toFixed(6)); return out; };
  const wrap = (host, svg, label, table) => {
    host.innerHTML = `<figure style="margin:0">${svg}<figcaption class="row small muted" style="justify-content:space-between;margin-top:6px"><span>${esc(label)}</span>${table ? `<button class="linkbtn small" type="button" data-tt>Show as table</button>` : ''}</figcaption>${table ? `<div class="tt" hidden style="margin-top:8px"></div>` : ''}</figure>`;
    const s = host.querySelector('svg'); bindTips(s);
    if (table) { const b = host.querySelector('[data-tt]'), t = host.querySelector('.tt'); b.onclick = () => { t.hidden = !t.hidden; b.textContent = t.hidden ? 'Show as table' : 'Hide table'; if (!t.hidden && !t.innerHTML) t.innerHTML = `<div class="tscroll" style="max-height:320px;overflow:auto"><table class="ledger"><thead><tr>${table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }; }
  };
  // series: [{label, color, pts:[{x, y, tip, href}]}] ; opts: {yMin,yMax,yFmt,xFmt,h,bands:[{from,to,label}],ref:y}
  C.line = (host, series, opts = {}) => {
    const W = 760, H = opts.h || 260, m = { l: 42, r: 14, t: 14, b: 28 };
    const all = series.flatMap(s => s.pts); if (!all.length) { host.innerHTML = `<div class="empty"><p>No documented seasons to chart yet.</p></div>`; return; }
    const xs = all.map(p => p.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const y0 = opts.yMin != null ? opts.yMin : Math.min(...all.map(p => p.y)), y1 = opts.yMax != null ? opts.yMax : Math.max(...all.map(p => p.y));
    const X = x => m.l + (x - x0) / ((x1 - x0) || 1) * (W - m.l - m.r), Y = y => H - m.b - (y - y0) / ((y1 - y0) || 1) * (H - m.t - m.b);
    const yt = ticks(y0, y1, 4), xt = ticks(x0, x1, Math.min(8, x1 - x0 || 1)).filter(v => Number.isInteger(v));
    let g = '';
    const rowEnd = [-1e9, -1e9, -1e9]; // stagger band labels so short tenures don't print over each other
    (opts.bands || []).forEach((b, i) => { const bx = X(Math.max(b.from, x0)), bw = Math.max(0, X(Math.min(b.to, x1)) - bx); const lx = bx + 3, lw = String(b.label || '').length * 5.4; const r = rowEnd.findIndex(e => e < lx - 6);
      g += `<rect x="${bx}" y="${m.t}" width="${bw}" height="${H - m.t - m.b}" fill="${i % 2 ? 'rgba(188,150,83,.10)' : 'rgba(12,25,43,.045)'}"><title>${esc(b.label)}</title></rect>`;
      if (r >= 0 && b.label) { rowEnd[r] = lx + lw; g += `<text x="${lx}" y="${m.t + 11 + r * 12}" style="font-size:10px;fill:var(--gold-ink)">${esc(b.label)}</text>`; } });
    yt.forEach(v => g += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${esc(opts.yFmt ? opts.yFmt(v) : v)}</text>`);
    xt.forEach(v => g += `<text x="${X(v)}" y="${H - 8}" text-anchor="middle">${esc(opts.xFmt ? opts.xFmt(v) : v)}</text>`);
    if (opts.ref != null) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(opts.ref)}" y2="${Y(opts.ref)}" stroke="var(--ink-3)" stroke-dasharray="4 4"/>`;
    series.forEach(s => {
      const segs = []; let cur = []; s.pts.forEach((p, i) => { if (i && p.x - s.pts[i - 1].x > (opts.gap || 1)) { segs.push(cur); cur = []; } cur.push(p); }); segs.push(cur);
      segs.forEach(sg => { if (sg.length > 1) g += `<path d="${sg.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('')}" fill="none" stroke="${s.color}" stroke-width="${s.w || 2}" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>`; });
      s.pts.forEach(p => g += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.big ? 5 : 3}" fill="${p.big ? 'var(--gold)' : s.color}" stroke="${p.big ? 'var(--navy)' : 'var(--card)'}" stroke-width="1.4" tabindex="0" data-tip="${esc(p.tip || '')}" ${p.href ? `data-href="${esc(p.href)}" style="cursor:pointer"` : ''}/>`);
    });
    g += `<line class="ax0" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
    wrap(host, `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || 'Chart')}">${g}</svg>`, opts.caption || '', opts.table);
    if (series.length > 1 || opts.legend) host.querySelector('figcaption').insertAdjacentHTML('beforebegin', `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.label)}</span>`).join('')}${opts.legendExtra || ''}</div>`);
  };
  // cumulative lead: pts [{x, y (lead for A), tip}] filled above/below zero in colours A/B
  C.lead = (host, pts, opts) => {
    const W = 760, H = opts.h || 240, m = { l: 42, r: 14, t: 16, b: 28 };
    if (!pts.length) { host.innerHTML = `<div class="empty"><p>No meetings in the selected range.</p></div>`; return; }
    const x0 = pts[0].x, x1 = pts[pts.length - 1].x, ymax = Math.max(1, ...pts.map(p => Math.abs(p.y)));
    const X = x => m.l + (x - x0) / ((x1 - x0) || 1) * (W - m.l - m.r), Y = y => m.t + (ymax - y) / (2 * ymax) * (H - m.t - m.b);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('');
    const area = d + `L${X(x1).toFixed(1)} ${Y(0)}L${X(x0).toFixed(1)} ${Y(0)}Z`;
    const yt = ticks(-ymax, ymax, 4), xt = ticks(x0, x1, 8).filter(v => Number.isInteger(v));
    let g = `<defs><clipPath id="cl-a"><rect x="0" y="0" width="${W}" height="${Y(0)}"/></clipPath><clipPath id="cl-b"><rect x="0" y="${Y(0)}" width="${W}" height="${H}"/></clipPath></defs>`;
    yt.forEach(v => g += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${v > 0 ? '+' + v : v}</text>`);
    xt.forEach(v => g += `<text x="${X(v)}" y="${H - 8}" text-anchor="middle">${v}</text>`);
    g += `<path d="${area}" fill="${opts.ca}" fill-opacity=".85" clip-path="url(#cl-a)"/><path d="${area}" fill="${opts.cb}" fill-opacity=".85" clip-path="url(#cl-b)"/><path d="${d}" fill="none" stroke="var(--navy)" stroke-width="1.4"/><line class="ax0" x1="${m.l}" x2="${W - m.r}" y1="${Y(0)}" y2="${Y(0)}"/>`;
    g += `<text x="${m.l + 6}" y="${m.t + 12}" style="font-weight:700;fill:var(--ink)">${esc(opts.la)} leads</text><text x="${m.l + 6}" y="${H - m.b - 6}" style="font-weight:700;fill:var(--ink)">${esc(opts.lb)} leads</text>`;
    pts.forEach(p => g += `<rect x="${X(p.x) - 3}" y="${m.t}" width="6" height="${H - m.t - m.b}" fill="transparent" tabindex="0" data-tip="${esc(p.tip)}" ${p.href ? `data-href="${esc(p.href)}" style="cursor:pointer"` : ''}/>`);
    wrap(host, `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label)}">${g}</svg>`, opts.caption || '', opts.table);
  };
  // grouped / stacked bars: cats [{label, vals:[n...], tip, href}], keys [{label,color}]
  C.bars = (host, cats, keys, opts = {}) => {
    const W = 760, H = opts.h || 240, m = { l: 36, r: 10, t: 14, b: 30 };
    if (!cats.length) { host.innerHTML = `<div class="empty"><p>Nothing to chart for this selection.</p></div>`; return; }
    const stacked = !!opts.stacked; const max = Math.max(1, ...cats.map(c => stacked ? c.vals.reduce((a, b) => a + (b || 0), 0) : Math.max(...c.vals.map(v => v || 0))));
    const bw = (W - m.l - m.r) / cats.length; const Y = v => H - m.b - v / max * (H - m.t - m.b);
    let g = ''; ticks(0, max, 4).forEach(v => g += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`);
    cats.forEach((c, i) => {
      const x = m.l + i * bw;
      if (stacked) { let acc = 0; c.vals.forEach((v, k) => { if (!v) return; g += `<rect x="${(x + bw * .16).toFixed(1)}" y="${Y(acc + v).toFixed(1)}" width="${(bw * .68).toFixed(1)}" height="${(Y(acc) - Y(acc + v)).toFixed(1)}" fill="${keys[k].color}"/>`; acc += v; }); }
      else { const n = c.vals.length, w = bw * .76 / n; c.vals.forEach((v, k) => { if (v == null) return; g += `<rect x="${(x + bw * .12 + k * w).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${(w - 1).toFixed(1)}" height="${(H - m.b - Y(v)).toFixed(1)}" fill="${keys[k].color}"/>`; }); }
      g += `<rect x="${x.toFixed(1)}" y="${m.t}" width="${bw.toFixed(1)}" height="${H - m.t - m.b}" fill="transparent" tabindex="0" data-tip="${esc(c.tip || c.label)}" ${c.href ? `data-href="${esc(c.href)}" style="cursor:pointer"` : ''}/>`;
      if (cats.length <= 16 || i % Math.ceil(cats.length / 14) === 0) g += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 9}" text-anchor="middle">${esc(c.label)}</text>`;
    });
    g += `<line class="ax0" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
    wrap(host, `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || 'Bar chart')}">${g}</svg>`, opts.caption || '', opts.table);
    host.querySelector('figcaption').insertAdjacentHTML('beforebegin', `<div class="legend">${keys.map(k => `<span><i style="background:${k.color}"></i>${esc(k.label)}</span>`).join('')}</div>`);
  };
  // sparkline (inline)
  C.spark = (vals, color, w = 120, h = 28) => { if (vals.length < 2) return ''; const mx = Math.max(...vals), mn = Math.min(...vals); return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${vals.map((v, i) => (i ? 'L' : 'M') + (i / (vals.length - 1) * w).toFixed(1) + ' ' + (h - 2 - (v - mn) / ((mx - mn) || 1) * (h - 4)).toFixed(1)).join('')}" fill="none" stroke="${color || 'var(--navy)'}" stroke-width="1.6"/></svg>`; };
})();

;
/* js/map.js */
/* HSFHA concept: maps (US member-state map, state county map with schools, coaching-movement arcs).
   Geometry: us-atlas (US Census cartographic boundaries), pre-projected at build time. */
(function () {
  const HS = window.HS, U = HS.u, esc = U.esc;
  const MP = HS.map = {};
  let US = null; const ST = {};
  MP.loadUS = async () => US || (US = await HS.fetchJSON('geo/us'));
  MP.loadST = async ab => ST[ab] || (ST[ab] = await HS.fetchJSON('geo/' + ab));
  const MEMBERS = () => HS.db.states.map(s => s.ab);

  MP.us = async (host, opts = {}) => {
    const g = await MP.loadUS(); const mem = MEMBERS();
    const paths = g.states.map(s => { const m = mem.includes(s.ab); const st = m && HS.stateOf(s.ab);
      return `<path d="${s.d}" class="usm-s ${m ? 'is-m' : 'is-x'}" data-ab="${s.ab}" ${m ? `tabindex="0" role="link" aria-label="${esc(s.name)}: ${U.n(st.games)} games, ${U.n(st.schools)} schools. Open the ${esc(s.name)} archive."` : `aria-hidden="true"`}><title>${esc(s.name)}${m ? '' : ' (not yet covered)'}</title></path>`; }).join('');
    const labels = g.states.filter(s => mem.includes(s.ab)).map(s => { const adj = { FL: [26, 26], LA: [-12, 6], MS: [0, 10], AL: [0, 12], NC: [16, 2], SC: [4, 4], TN: [10, 2], GA: [4, 8], OK: [16, 2], TX: [6, 4], AR: [0, 4] }[s.ab] || [0, 0]; return `<text x="${s.cx + adj[0]}" y="${s.cy + adj[1]}" class="usm-l" aria-hidden="true">${s.ab}</text>`; }).join('');
    host.innerHTML = `<svg class="usm" viewBox="0 0 975 610" role="group" aria-label="Map of the United States. The eleven HSFHA member states are highlighted and link to their archives.">${paths}<path d="${g.nation}" fill="none" stroke="#0C192B" stroke-width=".9" stroke-opacity=".5" pointer-events="none"/>${labels}</svg>`;
    const svg = host.querySelector('svg');
    U.$$('.usm-s', svg).forEach(p => {
      const ab = p.dataset.ab, m = p.classList.contains('is-m');
      const enter = () => { U.$$('.usm-s.on', svg).forEach(x => x.classList.remove('on')); p.classList.add('on'); opts.onHover && opts.onHover(ab, m); };
      p.addEventListener('mouseenter', enter); p.addEventListener('focus', enter);
      p.addEventListener('click', () => { if (m) { if (opts.onPick) opts.onPick(ab); else location.href = 'state.html?s=' + ab; } else opts.onOther && opts.onOther(ab, g.states.find(s => s.ab === ab).name); });
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.click(); } });
    });
    if (opts.sel) { const p = svg.querySelector(`[data-ab="${opts.sel}"]`); p && p.classList.add('on'); }
    return svg;
  };

  // state map: counties + school markers. schools: [{id,x,y,n,c,ft}]
  MP.state = async (host, ab, opts = {}) => {
    const g = await MP.loadST(ab);
    const counties = g.counties.map(c => `<path d="${c.d}" class="stm-c" data-n="${esc(c.name)}" tabindex="${opts.countyClick ? 0 : -1}" ${opts.countyClick ? `role="button" aria-label="${esc(c.name)} County"` : 'aria-hidden="true"'}><title>${esc(c.name)} County</title></path>`).join('');
    const pins = (opts.schools || []).filter(s => s.x != null).map(s => s.ft
      ? `<a href="school.html?id=${s.id}" class="stm-p ft" aria-label="${esc(s.n)}"><circle cx="${s.x}" cy="${s.y}" r="8" fill="${(s.c && s.c[0]) || '#0C192B'}" stroke="${(s.c && s.c[1]) || '#BC9653'}" stroke-width="3"/><text x="${s.x + 12}" y="${s.y + 4}" class="stm-t">${esc(s.n)}</text></a>`
      : `<a href="school.html?id=${s.id}" class="stm-p" aria-label="${esc(s.n)}"><circle cx="${s.x}" cy="${s.y}" r="3.6"/><title>${esc(s.n)}</title></a>`).join('');
    host.innerHTML = `<svg class="stm" viewBox="0 0 ${g.w} ${g.h}" role="group" aria-label="${esc(opts.label || 'County map')}"><g class="stm-cs">${counties}</g><path d="${g.outline}" fill="none" stroke="#0C192B" stroke-width="2"/>${pins}</svg>`;
    if (opts.countyClick) U.$$('.stm-c', host).forEach(p => { const f = () => { U.$$('.stm-c.on', host).forEach(x => x.classList.remove('on')); p.classList.add('on'); opts.countyClick(p.dataset.n); }; p.addEventListener('click', f); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
    return g;
  };

  // coaching movement: moves [{from:{x,y,n}, to:{x,y,n}, label, kind:'in'|'out'|'cross', href}] on US albers base, cropped
  MP.moves = async (host, moves, opts = {}) => {
    const g = await MP.loadUS(); const mem = MEMBERS();
    const pts = moves.flatMap(m => [m.from, m.to]).filter(p => p && p.x != null);
    let [x0, y0, x1, y1] = pts.length ? [Math.min(...pts.map(p => p.x)), Math.min(...pts.map(p => p.y)), Math.max(...pts.map(p => p.x)), Math.max(...pts.map(p => p.y))] : [560, 330, 820, 520];
    const pad = 40; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; const minW = 260, minH = 200; if (x1 - x0 < minW) { const c = (x0 + x1) / 2; x0 = c - minW / 2; x1 = c + minW / 2; } if (y1 - y0 < minH) { const c = (y0 + y1) / 2; y0 = c - minH / 2; y1 = c + minH / 2; }
    const sc = (x1 - x0) / 760;
    const arcs = moves.filter(m => m.from && m.to && m.from.x != null && m.to.x != null).map((m, i) => { const mx = (m.from.x + m.to.x) / 2, my = (m.from.y + m.to.y) / 2, dx = m.to.x - m.from.x, dy = m.to.y - m.from.y, len = Math.hypot(dx, dy) || 1, bend = Math.min(60, len * .32) * sc * 1.6; const cx = mx - dy / len * bend, cy = my + dx / len * bend; const col = m.kind === 'cross' ? 'var(--red)' : m.kind === 'demo' ? 'var(--gold-ink)' : 'var(--navy)';
      return `<g class="mv" tabindex="0" ${m.href ? `data-href="${esc(m.href)}"` : ''} data-tip="${esc(m.label)}"><path d="M${m.from.x} ${m.from.y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${m.to.x} ${m.to.y}" fill="none" stroke="${col}" stroke-width="${2.2 * sc}" ${m.kind === 'demo' ? `stroke-dasharray="${5 * sc} ${4 * sc}"` : ''} marker-end="url(#mv-arr)"/><circle cx="${m.from.x}" cy="${m.from.y}" r="${4 * sc}" fill="var(--cream)" stroke="${col}" stroke-width="${1.6 * sc}"/><circle cx="${m.to.x}" cy="${m.to.y}" r="${4.6 * sc}" fill="${col}"/></g>`; }).join('');
    const names = []; pts.forEach(p => { if (p.n && !names.find(q => q.n === p.n)) names.push(p); });
    const lbl = names.map(p => `<text x="${p.x + 7 * sc}" y="${p.y - 6 * sc}" style="font:700 ${11 * sc}px var(--f-sans);fill:var(--navy);paint-order:stroke;stroke:var(--cream);stroke-width:${3 * sc}px">${esc(p.n)}</text>`).join('');
    host.innerHTML = `<svg class="chart mvm" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}" role="img" aria-label="${esc(opts.label || 'Coaching movement map')}"><defs><marker id="mv-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="${5}" markerHeight="${5}" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="context-stroke"/></marker></defs>${g.states.map(s => `<path d="${s.d}" fill="${mem.includes(s.ab) ? '#E9E1CE' : '#F1EDE3'}" stroke="#B9AE95" stroke-width="${.8 * sc}"/>`).join('')}${arcs}${lbl}</svg>`;
    U.$$('.mv', host).forEach(el => { el.addEventListener('mouseenter', e => el.classList.add('on')); el.addEventListener('mouseleave', () => el.classList.remove('on')); });
    HS.chart.bindTips(host.querySelector('svg'));
  };
})();

;
/* js/search.js */
/* HSFHA concept: search index, ticker, shared derived data, and the demo seed (workflow records).
   Seeded people are labelled as demo profiles; nothing here is a real member or submission. */
(function () {
  const HS = window.HS, U = HS.u, esc = U.esc;

  /* ---------- derived helpers ---------- */
  let BI = null;
  HS.bracketOf = g => { if (!BI) { BI = new Map(); HS.db.brackets.forEach(b => b.rounds.forEach(r => r.forEach(id => id && BI.set(id, b)))); } return BI.get(g.id) || null; };
  HS.bracket = (st, y, cls) => HS.db.brackets.find(b => b.st === st && b.y === +y && b.cls === cls) || null;
  HS.titles = id => HS.db.champs.filter(c => c.ch === id || (c.co || []).includes(id)).sort((a, b) => a.y - b.y);
  HS.finals = id => HS.db.champs.filter(c => c.type !== 'mythical' && (c.ch === id || c.ru === id || (c.co || []).includes(id))).sort((a, b) => a.y - b.y);
  HS.champsOf = (st, y) => HS.db.champs.filter(c => (!st || c.st === st) && (!y || c.y === +y));
  HS.featured = () => HS.schools().filter(s => s.ft);
  HS.stateSchools = ab => HS.schools().filter(s => s.st === ab);
  HS.seasonRange = id => { const ss = HS.seasons(id); return ss.length ? [ss[0].y, ss[ss.length - 1].y] : null; };
  HS.decade = y => Math.floor(y / 10) * 10;
  HS.gameHref = g => 'game.html?id=' + encodeURIComponent(g.id);
  HS.seasonHref = (id, y) => `season.html?id=${encodeURIComponent(id)}&y=${y}`;
  HS.rivalryHref = (a, b) => `rivalry.html?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`;
  HS.stadiumOf = (g) => { if (g.v) { const s = HS.stadium(g.v); if (s) return { n: s.n, id: s.id }; } if (g.vn) return { n: g.vn }; if (g.site === '?') return null; const sc = HS.school(g.h); if (sc && sc.homes) { const h = sc.homes.find(x => g.y >= x[0] && g.y <= x[1]); if (h && h[2]) { const st = HS.stadium(h[2]); return st ? { n: st.n, id: st.id, inferred: true } : { n: h[2], inferred: true }; } } return null; };
  HS.status = g => { const out = []; if (g.stt === 'C') out.push(['u', 'Cancelled']); if (g.stt === 'FF') out.push(['x', 'Forfeit']); if (g.stt === 'X') out.push(['x', 'Disputed']); if (g.stt === 'I') out.push(['u', 'Incomplete']); if (g.res === 'T' || (g.hs != null && g.hs === g.as && g.stt !== 'C')) out.push(['n', 'Tie']); if (g.site === 'N') out.push(['n', 'Neutral site']); if (g.unk || (g.hs == null && g.stt !== 'C' && g.res)) out.push(['m', 'Score unknown']); if (g.ri) out.push(['m', 'Result unknown']); if (g.uo) out.push(['m', 'Opponent unknown']); if (g.site === '?') out.push(['m', 'Site unknown']); if (g.du) out.push(['u', 'Date unconfirmed']); if (g.sus) out.push(['x', 'Flagged score']); if (g.dup) out.push(['x', 'Possible duplicate']); return out; };

  // completeness metrics from the demo archive (AL/GA only); other states use verified homepage figures
  HS.quality = (ab, from, to) => {
    const key = `q:${ab}:${from}:${to}`; const M = HS.M; if (M.cache.has(key)) return M.cache.get(key);
    const ids = new Set(HS.stateSchools(ab).filter(s => s.ft).map(s => s.id));
    let games = 0, score = 0, site = 0, date = 0, opp = 0; const seen = new Set();
    for (const id of ids) for (const g of HS.gamesOf(id)) { if (seen.has(g.id) || g.stt === 'C') continue; if (from && g.y < from) continue; if (to && g.y > to) continue; seen.add(g.id); games++; if (g.hs != null) score++; if (g.site !== '?') site++; if (g.d && !g.du) date++; if (!g.uo) opp++; }
    let ss = 0, coach = 0; for (const id of ids) for (const s of HS.seasons(id)) { if (from && s.y < from) continue; if (to && s.y > to) continue; ss++; if (s.coach) coach++; }
    const r = { games, score: games ? score / games : null, site: games ? site / games : null, date: games ? date / games : null, opp: games ? opp / games : null, seasons: ss, coach: ss ? coach / ss : null };
    r.overall = games ? (r.score * .35 + r.site * .2 + r.date * .15 + r.opp * .1 + (r.coach || 0) * .2) : null; M.cache.set(key, r); return r;
  };
  HS.missingCoaches = (ab) => { const out = []; for (const s of HS.stateSchools(ab).filter(x => x.ft)) for (const ss of HS.seasons(s.id)) if (!ss.coach) out.push({ school: s.id, y: ss.y }); return out; };
  HS.missingGames = (ab) => { const out = []; for (const s of HS.stateSchools(ab).filter(x => x.ft)) for (const g of HS.gamesOf(s.id)) { if (g.h !== s.id && HS.school(g.h) && HS.school(g.h).ft) continue; const st = HS.status(g).filter(t => t[0] === 'm'); if (st.length) out.push({ g, school: s.id, what: st.map(t => t[1]) }); } return out; };

  /* ---------- search ---------- */
  let IDX = null;
  const build = () => {
    const D = HS.db; IDX = [];
    HS.schools().forEach(s => { const st = HS.stateOf(s.st); IDX.push({ g: 'Schools', t: s.n + (s.m ? ' ' + s.m : ''), k: U.norm([s.n, s.m, s.full, s.city, (s.names || []).map(n => n.n).join(' ')].join(' ')), sub: [s.city, st ? st.name : s.st].filter(Boolean).join(', '), href: 'school.html?id=' + s.id, ico: HS.ui.mono(s, 22), w: s.ft ? 3 : s.light ? 0 : 1, id: s.id }); });
    HS.coaches().forEach(c => IDX.push({ g: 'Coaches', t: c.n, k: U.norm(c.n), sub: (c.stints || []).map(x => (x.s && HS.school(x.s) ? HS.school(x.s).n : x.sn) + ' ' + x.from + (x.to && x.to !== x.from ? '–' + x.to : x.to ? '' : '–')).join(', '), href: 'coach.html?id=' + c.id, w: 2 }));
    HS.stadiums().forEach(v => IDX.push({ g: 'Stadiums', t: v.n, k: U.norm(v.n + ' ' + (v.nick || '') + ' ' + (v.field || '') + ' ' + v.city), sub: (v.nick ? '“' + v.nick + '”, ' : '') + v.city + ', ' + v.st, href: 'venues.html#' + v.id, w: 2 }));
    D.states.forEach(s => IDX.push({ g: 'States', t: s.name, k: U.norm(s.name + ' ' + s.ab + ' ' + s.assoc + ' ' + s.assocName), sub: s.assocName, href: 'state.html?s=' + s.ab, w: 4 }));
    D.rivalries.forEach(r => IDX.push({ g: 'Rivalries', t: r.label + (r.name ? ' (' + r.name + ')' : ''), k: U.norm(r.label + ' ' + (r.name || '') + ' rivalry'), sub: 'Series since ' + (r.since || 'records begin'), href: HS.rivalryHref(r.a, r.b), w: 3 }));
  };
  HS.search = (q, n = 9) => {
    if (!IDX) build(); const nq = U.norm(q); if (!nq) return [];
    const out = [];
    // "A vs B" → matchup
    const vs = nq.split(/\s+(?:vs|v|versus|and|against)\s+/);
    if (vs.length === 2 && vs[0] && vs[1]) { const pick = t => IDX.filter(e => e.g === 'Schools' && e.k.includes(t)).sort((a, b) => b.w - a.w)[0]; const a = pick(vs[0]), b = pick(vs[1]); if (a && b && a.id !== b.id) out.push({ g: 'Matchups', t: a.t.split(' ').slice(0, 3).join(' ') + ' vs ' + b.t.split(' ').slice(0, 3).join(' '), sub: 'Head-to-head history', href: HS.rivalryHref(a.id, b.id), s: 100 }); }
    // year (+ state) → season / championships / scoreboard
    const ym = nq.match(/\b(18[9]\d|19\d\d|20[0-2]\d)\b/);
    if (ym) { const y = +ym[1]; const st = HS.db.states.find(s => nq.includes(U.norm(s.name)) || new RegExp('\\b' + s.ab.toLowerCase() + '\\b').test(nq)); const rest = U.norm(nq.replace(ym[1], '').replace(st ? U.norm(st.name) : '@@', '').replace(/\b(championships?|champions?|titles?|season|state)\b/g, ''));
      if (!rest) { if (st) { out.push({ g: 'Seasons', t: `${y} ${st.name} championships`, sub: st.assocName, href: `championships.html?st=${st.ab}&y=${y}`, s: 90 }); out.push({ g: 'Seasons', t: `${st.name}, ${y} season`, sub: 'State archive', href: `state.html?s=${st.ab}&y=${y}`, s: 80 }); } else { out.push({ g: 'Seasons', t: `${y} state championships`, sub: 'All member states', href: `championships.html?y=${y}`, s: 85 }); out.push({ g: 'Seasons', t: `Scoreboard, fall ${y}`, sub: 'Historical scoreboard', href: `scoreboard.html?d=${y}-10-15`, s: 70 }); } }
      else { const sc = IDX.filter(e => e.g === 'Schools' && e.k.includes(rest)).sort((a, b) => b.w - a.w)[0]; if (sc) out.push({ g: 'Seasons', t: `${sc.t.split(' ').slice(0, 4).join(' ')}, ${y}`, sub: 'Season page', href: HS.seasonHref(sc.id, y), s: 95, ico: sc.ico }); } }
    const words = nq.split(' ').filter(w => !/^\d{4}$/.test(w));
    if (words.length) for (const e of IDX) { const k = e.k; let s = 0; if (k.startsWith(nq)) s = 60; else if (k.includes(' ' + nq) || k.includes(nq)) s = 40; else if (words.every(w => k.includes(w))) s = 25; else continue; s += e.w * 6 - Math.min(10, e.t.length / 6); out.push(Object.assign({}, e, { s })); }
    out.sort((a, b) => b.s - a.s); const seen = new Set(); return out.filter(e => { const k = e.href; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n);
  };
  HS.searchAll = q => HS.search(q, 200);

  /* ---------- ticker ---------- */
  HS.tickerItems = () => {
    const D = HS.db, T = D.totals, S = HS.state; const items = [];
    (S.audit || []).filter(a => a.action === 'approve' || a.type === 'import').slice(0, 3).forEach(a => items.push({ k: 'Verified result', t: a.note || 'Record updated', href: a.type === 'game' ? 'game.html?id=' + a.ref : 'admin.html#activity' }));
    items.push({ k: 'Archive totals', t: `${U.n(T.games)} games · ${U.n(T.schools)} schools · ${T.from}–${T.to}`, href: 'states.html' });
    const al = D.champs.find(c => c.st === 'AL' && c.y === 2026 && c.cls === '6A'); if (al) items.push({ k: '2026 champion', t: `${al.chn} wins AHSAA 6A`, href: 'championships.html?st=AL&y=2026' });
    const ga = D.champs.filter(c => c.st === 'GA' && c.y === 2026); if (ga.length) items.push({ k: '2026 champions', t: `GHSA: ${ga.slice(0, 3).map(c => c.chn + ' (' + c.cls + ')').join(', ')}`, href: 'championships.html?st=GA&y=2026' });
    items.push({ k: 'Final', t: 'Lowndes 32, Valdosta 31 (Oct. 30, 2026)', href: HS.rivalryHref('ga-valdosta', 'ga-lowndes') });
    const top = D.states.slice().sort((a, b) => b.weekEdits - a.weekEdits)[0]; items.push({ k: 'Contributor activity', t: `${U.n(top.weekEdits)} edits in ${top.name} this week`, href: 'contribute.html' });
    items.push({ k: 'Help wanted', t: 'Florida, Louisiana and North Carolina need volunteers', href: 'contribute.html#gaps' });
    return items;
  };

  /* ---------- demo seed ---------- */
  const DAY = 864e5;
  HS.seed = S => {
    const now = Date.now(); const ago = d => now - d * DAY;
    const people = [
      { id: 'p-ray', name: 'Ray Hollis', role: 'volunteer', st: ['GA'], joined: '2024-08-14', pts: 1840, badges: ['First correction', 'Coach finder', '50 sources cited'], bio: 'Former Lowndes County public-library volunteer; works from microfilm.' },
      { id: 'p-dana', name: 'Dana Whitcomb', role: 'researcher', st: ['AL'], joined: '2022-03-02', pts: 5120, badges: ['First correction', 'Century of seasons', 'Box-score detective', 'Venue mapper'], bio: 'Retired teacher researching Lee County schools.' },
      { id: 'p-luis', name: 'Luis Ortega', role: 'volunteer', st: ['AL', 'GA'], joined: '2025-09-01', pts: 610, badges: ['First correction'], bio: 'New contributor; focuses on 1940s scores.' },
      { id: 'p-tess', name: 'Tess Abernathy', role: 'chapter_editor', st: ['GA'], joined: '2019-11-20', pts: 9400, badges: ['First correction', 'Reviewer', 'Coach finder', 'Century of seasons'], bio: 'Georgia chapter editor.' },
      { id: 'p-mo', name: 'Mo Patterson', role: 'volunteer', st: ['AL'], joined: '2026-02-10', pts: 220, badges: [], bio: 'Collects old game programs.' }
    ];
    S.contributors = people.map(p => Object.assign({ demo: true }, p));
    const g = id => HS.base.games.get(id);
    const find = (f) => HS.db.games.find(f);
    const aoGame = find(x => x.d === '2025-09-04' && x.a === 'al-auburn');
    const unkAuburn = find(x => (x.h === 'al-auburn' || x.a === 'al-auburn') && x.unk && x.vf === 'd' && x.y < 1945);
    const unkVal = find(x => (x.h === 'ga-valdosta' || x.a === 'ga-valdosta') && x.unk && x.y < 1945);
    const uoThompson = find(x => x.h === 'al-thompson' && x.uo);
    const dupe = find(x => x.dup);
    const sus = find(x => x.sus && x.vf === 'd');
    const siteUnk = find(x => x.h === 'ga-thomasville' && x.site === '?');
    S.assignments = [
      { id: 'as-1', st: 'GA', kind: 'coach', title: 'Identify Valdosta’s head coach, 1943–1945', detail: 'Wright Bazemore’s documented tenure (1941–1971) skips 1943–45. The archive has no head coach for those three seasons.', ref: { school: 'ga-valdosta', years: [1943, 1944, 1945] }, status: 'open', priority: 'High', created: ago(12), due: '2027-01-31' },
      { id: 'as-2', st: 'AL', kind: 'score', title: 'Final score: Auburn at Opelika, Sept. 4, 2025 (100th meeting)', detail: 'SI reports an Auburn win in the 100th meeting. The score is not in the archive yet.', ref: { game: aoGame && aoGame.id }, status: 'claimed', claimedBy: 'p-dana', priority: 'Medium', created: ago(30), claimed: ago(6), due: '2027-01-15' },
      unkAuburn && { id: 'as-3', st: 'AL', kind: 'score', title: `Score needed: Auburn, ${U.date(unkAuburn.d, 'short')}`, detail: 'The result is recorded but the score is not.', ref: { game: unkAuburn.id }, status: 'open', priority: 'Low', created: ago(40), due: null },
      uoThompson && { id: 'as-4', st: 'AL', kind: 'opponent', title: `Opponent unknown: Thompson, ${uoThompson.y}`, detail: 'The archive records a Thompson home game but not the opponent.', ref: { game: uoThompson.id }, status: 'open', priority: 'Medium', created: ago(9), due: null },
      siteUnk && { id: 'as-5', st: 'GA', kind: 'venue', title: `Venue unknown: Thomasville, ${U.date(siteUnk.d, 'short')}`, detail: 'Game site not recorded.', ref: { game: siteUnk.id }, status: 'open', priority: 'Low', created: ago(22), due: null },
      { id: 'as-6', st: 'GA', kind: 'coach', title: 'Thomasville head coaches, 1910–1964', detail: 'No head coach is documented for Thomasville before Joe Sumrall (1965) in this demonstration archive.', ref: { school: 'ga-thomasville', years: [1910, 1964] }, status: 'in_progress', claimedBy: 'p-ray', priority: 'High', created: ago(60), claimed: ago(20), progress: 0.35, due: '2027-03-01' },
      unkVal && { id: 'as-7', st: 'GA', kind: 'score', title: `Score needed: Valdosta, ${U.date(unkVal.d, 'short')}`, detail: 'Result recorded; score missing.', ref: { game: unkVal.id }, status: 'open', priority: 'Medium', created: ago(5), due: null }
    ].filter(Boolean);
    const corr = [];
    if (sus) corr.push({ id: 'co-1', status: 'submitted', ts: ago(2), by: 'p-luis', game: sus.id, field: 'score', before: { hs: sus.hs, as: sus.as }, after: { hs: 14, as: 0 }, note: 'The 147 looks like a transcription error. The newspaper scan shows 14–0.', sources: [{ t: 'Demo: newspaper clipping (scan attached)', kind: 'Newspaper' }], files: ['clipping-demo.jpg'] });
    if (dupe) corr.push({ id: 'co-2', status: 'review', ts: ago(4), by: 'p-ray', game: dupe.id, field: 'delete', before: { id: dupe.id }, after: { delete: true, keep: dupe.dup }, note: 'Entered twice with slightly different scores. Keep the original entry.', sources: [{ t: 'Demo: school yearbook', kind: 'Yearbook' }], files: [] });
    if (siteUnk) corr.push({ id: 'co-3', status: 'info', ts: ago(8), by: 'p-mo', game: siteUnk.id, field: 'site', before: { site: '?' }, after: { site: 'H', vn: 'Municipal Stadium' }, note: 'I believe this was played at home.', sources: [], files: [], reply: 'Please add a source (program, newspaper or yearbook) that names the venue.' });
    corr.push({ id: 'co-4', status: 'approved', ts: ago(15), by: 'p-dana', game: null, field: 'note', note: 'Added the 1968 Duck Samford Stadium opener citation.', sources: [{ t: 'Wikipedia: Auburn High School Tigers', url: 'https://en.wikipedia.org/wiki/Auburn_High_School_Tigers', kind: 'Web' }], files: [], decided: ago(14), decidedBy: 'Demo Alabama Admin' });
    corr.push({ id: 'co-5', status: 'rejected', ts: ago(18), by: 'p-mo', game: null, field: 'note', note: 'Changed a 1950s score based on memory.', sources: [], files: [], decided: ago(17), decidedBy: 'Demo Georgia Editor', reply: 'Corrections need a documentary source. Memories are welcome in the notes field.' });
    S.corrections = corr;
    S.accounts = [
      { id: 'ac-1', name: 'Carla Benning', email: 'carla.b@example.org', st: 'TN', interest: 'Middle Tennessee schools, 1950s–70s', ts: ago(1), status: 'pending' },
      { id: 'ac-2', name: 'Jamal Reese', email: 'jreese@example.net', st: 'GA', interest: 'South Georgia box scores from the Valdosta Daily Times', ts: ago(3), status: 'pending' },
      { id: 'ac-3', name: 'Pat Okafor', email: 'pokafor@example.com', st: 'FL', interest: 'Florida head coaches', ts: ago(9), status: 'approved' }
    ];
    S.notifications = [
      { id: 'n1', ts: ago(1), to: 'volunteer', text: 'New research assignment in Georgia: Valdosta head coach, 1943–1945.', link: 'portal.html#assignments', read: false },
      { id: 'n2', ts: ago(3), to: 'volunteer', text: 'An editor asked for more information on your venue correction.', link: 'portal.html#feedback', read: false },
      { id: 'n3', ts: ago(15), to: 'researcher', text: 'Your citation for the 1968 Duck Samford opener was approved.', link: 'portal.html#submissions', read: true }
    ];
    S.audit = [
      { id: 'au-s1', ts: ago(14), type: 'correction', ref: 'co-4', action: 'approve', before: null, after: null, note: 'Approved citation for 1968 Duck Samford Stadium opener', actor: 'Demo Alabama Admin', role: 'state_admin' },
      { id: 'au-s2', ts: ago(17), type: 'correction', ref: 'co-5', action: 'reject', before: null, after: null, note: 'Rejected undocumented score change', actor: 'Demo Georgia Editor', role: 'chapter_editor' },
      { id: 'au-s3', ts: ago(20), type: 'assignment', ref: 'as-6', action: 'assign', before: null, after: null, note: 'Assigned Thomasville coaches, 1910–1964 to Ray Hollis', actor: 'Demo Georgia Editor', role: 'chapter_editor' }
    ];
    S.stories = {}; S.homepage = { featuredRivalry: 'ga-valdosta|ga-lowndes', lead: 'winnersville' };
    S.perm = {}; S.dq = {};
  };
})();

;
/* js/stories.js */
/* HSFHA concept: sample features. Every factual sentence comes from the cited public sources; no quotes are invented.
   They are written for this concept to show the editorial format, and are labelled that way on the page. */
(function () {
  const HS = window.HS;
  const W = (t, url) => ({ t, url });
  const S = {
    wpVal: W('Wikipedia: Valdosta High School', 'https://en.wikipedia.org/wiki/Valdosta_High_School'),
    wpLow: W('Wikipedia: Lowndes High School', 'https://en.wikipedia.org/wiki/Lowndes_High_School'),
    ajc: W('AJC: Lowndes–Valdosta rivalry, four questions (Oct. 29, 2026)', 'https://www.ajc.com/sports/2026/10/lowndes-valdosta-football-rivalry-four-questions/'),
    ajcR: W('AJC: Friday recap, Lowndes beats Valdosta (Oct. 2026)', 'https://www.ajc.com/sports/2026/10/friday-recap-lowndes-appling-county-jefferson-get-big-wins/'),
    wtxl: W('WTXL: Valdosta defeats unbeaten Lowndes 23–14', 'https://www.wtxl.com/sports/high-school-sports/valdosta-defeats-unbeaten-lowndes-23-14-in-winnersville-classic'),
    wpBH: W('Wikipedia: Bazemore–Hyder Stadium', 'https://en.wikipedia.org/wiki/Bazemore%E2%80%93Hyder_Stadium'),
    wpDuck: W('Wikipedia: Duck Samford Stadium', 'https://en.wikipedia.org/wiki/Duck_Samford_Stadium'),
    wpAubT: W('Wikipedia: Auburn High School Tigers', 'https://en.wikipedia.org/wiki/Auburn_High_School_Tigers'),
    siAO: W('SI: Auburn beats Opelika in 100th showdown (Sept. 2025)', 'https://www.si.com/high-school/alabama/live-updates-no-3-auburn-at-no-14-opelika-in-alabama-high-school-football-showdown-01k4aptsy380'),
    hsMet: W('Hoover Sun: 25 years of Bucs football at the Hoover Met', 'https://hooversun.com/sports/25-years-of-bucs-football-at-the-hoover-met'),
    hsfha: W('HSFHA homepage (read Dec. 28, 2026)', 'https://hsfha.org/'),
    wpCai: W('Wikipedia: Cairo High School', 'https://en.wikipedia.org/wiki/Cairo_High_School'),
    te: W('Thomasville Times-Enterprise: Battle for the Syrup Pitcher preview (2017)', 'https://timesenterprise.com/?p=163187'),
    loc: W('Library of Congress, Chronicling America', 'https://chroniclingamerica.loc.gov/')
  };
  HS.STORIES = [
    { id: 'winnersville', kind: 'Rivalry', title: 'Winnersville: Valdosta, Lowndes and one town’s two programs', dek: 'Two schools a few miles apart have met every fall since 1968. The 2026 game was the first in 30 years with both teams ranked in the top five of the highest class.', img: 'st-bazemore-press', date: '2026-11-04', links: [['rivalry.html?a=ga-valdosta&b=ga-lowndes', 'Open the full series'], ['school.html?id=ga-valdosta', 'Valdosta Wildcats'], ['school.html?id=ga-lowndes', 'Lowndes Vikings']],
      body: [
        ['Lowndes High School opened in 1966, formed when Lowndes County High School and Hahira High School consolidated. Two years later it began playing Valdosta, and the game became known as the Winnersville Classic.', [S.wpLow, S.ajc]],
        ['Going into the October 30, 2026 meeting, the AJC counted Valdosta ahead 40–24 in the series. Since the rivalry began, it noted, Valdosta has won 12 state titles and Lowndes five.', [S.ajc]],
        ['The series has swung in long runs. Lowndes won seven straight before Valdosta broke through 21–17 in 2011.', [S.wpVal]],
        ['On October 31, 2025, Valdosta beat a previously unbeaten Lowndes 23–14 in front of a sold-out Bazemore-Hyder Stadium, clinching the region title.', [S.wtxl]],
        ['A year later the teams met at 8–0. No. 5 Lowndes beat No. 4 Valdosta 32–31 at Martin Stadium, known as “The Concrete Palace,” which opened in 1966 and seats 12,365.', [S.ajcR, S.wpLow]]
      ] },
    { id: 'the-duck', kind: 'Stadiums', title: 'The Duck: how Auburn High opened its stadium in 1968', dek: 'Duck Samford Stadium’s first game was a one-point loss. Its first win came three weeks later, against the oldest rival on the schedule.', img: 'st-duck-samford', date: '2026-10-25', links: [['school.html?id=al-auburn&tab=stadium', 'Auburn stadium history'], ['rivalry.html?a=al-auburn&b=al-opelika', 'Auburn vs. Opelika']],
      body: [
        ['Duck Samford Stadium opened on October 25, 1968. Lanett spoiled the night, beating Auburn High 14–13.', [S.wpAubT, S.wpDuck]],
        ['The first home win at the new stadium came three weeks later: 41–0 over Opelika.', [S.wpAubT]],
        ['Before 1968 Auburn High played at a string of fields: Drake Field, Ross Field, Auburn Stadium and Felton Little Park.', [S.wpAubT]],
        ['The Opelika series reached its 100th meeting on September 4, 2025, at Opelika’s Bulldog Stadium. Auburn won.', [S.siAO]]
      ] },
    { id: 'the-met', kind: 'Firsts', title: 'September 30, 1988: the first high school game at the Hoover Met', dek: 'W.A. Berry, the school that became Hoover High, christened the ballpark with a 34–7 win over Vestavia Hills.', img: 'now-stands-dusk', date: '2026-09-30', links: [['rivalry.html?a=al-hoover&b=al-vestavia-hills', 'Hoover vs. Vestavia Hills'], ['school.html?id=al-hoover', 'Hoover Buccaneers']],
      body: [
        ['The first high school football game at the Hoover Metropolitan Stadium was played on September 30, 1988: W.A. Berry 34, Vestavia Hills 7.', [S.hsMet]],
        ['Berry played its second game there in October 1988, beating Thompson 14–8.', [S.hsMet]],
        ['Hoover High opened in 1994, and the Met became its home field. Berry became a middle school.', [S.hsMet]]
      ], note: 'The photo shows an unidentified high school stadium, not the Hoover Met.' },
    { id: 'thomasville-1966', kind: 'Coaches', title: 'Thomasville, 1966: one coach leaves, another arrives', dek: 'The archive’s new season-by-season coaches pages show who came, who left and where they went.', img: 'then-thomasville-1890', date: '2026-08-20', links: [['coaches.html?tab=moves&y=1966&st=GA', 'See the 1966 coaching moves'], ['school.html?id=ga-thomasville', 'Thomasville Bulldogs']],
      body: [
        ['Each season in the archive now has a Coaches page: who coached every school, who was new, who left, where they came from and where they went, with a map that shows the moves.', [S.hsfha]],
        ['The HSFHA homepage gives an example. In 1966, Joe Sumrall left Thomasville, Georgia for Warner Robins, and Lee Forehand came over from Manchester to replace him.', [S.hsfha]],
        ['The archive counts nearly 57,000 head coaches, with gaps. Florida is missing about two-thirds of its coaches over the years, and Louisiana about half.', [S.hsfha]]
      ], note: 'The photo shows Thomasville about 1890, decades before these events.' },
    { id: 'syrup-pitcher', kind: 'Rivalry', title: 'The Syrup Pitcher: Cairo, Thomasville and a trophy from 1953', dek: 'Cairo calls itself the syrup city. Its teams became the Syrupmakers in the late 1940s, and its oldest rivalry has a trophy to match.', img: 'st-west-thomas', date: '2026-08-28', links: [['rivalry.html?a=ga-thomasville&b=ga-cairo', 'Thomasville vs. Cairo'], ['school.html?id=ga-cairo', 'Cairo Syrupmakers']],
      body: [
        ['Cairo’s teams were the Tigers until the late 1940s, when they became the Syrupmakers, after the Roddenbery syrup plant. ESPN voted the Syrupmakers the best high school mascot in the country in 1986.', [S.wpCai]],
        ['The Julian Roddenbery Syrup Pitcher Trophy goes to the winner of the Cairo–Thomasville game. It was first contested for in 1953.', [S.wpCai, S.te]],
        ['The series was suspended in the late 1990s and later resumed, played early each season.', [S.te]]
      ] },
    { id: 'reading-1924', kind: 'From the archives', title: 'A page of previews, September 14, 1924', dek: 'A full Birmingham Age-Herald page given over to high school teams getting ready for the season, and how volunteers use pages like it.', img: 'paper-1924-bham', date: '2026-09-14', links: [['media.html?id=paper-1924-bham', 'Open the page in the zoom viewer'], ['contribute.html', 'Help transcribe sources']],
      body: [
        ['On September 14, 1924, page 10 of the Birmingham Age-Herald ran the banner headline “State High School Teams Get Down To Training For Gridiron Campaign.” The whole page is high school previews.', [S.loc]],
        ['Pages like this one, digitized by the Library of Congress, are where many of the archive’s early scores, coaches and opponents come from.', [S.loc]],
        ['The redesigned portal lets a volunteer attach a page like this as evidence, mark the facts it supports, and send them to a state editor for review.', []]
      ] }
  ];
})();

;
/* js/pages/00-shared.js */
/* HSFHA concept: page helpers shared by several pages. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc;
  HS.pages = HS.pages || {};
  // school colours as CSS variables, with text colours that keep contrast
  ui.schoolVars = s => {
    const c1 = (s && s.c && s.c[0]) || '#0C192B', c2 = (s && s.c && s.c[1]) || '#BC9653';
    const on = U.contrastOn(c1); const ink = U.lum(c1) > .35 ? '#0C192B' : c1;
    return `--sc1:${c1};--sc2:${c2};--sc-on:${on};--sc-ink:${ink}`;
  };
  ui.teamColors = s => { const c1 = (s && s.c && s.c[0]) || '#13243B', c2 = (s && s.c && s.c[1]) || '#BC9653'; return { c: c1, t: U.contrastOn(c1), alt: c2 }; };
  // championship banner (pennant) — colours from the school when known
  ui.banner = (c, opts = {}) => {
    const s = HS.school(c.ch); const ft = s && s.ft && s.c;
    let bg = ft ? s.c[0] : '#13243B', tr = ft ? s.c[1] : '#BC9653';
    if (U.lum(bg) > .6) [bg, tr] = [tr, bg];
    const tx = U.contrastOn(bg) === '#FFFFFF' ? '#FFFFFF' : '#0C192B';
    const ratio = (x, y) => { const a = U.lum(x), b = U.lum(y); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const tc = ratio(tr, bg) >= 4.5 ? tr : tx; // class line: trim colour only where it reads
    const name = (c.chn || (s && s.n) || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    const nm = name.length > 16 ? name.split(/[\s,-]+/).slice(0, 2).join(' ') : name; const fs = nm.length > 12 ? 9.5 : nm.length > 9 ? 11 : 13;
    const assoc = c.st === 'AL' ? 'AHSAA' : c.st === 'GA' ? 'GHSA' : (HS.stateOf(c.st) || {}).assoc || c.st;
    const label = c.type === 'mythical' ? 'Mythical champion' : c.shared ? 'Co-champions' : 'State champions';
    const svg = `<svg viewBox="0 0 120 172" role="img" aria-label="${esc(`${c.y} ${assoc} ${c.cls} ${label.toLowerCase()}: ${name}`)}"><rect x="2" y="0" width="116" height="6" rx="2" fill="#6B5A3C"/><path d="M8 6h104v140l-52 22-52-22z" fill="${bg}"/><path d="M8 6h104v140l-52 22-52-22z" fill="none" stroke="${tr}" stroke-width="3"/><path d="M14 12h92v130l-46 19.4L14 142z" fill="none" stroke="${tr}" stroke-width="1" stroke-dasharray="2 2" opacity=".8"/>
      <text x="60" y="54" text-anchor="middle" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="900" font-size="40" fill="${tx}">${c.y}</text>
      <text x="60" y="74" text-anchor="middle" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="800" font-size="${(assoc + ' ' + c.cls).length > 12 ? 10 : 12}" letter-spacing="${(assoc + ' ' + c.cls).length > 12 ? .4 : 1.6}" fill="${tc}">${esc(assoc)} ${esc(c.cls === 'Mythical' ? '' : c.cls)}</text>
      <path d="M26 84h68" stroke="${tr}" stroke-width="1.4"/><text x="60" y="100" text-anchor="middle" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="800" font-size="10.5" letter-spacing="1.2" fill="${tx}">${esc(label.toUpperCase())}</text>
      <text x="60" y="124" text-anchor="middle" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="900" font-size="${fs}" letter-spacing=".6" fill="${tx}">${esc(nm.toUpperCase())}</text></svg>`;
    const href = opts.href || `championships.html?st=${c.st}&y=${c.y}`;
    return `<a class="bnr" href="${href}">${svg}${opts.cap === false ? '' : `<span class="cap">${esc(opts.cap || (c.sc ? c.sc + (c.run ? ' vs. ' + c.run : '') : c.type === 'mythical' ? 'Selected, no playoff' : 'Score not in research set'))}</span>`}</a>`;
  };
  ui.provLegend = () => `<div class="legend" aria-label="What the labels mean">${ui.tag('v')}<span>cited to a public source</span>${ui.tag('d')}<span>sample data for this concept</span>${ui.tag('m')}<span>not documented yet</span>${ui.tag('x')}<span>sources disagree</span></div>`;
  ui.score = (g, id) => { const r = HS.resFor(g, id); return `${ui.res(r)} <span class="num">${esc(HS.scoreText(g, id))}</span>`; };
  ui.gameStatus = g => HS.status(g).map(([k, t]) => ui.tag(k, t)).join(' ');
  ui.siteText = (g, id) => g.site === 'N' ? 'Neutral' : g.site === '?' ? '<span class="tag tag-m">Site unknown</span>' : id ? (id === g.h ? 'Home' : 'Away') : '';
  // compact schedule table for a school's games
  ui.gameTable = (host, games, id, opts = {}) => ui.table(host, [
    { k: 'd', label: 'Date', sort: g => g.d || g.y + '-12-31', render: g => `<a href="${HS.gameHref(g)}">${g.d ? U.date(g.d, 'short') : g.y}</a>${g.du ? ' <span class="tag tag-u" title="Date not confirmed">est.</span>' : ''}`, first: 'asc' },
    { k: 'o', label: 'Opponent', sort: g => HS.oppName(g, id), render: g => `${HS.ha(g, id) === 'A' ? '<span class="muted">at</span> ' : g.site === 'N' ? '<span class="muted">vs.</span> ' : ''}${HS.opp(g, id) ? ui.schoolLink(HS.opp(g, id), g.y) : `<span class="tag tag-m">${esc(g.an || 'Opponent unknown')}</span>`}${g.rd ? ` <span class="tag tag-n">${esc(HS.roundName(g))}</span>` : ''}` },
    { k: 'r', label: 'Result', sort: g => HS.ptsFor(g, id) == null ? -999 : HS.ptsFor(g, id) - HS.ptsAg(g, id), render: g => ui.score(g, id) },
    { k: 's', label: 'Status', nosort: true, render: g => ui.vtag(g) + ' ' + ui.gameStatus(g) }
  ], games, Object.assign({ sortKey: 'd', sortDir: 'asc', caption: 'Games', empty: { title: 'No games', text: 'No games are documented for this selection.' } }, opts));
  ui.imgSrc = (id, small) => 'img/' + id + (small ? '-s' : '') + '.jpg';
  ui.mediaById = id => (HS.media || []).find(m => m.id === id);
  ui.credit = m => m ? `${esc(m.by || m.host)}${m.date ? ', ' + esc(String(m.date).replace(/^uploaded /, '')) : ''}. ${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.host)}</a>` : esc(m.host)}, ${m.licUrl ? `<a href="${esc(m.licUrl)}" target="_blank" rel="noopener">${esc(m.lic)}</a>` : esc(m.lic)}.` : '';
  HS.loadMedia = async () => { if (!HS.media) { try { HS.media = await HS.fetchJSON('media'); } catch (e) { HS.media = []; } } return HS.media; };
  ui.fig = (id, opts = {}) => { const m = ui.mediaById(id); if (!m) return ''; return `<figure class="${opts.cls || 'st-fig'}"><img src="${ui.imgSrc(id, opts.small)}" alt="${esc(m.alt)}" loading="${opts.eager ? 'eager' : 'lazy'}" width="${m.w}" height="${m.h}"><figcaption>${esc(opts.cap || m.cap)} <span class="muted">${ui.credit(m)}</span></figcaption></figure>`; };
  // interest form for states/areas the archive doesn't cover (stays in this browser)
  ui.interest = (name) => { const d = ui.modal({ title: `Research ${name}?`, body: `<p>${esc(name)} isn’t one of the eleven HSFHA member states yet. Tell the association you’d help build it.</p><form class="stack" id="in-f"><label class="fld"><span>Your name</span><input class="inp" name="n" required autocomplete="name"></label><label class="fld"><span>Email</span><input class="inp" name="e" type="email" required autocomplete="email"></label><label class="fld"><span>What could you help with?</span><textarea class="inp" name="m" rows="3" placeholder="Newspaper archives, school yearbooks, coaching records…"></textarea></label><p class="small muted">Demonstration: this is saved only in your browser and is not sent anywhere.</p><button class="btn btn-red" type="submit">Register interest</button></form>` });
    U.$('#in-f', d).onsubmit = e => { e.preventDefault(); const f = e.target; HS.state.notes.unshift({ id: U.uid('in'), ts: Date.now(), kind: 'interest', state: name, name: f.n.value, email: f.e.value, msg: f.m.value }); HS.persist('interest'); d.close(); ui.toast(`Interest in ${name} recorded (demo).`, 'ok'); }; };

  /* ---------- tabs (ARIA tablist with arrow keys) ---------- */
  ui.tabbar = (items, cur, label) => `<div class="tabs" role="tablist" aria-label="${esc(label || 'Sections')}">${items.map(([k, l]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel" aria-selected="${k === cur}" tabindex="${k === cur ? 0 : -1}" data-tab="${k}">${esc(l)}</button>`).join('')}</div>`;
  ui.bindTabs = (root, onPick) => { const bs = U.$$('[role=tab]', root); bs.forEach((b, i) => { b.onclick = () => onPick(b.dataset.tab); b.onkeydown = e => { let j = null; if (e.key === 'ArrowRight') j = (i + 1) % bs.length; else if (e.key === 'ArrowLeft') j = (i - 1 + bs.length) % bs.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = bs.length - 1; if (j != null) { e.preventDefault(); bs[j].focus(); onPick(bs[j].dataset.tab); } }; }); };
  ui.selTab = (root, k) => U.$$('[role=tab]', root).forEach(b => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  ui.tabPanel = (main, items, cur, render, opts = {}) => {
    const host = U.$(opts.bar || '#tabbar', main), panel = U.$('#panel', main);
    host.innerHTML = ui.tabbar(items, cur, opts.label);
    const go = (k, first) => { if (!items.find(t => t[0] === k)) k = items[0][0]; ui.selTab(host, k); panel.setAttribute('aria-labelledby', 'tab-' + k); if (!first) U.setqp({ tab: k === items[0][0] ? null : k }); panel.innerHTML = ''; render(k, panel); if (!first && opts.scroll !== false) { const y = panel.getBoundingClientRect().top + scrollY - 190; if (scrollY > y) scrollTo({ top: Math.max(0, y), behavior: 'auto' }); } };
    ui.bindTabs(host, k => go(k)); go(cur, true); return go;
  };

  /* ---------- suggest a correction (public pages) ---------- */
  // ctx: {what, game, school, y, field}. Saved to the demo store as a Submitted correction; editors see it in Admin > Corrections.
  ui.suggest = (ctx = {}) => {
    const g = ctx.game ? HS.game(ctx.game) : null; const signed = HS.state.role !== 'public';
    const fields = g ? [['score', 'Score'], ['date', 'Date'], ['site', 'Site or venue'], ['opponent', 'Opponent'], ['result', 'Result or status'], ['other', 'Something else']] : [['coach', 'Head coach'], ['record', 'Season record'], ['fact', 'A fact on this page'], ['other', 'Something else']];
    const d = ui.modal({ title: 'Suggest a correction', wide: true, body: `<p class="small">${esc(ctx.what || 'This record')}</p>
      <form class="stack" id="sg-f" novalidate>
        <label class="fld"><span>What needs fixing?</span><select class="inp" name="field">${fields.map(f => `<option value="${f[0]}" ${ctx.field === f[0] ? 'selected' : ''}>${f[1]}</option>`).join('')}</select></label>
        ${g ? `<div class="cols-2" data-score><label class="fld"><span>${esc(HS.sname(g.h, g.an))} (home) score</span><input class="inp" name="hs" inputmode="numeric" pattern="[0-9]*" value="${g.hs != null ? g.hs : ''}"></label><label class="fld"><span>${esc(HS.sname(g.a, g.an))} score</span><input class="inp" name="as" inputmode="numeric" pattern="[0-9]*" value="${g.as != null ? g.as : ''}"></label></div>` : ''}
        <label class="fld"><span>The correct information</span><textarea class="inp" name="val" rows="2" placeholder="For example: the game was played at Cramton Bowl, Montgomery."></textarea></label>
        <label class="fld"><span>Source (required)</span><input class="inp" name="src" placeholder="Newspaper, yearbook, program or web page, with date and page" required></label>
        <label class="fld"><span>Source link (optional)</span><input class="inp" name="url" type="url" placeholder="https://"></label>
        ${signed ? '' : `<div class="cols-2"><label class="fld"><span>Your name</span><input class="inp" name="nm" required autocomplete="name"></label><label class="fld"><span>Email</span><input class="inp" name="em" type="email" required autocomplete="email"></label></div>`}
        <p class="err-msg small" role="alert" hidden></p>
        <p class="small muted">Demonstration: your suggestion is saved only in this browser. An editor reviews it in the admin’s Corrections queue before anything public changes.</p>
      </form>`, foot: `<button class="btn btn-ghost" type="button" data-x>Cancel</button><button class="btn btn-red" type="submit" form="sg-f">Send for review</button>` });
    d.querySelector('[data-x]').onclick = () => d.close();
    const f = U.$('#sg-f', d), sc = U.$('[data-score]', d);
    const tog = () => { if (sc) sc.hidden = f.field.value !== 'score'; }; f.field.onchange = tog; tog();
    f.onsubmit = e => {
      e.preventDefault(); const err = U.$('.err-msg', d);
      const bad = (msg, el) => { err.textContent = msg; err.hidden = false; el && el.focus(); };
      if (!f.src.value.trim()) return bad('Add a source. Corrections need a newspaper, yearbook, program or web page an editor can check.', f.src);
      if (!signed && (!f.nm.value.trim() || !/.+@.+\..+/.test(f.em.value))) return bad('Add your name and a valid email so an editor can follow up.', f.nm);
      const field = f.field.value; let after = { text: f.val.value.trim() }, before = null;
      if (g && field === 'score') { const hs = f.hs.value === '' ? null : +f.hs.value, as = f.as.value === '' ? null : +f.as.value; if (hs == null || as == null || isNaN(hs) || isNaN(as)) return bad('Enter both scores as whole numbers.', f.hs); before = { hs: g.hs, as: g.as }; after = { hs, as }; }
      const me = HS.actor(); const c = { id: U.uid('co'), status: 'submitted', ts: Date.now(), by: signed ? 'me' : 'guest', byName: signed ? me.name : f.nm.value.trim(), email: signed ? null : f.em.value.trim(), game: g ? g.id : null, school: ctx.school || null, y: ctx.y || null, what: ctx.what || '', field, before, after, note: f.val.value.trim(), sources: [{ t: f.src.value.trim(), url: f.url.value.trim() || null, kind: 'Submitted' }], files: [] };
      HS.state.corrections.unshift(c); HS.audit('correction', c.id, 'submit', null, null, 'Correction submitted: ' + (ctx.what || field)); HS.notify('reviewer', 'New correction to review: ' + (ctx.what || field), 'admin.html#corrections'); HS.persist('correction');
      d.close(); ui.toast('Sent for review. Track it in My Submissions.', 'ok', { href: 'portal.html#submissions', label: 'Open the portal' });
    };
  };
  ui.suggestBtn = (ctx, label) => `<button class="btn btn-sm btn-ghost" type="button" data-suggest='${esc(JSON.stringify(ctx))}'>${HS.ui.icon('flag')}${esc(label || 'Suggest a correction')}</button>`;
  ui.bindSuggest = root => U.$$('[data-suggest]', root).forEach(b => b.onclick = () => ui.suggest(JSON.parse(b.dataset.suggest)));
  ui.bindAll = root => { ui.bindFav && ui.bindFav(root); ui.bindCite && ui.bindCite(root); ui.bindSuggest(root); U.$$('[data-share]', root).forEach(b => b.onclick = () => ui.share(b.dataset.share)); U.$$('[data-print]', root).forEach(b => b.onclick = () => print()); };
  ui.shareBtn = (title) => `<button class="btn btn-sm btn-ghost" type="button" data-share="${esc(title)}">${HS.ui.icon('share')}Share</button>`;
  ui.printBtn = (label) => `<button class="btn btn-sm btn-ghost" type="button" data-print>${HS.ui.icon('print')}${esc(label || 'Print')}</button>`;
  // school lookup by listed name within a state (2026 champions on the homepage are names, not ids)
  ui.schoolByName = (ab, name) => { const k = U.norm(name); return HS.stateSchools(ab).find(s => U.norm(s.n) === k) || null; };
  ui.nameLink = (ab, name) => { const s = ui.schoolByName(ab, name); return s ? `<a href="school.html?id=${s.id}">${esc(name)}</a>` : esc(name); };
  // which media items belong to which school (stadium and local photographs)
  HS.MEDIA_SCHOOL = { 'al-auburn': ['st-duck-samford', 'then-auburn-1929', 'then-auburn-1937'], 'ga-valdosta': ['st-bazemore-press', 'st-bazemore-gate', 'st-bazemore-plaque', 'then-valdosta-postcard'], 'ga-lowndes': ['st-martin'], 'al-mountain-brook': ['st-mountain-brook'], 'ga-cairo': ['st-west-thomas', 'st-west-thomas-press'], 'ga-thomasville': ['then-thomasville-1890'], 'al-central-phenix-city': ['then-phenix-aerial'] };
  HS.STATE_IMG = { AL: 'st-duck-samford', GA: 'st-bazemore-press' };
})();

;
/* js/pages/champs.js */
/* HSFHA concept: Championship Center (by year, trophy room, leaders), Playoff Brackets, Record Book.
   Champions, runners-up and final scores are the official AHSAA/GHSA lists (2026 for all eleven states from the
   HSFHA homepage). Bracket games other than verified finals are demonstration data and are labelled so. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const DEEP = ['AL', 'GA'];
  const sel = (name, opts, cur, label) => `<label class="fld"><span>${label}</span><select class="inp" name="${name}">${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(cur) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;

  /* ================= Championship Center ================= */
  HS.pages.championships = async (main, q) => {
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Championships']], title: 'Championship Center', deck: 'Every state champion we can cite, the banners each program has earned, and the brackets that got them there. Mythical champions, shared titles and finals where sources disagree are marked.' }) +
      `<nav class="subnav" aria-label="Championship views"><div class="wrap" id="tabbar"></div></nav><div class="wrap sec tight"><div id="panel" role="tabpanel" tabindex="-1"></div></div>`;
    ui.tabPanel(main, [['year', 'By year'], ['trophy', 'Trophy room'], ['leaders', 'Leaders']], q.tab || q.view || 'year', (k, host) => ({ year, trophy, leaders })[k](host));

    function year(host) {
      let st = (q.st || 'AL').toUpperCase(); if (!HS.stateOf(st)) st = 'AL';
      const yrsOf = ab => [...new Set(HS.champsOf(ab).map(c => c.y))].sort((a, b) => b - a);
      let y = +(q.y || yrsOf(st)[0]);
      host.innerHTML = `<form class="filters" id="cy">${sel('st', HS.db.states.map(s => [s.ab, s.name]), st, 'State')}<label class="fld"><span>Season</span><select class="inp" name="y"></select></label><div class="row"><button class="btn btn-sm btn-ghost" type="button" id="cp" aria-label="Earlier season">${I('left')}</button><button class="btn btn-sm btn-ghost" type="button" id="cn" aria-label="Later season">${I('right')}</button></div></form><div id="cyb" aria-live="polite"></div>`;
      const f = U.$('#cy', host);
      const fillY = () => { const ys = yrsOf(st); if (!ys.includes(y)) y = ys[0]; f.y.innerHTML = ys.map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join(''); };
      const draw = () => {
        U.setqp({ st, y, tab: null }); const cs = HS.champsOf(st, y).sort((a, b) => HS.clsOrd(a.cls) - HS.clsOrd(b.cls)); const S = HS.stateOf(st);
        const fmt = (S.formats || []).filter(x => x.y <= y).pop();
        U.$('#cyb', host).innerHTML = `<div class="gym" style="margin:0 0 20px;padding:24px clamp(14px,2.4vw,28px)"><div class="sh"><div><p class="kicker">${esc(S.assocName || S.assoc)}</p><h2 class="h2">${y} state champions</h2></div>${DEEP.includes(st) ? '' : `<p class="deck">Earlier ${esc(S.name)} champions come from the HSFHA database in production.</p>`}</div><div class="rafters">${cs.map(c => ui.banner(c, { href: HS.bracket(st, y, c.cls) ? `bracket.html?st=${st}&y=${y}&c=${encodeURIComponent(c.cls)}` : null })).join('')}</div></div>
          ${fmt ? `<div class="note" style="margin-bottom:16px"><b>Format that year:</b> ${esc(fmt.t)} <span class="src small">${ui.srcLink(fmt.src)}</span></div>` : ''}<div id="cyt"></div>`;
        ui.table(U.$('#cyt', host), HS.ui.champCols(st), cs, { sortKey: 'cls', sortDir: 'asc', caption: `${y} ${S.name} champions`, empty: { title: 'No champions on record', text: 'No champions are listed for this season.' } });
      };
      fillY(); draw();
      f.st.onchange = () => { st = f.st.value; fillY(); draw(); };
      f.y.onchange = () => { y = +f.y.value; draw(); };
      const step = d => { const ys = yrsOf(st); const i = ys.indexOf(y) - d; if (ys[i]) { y = ys[i]; f.y.value = y; draw(); } };
      U.$('#cp', host).onclick = () => step(-1); U.$('#cn', host).onclick = () => step(1);
    }

    function trophy(host) {
      let st = (q.st || (q.school ? (HS.school(q.school) || {}).st : '') || 'GA').toUpperCase(); if (!DEEP.includes(st)) st = 'GA';
      host.innerHTML = `<div class="sh"><div><p class="kicker">Trophy room</p><h2 class="h2">Banners by program</h2></div><p class="deck">Official state titles by school. Co-championships count for each co-champion; mythical selections are included and marked.</p></div>
        <div class="seg" role="radiogroup" aria-label="State" id="ts">${DEEP.map(s => `<label><input type="radio" name="ts" value="${s}" ${s === st ? 'checked' : ''}><span>${esc(HS.stateOf(s).name)}</span></label>`).join('')}</div><div id="tr" style="margin-top:16px"></div>`;
      const draw = ab => { U.setqp({ st: ab, tab: 'trophy' }); const by = new Map(); HS.champsOf(ab).forEach(c => [c.ch, ...(c.co || [])].filter(Boolean).forEach(id => { let a = by.get(id); if (!a) by.set(id, a = []); a.push(c); }));
        const rows = [...by].map(([id, cs]) => ({ id, cs: cs.sort((a, b) => a.y - b.y) })).sort((a, b) => b.cs.length - a.cs.length || HS.sname(a.id).localeCompare(HS.sname(b.id)));
        U.$('#tr', host).innerHTML = `<div class="trophy">${rows.slice(0, 48).map(r => `<div class="trophy-c ${q.school === r.id ? 'on' : ''}" ${q.school === r.id ? 'id="me" style="border-color:var(--red);box-shadow:inset 4px 0 0 var(--red)"' : ''}><b class="num">${r.cs.length}</b><div>${ui.schoolLink(r.id)}<br><span class="small muted">${r.cs.length === 1 ? 'title' : 'titles'}${r.cs.some(c => c.type === 'mythical') ? ' · includes mythical' : ''}</span></div><p class="yrs num">${r.cs.map(c => `<a href="championships.html?st=${ab}&y=${c.y}">${c.y}</a>`).join(', ')}</p></div>`).join('')}</div>${rows.length > 48 ? `<p class="small muted" style="margin-top:10px">${rows.length - 48} more programs have one title each. <a href="championships.html?st=${ab}">See every year</a>.</p>` : ''}<p class="small muted">${ui.tag('v')} ${ui.srcLink(HS.champsOf(ab)[0].src)}</p>`;
        const me = U.$('#me', host); if (me) me.scrollIntoView({ block: 'center' }); };
      U.$$('#ts input', host).forEach(r => r.onchange = () => draw(r.value)); draw(st);
    }

    function leaders(host) {
      const rows = []; DEEP.forEach(ab => { const by = new Map(); HS.champsOf(ab).filter(c => c.type !== 'mythical').forEach(c => { const add = (id, k) => { if (!id) return; let a = by.get(id); if (!a) by.set(id, a = { id, ab, w: 0, f: 0, ys: [] }); a.f++; if (k) { a.w++; a.ys.push(c.y); } }; add(c.ch, 1); (c.co || []).forEach(x => add(x, 1)); add(c.ru, 0); }); by.forEach(v => { v.run = maxRun(v.ys); rows.push(v); }); });
      host.innerHTML = `<div class="sh"><div><p class="kicker">Leaders</p><h2 class="h2">Most titles, finals and repeat runs</h2></div><p class="deck">Playoff-era titles from the official AHSAA and GHSA lists (mythical selections excluded).</p></div>
        <div class="filters"><div class="seg" role="radiogroup" aria-label="State" id="ls">${[['', 'Both'], ...DEEP.map(s => [s, HS.stateOf(s).name])].map(([v, l]) => `<label><input type="radio" name="ls" value="${v}" ${v === '' ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></div><div id="lt"></div><p class="small muted" style="margin-top:8px">${ui.tag('v')} AHSAA and GHSA past champions lists.</p>`;
      const t = ui.table(U.$('#lt', host), [
        { k: 'n', label: 'School', sort: r => HS.sname(r.id), first: 'asc', render: r => ui.schoolLink(r.id) },
        { k: 'ab', label: 'State', render: r => r.ab },
        { k: 'w', label: 'Titles', r: 1, render: r => `<b class="num">${r.w}</b>` },
        { k: 'f', label: 'Finals', r: 1, render: r => `<span class="num">${r.f}</span>` },
        { k: 'run', label: 'Longest title run', r: 1, sort: r => r.run.n, render: r => r.run.n > 1 ? `<span class="num">${r.run.n} straight (${r.run.from}–${r.run.to})</span>` : '' },
        { k: 'last', label: 'Latest title', r: 1, sort: r => r.ys[r.ys.length - 1] || 0, render: r => `<span class="num">${r.ys[r.ys.length - 1] || '—'}</span>` }
      ], rows, { sortKey: 'w', pageSize: 25, caption: 'Championship leaders' });
      U.$$('#ls input', host).forEach(r => r.onchange = () => { t.rows = rows.filter(x => !r.value || x.ab === r.value); });
    }
  };
  const maxRun = ys => { const s = [...new Set(ys)].sort((a, b) => a - b); let best = { n: s.length ? 1 : 0, from: s[0], to: s[0] }, cur = { n: 1, from: s[0] }; for (let i = 1; i < s.length; i++) { if (s[i] === s[i - 1] + 1) cur.n++; else cur = { n: 1, from: s[i] }; if (cur.n > best.n) best = { n: cur.n, from: cur.from, to: s[i] }; } return best; };

  /* ================= Bracket ================= */
  HS.pages.bracket = async (main, q) => {
    const all = HS.db.brackets;
    let b = HS.bracket((q.st || '').toUpperCase(), q.y, q.c) || all.filter(x => x.full && x.feats.length).sort((x, z) => z.y - x.y)[0] || all[0];
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Championships', 'championships.html'], ['Bracket']], title: 'Playoff brackets', deck: 'Follow a state playoff from the first round to the final. Formats changed over the years, from two-team finals to 32-team brackets.' }) + `<div class="wrap sec tight"><form class="filters" id="bf"></form><div id="bk"></div></div>`;
    const f = U.$('#bf');
    const fill = () => { const sts = [...new Set(all.map(x => x.st))]; const ys = [...new Set(all.filter(x => x.st === b.st).map(x => x.y))].sort((a, z) => z - a); const cs = all.filter(x => x.st === b.st && x.y === b.y).map(x => x.cls).sort((a, z) => HS.clsOrd(a) - HS.clsOrd(z));
      f.innerHTML = sel('st', sts.map(s => [s, HS.stateOf(s).name]), b.st, 'State') + sel('y', ys.map(y => [y, y]), b.y, 'Season') + sel('c', cs.map(c => [c, c]), b.cls, 'Classification') + `<span class="small muted">${all.filter(x => x.st === b.st).length} brackets in this concept</span>`; };
    f.onchange = e => { const v = { st: f.st.value, y: +f.y.value, c: f.c.value }; let nb = HS.bracket(v.st, v.y, v.c); if (!nb) nb = all.filter(x => x.st === v.st && x.y === v.y)[0] || all.filter(x => x.st === v.st).sort((x, z) => z.y - x.y)[0]; b = nb; fill(); draw(); };
    fill(); draw();
    function draw() {
      U.setqp({ st: b.st, y: b.y, c: b.cls }); document.title = `${b.y} ${b.st} ${b.cls} bracket | High School Football Historians Association`;
      const S = HS.stateOf(b.st); const RS = { 2: ['F'], 4: ['SF', 'F'], 8: ['QF', 'SF', 'F'], 16: ['R16', 'QF', 'SF', 'F'], 32: ['R32', 'R16', 'QF', 'SF', 'F'] }[b.size];
      const rname = (k, i) => i === 0 && b.size > 4 ? 'First round' : i === 1 && k === 'R16' ? 'Second round' : HS.ROUNDS[k];
      const fin = b.rounds[b.rounds.length - 1][0] && HS.game(b.rounds[b.rounds.length - 1][0]);
      const champ = HS.db.champs.find(c => c.st === b.st && c.y === b.y && c.cls === b.cls);
      const box = (id, ri) => { const g = id && HS.game(id); if (!g) return `<div class="brk-empty">Game not yet documented</div>`; const tm = (sid) => { const r = HS.resFor(g, sid); const ft = (b.feats || []).includes(sid) || sid === b.ch; return `<span class="t ${r === 'W' ? 'w' : r === 'L' ? 'l' : ''} ${ft ? 'ft' : ''}"><span class="sd">${HS.ha(g, sid) === 'H' ? 'H' : ''}</span><span class="n">${esc(HS.sname(sid, g.an || 'Unknown'))}</span><span class="s num">${HS.ptsFor(g, sid) != null ? HS.ptsFor(g, sid) : '–'}</span></span>`; };
        return `<a class="brk-g ${g.rd === 'F' ? 'final' : ''}" href="${HS.gameHref(g)}" aria-label="${esc(rname(RS[ri], ri))}: ${esc(HS.sname(g.h))} ${g.hs != null ? g.hs : ''}, ${esc(HS.sname(g.a, g.an))} ${g.as != null ? g.as : ''}">${tm(g.h)}${g.a ? tm(g.a) : `<span class="t tbd"><span class="sd"></span><span class="n">${esc(g.an || 'Opponent unknown')}</span><span class="s">–</span></span>`}<span class="gm">${g.vf === 'v' ? '✓ Verified' : 'Demo'}${g.d ? ' · ' + U.date(g.d, 'md') : ''}${g.ot ? ' · OT' : ''}${g.stt === 'X' ? ' · Disputed' : ''}</span></a>`; };
      const champBox = `<div class="brk-champ"><span class="kicker">${b.y} ${esc(S.assoc)} ${esc(b.cls)} champion${champ && champ.co && champ.co.length ? 's' : ''}</span><b>${esc(champ ? champ.chn : HS.sname(b.ch))}${champ && champ.co && champ.co.length ? ' and ' + champ.con.map(esc).join(', ') : ''}</b>${champ && champ.sc ? `<span class="small">${esc(champ.sc)} over ${esc(champ.run || '')}</span>` : ''}<br><span class="small">${ui.tag('v')} ${ui.srcLink(b.src)}</span></div>`;
      U.$('#bk').innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 class="h2" style="margin:0">${b.y} ${esc(S.name)} ${esc(b.cls)}</h2><div class="row">${ui.shareBtn(`${b.y} ${S.name} ${b.cls} bracket`)}${ui.printBtn()}</div></div>
        <p class="small">${b.size}-team bracket. ${b.known ? 'Champion, runner-up and final score are from the official list.' : 'Only the champion is on the official list for this season.'} Other games are demonstration data. ${b.full ? '' : 'Empty slots are games the archive hasn’t documented yet.'} ${(b.feats || []).length ? `Highlighted: ${b.feats.map(x => esc(HS.sname(x))).join(', ')}.` : ''}</p>
        <div class="brk" role="region" aria-label="Bracket" tabindex="0">${b.rounds.map((r, ri) => `<div class="brk-r"><h3>${esc(rname(RS[ri], ri))}</h3>${r.map(id => box(id, ri)).join('')}</div>`).join('')}<div class="brk-r"><h3>Champion</h3>${champBox}</div></div>
        <div class="brk-rounds-m"><div class="tabs" role="tablist" aria-label="Rounds">${b.rounds.map((r, ri) => `<button type="button" role="tab" aria-selected="${ri === b.rounds.length - 1}" data-r="${ri}">${esc(rname(RS[ri], ri))}</button>`).join('')}</div><div id="bm"></div>${champBox}</div>
        ${fin ? `<div class="row" style="margin-top:16px"><a class="btn btn-sm" href="${HS.gameHref(fin)}">Open the final</a>${b.ch ? `<a class="btn btn-sm btn-ghost" href="${HS.seasonHref(b.ch, b.y)}">${esc(HS.sname(b.ch))}’s ${b.y} season</a>` : ''}</div>` : ''}`;
      ui.bindAll(U.$('#bk'));
      const showR = ri => { U.$$('.brk-rounds-m [role=tab]').forEach(t => t.setAttribute('aria-selected', +t.dataset.r === ri)); U.$('#bm').innerHTML = b.rounds[ri].map(id => box(id, ri)).join(''); };
      U.$$('.brk-rounds-m [role=tab]').forEach(t => t.onclick = () => showR(+t.dataset.r)); showR(b.rounds.length - 1);
    }
  };

  /* ================= Record Book ================= */
  HS.pages.records = async (main, q) => {
    const D = HS.db; let st = (q.st || '').toUpperCase(); if (st && !HS.stateOf(st)) st = '';
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Record Book']], title: 'Record book', deck: 'State-by-state leaders as the HSFHA homepage lists them, plus records computed from this concept’s featured programs (marked Demo).' }) +
      `<nav class="subnav" aria-label="Record categories"><div class="wrap" id="tabbar"></div></nav><div class="wrap sec tight"><form class="filters" id="rf">${sel('st', [['', 'All states'], ...D.states.map(s => [s.ab, s.name])], st, 'State')}</form><div id="panel" role="tabpanel" tabindex="-1"></div></div>`;
    const cats = [['programs', 'Programs'], ['coaches', 'Coaches'], ['streaks', 'Streaks'], ['titles', 'State titles'], ['scoring', 'Scoring'], ['undefeated', 'Unbeaten seasons']];
    let cur = q.tab || q.cat || 'programs';
    const states = () => D.states.filter(s => !st || s.ab === st);
    const vsrc = `${ui.tag('v')} As listed on the <a href="https://hsfha.org/" target="_blank" rel="noopener">HSFHA homepage</a> state pages, Dec. 28, 2026.`;
    const feats = () => HS.featured().filter(s => !st || s.st === st);
    const go = ui.tabPanel(main, cats, cur, (k, host) => { cur = k; render(k, host); });
    U.$('#rf').onchange = () => { st = U.$('#rf').st.value; U.setqp({ st: st || null }); render(cur, U.$('#panel')); };
    function render(k, host) {
      host.innerHTML = '';
      if (k === 'programs') { host.innerHTML = `<h2 class="h3">Winningest program in each state</h2><div id="a"></div><p class="small muted">${vsrc}</p>`; ui.table(U.$('#a', host), [{ k: 'n', label: 'State', sort: 'name', first: 'asc', render: s => `<a href="state.html?s=${s.ab}">${esc(s.name)}</a>` }, { k: 'p', label: 'Program', nosort: true, render: s => ui.schoolLink(s.mostWinsId) }, { k: 'w', label: 'Wins', r: 1, sort: s => s.mostWins[1], render: s => `<b class="num">${s.mostWins[1]}</b>` }, { k: 'r', label: 'Record', r: 1, sort: s => s.mostWins[1], render: s => `<span class="num">${s.mostWins[1]}–${s.mostWins[2]}–${s.mostWins[3]}</span>` }], states(), { sortKey: 'w', caption: 'Winningest programs' }); }
      if (k === 'coaches') { host.innerHTML = `<h2 class="h3">Winningest coaches</h2><div id="a"></div><p class="small muted">${vsrc}</p>`; ui.table(U.$('#a', host), [{ k: 'n', label: 'State', sort: 'name', first: 'asc', render: s => esc(s.name) }, { k: 'c', label: 'All time', sort: s => s.coachAll[1], render: s => `${esc(s.coachAll[0])} <b class="num">${s.coachAll[1]}</b>` }, { k: 'a', label: 'Active', sort: s => s.coachActive[1], render: s => `${esc(s.coachActive[0])} <b class="num">${s.coachActive[1]}</b>` }], states(), { sortKey: 'c', caption: 'Winningest coaches' }); }
      if (k === 'streaks') { host.innerHTML = `<div class="cols-2"><div><h2 class="h3">Longest active win streaks</h2><div id="a"></div><p class="small muted">${vsrc}</p></div><div><h2 class="h3">Longest win streaks, featured programs ${ui.tag('d')}</h2><div id="b"></div><p class="small muted">Computed from sample games.</p></div></div>`;
        ui.table(U.$('#a', host), [{ k: 'n', label: 'State', render: s => esc(s.name) }, { k: 's', label: 'School', nosort: true, render: s => ui.schoolLink(s.streakId) }, { k: 'g', label: 'Games', r: 1, sort: s => s.streak[1], render: s => `<b class="num">${s.streak[1]}</b>` }, { k: 'y', label: 'Through', r: 1, render: s => `<span class="num">${s.streak[2]}</span>` }], states(), { sortKey: 'g', caption: 'Active streaks' });
        ui.table(U.$('#b', host), [{ k: 's', label: 'School', nosort: true, render: r => ui.schoolLink(r.s.id) }, { k: 'n', label: 'Games', r: 1, render: r => `<b class="num">${r.n}</b>` }, { k: 'y', label: 'Seasons', r: 1, nosort: true, render: r => `<span class="num">${r.from}–${r.to}</span>` }], feats().map(s => Object.assign({ s }, HS.longestStreak(s.id))), { sortKey: 'n', caption: 'Longest streaks' }); }
      if (k === 'titles') { const by = new Map(); HS.db.champs.filter(c => !st || c.st === st).forEach(c => [c.ch, ...(c.co || [])].filter(Boolean).forEach(id => by.set(id, (by.get(id) || 0) + 1))); const rows = [...by].map(([id, n]) => ({ id, n, st: (HS.school(id) || {}).st })).filter(r => DEEP.includes(r.st));
        host.innerHTML = `<h2 class="h3">Most state titles</h2><p class="small">Alabama and Georgia, from the official lists, mythical selections included. Other states come from the HSFHA database in production.</p><div id="a"></div><p class="small muted">${ui.tag('v')} AHSAA and GHSA past champions lists.</p>`;
        ui.table(U.$('#a', host), [{ k: 's', label: 'School', nosort: true, render: r => ui.schoolLink(r.id) }, { k: 'st', label: 'State', render: r => r.st }, { k: 'n', label: 'Titles', r: 1, render: r => `<b class="num">${r.n}</b>` }, { k: 'tr', label: '', nosort: true, render: r => `<a class="small" href="championships.html?tab=trophy&school=${r.id}">Trophy room</a>` }], rows, { sortKey: 'n', pageSize: 25, caption: 'Most titles' }); }
      if (k === 'scoring') { const gs = feats().flatMap(s => HS.gamesOf(s.id)).filter((g, i, a) => a.indexOf(g) === i && g.hs != null && g.as != null && !g.sus && g.stt !== 'FF' && g.stt !== 'X');
        const top = gs.slice().sort((a, b) => (b.hs + b.as) - (a.hs + a.as)).slice(0, 15);
        host.innerHTML = `<h2 class="h3">Highest-scoring games, featured programs ${ui.tag('d')}</h2><p class="small muted">Sample data. Flagged scores, forfeits and disputed games are left out.</p><div id="a"></div>`;
        ui.table(U.$('#a', host), [{ k: 'y', label: 'Date', render: g => `<a href="${HS.gameHref(g)}">${g.d ? U.date(g.d, 'short') : g.y}</a>` }, { k: 'm', label: 'Game', nosort: true, render: g => `${esc(HS.sname(g.a, g.an))} at ${esc(HS.sname(g.h))}` }, { k: 's', label: 'Score', r: 1, nosort: true, render: g => `<span class="num">${g.as}–${g.hs}</span>` }, { k: 't', label: 'Total', r: 1, sort: g => g.hs + g.as, render: g => `<b class="num">${g.hs + g.as}</b>` }], top, { sortKey: 't', caption: 'Highest-scoring games' }); }
      if (k === 'undefeated') { const rows = feats().flatMap(s => HS.seasons(s.id).filter(x => x.undefeated).map(x => Object.assign({ s }, x)));
        host.innerHTML = `<h2 class="h3">Unbeaten seasons, featured programs ${ui.tag('d')}</h2><p class="small muted">No losses and at least five games with known results. Auburn’s unbeaten regular seasons in this sample were set to match the AHSAA team records; other programs are illustrative.</p><div id="a"></div>`;
        ui.table(U.$('#a', host), [{ k: 'y', label: 'Season', render: x => `<a class="num" href="${HS.seasonHref(x.s.id, x.y)}">${x.y}</a>` }, { k: 's', label: 'School', sort: x => x.s.n, render: x => ui.schoolLink(x.s.id) }, { k: 'r', label: 'Record', r: 1, sort: 'w', render: x => `<span class="num">${HS.recText(x)}</span>` }, { k: 'f', label: 'Finish', nosort: true, render: x => esc(x.finish || '') }], rows, { sortKey: 'y', pageSize: 25, caption: 'Unbeaten seasons' }); }
    }
  };
})();

;
/* js/pages/coaches.js */
/* HSFHA concept: Coaching directory, coaching movement map, missing-coach finder, and coach profiles.
   Coach stints are cited; season records are computed from the archive's games for the seasons on record. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const pt = id => { const s = id && HS.school(id); return s && s.ux != null ? { x: s.ux, y: s.uy, n: s.n } : null; };
  // every coaching change implied by consecutive stints
  HS.coachMoves = () => { const out = []; HS.coaches().forEach(c => { const st = (c.stints || []).slice().sort((a, b) => a.from - b.from); for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i]; out.push({ c, from: a, to: b, y: b.from, cross: a.st !== b.st }); } }); return out.sort((a, b) => a.y - b.y); };
  const stName = x => x.s && HS.school(x.s) ? HS.school(x.s).n : (x.sn || 'Unknown school');

  HS.pages.coaches = async (main, q) => {
    const D = HS.db;
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Coaches']], title: 'Coaching history', deck: `The archive tracks ${esc(D.totals.coachesText)} head coaches, with gaps. Follow a coach’s career, watch the carousel move each winter, or help find the coaches nobody has documented yet.`, right: D.coachFeature ? `<div class="panel dk" style="max-width:380px"><p class="small" style="margin:0">“${esc(D.coachFeature.example)}”</p><p class="small muted" style="margin:6px 0 0">${ui.tag('v')} HSFHA homepage, on its new season coaches pages. <a href="coaches.html?tab=moves&y=1966&st=GA">See it mapped</a></p></div>` : '' }) + `
      <nav class="subnav" aria-label="Coaching views"><div class="wrap" id="tabbar"></div></nav><div class="wrap sec tight"><div id="panel" role="tabpanel" tabindex="-1"></div></div>`;
    ui.tabPanel(main, [['directory', 'Directory'], ['moves', 'Coaching moves'], ['missing', 'Missing coaches']], q.tab || q.view || 'directory', (k, host) => ({ directory, moves, missing })[k](host));

    function directory(host) {
      const all = HS.coaches(); const sts = [...new Set(all.flatMap(c => c.stints.map(s => s.st)))].sort();
      host.innerHTML = `<form class="filters" id="cf" role="search"><label class="fld"><span>Coach or school</span><input class="inp" name="t" type="search" placeholder="Type to filter" value="${esc(q.q || '')}"></label><label class="fld"><span>State</span><select class="inp" name="st"><option value="">All states</option>${sts.map(s => `<option value="${s}" ${q.st === s ? 'selected' : ''}>${esc(HS.stateOf(s).name)}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" name="act"> Active in 2026</label></form><div id="ct"></div>
        <p class="small muted" style="margin-top:10px">This concept profiles ${all.length} coaches tied to its featured programs. The production directory searches every coach in the HSFHA database.</p>`;
      const t = ui.table(U.$('#ct', host), [
        { k: 'n', label: 'Coach', sort: c => c.n.split(' ').pop(), first: 'asc', render: c => `<a href="coach.html?id=${c.id}"><b>${esc(c.n)}</b></a>` },
        { k: 'st', label: 'Head coaching stops', sort: c => c.stints[0].from, first: 'asc', render: c => c.stints.map(x => `${x.s && HS.school(x.s) ? ui.schoolLink(x.s, null, { mono: false }) : esc(x.sn || '')} <span class="num small muted">${x.from}–${x.to || 'present'}</span>`).join('<br>') },
        { k: 'rec', label: 'Record in archive', r: 1, sort: c => HS.coachRec(c.id).w, render: c => { const r = HS.coachRec(c.id); return r.gp ? `<span class="num">${HS.recText(r)}</span>` : '<span class="muted small">no seasons loaded</span>'; } },
        { k: 'ti', label: 'Titles', r: 1, sort: c => HS.coachRec(c.id).titles, render: c => `<span class="num">${HS.coachRec(c.id).titles || ''}</span>` },
        { k: 'v', label: 'Source', nosort: true, render: c => ui.vtag(c, (c.stints[0].src || {}).t) }
      ], all, { sortKey: 'st', sortDir: 'desc', pageSize: 25, caption: 'Coaches', rowHref: c => 'coach.html?id=' + c.id });
      const f = U.$('#cf', host); const run = () => { const tx = U.norm(f.t.value); t.rows = all.filter(c => (!tx || U.norm(c.n + ' ' + c.stints.map(stName).join(' ')).includes(tx)) && (!f.st.value || c.stints.some(x => x.st === f.st.value)) && (!f.act.checked || c.stints.some(x => !x.to))); };
      f.oninput = U.debounce(run, 120); f.onsubmit = e => { e.preventDefault(); run(); }; if (q.q || q.st) run();
    }

    function moves(host) {
      const all = HS.coachMoves(); const yrs = [...new Set(all.map(m => m.y))].sort((a, b) => a - b);
      const school = q.school && HS.school(q.school);
      let y = +(q.y || 1966), st = q.st || '';
      host.innerHTML = `<div class="sh"><div><p class="kicker">The coaching carousel</p><h2 class="h2" id="mv-h"></h2></div><p class="deck">Each arc is a head coach changing jobs, from the old school to the new one. Arrows into a featured program are navy; moves across state lines are red. Every move cites a source.</p></div>
        <form class="filters" id="mvf"><label class="fld"><span>Season</span><select class="inp" name="y">${yrs.map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="fld"><span>State</span><select class="inp" name="st"><option value="">All states</option>${['AL', 'GA'].map(s => `<option value="${s}" ${st === s ? 'selected' : ''}>${esc(HS.stateOf(s).name)}</option>`).join('')}</select></label><label class="fld"><span>School</span><select class="inp" name="school"><option value="">Any school</option>${HS.featured().map(s => `<option value="${s.id}" ${school && school.id === s.id ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</select></label><a class="btn btn-sm btn-ghost" href="coaches.html?tab=moves&y=1966&st=GA">Thomasville, 1966</a></form>
        <div class="cols-split"><div id="mvm"><div class="skel" style="height:380px"></div></div><div id="mvl" aria-live="polite"></div></div>`;
      const f = U.$('#mvf', host);
      const draw = () => {
        const sc = f.school.value; y = +f.y.value; st = f.st.value; U.setqp({ y: sc ? null : y, st: st || null, school: sc || null });
        f.y.disabled = !!sc;
        const list = all.filter(m => sc ? (m.from.s === sc || m.to.s === sc) : m.y === y && (!st || m.from.st === st || m.to.st === st));
        U.$('#mv-h', host).textContent = sc ? `Coaches in and out of ${HS.sname(sc)}` : `Head coaching moves, ${y}${st ? ' · ' + HS.stateOf(st).name : ''}`;
        const mv = list.map(m => ({ from: pt(m.from.s) || null, to: pt(m.to.s) || null, kind: m.cross ? 'cross' : (HS.school(m.to.s) || {}).ft ? 'in' : 'out', label: `${esc(m.c.n)}: ${esc(stName(m.from))} → ${esc(stName(m.to))} (${m.y})`, href: 'coach.html?id=' + m.c.id }));
        const drawable = mv.filter(m => m.from && m.to);
        if (drawable.length) HS.map.moves(U.$('#mvm', host), drawable, { label: U.$('#mv-h', host).textContent }); else U.$('#mvm', host).innerHTML = `<div class="empty"><h3>No moves to map</h3><p>No documented coaching changes match. Try another season, or <a href="coaches.html?tab=moves&y=1966&st=GA">see Thomasville in 1966</a>.</p></div>`;
        U.$('#mvl', host).innerHTML = list.length ? `<ol class="rec-list">${list.map(m => `<li><a href="coach.html?id=${m.c.id}"><b>${esc(m.c.n)}</b></a> ${m.cross ? ui.tag('n', 'Crossed state lines') : ''}<br><span class="small">Left ${esc(stName(m.from))} (${m.from.from}–${m.from.to || ''}) for ${esc(stName(m.to))} in ${m.y}.</span><br><span class="src small">${ui.tag('v')} ${ui.srcLink(m.to.src || m.from.src)}</span></li>`).join('')}</ol>` : '<p class="small muted">No documented moves for this selection.</p>';
      };
      f.onchange = draw; draw();
    }

    function missing(host) {
      const ab = q.st && ['AL', 'GA'].includes(q.st) ? q.st : 'GA';
      host.innerHTML = `<div class="sh"><div><p class="kicker">Missing coaches</p><h2 class="h2">Seasons with no head coach on record</h2></div><p class="deck">Every gap is a research assignment waiting for a volunteer with a newspaper archive or an old yearbook.</p></div>
        <div class="cols-split"><div><div class="seg" role="radiogroup" aria-label="State" id="ms">${['AL', 'GA'].map(s => `<label><input type="radio" name="ms" value="${s}" ${s === ab ? 'checked' : ''}><span>${esc(HS.stateOf(s).name)}</span></label>`).join('')}</div><div id="mt" style="margin-top:14px"></div></div>
        <aside class="stack"><div class="panel"><h3 class="h3">Across the archive ${ui.tag('v')}</h3><ul class="facts-list"><li>${esc((HS.db.coachGaps || {}).text || '')}</li></ul><p class="small muted">From the HSFHA homepage.</p></div><div class="panel dk"><h3 class="h3">Find a coach</h3><p class="small">Claim a gap in the portal, add the name with a source, and an editor approves it.</p><a class="btn btn-gold btn-sm" href="portal.html#missing">Open research assignments</a></div></aside></div>`;
      const draw = ab => { U.setqp({ st: ab }); const gaps = HS.missingCoaches(ab); const by = new Map(); gaps.forEach(g => { let a = by.get(g.school); if (!a) by.set(g.school, a = []); a.push(g.y); });
        const rows = [...by].map(([s, ys]) => ({ s, ys, ranges: ranges(ys) }));
        ui.table(U.$('#mt', host), [
          { k: 's', label: 'School', sort: r => HS.sname(r.s), first: 'asc', render: r => ui.schoolLink(r.s) },
          { k: 'n', label: 'Seasons missing', r: 1, sort: r => r.ys.length, render: r => `<b class="num">${r.ys.length}</b>` },
          { k: 'r', label: 'Gaps', nosort: true, render: r => `<span class="num small">${r.ranges.slice(0, 6).join(', ')}${r.ranges.length > 6 ? '…' : ''}</span>` },
          { k: 'a', label: '', nosort: true, render: r => `<a class="btn btn-xs btn-ghost" href="portal.html#missing">Help find</a>` }
        ], rows, { sortKey: 'n', caption: 'Missing coaches by school', empty: { title: 'No gaps', text: 'Every featured season has a head coach on record.' } }); };
      U.$$('#ms input', host).forEach(r => r.onchange = () => draw(r.value)); draw(ab);
    }
  };
  const ranges = ys => { const s = ys.slice().sort((a, b) => a - b), out = []; let a = s[0], b = s[0]; for (let i = 1; i <= s.length; i++) { if (s[i] === b + 1) b = s[i]; else { out.push(a === b ? String(a) : a + '–' + b); a = b = s[i]; } } return out; };
  HS.yearRanges = ranges;

  /* ================= coach profile ================= */
  HS.pages.coach = async (main, q) => {
    const c = HS.coach(q.id);
    if (!c) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>Coach not found</h3><p><a href="coaches.html">Browse the coaching directory</a>.</p></div></div>`; return; }
    document.title = `${c.n} | High School Football Historians Association`;
    const ss = HS.coachSeasons(c.id), r = HS.coachRec(c.id); const st = c.stints.slice().sort((a, b) => a.from - b.from);
    const ini = c.n.split(' ').map(w => w[0]).join('').slice(0, 2);
    const moves = []; for (let i = 1; i < st.length; i++) moves.push({ from: pt(st[i - 1].s), to: pt(st[i].s), kind: st[i - 1].st !== st[i].st ? 'cross' : 'in', label: `${stName(st[i - 1])} → ${stName(st[i])} (${st[i].from})` });
    main.innerHTML = `<section class="coach-hero"><div class="wrap">
        <ol class="crumbs"><li><a href="index.html">Home</a></li><li><a href="coaches.html">Coaches</a></li><li>${esc(c.n)}</li></ol>
        <div class="coach-ph" role="img" aria-label="No photograph on file"><div><b>${esc(ini)}</b>No photo on file</div></div>
        <div><p class="kicker">Head coach</p><h1 class="h1">${esc(c.n)}</h1><p class="lede on-dark" style="margin:6px 0 12px">${st.map(x => `${esc(stName(x))} ${x.from}–${x.to || 'present'}`).join(' · ')}</p><div class="row">${ui.vtag(c, (st[0].src || {}).t)}${ui.shareBtn(c.n)}${ui.citeBtn(c.n + ', head coach')}${ui.suggestBtn({ what: c.n + ' (coach profile)', field: 'other' })}</div></div>
      </div></section>
      <div class="wrap sec tight"><div class="statrow" style="margin-bottom:24px"><div><b class="num">${r.seasons}</b><span>Seasons in this archive</span></div><div><b class="num">${r.gp ? HS.recText(r) : '—'}</b><span>Record ${r.gp ? ui.tag('d') : ''}</span></div><div><b class="num">${U.pct(r.pct)}</b><span>Winning percentage</span></div><div><b class="num">${r.titles}</b><span>State titles</span></div><div><b class="num">${r.playoffs}</b><span>Playoff seasons</span></div></div>
        <div class="cols-split"><div class="stack">
          <div><h2 class="h3">Career stops ${ui.tag('v')}</h2><div id="stn"></div></div>
          ${ss.length ? `<div><h2 class="h3">Season by season</h2><div id="cc"></div><div id="css" style="margin-top:14px"></div></div>` : `<div class="empty"><h3>No seasons loaded</h3><p>${esc(c.n)}’s stints are cited, but the matching seasons aren’t in this concept’s archive.</p></div>`}
        </div><aside class="stack">${moves.filter(m => m.from && m.to).length ? `<div class="panel"><h3 class="h3">Career map</h3><div id="cm"></div></div>` : ''}
          <div class="panel flat"><h3 class="h3">About these numbers</h3><p class="small">Stops and years come from the cited sources. Records add up the games in this concept’s archive for the seasons a coach is on record, so they are illustrative until the production database is connected.</p></div></aside></div></div>`;
    ui.bindAll(main);
    ui.table(U.$('#stn'), [
      { k: 's', label: 'School', nosort: true, render: x => x.s && HS.school(x.s) ? ui.schoolLink(x.s) : esc(x.sn || '') },
      { k: 'y', label: 'Years', nosort: true, render: x => `<span class="num">${x.from}–${x.to || 'present'}</span>` },
      { k: 'n', label: 'Notes and source', nosort: true, render: x => `${x.note ? esc(x.note) + '<br>' : ''}<span class="src small">${ui.srcLink(x.src)}</span>` }
    ], st, { caption: 'Career stops' });
    if (ss.length) {
      ui.table(U.$('#css'), [
        { k: 'y', label: 'Season', render: x => `<a class="num" href="${HS.seasonHref(x.school, x.y)}">${x.y}</a>` },
        { k: 's', label: 'School', nosort: true, render: x => esc(HS.sname(x.school)) },
        { k: 'r', label: 'Record', r: 1, sort: 'pct', render: x => `<span class="num">${HS.recText(x)}</span>` },
        { k: 'f', label: 'Finish', nosort: true, render: x => esc(x.finish || '') }
      ], ss, { sortKey: 'y', caption: 'Seasons', pageSize: 20 });
      HS.chart.line(U.$('#cc'), [{ label: 'Winning percentage', color: 'var(--navy)', pts: ss.map(x => ({ x: x.y, y: x.pct, big: x.champ, tip: `${x.y} ${esc(HS.sname(x.school))}: ${HS.recText(x)}`, href: HS.seasonHref(x.school, x.y) })) }], { yMin: 0, yMax: 1, yFmt: v => U.pct(v), ref: .5, h: 220, label: `${c.n} winning percentage by season`, caption: 'Gold points are state championship seasons.' });
    }
    const cm = U.$('#cm'); if (cm) HS.map.moves(cm, moves.filter(m => m.from && m.to), { label: `${c.n} career map` });
  };
})();

;
/* js/pages/game.js */
/* HSFHA concept: Game page. A broadcast-style scoreboard that never shows an unknown score as zero, plus status,
   sources, conflicting accounts, the change history and links to both teams' seasons and the series. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const STATUS_HELP = {
    'Cancelled': 'Scheduled but not played. Cancelled games do not count in either team’s record.',
    'Forfeit': 'Awarded by forfeit. The on-field score is kept where known, but the result follows the ruling.',
    'Disputed': 'Sources disagree on this game. Each account is listed with its source until an editor resolves it.',
    'Incomplete': 'The game was not finished. The archive keeps the score at the stoppage.',
    'Tie': 'Ended level. Ties count as half a win in winning percentage.',
    'Neutral site': 'Played at neither school’s home field.',
    'Score unknown': 'The result is on record but the score is not. It is not counted as 0–0.',
    'Result unknown': 'The game is on record but no one has documented who won.',
    'Opponent unknown': 'The archive knows a game was played but not against whom.',
    'Site unknown': 'No source names where the game was played.',
    'Date unconfirmed': 'The date is an estimate, usually the Friday of that week.',
    'Flagged score': 'The score looks wrong (for example a transcription error) and is waiting for review.',
    'Possible duplicate': 'This entry may repeat another game. An editor will merge or remove it.'
  };

  HS.pages.game = async (main, q) => {
    const g = HS.game(q.id);
    if (!g) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>Game not found</h3><p>${HS.state.gameDel[q.id] ? 'This game was removed by an editor (for example as a duplicate). <a href="admin.html#activity">See the activity log</a>.' : 'No game matches that link.'} <a href="scoreboard.html">Browse the historical scoreboard</a>.</p></div></div>`; return; }
    const H = HS.school(g.h), A = g.a ? HS.school(g.a) : null;
    const nH = HS.nameIn(H, g.y), nA = A ? HS.nameIn(A, g.y) : (g.an || 'Opponent unknown');
    document.title = `${nA} at ${nH}, ${g.d ? U.date(g.d, 'short') : g.y} | High School Football Historians Association`;
    const known = g.hs != null && g.as != null; const rH = HS.resFor(g, g.h), rA = A ? HS.resFor(g, g.a) : null;
    const tags = HS.status(g); const tn = tags.map(t => t[1]);
    const mid = g.stt === 'C' ? 'Cancelled' : g.stt === 'FF' ? 'Forfeit' : g.stt === 'X' ? 'Disputed' : g.stt === 'I' ? 'Incomplete' : !known && !g.res ? 'Result unknown' : !known ? 'Score unknown' : 'Final' + (g.ot ? ' · OT' : '');
    const st = HS.stateOf(g.st || (H && H.st)); const b = HS.bracketOf(g);
    const venue = HS.stadiumOf(g); const recAt = (id) => { if (!id) return ''; const prior = HS.seasonGames(id, g.y).filter(x => (x.d || '') < (g.d || '')); const r = HS.rec(prior, id); return r.gp ? `${HS.recText(r)} entering` : 'season opener'; };
    const team = (s, id, nm, side, res, pts) => {
      const tc = ui.teamColors(s); const win = res === 'W' ? 'win' : res === 'L' ? 'lose' : '';
      const score = g.stt === 'C' ? `<span class="unk-score">—<small>Not played</small></span>` : pts != null ? `<span class="pts">${ui.digits(String(pts))}</span>` : `<span class="unk-score">${res ? res : '?'}<small>${res ? 'Score unknown' : 'Not documented'}</small></span>`;
      const nmHTML = `<span class="nm">${s ? `<a href="school.html?id=${s.id}">${esc(nm)}</a>` : esc(nm)}<small>${side === 'h' ? (g.site === 'N' ? 'Designated home' : 'Home') : (g.site === 'N' ? 'Neutral site' : 'Visitor')}${s && s.m ? ' · ' + esc(s.m) : ''}${id ? ' · <span class="rec-at">' + recAt(id) + '</span>' : ''}</small></span>`;
      return `<div class="gsb-team ${side} ${win}" style="--t${side === 'h' ? 'a' : 'b'}:${tc.c}">${side === 'h' ? (s ? ui.mono(s, 58) : ui.mono(null, 58)) + nmHTML + score : score + nmHTML + (s ? ui.mono(s, 58) : ui.mono(null, 58))}</div>`;
    };
    const meetings = A ? HS.meetings(g.h, g.a).filter(x => x.stt !== 'C') : []; const mi = meetings.findIndex(x => x.id === g.id);
    const after = A && mi >= 0 ? HS.rec(meetings.slice(0, mi + 1), g.h) : null;
    const hist = HS.state.audit.filter(a => a.type === 'game' && a.ref === g.id);
    const cites = (g.src || []).filter(Boolean);
    const seasonNav = (id) => { if (!id) return ''; const gs = HS.seasonGames(id, g.y); const i = gs.findIndex(x => x.id === g.id); const p = gs[i - 1], n = gs[i + 1]; const nm = HS.sname(id); return `<div class="nextprev">${p ? `<a href="${HS.gameHref(p)}"><span>${esc(nm)}: previous game</span>${esc(HS.oppName(p, id))}, ${HS.scoreText(p, id)}</a>` : `<a href="${HS.seasonHref(id, g.y)}"><span>${esc(nm)}</span>First game of ${g.y}</a>`}${n ? `<a href="${HS.gameHref(n)}"><span>${esc(nm)}: next game</span>${esc(HS.oppName(n, id))}, ${HS.scoreText(n, id)}</a>` : `<a href="${HS.seasonHref(id, g.y)}"><span>${esc(nm)}</span>Last game of ${g.y}</a>`}</div>`; };
    main.innerHTML = `
      <section class="gsb" aria-label="Scoreboard"><div class="wrap">
        <h1 class="sr">${esc(nA)} at ${esc(nH)}, ${g.d ? esc(U.date(g.d)) : g.y}${known ? `: ${g.as}–${g.hs}` : ''}</h1>
        <ol class="crumbs"><li><a href="index.html">Home</a></li>${st ? `<li><a href="state.html?s=${st.ab}">${esc(st.name)}</a></li>` : ''}<li><a href="${HS.seasonHref(g.h, g.y)}">${g.y} ${esc(H ? H.n : '')}</a></li><li>Game</li></ol>
        <div class="gsb-top"><span>${g.d ? esc(U.date(g.d)) : g.y}${g.du ? ' (estimated)' : ''}</span><span>${g.rd ? `${esc(HS.roundName(g))}${b ? ` · <a href="bracket.html?st=${b.st}&y=${b.y}&c=${encodeURIComponent(b.cls)}">${esc(st ? st.assoc : '')} ${esc(b.cls)} bracket</a>` : g.cls ? ' · ' + esc(g.cls) : ''}` : 'Regular season'}</span><span>${venue ? (venue.id ? `<a href="venues.html?id=${venue.id}">${esc(venue.n)}</a>` : esc(venue.n)) + (venue.inferred ? ' (home field that year)' : '') : g.site === '?' ? 'Site unknown' : 'Venue not documented'}${g.site === 'N' ? ' · Neutral site' : ''}</span></div>
        <div class="gsb-main">${team(H, g.h, nH, 'h', rH, g.hs)}<div class="gsb-mid"><span>${esc(mid)}</span><b>${g.stt === 'C' ? '' : known ? (g.hs === g.as ? 'Tie' : '') : ''}</b></div>${team(A, g.a, nA, 'a', rA, g.as)}</div>
        ${g.q && known ? `<div class="gsb-q"><table><caption class="sr">Scoring by quarter</caption><thead><tr><th scope="col">Team</th>${g.q[0].map((_, i) => `<th scope="col">${i < 4 ? 'Q' + (i + 1) : 'OT'}</th>`).join('')}<th scope="col">Final</th></tr></thead><tbody><tr><td>${esc(nH)}</td>${g.q[0].map(v => `<td>${v}</td>`).join('')}<td class="t">${g.hs}</td></tr><tr><td>${esc(nA)}</td>${g.q[1].map(v => `<td>${v}</td>`).join('')}<td class="t">${g.as}</td></tr></tbody></table></div>` : ''}
        <div class="gsb-badges">${ui.vtag(g)} ${tags.map(([k, t]) => ui.tag(k, t)).join(' ')}${g.ot ? ' ' + ui.tag('n', 'Overtime') : ''}${g.champ ? ' ' + ui.tag('v', 'State championship game') : ''}</div>
      </div></section>
      <div class="wrap sec tight"><div class="game-grid">
        <div class="stack">
          ${tags.length ? `<div class="panel"><h2 class="h3">What the labels mean</h2><dl class="kv">${tn.map(t => `<dt>${esc(t)}</dt><dd>${esc(STATUS_HELP[t] || '')}</dd>`).join('')}</dl>${g.stt === 'FF' && g.ff ? `<p class="small" style="margin-top:8px"><b>Forfeit awarded to ${esc(HS.sname(g.ff))}.</b></p>` : ''}</div>` : ''}
          ${g.stt === 'X' && g.alt ? `<div class="panel"><h2 class="h3">Accounts disagree ${ui.tag('x')}</h2><ul class="alt-list"><li><b class="num">${known ? `${g.hs}–${g.as}` : '?'}</b><span>${esc(nH)}–${esc(nA)}, as currently shown<br><span class="small src">${cites.length ? ui.srcLink(cites) : 'Demonstration source'}</span></span></li>${g.alt.map(a => `<li><b class="num">${a.hs != null ? a.hs + '–' + a.as : esc(a.v || '?')}</b><span>Alternate account<br><span class="small src">${a.src ? ui.srcLink(a.src) : 'Source not recorded'}</span></span></li>`).join('')}</ul><p class="small">Have a document that settles it? ${ui.suggestBtn({ what: `${nA} at ${nH}, ${g.y}`, game: g.id, field: 'score' }, 'Send it to an editor')}</p></div>` : ''}
          ${g.n ? `<div class="note">${esc(g.n)}</div>` : ''}
          <div class="panel"><h2 class="h3">The record</h2><dl class="kv">
            <dt>Date</dt><dd>${g.d ? esc(U.date(g.d)) : 'Not documented'}${g.du ? ' ' + ui.tag('u', 'Estimated') : ''}</dd>
            <dt>Site</dt><dd>${g.site === 'N' ? 'Neutral site' : g.site === '?' ? ui.tag('m', 'Unknown') : esc(nH) + ' home game'}${venue ? ' · ' + esc(venue.n) + (venue.inferred ? ' <span class="small muted">(inferred from the home field that year)</span>' : '') : ''}</dd>
            <dt>Game type</dt><dd>${g.rd ? esc(HS.roundName(g)) + (g.cls ? ' · ' + esc(g.cls) : '') : 'Regular season'}</dd>
            ${[[g.h, nH], [g.a, nA]].filter(x => x[0]).map(([id, nm]) => { const c = HS.coachOf(id, g.y); return `<dt>${esc(nm)} coach</dt><dd>${c ? ui.coachLink(c.id) : ui.tag('m', 'Not on record')}</dd>`; }).join('')}
            ${A && mi >= 0 ? `<dt>Series</dt><dd>Meeting ${mi + 1} of ${meetings.length} in the archive. ${esc(nH)} ${after.w}–${after.l}${after.t ? '–' + after.t : ''} after this game.</dd>` : ''}
          </dl></div>
          <div class="panel"><h2 class="h3">Sources</h2>${cites.length ? `<ul class="facts-list">${cites.map(c => `<li>${ui.tag('v')} ${ui.srcLink(c)}</li>`).join('')}</ul>` : `<p>${ui.tag('d')} This game is demonstration data generated for the concept. In production each game lists the newspaper, program or record book it came from.</p>`}</div>
          ${A ? `<div><h2 class="h3">Around this game</h2>${seasonNav(g.h)}<div style="height:10px"></div>${seasonNav(g.a)}</div>` : seasonNav(g.h)}
        </div>
        <aside class="stack">
          <div class="panel"><h2 class="h3">Use this game</h2><div class="row">${ui.favBtn('games', g.id, 'Save game')}${ui.shareBtn(`${nA} at ${nH}, ${g.y}`)}${ui.printBtn()}</div>
            <h3 class="h4" style="margin-top:14px">Citation</h3><p class="cite-box" id="cite">${esc(ui.cite(`${nA} at ${nH}, ${g.d ? U.date(g.d, 'short') : g.y}`))}</p><button class="btn btn-sm btn-ghost" type="button" id="cpc">${I('copy')}Copy citation</button>
            <h3 class="h4" style="margin-top:14px">Something wrong?</h3><p class="small">Send a correction with a source. An editor reviews it before the record changes, and both schools’ pages update together.</p>${ui.suggestBtn({ what: `${nA} at ${nH}, ${g.y}`, game: g.id, field: known ? 'score' : 'score' })}</div>
          ${A ? `<div class="panel dk"><h2 class="h3">${esc(H.n)} vs. ${esc(A.n)}</h2>${(() => { const se = HS.series(g.h, g.a); return `<p class="num" style="font:800 28px var(--f-display);margin:6px 0">${esc(H.n)} ${HS.recText(se.rec)}</p><p class="small">${se.games.length} meetings in the archive, ${se.first ? se.first.y : ''}–${se.last ? se.last.y : ''}.</p>`; })()}<div class="row"><a class="btn btn-gold btn-sm" href="${HS.rivalryHref(g.h, g.a)}">Full head-to-head</a><a class="btn btn-sm btn-ghost lt" href="media-guide.html?a=${g.h}&b=${g.a}">Media guide</a></div></div>` : ''}
          <div class="panel flat"><h2 class="h3">Change history</h2>${hist.length ? `<ul class="feed">${hist.map(a => `<li><time>${esc(U.ts(a.ts))}</time><span class="what"><b>${esc(a.actor)}</b> ${esc(a.action === 'update' ? 'edited this game' : a.action === 'restore' ? 'restored an earlier version' : a.action + 'd this game')}${a.note ? '<br><span class="small">' + esc(a.note) + '</span>' : ''}${changed(a)} ${ui.tag('d', 'Demo activity')}</span></li>`).join('')}</ul>` : '<p class="small muted">No edits since this record was loaded. Approved corrections appear here with the editor’s name and date.</p>'}</div>
          <div class="panel flat">${ui.provLegend()}</div>
        </aside></div></div>`;
    ui.bindAll(main);
    U.$('#cpc').onclick = async () => (await U.copy(U.$('#cite').textContent)) ? ui.toast('Citation copied.', 'ok') : ui.toast('Select the citation text to copy it.');
  };
  const changed = a => { if (!a.before || !a.after) return ''; const d = HS.diff(a.before, a.after); const ks = Object.keys(d).filter(k => !['x', 'src'].includes(k)); if (!ks.length) return ''; const lab = { hs: 'home score', as: 'visitor score', d: 'date', site: 'site', vn: 'venue', v: 'stadium', a: 'opponent', stt: 'status', vf: 'verification', n: 'note', res: 'result', sus: 'flag', unk: 'unknown-score flag' }; return '<br><span class="small">' + ks.slice(0, 4).map(k => `${esc(lab[k] || k)}: ${esc(fmtv(a.before[k]))} → ${esc(fmtv(a.after[k]))}`).join('; ') + '</span>'; };
  const fmtv = v => v == null || v === '' ? 'blank' : typeof v === 'object' ? JSON.stringify(v).slice(0, 30) : String(v);
  HS.ui.auditChanged = changed;
})();

;
/* js/pages/home.js */
/* HSFHA concept: home page. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  HS.pages.home = async (main) => {
    await HS.loadMedia();
    const D = HS.db, T = D.totals;
    const sugg = [['school.html?id=al-hoover', 'Hoover Buccaneers'], ['school.html?id=al-auburn', 'Auburn Tigers'], ['school.html?id=al-vestavia-hills', 'Vestavia Hills Rebels'], ['school.html?id=ga-valdosta', 'Valdosta Wildcats'], ['school.html?id=ga-thomasville', 'Thomasville Bulldogs'], ['championships.html?st=AL&y=1998', '1998 Alabama Championships']];
    const mThen = ui.mediaById('then-1941-greensboro'), mNow = ui.mediaById('now-field-night');
    main.innerHTML = `
    <section class="hero" aria-labelledby="hero-h">
      <div class="hero-ph" aria-hidden="true"><figure class="hero-then"><img src="${ui.imgSrc('then-1941-greensboro')}" alt="" fetchpriority="high"></figure><figure class="hero-now"><img src="${ui.imgSrc('now-field-night')}" alt=""></figure></div>
      <div class="hero-shade"></div><div class="hero-yards"></div>
      <div class="wrap hero-in">
        <h1 id="hero-h"><span>Every Friday night</span><span>has a story.</span></h1>
        <p class="hero-sub">Explore more than a century of high school football history, one school, one season and one game at a time.</p>
        <div class="hero-search"><form role="search" action="search.html" id="hs-f"><label class="sr" for="hs-q">Search the archive</label><input id="hs-q" name="q" type="search" autocomplete="off" placeholder="Search a school, coach, season, stadium or rivalry..." aria-autocomplete="list" aria-controls="hs-ac" aria-expanded="false"><button class="btn btn-red" type="submit">${I('search')}Search</button><div class="ac" id="hs-ac" role="listbox" hidden></div></form>
          <div class="hero-sugg"><span>Try</span>${sugg.map(s => `<a class="stub" href="${s[0]}">${esc(s[1])}</a>`).join('')}</div></div>
        <div class="hero-acts"><a class="btn btn-gold" href="states.html">${I('map')}Explore the Archives</a><a class="btn btn-ghost lt" href="schools.html">Find Your School</a></div>
      </div>
      <div class="wrap hero-cap"><span><b class="hero-era">Then</b>${esc(mThen ? mThen.cap : '')} ${mThen ? `Jack Delano, <a href="${esc(mThen.url)}" target="_blank" rel="noopener">Library of Congress</a>.` : ''}</span><span style="text-align:right"><b class="hero-era">Now</b>${esc(mNow ? mNow.cap : '')} ${mNow ? `${esc(mNow.by)}, <a href="${esc(mNow.url)}" target="_blank" rel="noopener">Unsplash</a>.` : ''}</span></div>
    </section>
    <section class="sbstrip" aria-label="Archive totals"><div class="wrap"><div class="sbx"><div class="sb-board">
      <div class="sb-plate">${ui.emblem()}<span class="sbx-name">Archive</span></div>
      ${[['Games', T.games, 'documented results'], ['Schools', T.schools, 'programs with records'], ['Coaches', T.coachesApprox, 'nearly, with gaps'], ['States', T.states, 'and counting'], ['Seasons', T.to - T.from + 1, T.from + ' to ' + T.to]].map(c => `<div class="sb-cell"><span class="lbl">${c[0]}</span><span class="val" data-count="${c[1]}" data-label="${U.n(c[1])} ${c[0].toLowerCase()}">${ui.digits(U.n(c[1]))}</span><small>${esc(c[2])}</small></div>`).join('')}
    </div></div><div class="sb-src">${ui.tag('v')} <span>Totals as shown on the <a href="https://hsfha.org/" target="_blank" rel="noopener">HSFHA homepage</a>, read December 28, 2026. The coach figure is the homepage’s “nearly 57,000.”</span></div></div></section>

    <section class="sec" id="map" aria-labelledby="map-h"><div class="wrap">
      <div class="sh"><div><p class="kicker">Explore states</p><h2 class="h2" id="map-h">Eleven states in the archive</h2></div><a class="sh-link" href="states.html">All state archives</a><p class="deck">Point at a state to see what the archive holds. Select it to open that state’s archive.</p></div>
      <div class="mapmod"><div><div id="usmap" class="map-host">${'<div class="skel" style="height:420px"></div>'}</div>
        <div class="map-legend"><span><i style="background:var(--navy)"></i>Member state</span><span><i style="background:#E2DACA"></i>Not covered yet: select it to register interest</span></div>
        <nav class="st-dir" aria-label="State directory"><ul>${D.states.map(s => `<li><a href="state.html?s=${s.ab}">${ui.sil(s.ab)}${esc(s.name)}<small>${U.n(s.games)}</small></a></li>`).join('')}</ul></nav></div>
        <div id="stcard" aria-live="polite"></div></div>
    </div></section>

    <section class="sec band" id="this-day" aria-labelledby="td-h"><div class="wrap"><div class="clip">
      <div class="clip-mast"><h2 id="td-h">This Day in Football History</h2><p id="td-sub"></p>
        <div class="clip-ctl"><label class="fld"><span>Month</span><select class="inp" id="td-m">${U.MON.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></label><label class="fld"><span>Day</span><select class="inp" id="td-d">${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label><button class="btn btn-sm btn-ghost" type="button" id="td-today">Today</button><a class="btn btn-sm" id="td-board" href="scoreboard.html">Open the scoreboard</a></div></div>
      <div class="clip-cols" id="td-items"></div></div></div></section>

    <section class="rival" id="rivalry" aria-labelledby="rv-h"></section>

    <section class="sec" aria-labelledby="mag-h"><div class="wrap">
      <div class="sh"><div><p class="kicker">From the archives</p><h2 class="h2" id="mag-h">Stories behind the scores</h2></div><a class="sh-link" href="stories.html">All stories</a></div>
      <div class="mag" id="mag"></div></div></section>

    <section class="sec band" aria-labelledby="rb-h"><div class="wrap">
      <div class="sh"><div><p class="kicker">Record book</p><h2 class="h2" id="rb-h">Leaders across eleven states</h2></div><a class="sh-link" href="records.html">Full record book</a><p class="deck">Every figure here is as listed on the HSFHA homepage or in the official AHSAA and GHSA champions lists.</p></div>
      <div class="rb"><div class="rb-cats" role="tablist" aria-label="Record categories" id="rb-cats"></div><div class="rb-main"><div class="rb-top"><label class="fld" style="max-width:240px"><span>State</span><select class="inp" id="rb-st"><option value="">All states</option>${D.states.map(s => `<option value="${s.ab}">${esc(s.name)}</option>`).join('')}</select></label><span class="src" id="rb-src"></span></div><div id="rb-t" role="tabpanel"></div></div></div>
    </div></section>

    <section class="sec gym" aria-labelledby="gym-h"><div class="wrap">
      <div class="sh dk" style="background:transparent"><div><p class="kicker">Championship history</p><h2 class="h2" id="gym-h" style="color:var(--cream)">Banners in the rafters</h2></div><a class="sh-link" href="championships.html?view=trophy" style="color:var(--gold-hi)">Trophy room</a></div>
      <div class="gym-ctl dk" style="background:transparent"><label class="fld" style="min-width:150px"><span>State</span><select class="inp" id="gy-st"><option value="AL">Alabama (AHSAA)</option><option value="GA">Georgia (GHSA)</option></select></label><label class="fld" style="min-width:150px"><span>Decade</span><select class="inp" id="gy-dec"></select></label><div class="chips" id="gy-cls" role="group" aria-label="Classification"></div></div>
      <div class="rafters" id="rafters" tabindex="0" aria-label="Championship banners, scroll sideways"></div>
      <p class="small" style="color:var(--mist)">Champions, runners-up and final scores from the <a href="https://www.ahsaa.com/Sports/Fall/Football/Football-Past-State-Champions" target="_blank" rel="noopener">AHSAA</a> and <a href="https://www.ghsa.net/ghsa-football-champions" target="_blank" rel="noopener">GHSA</a> official lists. Banner colours use each featured school’s colours.</p>
    </div></section>

    <section class="sec" id="gaps" aria-labelledby="gp-h"><div class="wrap"><div class="gaps">
      <div><p class="kicker">Help preserve the game</p><h2 class="h2" id="gp-h">The record has holes. Volunteers fill them.</h2>
        <blockquote class="gap-quote">${esc(D.helpWanted.text)}<cite>HSFHA homepage, December 2026</cite></blockquote>
        <p class="lede">${esc(D.coachGaps.text)}</p>
        <div class="row" style="margin-top:16px"><a class="btn btn-red" href="contribute.html">Start contributing</a><a class="btn btn-ghost" href="portal.html#missing-games">See missing games</a></div></div>
      <div class="gap-tool"><div class="gap-tool-h"><label class="fld" style="flex:1"><span>What’s missing in</span><select class="inp" id="gp-st">${D.states.map(s => `<option value="${s.ab}" ${s.ab === 'FL' ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label></div><div class="gap-rows" id="gp-rows"></div></div>
    </div></div></section>

    <section class="sec band" aria-labelledby="ru-h"><div class="wrap"><div class="cols-split">
      <div><div class="sh"><div><p class="kicker">Recently updated</p><h2 class="h2" id="ru-h">Latest from the archive</h2></div><a class="sh-link" href="admin.html#activity">Activity log</a></div><ul class="feed" id="feed"></ul></div>
      <div><div class="sh"><div><p class="kicker">This week</p><h2 class="h3">Contributor activity by state</h2></div></div><div id="wk"></div><p class="src" style="margin-top:8px">${ui.tag('v')} Edits and active members this week, as listed on the HSFHA homepage (read Dec. 28, 2026).</p></div>
    </div></div></section>`;

    ui.countUp(main);
    ui.autocomplete(U.$('#hs-q'), U.$('#hs-ac'));

    /* map */
    const card = U.$('#stcard');
    const drawCard = ab => {
      const s = HS.stateOf(ab); const ch = D.champs.filter(c => c.st === ab && c.y === 2026);
      const venue = 1 - s.missingSite / s.games; const need = D.helpWanted.army.includes(ab) ? 'Needs “a small army” of volunteers' : D.helpWanted.few.includes(ab) ? 'Needs a few volunteers' : 'Volunteers always welcome';
      const coachGap = D.coachGaps[ab] ? `Head coaches: ${D.coachGaps[ab]}` : null;
      card.innerHTML = `<div class="stcard"><div class="stcard-h">${ui.sil(ab)}<div><div class="h3">${esc(s.name)}</div><p>${esc(s.assocName)} (${esc(s.assoc)})</p></div></div>
        <div class="stcard-b"><table class="ledgerlite num"><tbody><tr><td>Games</td><td>${U.n(s.games)}</td></tr><tr><td>Schools</td><td>${U.n(s.schools)}</td></tr><tr><td>Earliest season</td><td>${s.from}</td></tr><tr><td>Head coaches</td><td>${U.n(s.coaches)}</td></tr><tr><td>Games with a known site</td><td>${U.p1(venue)}</td></tr></tbody></table>
        <div class="bar g" style="margin-top:8px" role="img" aria-label="${U.p1(venue)} of games have a documented site"><i style="width:${(venue * 100).toFixed(1)}%"></i></div>
        <p class="champs"><b>2026 champions:</b> ${ch.length ? ch.map(c => `${esc(c.chn)} (${esc(c.cls)})`).join(', ') : 'not listed'}</p>
        <p class="small" style="margin:0"><b>${esc(need)}.</b> ${coachGap ? esc(coachGap) + '.' : ''}</p>
        <div class="cta"><a class="btn btn-red btn-sm" href="state.html?s=${ab}">Open the ${esc(s.name)} archive</a><a class="btn btn-ghost btn-sm" href="contribute.html?st=${ab}#gaps">Help in ${esc(s.name)}</a></div>
        <p class="src" style="margin-top:10px">${ui.tag('v')} Figures from the HSFHA homepage state pages, read Dec. 28, 2026.</p></div></div>`;
    };
    drawCard('AL');
    HS.map.us(U.$('#usmap'), { sel: 'AL', onHover: (ab, m) => { if (m) drawCard(ab); }, onOther: (ab, name) => ui.interest(name) }).catch(e => { U.$('#usmap').innerHTML = `<div class="errbox"><p>The map didn’t load (${esc(e.message)}). Use the state list below.</p></div>`; U.$('.st-dir').style.display = 'block'; });

    /* this day */
    const tdM = U.$('#td-m'), tdD = U.$('#td-d');
    const verifiedOn = md => D.days.filter(x => x.d.slice(5) === md);
    const allMD = [...new Set(D.days.map(x => x.d.slice(5)))].sort();
    const drawDay = (m, d, auto) => {
      const key = String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      let v = verifiedOn(key); let note = '';
      if (!v.length && auto) { const later = allMD.find(x => x > key) || allMD[0]; note = `Nothing in the verified set for ${U.MON[m - 1]} ${d} yet, so this is ${U.MON[+later.slice(0, 2) - 1]} ${+later.slice(3)}, the next documented date.`; [m, d] = [+later.slice(0, 2), +later.slice(3)]; tdM.value = m; tdD.value = d; v = verifiedOn(later); }
      const k2 = String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const demo = HS.gamesOn(k2).filter(g => (HS.school(g.h) || {}).ft || (HS.school(g.a) || {}).ft).filter(g => g.vf !== 'v').sort((a, b) => a.y - b.y).filter((g, i, a) => i % Math.max(1, Math.ceil(a.length / 6)) === 0).slice(0, 6);
      U.$('#td-sub').textContent = `${U.MON[m - 1]} ${d}${note ? '. ' + note : ''}`;
      U.$('#td-board').href = `scoreboard.html?md=${k2}`;
      U.$('#td-items').innerHTML = (v.length ? v.sort((a, b) => a.d.localeCompare(b.d)).map(x => `<article class="clip-item"><div class="yr">${x.d.slice(0, 4)}</div><h3><a href="${esc(x.href)}">${esc(x.t)}</a></h3><p class="src">${ui.tag('v')} ${ui.srcLink(x.src)}</p></article>`).join('') : `<article class="clip-item"><h3>No verified anniversaries for this date</h3><p>The full archive would list every documented game played on ${U.MON[m - 1]} ${d}. Try October 25 or September 30.</p></article>`) +
        demo.map(g => `<article class="clip-item"><div class="yr">${g.y}</div><h3><a href="${HS.gameHref(g)}">${esc(HS.nameIn(HS.school(g.h), g.y))} ${g.hs != null ? g.hs : '?'}, ${esc(g.a ? HS.nameIn(HS.school(g.a), g.y) : g.an || 'opponent unknown')} ${g.as != null ? g.as : '?'}</a></h3><p class="src">${ui.tag('d')} Sample game from the demonstration archive.</p></article>`).join('');
    };
    const today = new Date(); tdM.value = today.getMonth() + 1; tdD.value = today.getDate();
    drawDay(today.getMonth() + 1, today.getDate(), true);
    tdM.onchange = tdD.onchange = () => drawDay(+tdM.value, +tdD.value, false);
    U.$('#td-today').onclick = () => { tdM.value = today.getMonth() + 1; tdD.value = today.getDate(); drawDay(today.getMonth() + 1, today.getDate(), true); };

    /* featured rivalry */
    const [ra, rb] = (HS.state.homepage.featuredRivalry || 'ga-valdosta|ga-lowndes').split('|');
    const RV = D.rivalries.find(r => (r.a === ra && r.b === rb) || (r.a === rb && r.b === ra)) || D.rivalries[0];
    const A = HS.school(RV.a), B = HS.school(RV.b), ca = ui.teamColors(A), cb = ui.teamColors(B);
    const ser = HS.series(RV.a, RV.b); const last = ser.games.slice(-5).reverse();
    const vS = RV.series; const after = vS ? ser.games.filter(g => g.y > vS.thru) : [];
    let wa = vS ? vS.a : ser.rec.w, wb = vS ? vS.b : ser.rec.l; after.forEach(g => { const r = HS.resFor(g, RV.a); if (r === 'W') wa++; else if (r === 'L') wb++; });
    U.$('#rivalry').style.cssText = `--ca:${ca.c};--ta:${ca.t};--cb:${cb.c};--tb:${cb.t}`;
    U.$('#rivalry').innerHTML = `<div class="rival-sides"><div class="rival-side a">${ui.mono(A, 84)}<span class="m">${esc(A.m)}</span><span class="big">${esc(A.n)}</span><span class="wins">${wa}<small>series wins${vS ? '' : ' in the demo archive'}</small></span></div>
      <div class="rival-side b">${ui.mono(B, 84)}<span class="m">${esc(B.m)}</span><span class="big">${esc(B.n)}</span><span class="wins">${wb}<small>series wins</small></span></div></div>
      <div class="rival-mid"><div class="vs"><span>VS</span></div><div class="rival-panel"><h3 id="rv-h">${esc(RV.name || 'Featured rivalry')}${RV.since ? ', since ' + RV.since : ''}</h3>
        <ul class="rival-last">${last.map(g => `<li><a href="${HS.gameHref(g)}">${g.y}${g.rd ? ' ' + esc(HS.roundName(g)) : ''}</a><span>${esc(HS.sname(g.h))} ${g.hs ?? '?'}, ${esc(HS.sname(g.a))} ${g.as ?? '?'}</span>${g.vf === 'v' ? ui.tag('v') : ui.tag('d')}</li>`).join('')}</ul>
        <p class="small" style="margin:10px 0 0;color:var(--mist)">${vS ? `${esc(vS.src.t)}: ${vS.a}–${vS.b} ${esc(vS.asOf)}${after.length ? ', plus ' + after.length + ' later game' + (after.length > 1 ? 's' : '') : ''}.` : ''}</p>
        <div class="row" style="margin-top:10px"><a class="btn btn-gold btn-sm" href="${HS.rivalryHref(RV.a, RV.b)}">Full head-to-head</a><a class="btn btn-ghost lt btn-sm" href="media-guide.html?a=${RV.a}&b=${RV.b}">Media guide</a></div></div></div>`;

    /* magazine */
    const st = HS.STORIES; const lead = st.find(s => s.id === (HS.state.homepage.lead || 'winnersville')) || st[0]; const rest = st.filter(s => s !== lead).slice(0, 4);
    const lm = ui.mediaById(lead.img);
    U.$('#mag').innerHTML = `<article class="mag-lead"><figure><a href="story.html?id=${lead.id}"><img src="${ui.imgSrc(lead.img)}" alt="${esc(lm ? lm.alt : '')}" loading="lazy" width="${lm ? lm.w : 1600}" height="${lm ? lm.h : 1000}"></a><figcaption>${esc(lm ? lm.cap : '')} <span class="muted">${ui.credit(lm)}</span></figcaption></figure><p class="kicker">${esc(lead.kind)}</p><h3><a href="story.html?id=${lead.id}">${esc(lead.title)}</a></h3><p>${esc(lead.dek)}</p></article>
      <div class="mag-list">${rest.map(s => { const m = ui.mediaById(s.img); return `<article><div><p class="kicker">${esc(s.kind)}</p><h3><a href="story.html?id=${s.id}">${esc(s.title)}</a></h3><p>${esc(s.dek)}</p></div>${m ? `<img src="${ui.imgSrc(s.img, true)}" alt="${esc(m.alt)}" loading="lazy" width="112" height="112">` : `<div class="art">${esc(s.kind[0])}</div>`}</article>`; }).join('')}
      <p class="small muted" style="margin-top:12px">Sample features written for this concept from the cited public sources.</p></div>`;

    /* record book */
    const CATS = [
      ['programs', 'Winningest programs', s => [s.mostWinsId ? ui.schoolLink(s.mostWinsId) : esc(s.mostWins[0]), `${s.mostWins[1]}–${s.mostWins[2]}–${s.mostWins[3]}`], ['Program', 'Record'], s => s.mostWins[1]],
      ['coaches', 'Winningest coaches', s => [esc(s.coachAll[0]), U.n(s.coachAll[1]) + ' wins'], ['Coach', 'Wins'], s => s.coachAll[1]],
      ['active', 'Winningest active coaches', s => [esc(s.coachActive[0]), U.n(s.coachActive[1]) + ' wins'], ['Coach', 'Wins'], s => s.coachActive[1]],
      ['streaks', 'Longest active win streaks', s => [s.streakId ? ui.schoolLink(s.streakId) : esc(s.streak[0]), `${s.streak[1]} games <span class="muted">(through ${s.streak[2]})</span>`], ['Program', 'Streak'], s => s.streak[1]],
      ['titles', 'Most state titles (AL, GA)', null, ['Program', 'Titles'], null]
    ];
    let cat = 'programs';
    const drawRB = () => {
      U.$('#rb-cats').innerHTML = CATS.map(c => `<button role="tab" aria-selected="${c[0] === cat}" data-c="${c[0]}" type="button">${esc(c[1])}</button>`).join('');
      U.$$('#rb-cats button').forEach(b => b.onclick = () => { cat = b.dataset.c; drawRB(); });
      const stf = U.$('#rb-st').value; const C = CATS.find(c => c[0] === cat);
      if (cat === 'titles') {
        const cnt = new Map(); D.champs.filter(c => (c.st === 'AL' || c.st === 'GA') && (!stf || c.st === stf) && c.type !== 'mythical' && c.ch).forEach(c => { const k = c.ch; cnt.set(k, (cnt.get(k) || 0) + 1); });
        const rows = [...cnt].sort((a, b) => b[1] - a[1]).slice(0, 10);
        U.$('#rb-t').innerHTML = (stf && stf !== 'AL' && stf !== 'GA') ? `<div class="empty"><h3>Not in the demo</h3><p>Title counts are computed from the official AHSAA and GHSA lists, which this concept loads for Alabama and Georgia only.</p></div>` : `<div class="tscroll"><table class="ledger num"><thead><tr><th>#</th><th>Program</th><th>State</th><th class="r">Titles</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${ui.schoolLink(r[0])}</td><td>${HS.school(r[0]) ? HS.school(r[0]).st : ''}</td><td class="r"><b>${r[1]}</b></td></tr>`).join('')}</tbody></table></div>`;
        U.$('#rb-src').innerHTML = `${ui.tag('v')} Counted from the official AHSAA and GHSA champions lists (playoff era; shared titles count for both schools).`;
        return;
      }
      const rows = D.states.filter(s => !stf || s.ab === stf).slice().sort((a, b) => C[4](b) - C[4](a));
      U.$('#rb-t').innerHTML = `<div class="tscroll"><table class="ledger num"><thead><tr><th>#</th><th>State</th><th>${C[3][0]}</th><th class="r">${C[3][1]}</th></tr></thead><tbody>${rows.map((s, i) => { const c = C[2](s); return `<tr><td>${i + 1}</td><td><a href="state.html?s=${s.ab}">${esc(s.name)}</a></td><td>${c[0]}</td><td class="r"><b>${c[1]}</b></td></tr>`; }).join('')}</tbody></table></div>`;
      U.$('#rb-src').innerHTML = `${ui.tag('v')} As listed on the HSFHA homepage state pages, Dec. 28, 2026.`;
    };
    U.$('#rb-st').onchange = drawRB; drawRB();

    /* banners */
    const gySt = U.$('#gy-st'), gyDec = U.$('#gy-dec');
    let gyCls = '';
    const drawGym = () => {
      const st = gySt.value; const all = D.champs.filter(c => c.st === st && c.ch && c.type !== 'mythical');
      const decs = [...new Set(all.map(c => HS.decade(c.y)))].sort((a, b) => b - a);
      if (!gyDec.options.length || gyDec.dataset.st !== st) { gyDec.innerHTML = decs.map(d => `<option value="${d}">${d}s</option>`).join(''); gyDec.dataset.st = st; gyCls = ''; }
      const dec = +gyDec.value; const inDec = all.filter(c => HS.decade(c.y) === dec);
      const classes = [...new Set(inDec.map(c => c.cls))].sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
      U.$('#gy-cls').innerHTML = ['', ...classes].map(c => `<button class="chip" type="button" aria-pressed="${c === gyCls}" data-c="${esc(c)}">${c ? esc(c) : 'All classes'}</button>`).join('');
      U.$$('#gy-cls .chip').forEach(b => b.onclick = () => { gyCls = b.dataset.c; drawGym(); });
      const rows = inDec.filter(c => !gyCls || c.cls === gyCls).sort((a, b) => b.y - a.y || a.cls.localeCompare(b.cls));
      U.$('#rafters').innerHTML = rows.length ? rows.map(c => ui.banner(c)).join('') : `<p style="color:var(--mist)">No champions listed for this selection.</p>`;
    };
    gySt.onchange = () => { gyDec.innerHTML = ''; drawGym(); }; gyDec.onchange = () => { gyCls = ''; drawGym(); }; drawGym();

    /* gaps */
    const drawGaps = () => {
      const ab = U.$('#gp-st').value; const s = HS.stateOf(ab); const rows = [];
      rows.push([`Games without a documented site`, s.missingSite / s.games, `${U.n(s.missingSite)} of ${U.n(s.games)}`, 'v']);
      if (D.coachGaps[ab]) rows.push([`Head coaches missing over the years`, ab === 'FL' ? 2 / 3 : 0.5, D.coachGaps[ab], 'v']);
      if (ab === 'AL' || ab === 'GA') { const q = HS.quality(ab); rows.push(['Featured-school games with no score (sample data)', 1 - q.score, U.p1(1 - q.score), 'd']); rows.push(['Featured-school seasons with no head coach (sample data)', 1 - q.coach, U.p1(1 - q.coach), 'd']); }
      const need = D.helpWanted.army.includes(ab) ? 'The homepage asks for “a small army” here.' : D.helpWanted.few.includes(ab) ? 'The homepage asks for a few volunteers here.' : '';
      U.$('#gp-rows').innerHTML = rows.map(r => `<div class="gap-row"><span>${esc(r[0])} ${ui.tag(r[3])}</span><b>${esc(r[2].length > 14 ? U.p1(r[1]) : r[2])}</b><div class="bar ${r[3] === 'v' ? 'r' : 'au'}"><i style="width:${Math.min(100, r[1] * 100).toFixed(1)}%"></i></div></div>`).join('') + `<p class="small" style="margin:12px 0 0">${esc(need)} <a href="contribute.html?st=${ab}#gaps">See what ${esc(s.name)} needs</a></p>`;
    };
    U.$('#gp-st').onchange = drawGaps; drawGaps();

    /* feed */
    const feed = [];
    HS.state.audit.slice(0, 5).forEach(a => feed.push({ t: a.ts, what: `<b>${esc(a.actor)}</b> ${esc(a.note || a.action)}`, tag: ui.tag('d', 'Demo activity') }));
    D.champs.filter(c => c.y === 2026 && (c.st === 'AL' || c.st === 'GA') && c.ch).slice(0, 6).forEach(c => feed.push({ t: Date.parse((c.date || '2026-12-05') + 'T12:00:00'), what: `<b>${esc(c.chn)}</b> added as ${c.y} ${c.st === 'AL' ? 'AHSAA' : 'GHSA'} ${esc(c.cls)} champion${c.sc ? ' (' + esc(c.sc) + (c.run ? ' over ' + esc(c.run) : '') + ')' : ''}`, tag: ui.tag('v') }));
    feed.sort((a, b) => b.t - a.t);
    U.$('#feed').innerHTML = feed.slice(0, 9).map(f => `<li><time>${new Date(f.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time><div class="what">${f.what} ${f.tag}</div></li>`).join('');
    const wk = D.states.slice().sort((a, b) => b.weekEdits - a.weekEdits); const mx = wk[0].weekEdits;
    U.$('#wk').innerHTML = `<div class="tscroll"><table class="ledger num"><thead><tr><th>State</th><th class="r">Edits</th><th class="r">Members</th><th style="width:40%"><span class="sr">Share</span></th></tr></thead><tbody>${wk.map(s => `<tr><td><a href="state.html?s=${s.ab}">${esc(s.name)}</a></td><td class="r">${U.n(s.weekEdits)}</td><td class="r">${s.weekMembers}</td><td><div class="bar"><i style="width:${(s.weekEdits / mx * 100).toFixed(1)}%"></i></div></td></tr>`).join('')}</tbody></table></div>`;
  };
})();

;
/* js/pages/media.js */
/* HSFHA concept: media library (filters, zoom viewer, rights-aware submission), then-and-now, stories. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;

  const KIND = { archival: 'Archival photograph', modern: 'Modern photograph', stadium: 'Stadium', newspaper: 'Newspaper page', poster: 'Poster', team: 'Team photograph', action: 'Game action', program: 'Program or media guide', clipping: 'Newspaper clipping', other: 'Other item' };
  const ERAS = [['pre1920', 'Before 1920', 0, 1919], ['1920', '1920s to 1940s', 1920, 1949], ['1950', '1950s to 1990s', 1950, 1999], ['2000', '2000 to today', 2000, 3000]];
  const RIGHTS = [['pd', 'Public domain'], ['cc', 'Creative Commons'], ['unsplash', 'Unsplash License'], ['sub', 'Shared by a member']];
  const yearOf = m => { const r = String(m.date || '').match(/(18|19|20)\d\d/); return r ? +r[0] : null; };
  const eraOf = m => { const y = yearOf(m); const e = y && ERAS.find(e => y >= e[2] && y <= e[3]); return e ? e[0] : null; };
  const rightsOf = m => m.sub ? 'sub' : /public domain/i.test(m.lic) ? 'pd' : /^CC/i.test(m.lic) ? 'cc' : /unsplash/i.test(m.lic) ? 'unsplash' : 'sub';
  const schoolsOf = id => Object.entries(HS.MEDIA_SCHOOL || {}).filter(([, ids]) => ids.includes(id)).map(([s]) => s);
  const storiesOf = id => (HS.STORIES || []).filter(s => s.img === id);
  const src = (m, small) => m.sub ? m.data : ui.imgSrc(m.id, small);
  // display title: the curated caption's first sentence (catalog titles like “MBHSfield” stay in the viewer's details)
  const ttl = m => { if (m.sub) return m.title; const c = String(m.cap || ''); const k = c.search(/[a-z0-9”’)]\.\s+[A-Z“]/); let t = k > 0 ? c.slice(0, k + 1) : c; t = t.replace(/\.$/, ''); return t.length > 96 ? t.slice(0, 93).replace(/\s\S*$/, '') + '…' : t; };
  const fdate = v => { const t = String(v || ''); const up = /^uploaded /.test(t); const d = t.replace(/^uploaded /, ''); const out = /^\d{4}-\d\d-\d\d$/.test(d) ? U.date(d, 'short') : d; return out ? (up ? 'Uploaded ' + out : out) : 'Date unknown'; };

  // submissions approved in the admin join the public library; pending ones show only to the person who sent them
  const subToItem = s => ({ id: s.id, sub: true, status: s.status, kind: s.kind, w: s.w, h: s.h, title: s.title, cap: s.desc || s.title, alt: s.title, date: s.date, by: s.creator || 'Creator unknown', host: 'Shared by ' + (s.byName || 'a member'), lic: s.status === 'approved' ? 'Shown with permission' : 'Pending review', data: s.data, school: s.school, rights: s.rights, people: s.people, minors: s.minors, credit: s.credit, ts: s.ts });
  const library = () => (HS.media || []).concat((HS.state.media || []).filter(s => s.status === 'approved').map(subToItem));
  const mine = () => (HS.state.media || []).filter(s => s.status !== 'approved').map(subToItem);

  const tile = m => `<button type="button" class="mi" data-mid="${esc(m.id)}"><span class="th"><img src="${src(m, true)}" alt="${esc(m.alt)}" loading="lazy" style="${/newspaper|poster/.test(m.kind) || m.h > m.w ? 'object-fit:contain;object-position:top' : ''}"><span class="ty">${esc(KIND[m.kind] || m.kind)}</span></span><span class="bd"><h3>${esc(ttl(m))}</h3><p>${esc(fdate(m.date))}</p><p>${m.sub ? ui.tag(m.status === 'approved' ? 'v' : 'u', m.status === 'approved' ? 'Approved' : m.status === 'rejected' ? 'Not accepted' : 'Pending review') : esc(m.lic)}</p></span></button>`;

  /* ---------- zoom viewer ---------- */
  ui.viewer = (list, start) => {
    let i = Math.max(0, list.findIndex(m => m.id === start));
    const d = ui.modal({ title: 'Media viewer', id: 'viewer', body: `<div class="viewer"><div class="viewer-stage" tabindex="0" role="img" aria-roledescription="zoomable image" aria-describedby="vw-help"><img id="vw-img" alt="" draggable="false"><div class="viewer-ctl"><button type="button" data-z="in" aria-label="Zoom in">${I('zoomin')}</button><button type="button" data-z="out" aria-label="Zoom out">${I('zoomout')}</button><button type="button" data-z="fit" aria-label="Fit to the frame">${I('undo')}</button></div><p class="vw-help" id="vw-help">Scroll or pinch to zoom, drag to move. Keyboard: + and − zoom, arrow keys move, 0 fits.</p></div><div class="viewer-meta" id="vw-meta"></div></div>`, onClose: () => U.setqp({ id: null }) });
    d.classList.add('viewer-mod');
    const stage = U.$('.viewer-stage', d), img = U.$('#vw-img', d), meta = U.$('#vw-meta', d);
    let s = 1, x = 0, y = 0, fit = 1;
    const apply = () => { img.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    const clamp = () => { const W = stage.clientWidth, H = stage.clientHeight, w = img.naturalWidth * s, h = img.naturalHeight * s; x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x)); y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, y)); };
    const reset = () => { if (!img.naturalWidth) return; fit = Math.min(stage.clientWidth / img.naturalWidth, stage.clientHeight / img.naturalHeight); s = fit; clamp(); apply(); };
    const zoomAt = (ns, cx, cy) => { ns = Math.max(fit, Math.min(fit * 8, ns)); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; clamp(); apply(); };
    const mid = () => [stage.clientWidth / 2, stage.clientHeight / 2];
    img.onload = reset;
    U.$$('[data-z]', d).forEach(b => b.onclick = () => { const z = b.dataset.z; if (z === 'fit') reset(); else zoomAt(s * (z === 'in' ? 1.4 : 1 / 1.4), ...mid()); });
    stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(s * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    stage.addEventListener('dblclick', e => { const r = stage.getBoundingClientRect(); zoomAt(s * 2, e.clientX - r.left, e.clientY - r.top); });
    const hush = () => stage.classList.add('used'); ['pointerdown', 'wheel', 'keydown'].forEach(ev => stage.addEventListener(ev, hush, { once: true }));
    const pts = new Map(); let last = null, pinch = null;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s }; } stage.classList.add('drag'); });
    stage.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; const r = stage.getBoundingClientRect(); zoomAt(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); return; }
      x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY]; clamp(); apply(); });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) stage.classList.remove('drag'); else last = [...pts.values()][0]; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('keydown', e => { const k = e.key; if (k === '+' || k === '=') zoomAt(s * 1.4, ...mid()); else if (k === '-' || k === '_') zoomAt(s / 1.4, ...mid()); else if (k === '0') reset(); else if (k.startsWith('Arrow')) { x += k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0; y += k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0; clamp(); apply(); } else return; e.preventDefault(); });
    const onResize = () => reset(); addEventListener('resize', onResize); d.addEventListener('close', () => removeEventListener('resize', onResize));
    const show = () => {
      const m = list[i]; U.setqp({ id: m.id }); img.alt = m.alt; img.src = src(m); if (img.complete && img.naturalWidth) reset();
      U.$('#mh-viewer', d).textContent = ttl(m);
      const sch = m.sub ? (m.school ? [m.school] : []) : schoolsOf(m.id), sts = m.sub ? [] : storiesOf(m.id);
      const credit = m.sub ? (m.credit || `${m.by}. ${m.host}.`) : `${m.by || m.host}${m.date ? ', ' + String(m.date).replace(/^uploaded /, '') : ''}. ${m.host}, ${m.lic}.`;
      meta.innerHTML = `<p class="kicker">${esc(KIND[m.kind] || m.kind)}</p><p class="vw-cap">${esc(m.cap)}</p>
        <dl class="kv"><dt>Date</dt><dd>${esc(fdate(m.date))}</dd>${!m.sub && m.title && m.title !== ttl(m) ? `<dt>Catalog title</dt><dd class="vw-cat">${esc(m.title)}</dd>` : ''}<dt>Made by</dt><dd>${esc(m.by || 'Unknown')}</dd><dt>Source</dt><dd>${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.host)}</a>` : esc(m.host)}</dd><dt>Rights</dt><dd>${m.licUrl ? `<a href="${esc(m.licUrl)}" target="_blank" rel="noopener">${esc(m.lic)}</a>` : esc(m.lic)}</dd>${m.sub ? `<dt>Shows people</dt><dd>${m.people === 'yes' ? 'Yes' + (m.minors ? ', possibly minors' : '') : m.people === 'no' ? 'No' : 'Not stated'}</dd>` : ''}</dl>
        ${sch.length || sts.length ? `<h3 class="vw-h">Used in the archive</h3><ul class="vw-used">${sch.map(id => `<li>${ui.schoolLink(id, null, { size: 18 })}</li>`).join('')}${sts.map(st => `<li><a href="story.html?id=${st.id}">${esc(st.title)}</a></li>`).join('')}</ul>` : ''}
        <h3 class="vw-h">Credit line</h3><div class="cite-box"><p id="vw-cred">${esc(credit)}</p><button class="btn btn-xs btn-ghost" type="button" id="vw-copy">${I('copy')}Copy credit</button></div>
        ${m.sub ? `<p class="note" style="margin-top:12px">${m.status === 'approved' ? 'Approved by an editor in this demo.' : 'Pending review. In this demo only you can see it, in this browser.'}</p>` : /newspaper/.test(m.kind) ? `<p class="small muted" style="margin-top:12px">Newspaper pages are reproduced from the Library of Congress’s Chronicling America collection. Zoom in to read the column.</p>` : ''}
        <div class="vw-nav"><button class="btn btn-sm btn-ghost" type="button" id="vw-prev" ${list.length < 2 ? 'disabled' : ''}>${I('left')}Previous</button><span class="small muted">${i + 1} of ${list.length}</span><button class="btn btn-sm btn-ghost" type="button" id="vw-next" ${list.length < 2 ? 'disabled' : ''}>Next${I('right')}</button></div>`;
      U.$('#vw-copy', d).onclick = async () => ui.toast((await U.copy(credit)) ? 'Credit line copied.' : 'Copy failed. Select the text instead.', 'ok');
      U.$('#vw-prev', d).onclick = () => { i = (i - 1 + list.length) % list.length; show(); };
      U.$('#vw-next', d).onclick = () => { i = (i + 1) % list.length; show(); };
    };
    d.addEventListener('keydown', e => { if (e.target === stage) return; if (e.key === 'PageDown') { i = (i + 1) % list.length; show(); } if (e.key === 'PageUp') { i = (i - 1 + list.length) % list.length; show(); } });
    show(); stage.focus();
    return d;
  };

  /* ---------- then and now ---------- */
  const PAIRS = [
    { id: 'georgia', t: 'Georgia, 1941 and 2012', then: 'then-1941-greensboro', now: 'st-bazemore-press', note: 'Two different Georgia towns, about 200 miles apart. Not the same field.' },
    { id: 'crowd', t: 'The grandstand', then: 'then-central-dc-crowd', now: 'now-stands-dusk', note: 'Two different places: Washington, D.C., about 1915–23, and an unidentified school today.' },
    { id: 'auburn', t: 'Auburn, Alabama', then: 'then-auburn-1937', now: 'st-duck-samford', note: 'The same town, two different sites: the high school building and the stadium.' },
    { id: 'line', t: 'On the sideline', then: 'then-helmet', now: 'now-chain-crew', note: 'Different places and different jobs: a lineman about 1920–25, and a chain crew today.' }
  ];
  ui.thenNow = (host, pick) => {
    const P = PAIRS.find(p => p.id === pick) || PAIRS[0];
    const a = ui.mediaById(P.then), b = ui.mediaById(P.now); if (!a || !b) { host.innerHTML = ''; return; }
    host.innerHTML = `<div class="tn"><div class="tn-pick" role="group" aria-label="Choose a pair">${PAIRS.map(p => `<button type="button" class="btn btn-xs ${p.id === P.id ? '' : 'btn-ghost'}" aria-pressed="${p.id === P.id}" data-pair="${p.id}">${esc(p.t)}</button>`).join('')}</div>
      <div class="cmp fit" style="aspect-ratio:${a.w}/${a.h};--x:50%"><img class="now" src="${ui.imgSrc(b.id)}" alt="${esc(b.alt)}" loading="lazy"><img class="then" src="${ui.imgSrc(a.id)}" alt="${esc(a.alt)}" loading="lazy"><span class="hnd" aria-hidden="true"></span><span class="lb" style="left:10px">Then</span><span class="lb" style="right:10px">Now</span><input type="range" min="0" max="100" value="50" aria-label="Slide to show more of the older or the newer photograph"></div>
      <p class="tn-note"><b>${esc(P.note)}</b> The slider compares eras, not one location.</p>
      <p class="small muted tn-cred"><b>Then:</b> ${esc(a.cap)} ${ui.credit(a)} <b>Now:</b> ${esc(b.cap)} ${ui.credit(b)}</p></div>`;
    const cmp = U.$('.cmp', host); U.$('input', cmp).oninput = e => cmp.style.setProperty('--x', e.target.value + '%');
    U.$$('[data-pair]', host).forEach(x => x.onclick = () => { ui.thenNow(host, x.dataset.pair); U.$(`[data-pair="${x.dataset.pair}"]`, host).focus(); });
  };

  /* ---------- downscale an uploaded image so the demo can keep it in this browser ---------- */
  const shrink = (file, max = 1000) => new Promise((res, rej) => { const r = new FileReader(); r.onerror = () => rej(new Error('That file could not be read.')); r.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('That file isn’t an image this browser can open. Use a JPEG or PNG.')); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ data: c.toDataURL('image/jpeg', .8), w: c.width, h: c.height }); }; im.src = r.result; }; r.readAsDataURL(file); });

  HS.pages.media = async (main, q) => {
    await HS.loadMedia();
    const all = () => library();
    const schoolIds = [...new Set(Object.keys(HS.MEDIA_SCHOOL || {}).concat((HS.state.media || []).filter(s => s.status === 'approved' && s.school).map(s => s.school)))].sort((a, b) => HS.sname(a).localeCompare(HS.sname(b)));
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Media library']], title: 'Media library', deck: 'Photographs, newspaper pages and posters, each with where it came from and how it may be used. Zoom in on anything.', right: `<a class="btn btn-gold" href="#submit">${I('upload')}Share a photograph</a>` }) + `
      <div class="wrap sec tight">
        <form class="filters" id="mf" role="search" aria-label="Filter the library">
          <label class="fld"><span>Search</span><input class="inp" type="search" name="q" placeholder="Team, town, stadium…" value="${esc(q.q || '')}"></label>
          <label class="fld"><span>Type</span><select class="inp" name="kind"><option value="">All types</option>${['archival', 'newspaper', 'stadium', 'modern', 'poster'].map(k => `<option value="${k}">${KIND[k]}</option>`).join('')}</select></label>
          <label class="fld"><span>Era</span><select class="inp" name="era"><option value="">Any era</option>${ERAS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select></label>
          <label class="fld"><span>School</span><select class="inp" name="school"><option value="">Any school</option>${schoolIds.map(id => `<option value="${id}">${esc(HS.sname(id))}</option>`).join('')}</select></label>
          <label class="fld"><span>Rights</span><select class="inp" name="rights"><option value="">Any rights</option>${RIGHTS.map(r => `<option value="${r[0]}">${r[1]}</option>`).join('')}</select></label>
          <button class="btn btn-sm btn-ghost" type="reset" id="mf-x">Clear</button>
        </form>
        <p class="small muted" id="m-count" aria-live="polite"></p>
        <div class="media-grid" id="mg"></div>
      </div>
      <section class="sec band" aria-labelledby="tn-h"><div class="wrap"><div class="sh"><h2 class="h2" id="tn-h">Then and now</h2><p class="deck">Drag the handle to compare. Each pair says plainly when the two photographs show different places.</p></div><div id="tn"></div></div></section>
      <section class="sec" id="submit" aria-labelledby="sub-h"><div class="wrap grid2 sub-grid">
        <div><h2 class="h2" id="sub-h">Share a photograph or document</h2><p class="lede">Team photos, programs, ticket stubs and clippings fill the gaps the record books leave. Tell us where it came from and what you’re allowing, and an editor reviews it before anything is shown.</p>
          <ol class="steps-ol"><li><b>Upload</b> a photo or a scan. A phone photo of a program is fine.</li><li><b>Describe it:</b> the school, the year and who made it, if you know.</li><li><b>Answer the rights questions.</b> You keep your copyright; you’re only allowing display with a credit.</li><li><b>An editor checks it</b> and links it to the right school, season or game.</li></ol>
          <p class="note"><b>Demonstration.</b> Your file is shrunk and kept only in this browser. Nothing is uploaded anywhere.</p>
          <div id="mine"></div></div>
        <form class="stack sub-form" id="sf" novalidate>
          <label class="fld"><span>Photograph or scan</span><input class="inp" type="file" name="f" accept="image/jpeg,image/png,image/webp" required aria-describedby="sf-fh"><small id="sf-fh" class="muted">JPEG, PNG or WebP, up to 15 MB.</small></label>
          <div class="grid2"><label class="fld"><span>What is it?</span><select class="inp" name="kind" required><option value="">Choose one</option>${['team', 'action', 'program', 'clipping', 'stadium', 'other'].map(k => `<option value="${k}">${KIND[k]}</option>`).join('')}</select></label>
          <label class="fld"><span>Year or date</span><input class="inp" name="date" required placeholder="1957, or about 1960" maxlength="40"></label></div>
          <label class="fld"><span>Short title</span><input class="inp" name="title" required maxlength="90" placeholder="1957 Hoover team photo"></label>
          <label class="fld" style="position:relative"><span>School (optional)</span><input class="inp" id="sf-s" type="search" placeholder="Search a school" role="combobox" aria-autocomplete="list" aria-controls="sf-ac" aria-expanded="false" autocomplete="off"><div class="ac" id="sf-ac" role="listbox" hidden></div></label>
          <label class="fld"><span>What does it show? (optional)</span><textarea class="inp" name="desc" rows="3" maxlength="600" placeholder="Names, the game, where it was taken"></textarea></label>
          <fieldset class="rights"><legend>Rights and permission</legend>
            <label class="fld"><span>Who took or made it?</span><input class="inp" name="creator" placeholder="Photographer, newspaper or “Unknown”" required maxlength="90"></label>
            <fieldset class="fld"><legend class="lg">Who owns it now?</legend>${[['self', 'I made it myself'], ['perm', 'I have the owner’s permission to share it'], ['pd', 'It was published before 1930'], ['unsure', 'I’m not sure']].map(([v, l]) => `<label class="chk"><input type="radio" name="rights" value="${v}" required> ${l}</label>`).join('')}</fieldset>
            <fieldset class="fld"><legend class="lg">Does it show people who could be identified?</legend><label class="chk"><input type="radio" name="people" value="yes" required> Yes</label><label class="chk"><input type="radio" name="people" value="no"> No</label><label class="chk" id="sf-min" hidden><input type="checkbox" name="minors" value="1"> Some of them may still be students under 18</label></fieldset>
            <label class="fld"><span>Credit line (optional)</span><input class="inp" name="credit" placeholder="Photo courtesy of the Smith family" maxlength="120"></label>
            <label class="chk"><input type="checkbox" name="ok" required> I allow the association to show this item with a credit line. I keep my copyright and can ask for it to be taken down.</label>
          </fieldset>
          ${HS.state.role === 'public' || !HS.state.role ? `<div class="grid2"><label class="fld"><span>Your name</span><input class="inp" name="byName" required autocomplete="name"></label><label class="fld"><span>Email</span><input class="inp" type="email" name="email" required autocomplete="email"></label></div>` : ''}
          <div class="errs" id="sf-err" role="alert" hidden></div>
          <button class="btn btn-red" type="submit">${I('upload')}Submit for review</button>
        </form></div></section>`;

    const F = U.$('#mf');
    ['kind', 'era', 'school', 'rights'].forEach(k => { if (q[k]) F[k].value = q[k]; });
    let list = [];
    const draw = () => {
      const f = { q: F.q.value.trim(), kind: F.kind.value, era: F.era.value, school: F.school.value, rights: F.rights.value };
      U.setqp({ q: f.q || null, kind: f.kind || null, era: f.era || null, school: f.school || null, rights: f.rights || null });
      const nq = U.norm(f.q);
      list = all().filter(m => (!f.kind || m.kind === f.kind || (f.kind === 'archival' && m.sub && /team|action/.test(m.kind)) || (f.kind === 'newspaper' && m.kind === 'clipping')) && (!f.era || eraOf(m) === f.era) && (!f.rights || rightsOf(m) === f.rights) && (!f.school || (m.sub ? m.school === f.school : schoolsOf(m.id).includes(f.school))) && (!nq || U.norm([m.title, m.cap, m.by, m.host, m.date].join(' ')).includes(nq)));
      U.$('#m-count').textContent = `${U.plural(list.length, 'item')} ${list.length === all().length ? 'in the library' : 'match'}.`;
      U.$('#mg').innerHTML = list.length ? list.map(tile).join('') : `<div class="empty" style="grid-column:1/-1"><h3>Nothing matches these filters</h3><p>Clear a filter, or share an item that fills the gap.</p><button class="btn btn-sm btn-ghost" type="button" id="mg-x">Clear filters</button></div>`;
      const x = U.$('#mg-x'); if (x) x.onclick = () => { F.reset(); draw(); };
    };
    F.oninput = U.debounce(draw, 120); F.onchange = draw; F.onsubmit = e => { e.preventDefault(); draw(); }; F.onreset = () => setTimeout(draw, 0);
    U.$('#mg').onclick = e => { const b = e.target.closest('[data-mid]'); if (b) ui.viewer(list, b.dataset.mid); };
    draw();
    ui.thenNow(U.$('#tn'), q.pair);

    const drawMine = () => { const m = mine(); U.$('#mine').innerHTML = m.length ? `<h3 class="h3" style="margin-top:22px">Your submissions</h3><div class="media-grid mine-grid">${m.map(tile).join('')}</div>` : ''; };
    U.$('#mine').onclick = e => { const b = e.target.closest('[data-mid]'); if (b) ui.viewer(mine(), b.dataset.mid); };
    drawMine();

    // submission form
    const S = U.$('#sf'); let school = null;
    ui.autocomplete(U.$('#sf-s'), U.$('#sf-ac'), { onPick: r => { school = r.id; U.$('#sf-s').value = HS.sname(r.id); }, noAll: true, filter: r => r.g === 'Schools' && r.id });
    U.$('#sf-s').addEventListener('input', () => { school = null; });
    U.$$('input[name=people]', S).forEach(r => r.onchange = () => { U.$('#sf-min').hidden = S.people.value !== 'yes'; });
    S.onsubmit = async e => {
      e.preventDefault(); const errs = []; const file = S.f.files[0];
      if (!file) errs.push('Choose a photograph or scan to upload.'); else if (file.size > 15e6) errs.push('That file is over 15 MB. Save a smaller copy and try again.');
      if (!S.kind.value) errs.push('Say what the item is.'); if (!S.date.value.trim()) errs.push('Add the year or an approximate date.'); if (!S.title.value.trim()) errs.push('Give it a short title.');
      if (!S.creator.value.trim()) errs.push('Say who made it, or write “Unknown”.'); if (!S.rights.value) errs.push('Answer who owns it now.'); if (!S.people.value) errs.push('Say whether it shows people who could be identified.');
      if (!S.ok.checked) errs.push('Tick the permission box so the association can show it.');
      if (S.byName && !S.byName.value.trim()) errs.push('Add your name so an editor can credit you.'); if (S.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(S.email.value)) errs.push('Add an email address an editor can reply to.');
      const box = U.$('#sf-err'); if (errs.length) { box.hidden = false; box.innerHTML = `<b>Fix ${errs.length === 1 ? 'this' : 'these'} first:</b><ul>${errs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; box.scrollIntoView({ block: 'nearest' }); return; }
      box.hidden = true; let img;
      try { img = await shrink(file); } catch (er) { box.hidden = false; box.textContent = er.message; return; }
      const who = HS.actor();
      const rec = { id: U.uid('md'), status: 'pending', ts: Date.now(), kind: S.kind.value, date: S.date.value.trim(), title: S.title.value.trim(), desc: S.desc.value.trim(), school, creator: S.creator.value.trim(), rights: S.rights.value, people: S.people.value, minors: !!(S.minors && S.minors.checked), credit: S.credit.value.trim(), by: S.byName ? 'guest' : 'me', byName: S.byName ? S.byName.value.trim() : who.name, email: S.email ? S.email.value.trim() : '', data: img.data, w: img.w, h: img.h };
      HS.state.media.unshift(rec);
      HS.audit('media', rec.id, 'submit', null, null, 'Media submitted: ' + rec.title);
      HS.notify('reviewer', `New media to review: ${rec.title}${rec.rights === 'unsure' ? ' (rights unclear)' : ''}${rec.minors ? ' (may show minors)' : ''}`, 'admin.html#media');
      try { HS.persist('media'); } catch (er) { HS.state.media.shift(); box.hidden = false; box.textContent = 'This browser’s demo storage is full. Reset the demo data from the Concept demo button, then try again.'; return; }
      S.reset(); school = null; U.$('#sf-min').hidden = true; drawMine();
      ui.toast('Submitted for review (demo). It stays in this browser.', 'ok', { href: 'portal.html#uploads', label: 'Track it in the portal' });
    };
    if (q.id) { const m = all().find(x => x.id === q.id) || mine().find(x => x.id === q.id); if (m) ui.viewer(list.some(x => x.id === m.id) ? list : [m], m.id); }
  };

  /* ---------- stories ---------- */
  const SAMPLE = 'These are sample features written for this concept from public sources, which each story lists at the end. The association’s own writers and editors would produce the real ones.';
  HS.pages.stories = async (main) => {
    await HS.loadMedia();
    const S = (HS.STORIES || []).slice().sort((a, b) => b.date.localeCompare(a.date));
    const extra = Object.values(HS.state.stories || {}).filter(s => s && s.status === 'published' && s.title);
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Stories']], title: 'Stories from the archive', deck: 'Features built on the record: rivalries, stadiums, coaching moves and what the old newspapers said.' }) + `
      <div class="wrap sec tight"><p class="note" style="margin-bottom:22px">${esc(SAMPLE)}</p>
      <div class="story-list">${S.concat(extra).map((s, k) => { const m = ui.mediaById(s.img); return `<article class="story-row ${k === 0 ? 'lead' : ''}">${m ? `<a class="sr-img" href="story.html?id=${s.id}" tabindex="-1" aria-hidden="true"><img src="${ui.imgSrc(s.img, k !== 0)}" alt="" loading="${k ? 'lazy' : 'eager'}"></a>` : ''}<div><p class="kicker">${esc(s.kind)} · ${esc(U.date(s.date, 'short'))}</p><h2><a href="story.html?id=${s.id}">${esc(s.title)}</a></h2><p>${esc(s.dek)}</p></div></article>`; }).join('')}</div></div>`;
  };

  HS.pages.story = async (main, q) => {
    await HS.loadMedia();
    const s = (HS.STORIES || []).find(x => x.id === q.id) || (HS.state.stories || {})[q.id];
    if (!s) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>We couldn’t find that story</h3><p>It may have been renamed. Browse every feature instead.</p><a class="btn btn-sm btn-red" href="stories.html">All stories</a></div></div>`; return; }
    const srcs = []; const fn = list => (list || []).map(x => { let k = srcs.findIndex(y => y.url === x.url); if (k < 0) { srcs.push(x); k = srcs.length - 1; } return `<sup class="fn"><a href="#src-${k + 1}" id="ref-${k + 1}-${Math.random().toString(36).slice(2, 6)}" aria-label="Source ${k + 1}">${k + 1}</a></sup>`; }).join('');
    const body = (s.body || []).map(([t, l]) => `<p>${esc(t)}${fn(l)}</p>`).join('');
    const others = (HS.STORIES || []).filter(x => x.id !== s.id).slice(0, 3);
    main.innerHTML = `<article class="story">
      <header class="wrap story-h"><ol class="crumbs"><li><a href="index.html">Home</a></li><li><a href="stories.html">Stories</a></li><li>${esc(s.kind)}</li></ol>
        <p class="kicker">${esc(s.kind)} · ${esc(U.date(s.date, 'short'))}</p><h1 class="story-t">${esc(s.title)}</h1><p class="deck">${esc(s.dek)}</p>
        <div class="acts">${ui.shareBtn(s.title)}${ui.citeBtn(s.title)}${ui.printBtn('Print')}</div><p class="small muted story-sample">${ui.tag('d', 'Sample feature')} Written for this concept from the public sources listed at the end. The association’s own writers and editors would produce the real ones.</p></header>
      <div class="wrap story-grid"><div class="story-main">${ui.fig(s.img, { cls: 'st-fig story-fig', eager: true })}${s.note ? `<p class="note small" style="margin:-4px 0 20px">${esc(s.note)}</p>` : ''}
        <div class="prose">${body}</div>
        ${srcs.length ? `<section class="story-src" aria-labelledby="src-h"><h2 class="h3" id="src-h">Sources</h2><ol>${srcs.map((x, k) => `<li id="src-${k + 1}"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}</ol></section>` : ''}
</div>
        <aside class="story-side">${(s.links || []).length ? `<div class="panel"><h2 class="h3">In the archive</h2><ul class="vw-used">${s.links.map(([h, l]) => `<li><a href="${esc(h)}">${esc(l)}</a></li>`).join('')}</ul></div>` : ''}
          <div class="panel"><h2 class="h3">More stories</h2><ul class="vw-used">${others.map(o => `<li><a href="story.html?id=${o.id}">${esc(o.title)}</a></li>`).join('')}</ul><a class="small" href="stories.html">All stories</a></div>
          <div class="panel"><h2 class="h3">Know more?</h2><p class="small">Corrections and old clippings make features like this better.</p>${ui.suggestBtn({ what: 'Story: ' + s.title }, 'Suggest a correction')} <a class="btn btn-sm btn-ghost" href="media.html#submit">${I('upload')}Share a clipping</a></div></aside></div></article>`;
    ui.bindAll(main);
  };
})();

;
/* js/pages/misc.js */
/* HSFHA concept: contribute, about (use policy + production notes), my football history, embed configurator + widget, demo login. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const D = () => HS.db;
  const STATES = () => D().states.map(s => [s.ab, s.name]);
  const vsrc = () => ui.srcLink ? ui.srcLink(D().hsfhaSrc) : `<a href="${esc(D().hsfhaSrc.url)}" target="_blank" rel="noopener">${esc(D().hsfhaSrc.label)}</a>`;
  const schoolPick = (inp, box, onPick) => ui.autocomplete(inp, box, { onPick: r => { inp.value = HS.sname(r.id); onPick(r.id); }, noAll: true, filter: r => r.g === 'Schools' && r.id });

  /* ---------- contribute ---------- */
  HS.pages.contribute = async (main, q) => {
    const hw = D().helpWanted; const st0 = (q.st && HS.stateOf(q.st)) ? q.st.toUpperCase() : (hw.few[0] || 'AL');
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Contribute']], title: 'Help preserve the game', deck: 'Every score in this archive was found and typed in by a volunteer. Here is where the record still has holes, and how to fill one.', right: `<a class="btn btn-gold" href="#request">${I('user')}Request an account</a>` }) + `
      <div class="wrap sec tight">
        <div class="grid2 ct-intro">
          <blockquote class="pull"><p>${esc(hw.text)}</p><footer>${ui.tag('v')} The association’s call for volunteers, ${vsrc()}</footer></blockquote>
          <div><h2 class="h3">Five ways to help</h2><ul class="ways">
            <li><a href="portal.html?st=${st0}#missing-games"><b>Fill in a missing score</b><span>Find the game in an old newspaper and send the result with the page it came from.</span></a></li>
            <li><a href="coaches.html?tab=missing"><b>Name a head coach</b><span>Many seasons have no coach on record. Yearbooks and school histories usually do.</span></a></li>
            <li><a href="media.html#submit"><b>Share a photograph or program</b><span>Team photos and game programs, with permission to show them.</span></a></li>
            <li><a href="portal.html#schools"><b>Adopt a school</b><span>Look after one program’s seasons, schedules and coaches.</span></a></li>
            <li><a href="research.html?flag=unk"><b>Check what’s here</b><span>Spot a wrong score? Every game page has “Suggest a correction”.</span></a></li></ul></div>
        </div>
      </div>
      <section class="sec band" id="gaps" aria-labelledby="gaps-h"><div class="wrap">
        <div class="sh"><div><h2 class="h2" id="gaps-h">Where the record has gaps</h2></div><p class="deck">Pick a state to see what’s missing. Figures marked Verified come from the association’s homepage; the rest are worked out from this concept’s sample archive.</p></div>
        <div class="seg" role="radiogroup" aria-label="State" id="gst">${STATES().map(([ab, n]) => `<label><input type="radio" name="gst" value="${ab}" ${ab === st0 ? 'checked' : ''}><span>${ab}</span></label>`).join('')}</div>
        <div id="gout" aria-live="polite"></div></div></section>
      <section class="sec" aria-labelledby="how-h"><div class="wrap"><div class="sh"><h2 class="h2" id="how-h">How a contribution becomes part of the record</h2></div>
        <ol class="steps-ol"><li><h3>Request an account</h3><p>Tell us which state and schools you know. An administrator approves it.</p></li><li><h3>Claim a gap</h3><p>Pick a missing score, coach or stadium so two people don’t chase the same thing.</p></li><li><h3>Send it with a source</h3><p>A newspaper page, yearbook or program. Uploads are kept with the record.</p></li><li><h3>An editor reviews it</h3><p>They compare it with what’s on file and approve it, or ask a question.</p></li><li><h3>The record updates</h3><p>Both schools’ pages change at once, with your name in the history.</p></li></ol></div></section>
      <section class="sec band" id="request" aria-labelledby="req-h"><div class="wrap grid2">
        <div><h2 class="h2" id="req-h">Request a contributor account</h2><p class="lede">No special experience required. Tell us what you know and where you’d like to start.</p>
          <p class="note"><b>Demonstration.</b> The request is saved in this browser and appears in the admin’s Account Requests queue. No email is sent and no account is created.</p>
          ${(D().thanks || []).length ? `<h3 class="h3" style="margin-top:24px">With thanks</h3><p class="small">The association’s homepage thanks ${D().thanks.map(esc).join(', ')} for their contributions. ${ui.tag('v')} ${vsrc()}</p>` : ''}</div>
        <form class="stack sub-form" id="rq" novalidate>
          <div class="grid2"><label class="fld"><span>Full name</span><input class="inp" name="name" required autocomplete="name"></label><label class="fld"><span>Email</span><input class="inp" type="email" name="email" required autocomplete="email"></label></div>
          <fieldset class="fld"><legend class="lg">States you can help with</legend><div class="st-checks">${STATES().map(([ab, n]) => `<label class="chk"><input type="checkbox" name="st" value="${ab}" ${ab === (q.st || '').toUpperCase() ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</div></fieldset>
          <label class="fld"><span>What would you like to do?</span><select class="inp" name="role"><option value="volunteer">Volunteer contributor: fill gaps and send corrections</option><option value="researcher">Historical researcher: work through assignments with sources</option><option value="chapter_editor">Chapter editor: review other people’s work</option></select></label>
          <label class="fld"><span>Schools, eras or sources you know</span><textarea class="inp" name="interest" rows="3" maxlength="500" placeholder="Wiregrass schools in the 1960s; I have the Dothan Eagle on microfilm"></textarea></label>
          <label class="chk"><input type="checkbox" name="ok" required> I’ll cite a source for what I submit and follow the <a href="about.html#use">use policy</a>.</label>
          <div class="errs" id="rq-err" role="alert" hidden></div>
          <button class="btn btn-red" type="submit">Send request</button></form></div></section>`;
    const drawGaps = ab => {
      const S = HS.stateOf(ab), Q = HS.quality(ab); const byS = new Map(); HS.missingCoaches(ab).forEach(m => { let a = byS.get(m.school); if (!a) byS.set(m.school, a = []); a.push(m.y); }); const mc = [...byS].map(([id, years]) => ({ id, years })).sort((a, b) => b.years.length - a.years.length).slice(0, 8); const mg = HS.missingGames(ab).slice(-8).reverse();
      const few = hw.few.includes(ab), army = hw.army.includes(ab);
      const bar = (l, v) => `<div class="qbar"><span>${l}</span><span class="qb"><i style="width:${Math.round((v || 0) * 100)}%"></i></span><b class="num">${v == null ? '—' : Math.round(v * 100) + '%'}</b></div>`;
      U.$('#gout').innerHTML = `<div class="gap-grid">
        <div class="panel"><h3 class="h3">${esc(S.name)}</h3>${few || army ? `<p class="note small">${ui.tag('v')} The association says ${esc(S.name)} needs ${army ? '“a small army”' : '“a few volunteers”'} to work on its data.</p>` : ''}
          <dl class="kv"><dt>Games on file</dt><dd>${U.n(S.games)} ${ui.tag('v')}</dd><dt>Games with no site</dt><dd>${U.n(S.missingSite)} ${ui.tag('v')}</dd><dt>Seasons covered</dt><dd>${S.from}–2026</dd></dl>
          <p class="small muted" style="margin-top:8px">${vsrc()}</p>
          <h4 class="vw-h">Completeness in the sample archive ${ui.tag('d')}</h4>${bar('Final scores', Q.score)}${bar('Game sites', Q.site)}${bar('Exact dates', Q.date)}${bar('Opponents', Q.opp)}${bar('Head coaches', Q.coach)}
          <a class="btn btn-sm btn-ghost" style="margin-top:12px" href="state.html?s=${ab}&tab=gaps">See ${esc(S.name)}’s gaps by decade</a></div>
        <div class="panel"><h3 class="h3">Seasons with no head coach ${ui.tag('d')}</h3>${mc.length ? `<ul class="gap-list">${mc.map(m => `<li>${ui.schoolLink(m.id, null, { size: 18 })}<span class="muted small">${esc((HS.yearRanges ? HS.yearRanges(m.years) : m.years).join(', '))}</span></li>`).join('')}</ul>` : `<p class="small">None found in the sample.</p>`}
          <a class="btn btn-sm btn-red" href="portal.html?st=${ab}#missing-coaches">Claim one in the portal</a></div>
        <div class="panel"><h3 class="h3">Games with missing details ${ui.tag('d')}</h3>${mg.length ? `<ul class="gap-list">${mg.map(({ g, what }) => `<li><a href="${HS.gameHref(g)}">${esc(HS.sname(g.a, g.an || 'Unknown'))} at ${esc(HS.sname(g.h))}, ${g.y}</a><span class="muted small">${esc(what.join(', '))}</span></li>`).join('')}</ul>` : `<p class="small">None found in the sample.</p>`}
          <a class="btn btn-sm btn-red" href="portal.html?st=${ab}#missing-games">Claim one in the portal</a></div></div>`;
      U.setqp({ st: ab });
    };
    U.$$('#gst input').forEach(r => r.onchange = () => drawGaps(r.value));
    drawGaps(st0);
    const F = U.$('#rq');
    F.onsubmit = e => {
      e.preventDefault(); const errs = []; const sts = U.$$('input[name=st]:checked', F).map(x => x.value);
      if (!F.name.value.trim()) errs.push('Add your full name.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(F.email.value)) errs.push('Add an email address we can reply to.'); if (!sts.length) errs.push('Choose at least one state.'); if (!F.ok.checked) errs.push('Tick the box to agree to cite your sources.');
      const box = U.$('#rq-err'); if (errs.length) { box.hidden = false; box.innerHTML = `<b>Fix ${errs.length === 1 ? 'this' : 'these'} first:</b><ul>${errs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; return; }
      box.hidden = true;
      const rec = { id: U.uid('ac'), name: F.name.value.trim(), email: F.email.value.trim(), st: sts.join(', '), states: sts, role: F.role.value, interest: F.interest.value.trim(), ts: Date.now(), status: 'pending' };
      HS.state.accounts.unshift(rec); HS.audit('account', rec.id, 'request', null, null, 'Account requested: ' + rec.name); HS.notify('admin', `New account request from ${rec.name} (${rec.st})`, 'admin.html#accounts'); HS.persist('account');
      F.reset(); ui.toast('Request saved (demo). No email was sent.', 'ok', { href: 'admin.html#accounts', label: 'See it in the admin queue' });
    };
  };

  /* ---------- about ---------- */
  HS.pages.about = async (main) => {
    const T = D().totals;
    const ROWS = [
      ['Archive data', 'A small set of public facts, each cited, plus generated sample games and seasons labelled Demo.', 'Reads the association’s existing database through a read-only API. No migration is needed to launch.'],
      ['Search', 'An index of the sample archive built in the browser.', 'A server-side search index (for example PostgreSQL full-text or Typesense) refreshed as records change.'],
      ['Large tables', 'About ten thousand sample games, loaded once.', 'Paged and filtered on the server. The browser never loads millions of rows.'],
      ['Accounts and roles', 'A role switcher for the demo. It grants nothing.', 'Real sign-in with verified email, and permissions enforced on the server for every request.'],
      ['Corrections and approvals', 'Stored in this browser’s local storage.', 'A moderation queue in the database, with an audit log and one-click restore.'],
      ['Uploads', 'Images shrunk and kept in this browser.', 'Object storage with virus scanning, rights metadata and private originals.'],
      ['CSV imports', 'Validated and applied in the browser, with rollback.', 'A staged import job that checks rows against the database before anything is written, kept as a batch that can be undone.'],
      ['Email', 'None sent. Notifications appear in the portal.', 'Transactional email for account approval, review results and assignment reminders.'],
      ['Photos and logos', 'Licensed or public-domain photos with credits. School marks are concept monograms.', 'School logos only with each school’s permission. Member uploads shown only after rights review.'],
      ['Hosting', 'Static files on a private preview link, marked noindex.', 'The association’s domain, with caching, backups and uptime monitoring.']
    ];
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['About']], title: 'About the association', deck: esc(D().welcome) }) + `
      <div class="wrap sec tight"><div class="about-grid">
        <div class="prose"><p>${esc(D().founded.text)} ${ui.tag('v')}</p><p>Today the archive covers ${T.states} states: ${U.n(T.games)} games and ${U.n(T.schools)} schools from ${T.from} to ${T.to}, with ${esc(T.coachesText)} head coaches. ${ui.tag('v')}</p><p class="small">${vsrc()}</p></div>
        <div class="panel"><h2 class="h3">The eleven state archives</h2><table class="ledger compact"><thead><tr><th>State</th><th class="r">Games</th><th class="r">Since</th></tr></thead><tbody>${D().states.map(s => `<tr><td><a href="state.html?s=${s.ab}">${esc(s.name)}</a></td><td class="r num">${U.n(s.games)}</td><td class="r num">${s.from}</td></tr>`).join('')}</tbody></table><p class="small muted">${ui.tag('v')} ${vsrc()}</p></div></div></div>
      <section class="sec band" id="use" aria-labelledby="use-h"><div class="wrap grid2">
        <div><h2 class="h2" id="use-h">Using the archive</h2><p class="lede">${esc(D().policy)} ${ui.tag('v')}</p><p>When you quote a score, a record or a list, credit the association with the line below. If you want to republish a large part of the archive, ask first.</p></div>
        <div class="panel"><h3 class="h3">How to credit</h3><div class="cite-box"><p id="att">${esc(ui.cite('High School Football Historians Association', 'https://hsfha.org/').replace(/^High School Football Historians Association\. /, ''))}</p><button class="btn btn-xs btn-ghost" type="button" id="att-c">${I('copy')}Copy</button></div><p class="small muted">Every school, season, game and record page has its own “Copy citation” button that fills in the page’s link.</p></div></div></section>
      <section class="sec" id="integration" aria-labelledby="int-h"><div class="wrap"><div class="sh"><div><h2 class="h2" id="int-h">Production notes</h2></div><p class="deck">What this concept does in the browser, and what the real site would need. It is built to sit on top of the association’s existing database, not to replace it.</p></div>
        <div class="tscroll"><table class="ledger notes-t"><thead><tr><th>Area</th><th>In this concept</th><th>In production</th></tr></thead><tbody>${ROWS.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
        <p class="small muted" style="margin-top:12px">Nothing here writes to the association’s website, database or servers. Reset the demo at any time from the Concept demo button.</p></div></section>
      <section class="sec band" id="contact" aria-labelledby="ct-h"><div class="wrap grid2">
        <div><h2 class="h2" id="ct-h">Contact the association</h2><p class="lede">Questions about a record, permission to republish, or an offer to help.</p><p class="note"><b>Demonstration.</b> Messages are saved in this browser. Nothing is sent.</p></div>
        <form class="stack sub-form" id="ct" novalidate><div class="grid2"><label class="fld"><span>Name</span><input class="inp" name="n" required autocomplete="name"></label><label class="fld"><span>Email</span><input class="inp" type="email" name="e" required autocomplete="email"></label></div>
          <label class="fld"><span>Topic</span><select class="inp" name="t"><option>A record or score</option><option>Permission to republish</option><option>Volunteering</option><option>Something else</option></select></label>
          <label class="fld"><span>Message</span><textarea class="inp" name="m" rows="4" required maxlength="1500"></textarea></label><div class="errs" id="ct-err" role="alert" hidden></div><button class="btn btn-red" type="submit">Send message</button></form></div></section>`;
    U.$('#att-c').onclick = async () => ui.toast((await U.copy(U.$('#att').textContent)) ? 'Credit line copied.' : 'Copy failed. Select the text instead.', 'ok');
    const F = U.$('#ct'); F.onsubmit = e => { e.preventDefault(); const errs = []; if (!F.n.value.trim()) errs.push('Add your name.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(F.e.value)) errs.push('Add an email address.'); if (!F.m.value.trim()) errs.push('Write a message.');
      const box = U.$('#ct-err'); if (errs.length) { box.hidden = false; box.innerHTML = `<ul>${errs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; return; } box.hidden = true;
      HS.state.notes.unshift({ id: U.uid('ct'), ts: Date.now(), kind: 'contact', name: F.n.value.trim(), email: F.e.value.trim(), topic: F.t.value, msg: F.m.value.trim() }); HS.persist('contact'); F.reset(); ui.toast('Message saved in this browser (demo). Nothing was sent.', 'ok'); };
  };

  /* ---------- my football history ---------- */
  const ROLEW = { player: 'Played', coach: 'Coached', band: 'Marched in the band', cheer: 'Cheered', fan: 'Watched', staff: 'Worked' };
  HS.pages['my-history'] = async (main, q) => {
    HS.state.mine = HS.state.mine || [];
    // a shared link carries the entries in the URL (read-only view)
    const shared = q.h ? String(q.h).split('|').map(x => { const [id, a, b, r] = x.split(':'); return HS.school(id) ? { id, from: +a, to: +b || +a, role: ROLEW[r] ? r : 'fan' } : null; }).filter(Boolean) : null;
    const list = () => shared || HS.state.mine;
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['My football history']], title: 'My football history', deck: shared ? 'A football history someone shared with you.' : 'Add the schools and years you were there, and see those seasons: the records, the coaches, the big games. Save schools and rivalries to come back to.' }) + `
      <div class="wrap sec tight">${shared ? `<p class="note">You’re viewing a shared history. <a href="my-history.html">Start your own</a>.</p>` : `
        <form class="filters" id="mh-f"><label class="fld" style="position:relative;flex:2"><span>School</span><input class="inp" id="mh-s" type="search" placeholder="Search a school" role="combobox" aria-autocomplete="list" aria-controls="mh-ac" aria-expanded="false" autocomplete="off"><div class="ac" id="mh-ac" role="listbox" hidden></div></label>
          <label class="fld"><span>From</span><input class="inp" name="a" inputmode="numeric" placeholder="1996" maxlength="4"></label><label class="fld"><span>To</span><input class="inp" name="b" inputmode="numeric" placeholder="1999" maxlength="4"></label>
          <label class="fld"><span>You</span><select class="inp" name="r">${Object.entries(ROLEW).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><button class="btn btn-red" type="submit">${I('plus')}Add</button></form><p class="errs" id="mh-err" role="alert" hidden></p>`}
        <div id="mh-out"></div></div>
      ${shared ? '' : `<section class="sec band" aria-labelledby="sv-h"><div class="wrap"><div class="sh"><h2 class="h2" id="sv-h">Saved</h2><p class="deck">Use the Save button on any school, coach, season, game or rivalry. Saves stay in this browser.</p></div><div id="saved"></div></div></section>`}`;
    const draw = () => {
      const L = list(); const out = U.$('#mh-out');
      if (!L.length) { out.innerHTML = `<div class="empty"><h3>Start with your school</h3><p>Add a school and the years you were there. Try Hoover, 1996 to 1999.</p></div>`; return; }
      out.innerHTML = `<div class="mh-acts">${shared ? '' : `<button class="btn btn-sm btn-ghost" type="button" id="mh-share">${I('share')}Share my history</button>`}${ui.printBtn('Print')}</div>` + L.map((e, k) => {
        const s = HS.school(e.id); const ss = HS.seasons(e.id).filter(x => x.y >= e.from && x.y <= e.to); const r = { w: 0, l: 0, t: 0 }; ss.forEach(x => { r.w += x.w; r.l += x.l; r.t += x.t; });
        const titles = ss.filter(x => x.champ); const coaches = [...new Set(ss.map(x => x.coach).filter(Boolean))].map(c => HS.coach(c)).filter(Boolean);
        const big = ss.flatMap(x => HS.seasonGames(e.id, x.y)).filter(g => g.rd || (HS.ptsFor(g, e.id) != null && Math.abs(HS.ptsFor(g, e.id) - HS.ptsAg(g, e.id)) <= 3)).slice(-4);
        return `<article class="mh-card" style="--tc:${ui.teamColors(s).c}"><header>${ui.mono(s, 52)}<div><p class="kicker">${esc(ROLEW[e.role])} · ${e.from === e.to ? e.from : e.from + '–' + e.to}</p><h2><a href="school.html?id=${e.id}">${esc(HS.nameIn(s, e.to))} ${esc(s.m || '')}</a></h2></div>${shared ? '' : `<button class="btn btn-xs btn-ghost" type="button" data-rm="${k}" aria-label="Remove ${esc(s.n)} ${e.from}–${e.to}">${I('trash')}Remove</button>`}</header>
          ${ss.length ? `<div class="statrow"><div><b class="num">${HS.recText(r)}</b><span>record in those seasons</span></div><div><b class="num">${titles.length}</b><span>state title${titles.length === 1 ? '' : 's'}${titles.length ? ' (' + titles.map(x => x.y).join(', ') + ')' : ''}</span></div><div><b class="num">${ss.length}</b><span>season${ss.length === 1 ? '' : 's'} on record</span></div></div>
          <div class="mh-body"><div><h3 class="vw-h">Season by season</h3><ul class="gap-list mh-ss">${ss.map(x => `<li><a href="season.html?id=${e.id}&y=${x.y}">${x.y}</a><span class="num">${HS.recText(x)}</span><span class="small muted">${esc(x.finish || '')}</span></li>`).join('')}</ul></div>
          <div><h3 class="vw-h">Head coach${coaches.length === 1 ? '' : 'es'}</h3><p>${coaches.length ? coaches.map(c => ui.coachLink ? ui.coachLink(c.id) : esc(c.n)).join(', ') : ui.tag('m', 'Not on record')}</p>${big.length ? `<h3 class="vw-h">Games to remember</h3><ul class="gap-list">${big.map(g => `<li><a href="${HS.gameHref(g)}">${g.y} ${esc(g.rd ? HS.roundName(g) : 'vs. ' + HS.oppName(g, e.id))}</a><span>${ui.score(g, e.id)}</span></li>`).join('')}</ul>` : ''}</div></div>
          <p class="small muted">${(gs => { const v = gs.filter(g => g.vf === 'v').length; return v === gs.length ? ui.tag('v') + ' Every game here is cited.' : v ? ui.tag('d') + ` ${v} of ${gs.length} games are cited; the rest are sample data.` : ui.tag('d') + ' These seasons are sample data.'; })(ss.flatMap(x => HS.seasonGames(e.id, x.y)))}</p>` : `<p class="small">No seasons on record for ${esc(s.n)} in those years yet. <a href="contribute.html?st=${s.st}#gaps">Help fill them in</a>.</p>`}</article>`;
      }).join('');
      U.$$('[data-rm]', out).forEach(b => b.onclick = () => { HS.state.mine.splice(+b.dataset.rm, 1); HS.persist('mine'); draw(); });
      const sh = U.$('#mh-share'); if (sh) sh.onclick = async () => { const url = location.origin + location.pathname + '?h=' + encodeURIComponent(HS.state.mine.map(e => [e.id, e.from, e.to, e.role].join(':')).join('|')); ui.toast((await U.copy(url)) ? 'Link copied. It shows this history read-only.' : 'Copy failed.', 'ok'); };
      ui.bindAll(out);
    };
    if (!shared) {
      let pick = null; schoolPick(U.$('#mh-s'), U.$('#mh-ac'), id => { pick = id; }); U.$('#mh-s').addEventListener('input', () => { pick = null; });
      const F = U.$('#mh-f'); F.onsubmit = e => { e.preventDefault(); const a = +F.a.value, b = +(F.b.value || F.a.value); const err = U.$('#mh-err');
        const m = !pick ? 'Choose a school from the list.' : !(a >= 1892 && a <= 2026) ? 'Enter a starting year between 1892 and 2026.' : !(b >= a && b <= 2026) ? 'The end year must be the same as or after the start year.' : b - a > 12 ? 'Keep it to 12 seasons or fewer per entry.' : '';
        if (m) { err.hidden = false; err.textContent = m; return; } err.hidden = true;
        HS.state.mine.unshift({ id: pick, from: a, to: b, role: F.r.value }); HS.persist('mine'); F.reset(); U.$('#mh-s').value = ''; pick = null; draw(); };
      const sv = () => { const f = HS.state.favorites; const blocks = [['schools', 'Schools', id => ui.schoolLink(id)], ['coaches', 'Coaches', id => ui.coachLink ? ui.coachLink(id) : esc(id)], ['rivalries', 'Rivalries', id => { const [a, b] = id.split('|'); return HS.school(a) && HS.school(b) ? `<a href="${HS.rivalryHref ? HS.rivalryHref(a, b) : `rivalry.html?a=${a}&b=${b}`}">${esc(HS.sname(a))} vs. ${esc(HS.sname(b))}</a>` : esc(id); }], ['seasons', 'Seasons', id => { const [s, y] = id.split('|'); return `<a href="season.html?id=${s}&y=${y}">${esc(HS.sname(s))} ${y}</a>`; }], ['games', 'Games', id => { const g = HS.game(id); return g ? `<a href="${HS.gameHref(g)}">${esc(HS.sname(g.a, g.an || 'Unknown opponent'))} at ${esc(HS.sname(g.h))}, ${g.y}</a>` : esc(id); }]].filter(([k]) => (f[k] || []).length);
        U.$('#saved').innerHTML = blocks.length ? `<div class="saved-grid">${blocks.map(([k, l, r]) => `<div class="panel"><h3 class="h3">${l}</h3><ul class="gap-list">${f[k].map(id => `<li>${r(id)}<button class="btn btn-xs btn-ghost" type="button" data-unfav="${k}" data-uid="${esc(id)}" aria-label="Remove from saved">${I('x')}</button></li>`).join('')}</ul></div>`).join('')}</div>` : `<div class="empty"><h3>Nothing saved yet</h3><p>Open a school such as <a href="school.html?id=al-auburn">Auburn</a> and press Save.</p></div>`;
        U.$$('[data-unfav]', U.$('#saved')).forEach(b => b.onclick = () => { HS.fav.toggle(b.dataset.unfav, b.dataset.uid); sv(); }); };
      sv();
    }
    draw();
  };

  /* ---------- embeddable widget ---------- */
  const THEMES = { school: 'School colours', navy: 'Archive navy', light: 'Light' };
  const SHOW = [['rec', 'All-time record'], ['titles', 'State titles'], ['last', 'Last five seasons'], ['coach', 'Head coach']];
  HS.pages.widget = async (main, q) => {
    document.documentElement.classList.add('wdg-doc');
    const s = HS.school(q.id || 'al-auburn'); const theme = THEMES[q.theme] ? q.theme : 'school'; const show = (q.show || 'rec,titles,last,coach').split(',');
    if (!s) { main.innerHTML = `<div class="wdg"><p>School not found.</p></div>`; return; }
    const tc = ui.teamColors(s); const car = HS.career(s.id); const ss = HS.seasons(s.id).slice(-5).reverse(); const T = HS.titles(s.id); const coach = s.coachNow;
    const rec = s.total ? `${s.total.w}–${s.total.l}–${s.total.t}` : HS.recText(car);
    const href = new URL('school.html?id=' + s.id, location.href).href;
    main.innerHTML = `<div class="wdg wdg-${theme}" style="--tc:${tc.c};--tt:${tc.t};--ta:${tc.alt}"><header>${ui.mono(s, 46)}<div><b>${esc(s.full || s.n)}</b><span>${esc(s.m || '')} · ${esc(s.city || '')}, ${esc(s.st)}</span></div></header>
      ${show.includes('rec') ? `<div class="wdg-rec"><b class="num">${rec}</b><span>All-time record${s.total ? ` through ${s.total.thru}` : ''} ${s.total ? ui.tag('v') : ui.tag('d')}</span></div>` : ''}
      ${show.includes('titles') ? `<div class="wdg-row"><span>State titles</span><b>${T.length ? (T.length > 3 ? `${T.length}, latest ${T[T.length - 1].y}` : `${T.length} (${T.map(c => c.y).join(', ')})`) : 'None on record'}</b></div>` : ''}
      ${show.includes('coach') ? `<div class="wdg-row"><span>Head coach</span><b>${esc(coach || 'Not on record')}</b></div>` : ''}
      ${show.includes('last') && ss.length ? `<table class="wdg-t"><caption>Recent seasons</caption><tbody>${ss.map(x => `<tr><th scope="row">${x.y}</th><td class="num">${HS.recText(x)}</td><td>${esc(x.finish || '')}</td></tr>`).join('')}</tbody></table>` : ''}
      <footer><a href="${esc(href)}" target="_blank" rel="noopener">Full history</a><span>${ui.emblem ? '' : ''}High School Football Historians Association</span></footer>
      ${ss.some(x => x.demo) || !s.total ? `<p class="wdg-demo">Concept widget: includes sample data.</p>` : ''}</div>`;
  };
  HS.pages.embed = async (main, q) => {
    let id = HS.school(q.id) ? q.id : 'al-auburn'; let theme = THEMES[q.theme] ? q.theme : 'school'; let show = (q.show || 'rec,titles,last,coach').split(',').filter(k => SHOW.some(x => x[0] === k));
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['School history widget']], title: 'School history widget', deck: 'Put a school’s record on a booster club site, a team page or a newspaper story. It updates itself when the archive does.' }) + `
      <div class="wrap sec tight"><div class="embed-grid"><div>
        <form class="stack sub-form" id="ef"><label class="fld" style="position:relative"><span>School</span><input class="inp" id="ef-s" type="search" value="${esc(HS.sname(id))}" role="combobox" aria-autocomplete="list" aria-controls="ef-ac" aria-expanded="false" autocomplete="off"><div class="ac" id="ef-ac" role="listbox" hidden></div></label>
          <fieldset class="fld"><legend class="lg">Look</legend><div class="seg">${Object.entries(THEMES).map(([k, v]) => `<label><input type="radio" name="th" value="${k}" ${k === theme ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>
          <fieldset class="fld"><legend class="lg">Show</legend>${SHOW.map(([k, v]) => `<label class="chk"><input type="checkbox" name="sh" value="${k}" ${show.includes(k) ? 'checked' : ''}> ${v}</label>`).join('')}</fieldset></form>
        <h2 class="h3" style="margin-top:22px">Embed code</h2><div class="cite-box"><code id="ec"></code><button class="btn btn-xs btn-ghost" type="button" id="ec-c">${I('copy')}Copy code</button></div>
        <p class="small muted">In production the widget would be served from the association’s domain and cached, so it adds almost no load to the host site. This concept’s widget shows sample data where the record isn’t verified.</p></div>
        <div><p class="small muted" style="margin:0 0 6px">Live preview</p><iframe id="ep" title="School history widget preview" loading="lazy"></iframe></div></div></div>`;
    const draw = () => { const qs = `id=${id}${theme !== 'school' ? '&theme=' + theme : ''}${show.length < SHOW.length ? '&show=' + show.join(',') : ''}`; U.setqp({ id, theme: theme !== 'school' ? theme : null, show: show.length < SHOW.length ? show.join(',') : null }); const src = new URL('widget.html?' + qs, location.href).href; U.$('#ep').src = 'widget.html?' + qs; U.$('#ec').textContent = `<iframe src="${src}" title="${HS.sname(id)} football history" width="360" height="520" style="border:0" loading="lazy"></iframe>`; };
    schoolPick(U.$('#ef-s'), U.$('#ef-ac'), v => { id = v; draw(); });
    U.$('#ef').onchange = () => { theme = U.$('input[name=th]:checked').value; show = U.$$('input[name=sh]:checked').map(x => x.value); if (!show.length) { show = ['rec']; U.$('input[name=sh][value=rec]').checked = true; } draw(); };
    U.$('#ec-c').onclick = async () => ui.toast((await U.copy(U.$('#ec').textContent)) ? 'Embed code copied.' : 'Copy failed. Select the code instead.', 'ok');
    draw();
  };

  /* ---------- login (demo role chooser) ---------- */
  const ROLEDESC = { national_admin: 'Everything, in every state: approvals, imports, permissions and settings.', state_admin: 'Runs Alabama: approves corrections, imports data, manages accounts.', chapter_editor: 'Reviews and edits Georgia records and assigns research.', researcher: 'Works on assignments in Alabama and Georgia and uploads sources.', volunteer: 'Claims missing records and sends corrections with sources.', member: 'Saves schools and sends corrections.', public: 'Browses and cites the archive. No sign-in.' };
  HS.pages.login = async (main) => {
    const cur = HS.state.role || 'public';
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Member login']], title: 'Member login', deck: 'Choose a demo role to see the archive as that person would.' }) + `
      <div class="wrap sec tight"><p class="note red" style="margin-bottom:20px"><b>This is a demonstration, not security.</b> Switching roles here only changes what this browser shows. In production, people sign in with a verified account and the server checks every permission; nothing in the browser can grant access.</p>
        <div class="role-grid" role="group" aria-label="Demo roles">${Object.entries(HS.ROLES).map(([k, r]) => `<button type="button" class="role-c" data-role="${k}" aria-pressed="${k === cur}"><b>${esc(r.label)}</b><span>${esc(ROLEDESC[k] || '')}</span><span class="rc-scope">${r.scope === 'all' ? 'All states' : r.scope.length ? r.scope.join(', ') : 'No state access'}</span></button>`).join('')}</div>
        <p class="small" style="margin-top:18px">New here? <a href="contribute.html#request">Request a contributor account</a>.</p></div>`;
    U.$$('[data-role]').forEach(b => b.onclick = () => { const k = b.dataset.role; HS.setRole(k); U.$$('[data-role]').forEach(x => x.setAttribute('aria-pressed', x === b)); const adm = ['national_admin', 'state_admin', 'chapter_editor'].includes(k);
      ui.toast(k === 'public' ? 'Signed out of the demo.' : `Now viewing as ${HS.ROLES[k].label} (demo).`, 'ok', k === 'public' ? null : { href: adm ? 'admin.html' : k === 'member' ? 'my-history.html' : 'portal.html', label: adm ? 'Open admin' : k === 'member' ? 'Open my history' : 'Open the portal' }); });
  };
})();

;
/* js/pages/research.js */
/* HSFHA concept: Research tools (combinable filters in the URL, coverage, export, citation, print),
   the rule-based Research Assistant (no AI service: it answers only from archive records and shows its steps),
   the Historical Scoreboard, full Search and the Stadium directory. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const FLAGS = [['unk', 'Score unknown'], ['ri', 'Result unknown'], ['uo', 'Opponent unknown'], ['site', 'Site unknown'], ['du', 'Date unconfirmed'], ['X', 'Disputed'], ['FF', 'Forfeit'], ['C', 'Cancelled'], ['sus', 'Flagged score'], ['dup', 'Possible duplicate']];
  const flagOf = (g, f) => f === 'site' ? g.site === '?' : f === 'X' || f === 'FF' || f === 'C' ? g.stt === f : f === 'unk' ? (g.hs == null && g.stt !== 'C') : !!g[f];
  const EXPORT_MAX = 2000;

  // apply a filter object to the archive's games
  HS.filterGames = f => {
    let gs = f.school ? HS.gamesOf(f.school) : HS.games();
    const me = f.school;
    return gs.filter(g => {
      if (f.st && g.st !== f.st) return false;
      if (f.opp && !(g.h === f.opp || g.a === f.opp)) return false;
      if (f.from && g.y < +f.from) return false; if (f.to && g.y > +f.to) return false;
      if (f.type === 'reg' && g.rd) return false; if (f.type === 'post' && !g.rd) return false; if (f.type === 'final' && g.rd !== 'F') return false;
      if (f.site) { if (f.site === 'N' || f.site === '?') { if (g.site !== f.site) return false; } else if (me) { if (HS.ha(g, me) !== f.site) return false; } }
      if (f.res && me) { const r = HS.resFor(g, me); if (f.res === 'U' ? r != null && r !== 'C' : r !== f.res) return false; }
      if (f.vf === 'v' && g.vf !== 'v') return false; if (f.vf === 'd' && g.vf === 'v') return false;
      if (f.flag && !f.flag.split(',').every(x => flagOf(g, x))) return false;
      if (f.margin && (g.hs == null || Math.abs(g.hs - g.as) < +f.margin)) return false;
      return true;
    });
  };

  HS.pages.research = async (main, q) => {
    const KEYS = ['mode', 'st', 'school', 'opp', 'from', 'to', 'type', 'site', 'res', 'vf', 'flag', 'margin', 'champ', 'unb', 'nocoach', 'minw'];
    const f = {}; KEYS.forEach(k => { if (q[k]) f[k] = q[k]; }); if (q.q === 'undefeated') { f.mode = 'seasons'; f.unb = '1'; }
    const sOpts = HS.featured().concat(HS.schools().filter(s => !s.ft && HS.gamesOf(s.id).length > 40).sort((a, b) => a.n.localeCompare(b.n)));
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Research']], title: 'Research tools', deck: 'Combine filters to find any set of games or seasons, then cite, print or export what you find. The link always reflects your filters, so a search can be shared.', right: `<button class="btn btn-gold" type="button" id="ra-open">${I('search')}Ask the Research Assistant</button>` }) + `
      <div class="wrap sec tight"><div id="ra" hidden></div><div class="rs-grid">
        <form class="rs-side" id="rs" aria-label="Filters">
          <fieldset class="fld"><legend>Find</legend><div class="seg">${[['', 'Games'], ['seasons', 'Seasons']].map(([v, l]) => `<label><input type="radio" name="mode" value="${v}" ${(f.mode || '') === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
          <label class="fld"><span>State</span><select class="inp" name="st"><option value="">Any state</option><option value="AL">Alabama</option><option value="GA">Georgia</option></select></label>
          <label class="fld"><span>School</span><select class="inp" name="school"><option value="">Any school</option>${sOpts.map(s => `<option value="${s.id}">${esc(s.n)}${s.ft ? '' : ' (' + s.st + ')'}</option>`).join('')}</select></label>
          <div data-m="games"><label class="fld"><span>Opponent</span><select class="inp" name="opp"><option value="">Any opponent</option>${sOpts.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join('')}</select></label></div>
          <div class="cols-2" style="gap:8px"><label class="fld"><span>From</span><input class="inp" name="from" inputmode="numeric" placeholder="1892" maxlength="4"></label><label class="fld"><span>To</span><input class="inp" name="to" inputmode="numeric" placeholder="2026" maxlength="4"></label></div>
          <div data-m="games">
            <label class="fld"><span>Game type</span><select class="inp" name="type"><option value="">All games</option><option value="reg">Regular season</option><option value="post">Playoffs</option><option value="final">State finals</option></select></label>
            <label class="fld"><span>Result (for the school)</span><select class="inp" name="res"><option value="">Any result</option><option value="W">Wins</option><option value="L">Losses</option><option value="T">Ties</option><option value="U">Result unknown</option></select></label>
            <label class="fld"><span>Site</span><select class="inp" name="site"><option value="">Any site</option><option value="H">Home (for the school)</option><option value="A">Away (for the school)</option><option value="N">Neutral</option><option value="?">Unknown</option></select></label>
            <label class="fld"><span>Winning margin at least</span><input class="inp" name="margin" inputmode="numeric" placeholder="e.g. 21"></label>
            <fieldset class="fld"><legend>Data gaps and status</legend>${FLAGS.map(([k, l]) => `<label class="chk"><input type="checkbox" name="flag" value="${k}"> ${l}</label>`).join('')}</fieldset>
            <label class="fld"><span>Verification</span><select class="inp" name="vf"><option value="">All records</option><option value="v">Verified only</option><option value="d">Demo only</option></select></label>
          </div>
          <div data-m="seasons">
            <label class="chk"><input type="checkbox" name="unb" value="1"> Unbeaten seasons</label><label class="chk"><input type="checkbox" name="champ" value="1"> State champions</label><label class="chk"><input type="checkbox" name="nocoach" value="1"> Head coach missing</label>
            <label class="fld"><span>At least this many wins</span><input class="inp" name="minw" inputmode="numeric" placeholder="e.g. 10"></label>
          </div>
          <p class="err-msg small" role="alert" hidden></p>
          <button class="btn btn-ghost btn-sm" type="button" id="rs-x">Clear all filters</button>
        </form>
        <div><div class="rs-active" id="act" aria-live="polite"></div><div id="sum"></div><div class="row no-print" style="margin:12px 0"><button class="btn btn-sm btn-red" type="button" id="exp">${I('download')}Export CSV</button>${ui.citeBtn('HSFHA archive search')}${ui.printBtn('Print results')}${ui.shareBtn('HSFHA archive search')}</div><div id="out"></div></div>
      </div></div>`;
    ui.bindAll(main);
    const F = U.$('#rs');
    const put = () => { KEYS.forEach(k => { const el = F.elements[k]; if (!el) return; if (k === 'flag') U.$$('[name=flag]', F).forEach(c => c.checked = (f.flag || '').split(',').includes(c.value)); else if (el.length && el[0] && el[0].type === 'radio') U.$$(`[name=${k}]`, F).forEach(r => r.checked = r.value === (f[k] || '')); else if (el.type === 'checkbox') el.checked = !!f[k]; else el.value = f[k] || ''; }); };
    const read = () => { KEYS.forEach(k => { const el = F.elements[k]; if (!el) return; let v; if (k === 'flag') v = U.$$('[name=flag]:checked', F).map(c => c.value).join(','); else if (el.length && el[0] && el[0].type === 'radio') v = (U.$$(`[name=${k}]:checked`, F)[0] || {}).value; else if (el.type === 'checkbox') v = el.checked ? '1' : ''; else v = el.value.trim(); if (v) f[k] = v; else delete f[k]; }); };
    let tbl = null;
    const run = () => {
      const err = U.$('.err-msg', F); err.hidden = true;
      for (const k of ['from', 'to', 'margin', 'minw']) if (f[k] && !/^\d+$/.test(f[k])) { err.textContent = `“${f[k]}” isn’t a number. Use digits only, like 1965.`; err.hidden = false; return; }
      if (f.from && f.to && +f.from > +f.to) { err.textContent = 'The “From” year is after the “To” year. Swap them to see results.'; err.hidden = false; return; }
      const seasons = f.mode === 'seasons'; U.$$('[data-m]', F).forEach(d => d.hidden = d.dataset.m !== (seasons ? 'seasons' : 'games'));
      U.setqp(Object.assign({}, ...KEYS.map(k => ({ [k]: f[k] || null })), { q: null }));
      // active filter chips
      const lab = { st: v => HS.stateOf(v).name, school: v => HS.sname(v), opp: v => 'vs. ' + HS.sname(v), from: v => 'From ' + v, to: v => 'To ' + v, type: v => ({ reg: 'Regular season', post: 'Playoffs', final: 'State finals' })[v], site: v => ({ H: 'Home', A: 'Away', N: 'Neutral', '?': 'Site unknown' })[v], res: v => ({ W: 'Wins', L: 'Losses', T: 'Ties', U: 'Result unknown' })[v], vf: v => v === 'v' ? 'Verified only' : 'Demo only', flag: v => v.split(',').map(x => (FLAGS.find(z => z[0] === x) || [])[1]).join(' + '), margin: v => 'Margin ' + v + '+', champ: () => 'Champions', unb: () => 'Unbeaten', nocoach: () => 'Coach missing', minw: v => v + '+ wins' };
      U.$('#act').innerHTML = KEYS.filter(k => k !== 'mode' && f[k]).map(k => `<button type="button" data-k="${k}" aria-label="Remove filter ${esc(lab[k] ? lab[k](f[k]) : f[k])}">${esc(lab[k] ? lab[k](f[k]) : f[k])}${I('x')}</button>`).join('') || '<span class="small muted">No filters yet. Every game in the archive is included.</span>';
      U.$$('#act button').forEach(b => b.onclick = () => { delete f[b.dataset.k]; put(); run(); });
      if (seasons) return runSeasons();
      if ((f.res || (f.site && f.site !== 'N' && f.site !== '?')) && !f.school) U.$('#act').insertAdjacentHTML('beforeend', '<span class="small" style="color:var(--red-deep)">Pick a school for “result” and “home/away” to apply.</span>');
      const gs = HS.filterGames(f); const me = f.school;
      const r = me ? HS.rec(gs, me) : null; const ver = gs.filter(g => g.vf === 'v').length;
      U.$('#sum').innerHTML = `<div class="statrow"><div><b class="num">${U.n(gs.length)}</b><span>games match</span></div>${r ? `<div><b class="num">${HS.recText(r)}</b><span>${esc(HS.sname(me))} record</span></div>` : ''}<div><b class="num">${U.n(ver)}</b><span>verified</span></div><div><b class="num">${U.p1(gs.length ? gs.filter(g => g.hs != null).length / gs.length : null)}</b><span>with a known score</span></div></div>${coverage(gs)}`;
      const cols = [
        { k: 'd', label: 'Date', sort: g => g.d || String(g.y), render: g => `<a href="${HS.gameHref(g)}">${g.d ? U.date(g.d, 'short') : g.y}</a>` },
        { k: 'm', label: 'Game', sort: g => HS.sname(g.h), render: g => `<span class="vsl">${me ? `${HS.ha(g, me) === 'A' ? '<span class="muted">at</span>' : g.site === 'N' ? '<span class="muted">vs.</span>' : ''}${HS.opp(g, me) ? ui.schoolLink(HS.opp(g, me), g.y, { size: 20 }) : ui.tag('m', g.an || 'Unknown')}` : `${ui.schoolLink(g.a, g.y, { size: 20, fallback: g.an || 'Unknown opponent' })} <span class="muted">${g.site === 'N' ? 'vs.' : 'at'}</span> ${ui.schoolLink(g.h, g.y, { size: 20 })}`}</span>` },
        { k: 's', label: 'Score', nosort: true, render: g => me ? ui.score(g, me) : `<span class="num">${HS.scoreText(g)}</span>` },
        { k: 'rd', label: 'Type', sort: g => g.rd ? HS.RORD[g.rd] : 0, render: g => g.rd ? esc(HS.roundName(g)) : '<span class="small muted">Regular</span>' },
        { k: 'v', label: 'Status', nosort: true, render: g => ui.vtag(g) + ' ' + ui.gameStatus(g) }
      ];
      if (tbl && tbl.mode === 'g') tbl.t.rows = gs; else tbl = { mode: 'g', t: ui.table(U.$('#out'), cols, gs, { sortKey: 'd', sortDir: 'desc', pageSize: 25, caption: 'Matching games', empty: { title: 'No games match', text: 'Remove a filter (select a chip above to drop it) or widen the years.' } }) };
      lastRows = gs; lastMode = 'g';
    };
    let lastRows = [], lastMode = 'g';
    const runSeasons = () => {
      const ids = f.school ? [f.school] : HS.featured().filter(s => !f.st || s.st === f.st).map(s => s.id);
      const rows = ids.flatMap(id => HS.seasons(id).map(x => Object.assign({ id }, x))).filter(x => (!f.from || x.y >= +f.from) && (!f.to || x.y <= +f.to) && (!f.unb || x.undefeated) && (!f.champ || x.champ) && (!f.nocoach || !x.coach) && (!f.minw || x.w >= +f.minw));
      U.$('#sum').innerHTML = `<div class="statrow"><div><b class="num">${U.n(rows.length)}</b><span>seasons match</span></div><div><b class="num">${rows.filter(x => x.champ).length}</b><span>state titles</span></div><div><b class="num">${rows.filter(x => !x.coach).length}</b><span>with no coach on record</span></div></div><p class="small muted" style="margin-top:8px">Season search covers the ten featured programs in this concept${f.school ? '' : ' (or the school you pick)'}.</p>`;
      const cols = [{ k: 'y', label: 'Season', render: x => `<a class="num" href="${HS.seasonHref(x.id, x.y)}">${x.y}</a>` }, { k: 'n', label: 'School', sort: x => HS.sname(x.id), render: x => ui.schoolLink(x.id, x.y, { size: 20 }) }].concat(HS.ui.seasonCols(null).slice(1).map(c => Object.assign({}, c)));
      tbl = { mode: 's', t: ui.table(U.$('#out'), cols, rows, { sortKey: 'y', pageSize: 25, caption: 'Matching seasons', empty: { title: 'No seasons match', text: 'Remove a filter or widen the years.' } }) };
      lastRows = rows; lastMode = 's';
    };
    put(); run();
    F.addEventListener('change', () => { read(); run(); });
    F.addEventListener('input', U.debounce(e => { if (e.target.matches('input.inp')) { read(); run(); } }, 350));
    F.onsubmit = e => e.preventDefault();
    U.$('#rs-x').onclick = () => { KEYS.forEach(k => delete f[k]); put(); run(); };
    U.$('#exp').onclick = () => {
      if (!lastRows.length) return ui.toast('Nothing to export. Adjust the filters first.', 'bad');
      const over = lastRows.length > EXPORT_MAX; const rows = lastRows.slice(0, EXPORT_MAX);
      const csv = lastMode === 'g' ? U.csv([['game_id', 'date', 'season', 'state', 'home', 'visitor', 'home_score', 'visitor_score', 'result_home', 'game_type', 'class', 'site', 'venue', 'status', 'verification', 'source', 'source_url'], ...rows.map(g => [g.id, g.d || '', g.y, g.st || '', HS.sname(g.h), HS.sname(g.a, g.an || 'Unknown'), g.hs, g.as, HS.resFor(g, g.h) || '', g.rd ? HS.roundName(g) : 'Regular season', g.cls || '', g.site === 'N' ? 'Neutral' : g.site === '?' ? 'Unknown' : 'Home', (HS.stadiumOf(g) || {}).n || '', HS.status(g).map(t => t[1]).join('; '), g.vf === 'v' ? 'Verified' : 'Demo', ((g.src || [])[0] || {}).t || '', ((g.src || [])[0] || {}).url || ''])])
        : U.csv([['school', 'season', 'wins', 'losses', 'ties', 'points_for', 'points_against', 'coach', 'finish', 'verification'], ...rows.map(x => [HS.sname(x.id), x.y, x.w, x.l, x.t, x.pf, x.pa, (HS.coach(x.coach) || {}).n || '', x.finish || '', x.demo ? 'Demo' : 'Includes verified games'])]);
      U.download(`hsfha-${lastMode === 'g' ? 'games' : 'seasons'}-${U.today()}.csv`, csv + '\n\n"' + HS.db.attribution.replace('{url}', location.href).replace('{date}', U.today()) + '"\n', 'text/csv');
      ui.toast(over ? `Exported the first ${U.n(EXPORT_MAX)} of ${U.n(lastRows.length)} rows. Larger exports need the association’s permission.` : `Exported ${U.n(rows.length)} rows with an attribution line. Demo rows are marked.`, 'ok');
    };
    // assistant
    const ra = U.$('#ra'); const open = () => { ra.hidden = false; assistant(ra, (nf) => { KEYS.forEach(k => delete f[k]); Object.assign(f, nf); put(); run(); U.$('#out').scrollIntoView({ block: 'start' }); }); U.$('#ra-q', ra).focus(); U.setqp({ ask: 1 }); };
    U.$('#ra-open').onclick = open; if (q.ask) open();
  };

  const coverage = gs => {
    if (!gs.length) return '';
    const m = new Map(); gs.forEach(g => { const d = HS.decade(g.y); let x = m.get(d); if (!x) m.set(d, x = { d, n: 0, k: 0 }); x.n++; if (g.hs != null && g.site !== '?' && !g.uo) x.k++; });
    const ds = [...m.values()].sort((a, b) => a.d - b.d);
    return `<div style="margin-top:12px"><div class="row" style="justify-content:space-between"><b class="small">Coverage by decade</b><span class="small muted">Share of matching games with score, site and opponent on record</span></div><div class="cover" role="img" aria-label="Coverage by decade: ${ds.map(x => `${x.d}s ${Math.round(x.k / x.n * 100)}%`).join(', ')}">${ds.map(x => `<i title="${x.d}s: ${Math.round(x.k / x.n * 100)}% complete (${x.n} games)"><b style="height:${(x.k / x.n * 100).toFixed(0)}%"></b></i>`).join('')}</div><div class="cover-l"><span>${ds[0].d}s</span><span>${ds[ds.length - 1].d}s</span></div></div>`;
  };

  /* ---------- Research Assistant (rule-based) ---------- */
  const findSchools = t => { const out = []; const words = U.norm(t); HS.schools().filter(s => s.ft || HS.gamesOf(s.id).length > 30).forEach(s => { const keys = [s.n, s.m && s.n + ' ' + s.m, s.m].filter(Boolean).map(U.norm).filter(k => k.length > 3); for (const k of keys) { const i = (' ' + words + ' ').indexOf(' ' + k + ' '); if (i >= 0) { out.push({ s, i, len: k.length }); break; } } }); return out.sort((a, b) => a.i - b.i || b.len - a.len).filter((x, i, a) => a.findIndex(z => z.s.id === x.s.id) === i).filter((x, i, a) => !a.some(z => z !== x && z.i <= x.i && z.i + z.len >= x.i + x.len && z.len > x.len)).map(x => x.s); };
  const EXAMPLES = ['How many times has Hoover beaten Vestavia Hills?', 'Who coached Thomasville in 1966?', 'Valdosta record in the 1970s', 'Undefeated seasons for Auburn', 'Alabama champions in 1998', 'Biggest win in Thompson history', 'First game for Lowndes'];
  HS.answer = (text) => {
    const t = U.norm(text); const ss = findSchools(text); const yr = (text.match(/\b(18[89]\d|19\d\d|20[0-2]\d)\b/) || [])[1]; const dec = (text.match(/\b(18[89]0|19\d0|20[0-2]0)s\b/) || [])[1];
    const steps = []; const S = ss[0], T = ss[1];
    if (/champion|title|won state/.test(t) && yr && !S) { const st = /georgia|ghsa/.test(t) ? 'GA' : /alabama|ahsaa/.test(t) ? 'AL' : null; const cs = HS.champsOf(st, +yr); steps.push(`Looked up the official champions list for ${yr}${st ? ' in ' + HS.stateOf(st).name : ''}.`); return cs.length ? { h: `${cs.length} champion${cs.length > 1 ? 's' : ''} in ${yr}${st ? ', ' + HS.stateOf(st).name : ''}`, body: `<ul class="facts-list">${cs.sort((a, b) => HS.clsOrd(a.cls) - HS.clsOrd(b.cls)).map(c => `<li><b>${c.st} ${esc(c.cls)}</b> ${c.ch ? ui.schoolLink(c.ch, c.y, { mono: false }) : esc(c.chn)}${c.sc ? ` <span class="num">${esc(c.sc)}</span> over ${esc(c.run || '')}` : ''} ${ui.tag('v')}</li>`).join('')}</ul>`, steps, link: `championships.html?st=${st || cs[0].st}&y=${yr}`, linkText: 'Open the Championship Center' } : { h: `No champions on record for ${yr}`, body: '<p>The official lists have no champions for that season.</p>', steps }; }
    if (!S) return null;
    if (T && /beat|beaten|vs|versus|against|series|record against|play|played|meet|met/.test(t)) { const se = HS.series(S.id, T.id); steps.push(`Found every game between ${S.n} and ${T.n} in the archive (${se.games.length}).`, `Counted results from ${U.poss(S.n)} side; unknown scores are not treated as 0–0.`); return { h: se.games.length ? `${S.n} has beaten ${T.n} ${se.rec.w} time${se.rec.w === 1 ? '' : 's'}` : `No games between ${S.n} and ${T.n}`, body: se.games.length ? `<p>The series stands <b class="num">${S.n} ${HS.recText(se.rec)}</b> in ${se.games.length} meetings (${se.first.y}–${se.last.y}). ${se.demo ? ui.tag('d', se.demo === se.games.length ? 'Demo games' : 'Includes demo games') : ui.tag('v')}</p>${verRiv(S.id, T.id)}` : '', steps, link: HS.rivalryHref(S.id, T.id), linkText: 'Open the Matchup Center', f: { school: S.id, opp: T.id } }; }
    if (/coach/.test(t) && yr) { const c = HS.coachOf(S.id, +yr); steps.push(`Checked ${U.poss(S.n)} ${yr} season record for a head coach.`); return { h: c ? `${c.n} coached ${S.n} in ${yr}` : `No head coach on record for ${S.n} in ${yr}`, body: c ? `<p>${ui.coachLink(c.id)} ${ui.vtag(c)}. ${(c.stints || []).filter(x => x.s === S.id).map(x => `Head coach ${x.from}–${x.to || 'present'}. <span class="src small">${ui.srcLink(x.src)}</span>`).join(' ')}</p>` : `<p>This is one of the gaps volunteers are filling. <a href="portal.html#missing">Help find the coach</a>.</p>`, steps, link: HS.seasonHref(S.id, yr), linkText: `Open ${U.poss(S.n)} ${yr} season` }; }
    if (/undefeated|unbeaten|perfect/.test(t)) { const xs = HS.seasons(S.id).filter(x => x.undefeated); steps.push(`Listed ${S.n} seasons with no losses and at least five games with known results.`); return { h: `${xs.length} unbeaten season${xs.length === 1 ? '' : 's'} for ${S.n}`, body: `<p class="num">${xs.map(x => `<a href="${HS.seasonHref(S.id, x.y)}">${x.y}</a> (${HS.recText(x)})`).join(', ') || 'None in this archive.'}</p><p>${ui.tag('d')} Computed from this concept’s sample seasons.</p>`, steps, f: { mode: 'seasons', school: S.id, unb: '1' }, link: `research.html?mode=seasons&school=${S.id}&unb=1`, linkText: 'See them in Research' }; }
    if (/biggest|largest|most points|blowout/.test(t)) { const gs = HS.gamesOf(S.id).filter(g => g.hs != null && !g.sus && g.stt !== 'FF' && HS.resFor(g, S.id) === 'W').sort((a, b) => (HS.ptsFor(b, S.id) - HS.ptsAg(b, S.id)) - (HS.ptsFor(a, S.id) - HS.ptsAg(a, S.id))); const g = gs[0]; steps.push(`Sorted ${U.poss(S.n)} wins with known scores by margin (flagged scores and forfeits left out).`); return g ? { h: `${S.n} ${HS.ptsFor(g, S.id)}, ${HS.oppName(g, S.id)} ${HS.ptsAg(g, S.id)} (${g.y})`, body: `<p>The largest margin of victory in the archive: ${HS.ptsFor(g, S.id) - HS.ptsAg(g, S.id)} points. ${ui.vtag(g)}</p>`, steps, link: HS.gameHref(g), linkText: 'Open the game' } : null; }
    if (/first/.test(t)) { const g = HS.gamesOf(S.id)[0]; steps.push(`Found the earliest ${S.n} game in the archive.`); return g ? { h: `${U.poss(S.n)} first game on record: ${g.d ? U.date(g.d, 'short') : g.y}`, body: `<p>${HS.scoreText(g, S.id)} vs. ${esc(HS.oppName(g, S.id))}. ${ui.vtag(g)}</p>${S.first ? `<p class="small">Published first season: ${S.first}${S.v && S.v.first ? ' ' + ui.srcLink(S.v.first) : ''}.</p>` : ''}`, steps, link: HS.gameHref(g), linkText: 'Open the game' } : null; }
    if (dec || yr) { const from = dec ? +dec : +yr, to = dec ? +dec + 9 : +yr; const ss2 = HS.seasons(S.id).filter(x => x.y >= from && x.y <= to); const r = { w: 0, l: 0, t: 0 }; ss2.forEach(x => { r.w += x.w; r.l += x.l; r.t += x.t; }); steps.push(`Added up ${U.poss(S.n)} ${ss2.length} season${ss2.length === 1 ? '' : 's'} from ${from} to ${to}.`); return { h: `${S.n} went ${HS.recText(r)} ${dec ? 'in the ' + dec + 's' : 'in ' + yr}`, body: `<p>${ss2.filter(x => x.champ).length ? `Including ${ss2.filter(x => x.champ).map(x => x.y).join(', ')} state title${ss2.filter(x => x.champ).length > 1 ? 's' : ''}. ` : ''}${ui.tag('d')} Computed from this concept’s sample seasons.</p>`, steps, f: { school: S.id, from, to }, link: dec ? `research.html?school=${S.id}&from=${from}&to=${to}` : HS.seasonHref(S.id, yr), linkText: dec ? 'See every game' : 'Open the season' }; }
    const car = HS.career(S.id); steps.push(`Summarised ${U.poss(S.n)} record in the archive.`);
    return { h: `${S.n}: ${HS.recText(car)} in the archive`, body: `<p>${car.seasons} seasons, ${HS.titles(S.id).length} state titles on the official list.</p>`, steps, link: 'school.html?id=' + S.id, linkText: 'Open the school profile' };
  };
  const verRiv = (a, b) => { const r = HS.db.rivalries.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); return r && r.series ? `<p class="small">Cited figure: ${esc(HS.sname(r.a))} ${r.series.a}–${r.series.b} ${esc(r.series.asOf || '')} ${ui.tag('v')} <span class="src">${ui.srcLink(r.series.src)}</span></p>` : ''; };
  function assistant(host, apply) {
    host.innerHTML = `<div class="ra-box" style="margin-bottom:24px"><div class="row" style="justify-content:space-between"><h2 class="h3" style="color:var(--cream);margin:0">Research Assistant</h2><button class="linkbtn small" type="button" id="ra-x" style="color:var(--gold-hi)">Close</button></div>
      <p class="small" style="color:var(--mist)">Ask a question about a school, a series, a coach or a season. It answers only from archive records and shows each step. It runs in your browser and uses no outside AI service; if it can’t answer, it says so.</p>
      <form class="ra-q" id="ra-f"><label class="sr" for="ra-q">Your question</label><input class="inp" id="ra-q" placeholder="How many times has Hoover beaten Vestavia Hills?"><button class="btn btn-gold" type="submit">Ask</button></form>
      <div class="ra-sugg">${EXAMPLES.map(e => `<button type="button">${esc(e)}</button>`).join('')}</div><div id="ra-a" aria-live="polite"></div></div>`;
    const ask = v => { const a = HS.answer(v); const out = U.$('#ra-a', host);
      out.innerHTML = a ? `<div class="ra-ans"><h4>${esc(a.h)}</h4>${a.body}<div class="row" style="margin-top:8px">${a.link ? `<a class="btn btn-sm" href="${a.link}">${esc(a.linkText)}</a>` : ''}${a.f ? `<button class="btn btn-sm btn-ghost" type="button" id="ra-ap">Apply as filters</button>` : ''}</div><div class="steps"><b>How this was found:</b> ${a.steps.map(esc).join(' ')}</div></div>`
        : `<div class="ra-ans"><h4>I can’t answer that from the archive</h4><p>I understand questions that name a school in this concept (such as Auburn, Hoover or Valdosta), and ask about a series, a season or decade, a coach in a given year, unbeaten seasons, a biggest win, a first game or a year’s champions. Try one of the examples, or use the filters below.</p></div>`;
      const ap = U.$('#ra-ap', host); if (ap) ap.onclick = () => apply(a.f); };
    U.$('#ra-f', host).onsubmit = e => { e.preventDefault(); const v = U.$('#ra-q', host).value.trim(); if (v) ask(v); };
    U.$$('.ra-sugg button', host).forEach(b => b.onclick = () => { U.$('#ra-q', host).value = b.textContent; ask(b.textContent); });
    U.$('#ra-x', host).onclick = () => { host.hidden = true; U.setqp({ ask: null }); };
  }

  /* ================= Historical Scoreboard ================= */
  HS.pages.scoreboard = async (main, q) => {
    const now = new Date(); let md = q.md || (q.d ? null : `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`); let d = q.d || null;
    if (q.y && !q.d && !q.md) { const st = q.st; const first = HS.games().find(g => g.y === +q.y && g.d && (!st || g.st === st) && new Date(g.d + 'T12:00:00Z').getUTCDay() === 5); if (first) { d = first.d; md = null; } }
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Historical Scoreboard']], title: 'Historical scoreboard', deck: 'Every documented result from a single night, or from the same date across a century of Fridays.' }) + `<div class="wrap sec tight">
      <form class="board-date" id="bd"><label class="fld"><span>A specific date</span><input class="inp" type="date" name="d" min="1892-01-01" max="2026-12-31" value="${d || ''}"></label><span class="small muted" style="padding-bottom:12px">or</span><label class="fld"><span>This date in every year</span><span class="bd-md"><select class="inp" name="m" aria-label="Month">${U.MON.map((m, i) => `<option value="${String(i + 1).padStart(2, '0')}">${m}</option>`).join('')}</select><select class="inp" name="dd" aria-label="Day">${Array.from({ length: 31 }, (_, i) => `<option value="${String(i + 1).padStart(2, '0')}">${i + 1}</option>`).join('')}</select></span></label><button class="btn btn-sm btn-ghost" type="button" id="bd-prev">${I('left')}Earlier night</button><button class="btn btn-sm btn-ghost" type="button" id="bd-next">Later night${I('right')}</button></form>
      <div id="bo" aria-live="polite"></div></div>`;
    const F = U.$('#bd'); const dates = [...HS.M.byDate.keys()].sort();
    const setMD = v => { const [m, dd] = v.split('-'); F.m.value = m; F.dd.value = dd; };
    const draw = () => {
      const out = U.$('#bo');
      if (d) { U.setqp({ d, md: null, y: null, st: null }); F.d.value = d; const gs = HS.gamesDate(d).filter(g => g.stt !== 'C' || true);
        out.innerHTML = `<h2 class="h2">${esc(U.date(d))}</h2><p class="small muted">${gs.length} game${gs.length === 1 ? '' : 's'} on record in this concept’s archive. ${(nv => !gs.length ? '' : nv === gs.length ? ui.tag('v', 'All verified') : nv ? ui.tag('d', nv + ' verified, ' + (gs.length - nv) + ' demo') : ui.tag('d', 'Demo data'))(gs.filter(g => g.vf === 'v').length)}</p>${gs.length ? `<div class="board-grid">${gs.map(box).join('')}</div>` : `<div class="empty"><h3>No games on this date</h3><p>Try the nearest Friday with the arrows above.</p></div>`}`; }
      else { U.setqp({ md, d: null, y: null, st: null }); setMD(md); const gs = HS.gamesOn(md).slice().reverse(); const by = new Map(); gs.forEach(g => { let a = by.get(g.y); if (!a) by.set(g.y, a = []); a.push(g); });
        const yrs = [...by.keys()]; const [m, dd] = md.split('-');
        out.innerHTML = `<h2 class="h2">${U.MON[+m - 1]} ${+dd} through the years</h2><p class="small muted">${gs.length} games in ${yrs.length} seasons.</p>${yrs.length ? yrs.slice(0, 12).map(y => `<h3 class="board-yr"><a href="scoreboard.html?d=${y}-${md}">${y}</a></h3><div class="board-grid">${by.get(y).slice(0, 6).map(box).join('')}</div>${by.get(y).length > 6 ? `<p class="small"><a href="scoreboard.html?d=${y}-${md}">All ${by.get(y).length} games that night</a></p>` : ''}`).join('') + (yrs.length > 12 ? `<p class="small muted">Showing the 12 most recent seasons. Choose a year above for the rest.</p>` : '') : `<div class="empty"><h3>No games on ${U.MON[+m - 1]} ${+dd}</h3><p>Pick a nearby Friday or Saturday in the fall.</p></div>`}`; }
    };
    const box = g => { const H = HS.school(g.h), A = HS.school(g.a); const row = (s, id, pts, an) => { const r = id ? HS.resFor(g, id) : null; const tc = ui.teamColors(s); return `<span class="bx-t ${r === 'L' ? 'l' : ''}"><i style="background:${tc.c}"></i><span class="n">${esc(s ? HS.nameIn(s, g.y) : an || 'Unknown')}</span><span class="s">${g.stt === 'C' ? '<span class="unk">—</span>' : pts != null ? ui.digits(String(pts)) : '<span class="unk">?</span>'}</span></span>`; };
      return `<a class="bx" href="${HS.gameHref(g)}"><span class="bx-h"><span>${g.rd ? esc(HS.roundName(g)) : 'Regular season'}</span><span>${g.stt === 'C' ? 'Cancelled' : g.stt === 'FF' ? 'Forfeit' : g.hs == null ? 'Score unknown' : g.ot ? 'Final/OT' : 'Final'}</span></span>${row(A, g.a, g.as, g.an)}${row(H, g.h, g.hs)}<span class="bx-f"><span>${esc((HS.stadiumOf(g) || {}).n || (g.site === 'N' ? 'Neutral site' : ''))}</span><span>${g.vf === 'v' ? '✓ Verified' : 'Demo'}</span></span></a>`; };
    F.d.onchange = () => { if (F.d.value) { d = F.d.value; md = null; draw(); } };
    F.m.onchange = F.dd.onchange = () => { md = F.m.value + '-' + F.dd.value; d = null; F.d.value = ''; draw(); };
    const step = dir => { if (d) { const i = dir > 0 ? dates.findIndex(x => x > d) : dates.length - 1 - dates.slice().reverse().findIndex(x => x < d); const nd = dates[i]; if (nd && i >= 0 && i < dates.length) { d = nd; draw(); } } else { const mds = [...HS.M.byMD.keys()].sort(); const i = dir > 0 ? mds.findIndex(x => x > md) : mds.length - 1 - mds.slice().reverse().findIndex(x => x < md); if (mds[i]) { md = mds[i]; draw(); } } };
    U.$('#bd-prev').onclick = () => step(-1); U.$('#bd-next').onclick = () => step(1);
    if (md && !HS.gamesOn(md).length) { const mds = [...HS.M.byMD.keys()].sort(); md = mds.find(x => x >= md) || mds[0]; }
    draw();
  };

  /* ================= Search ================= */
  HS.pages.search = async (main, q) => {
    const qq = (q.q || '').trim();
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Search']], title: qq ? `Results for “${esc(qq)}”` : 'Search the archive', deck: 'Schools, mascots, coaches, stadiums, states, rivalries and seasons. Try “Hoover vs Vestavia Hills” or “1998 Alabama”.' }) + `<div class="wrap sec tight"><form class="hero-search page-search" action="search.html" role="search"><label class="sr" for="sq">Search</label><input class="inp" id="sq" name="q" type="search" value="${esc(qq)}" placeholder="Search a school, coach, season, stadium or rivalry..." autocomplete="off"><button class="btn btn-red" type="submit">${I('search')}Search</button></form><div id="sr" style="margin-top:18px"></div></div>`;
    if (!qq) { U.$('#sr').innerHTML = `<div class="empty"><h3>What are you looking for?</h3><p>Start with a school or a mascot. Or <a href="research.html?ask=1">ask the Research Assistant</a>.</p></div>`; return; }
    const res = HS.searchAll(qq); const groups = [...new Set(res.map(r => r.g))];
    U.$('#sr').innerHTML = res.length ? `<div class="chips" role="group" aria-label="Filter results" id="sg"><button class="chip" type="button" aria-pressed="true" data-g="">All (${res.length})</button>${groups.map(g => `<button class="chip" type="button" aria-pressed="false" data-g="${esc(g)}">${esc(g)} (${res.filter(r => r.g === g).length})</button>`).join('')}</div><div id="sl" style="margin-top:14px"></div>`
      : `<div class="empty"><h3>Nothing matches “${esc(qq)}”</h3><p>Check the spelling, try the town or the mascot, or <a href="research.html?ask=1">ask the Research Assistant</a>. Missing a school? <a href="contribute.html#request">Tell the association</a>.</p></div>`;
    if (!res.length) return;
    const draw = g => { U.$('#sl').innerHTML = `<ul class="feed">${res.filter(r => !g || r.g === g).map(r => `<li><span class="small muted">${esc(r.g)}</span><span class="what"><a class="row" style="gap:8px;text-decoration:none" href="${esc(r.href)}">${r.ico || ''}<b>${esc(r.t)}</b></a>${r.sub ? `<span class="small muted">${esc(r.sub)}</span>` : ''}</span></li>`).join('')}</ul>`; };
    U.$$('#sg .chip').forEach(b => b.onclick = () => { U.$$('#sg .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.g); }); draw('');
  };

  /* ================= Stadiums ================= */
  HS.pages.venues = async (main, q) => {
    await HS.loadMedia();
    const st = (q.st || '').toUpperCase(); const one = q.id && HS.stadium(q.id);
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Stadiums']], title: one ? esc(one.n) : 'Stadiums', deck: one ? `${esc(one.city)}, ${esc(one.st)}` : 'Home fields of the featured programs, each with its source. Production adds every venue in the HSFHA database, including the ones nobody has documented yet.' }) + `<div class="wrap sec tight"><div id="vb"></div></div>`;
    const vb = U.$('#vb');
    if (one) { const gs = HS.games().filter(g => g.v === one.id || (HS.stadiumOf(g) || {}).id === one.id); const r = one.school ? HS.rec(gs.filter(g => g.h === one.school), one.school) : null;
      vb.innerHTML = `${HS.ui.venueRow(one)}<div class="statrow" style="margin:18px 0"><div><b class="num">${U.n(gs.length)}</b><span>games here in the archive</span></div>${r ? `<div><b class="num">${HS.recText(r)}</b><span>${esc(HS.sname(one.school))} at home here ${ui.tag('d')}</span></div>` : ''}<div><b class="num">${gs.length ? gs[0].y : '—'}</b><span>earliest game here</span></div></div><h2 class="h3">Most recent games here</h2><div id="vg"></div><p style="margin-top:12px"><a href="venues.html">All stadiums</a></p>`;
      ui.table(U.$('#vg'), [{ k: 'd', label: 'Date', render: g => `<a href="${HS.gameHref(g)}">${g.d ? U.date(g.d, 'short') : g.y}</a>` }, { k: 'm', label: 'Game', nosort: true, render: g => `${esc(HS.sname(g.a, g.an))} at ${esc(HS.sname(g.h))}` }, { k: 's', label: 'Score', nosort: true, render: g => `<span class="num">${HS.scoreText(g)}</span>` }, { k: 'v', label: '', nosort: true, render: g => ui.vtag(g) }], gs.slice().reverse(), { sortKey: 'd', pageSize: 15, caption: 'Games at this stadium' });
      return; }
    const list = HS.stadiums().filter(v => !st || v.st === st);
    vb.innerHTML = `<div class="chips" style="margin-bottom:16px">${[['', 'All'], ['AL', 'Alabama'], ['GA', 'Georgia']].map(([v, l]) => `<a class="chip ${v === st ? 'on' : ''}" href="venues.html${v ? '?st=' + v : ''}" ${v === st ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</div><div class="venue-list">${list.map(v => HS.ui.venueRow(v).replace('<h3 class="h3">', `<h3 class="h3"><a href="venues.html?id=${v.id}">`).replace(/(<\/h3>)/, '</a>$1')).join('')}</div>`;
  };
})();

;
/* js/pages/rivalry.js */
/* HSFHA concept: Rivalry and Matchup Center (any two schools), downloadable matchup graphic, and the printable
   Game Day Media Guide. Filters live in the URL so every view can be shared. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const EX = [['al-auburn', 'al-central-phenix-city'], ['al-hoover', 'al-vestavia-hills'], ['al-thompson', 'al-hoover'], ['ga-valdosta', 'ga-lowndes'], ['ga-thomasville', 'ga-cairo']];
  const schoolOnly = r => r.g === 'Schools' && r.id;
  const col = s => { const c = ui.teamColors(s); return { bg: c.c, fg: c.t, alt: c.alt }; };
  const ink = s => { const c = (s && s.c && s.c[0]) || '#0C192B'; return U.lum(c) > .6 ? ((s.c && s.c[1]) || '#0C192B') : c; };

  HS.pages.rivalry = async (main, q) => {
    let A = HS.school(q.a), B = HS.school(q.b);
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Rivalries']], title: 'Rivalry and Matchup Center', deck: 'Pick any two schools to see every meeting in the archive: the series, decade by decade, the closest games and the longest streaks.' }) + `
      <section class="sec tight"><div class="wrap">
        <form class="mu-pick panel" id="mp" autocomplete="off">
          <label class="fld"><span>First school</span><input class="inp" id="ma" type="search" value="${esc(A ? A.n : '')}" placeholder="Search a school or mascot" role="combobox" aria-autocomplete="list" aria-controls="ma-ac" aria-expanded="false"><div class="ac" id="ma-ac" role="listbox" hidden></div></label>
          <span class="vs" aria-hidden="true">vs.</span>
          <label class="fld"><span>Second school</span><input class="inp" id="mb" type="search" value="${esc(B ? B.n : '')}" placeholder="Search a school or mascot" role="combobox" aria-autocomplete="list" aria-controls="mb-ac" aria-expanded="false"><div class="ac" id="mb-ac" role="listbox" hidden></div></label>
          <div class="row" style="grid-column:1/-1"><button class="btn btn-red" type="submit">Compare</button><button class="btn btn-ghost" type="button" id="swap">Swap sides</button><span class="small muted" id="mp-msg" role="status"></span></div>
          <div class="mu-ex" style="grid-column:1/-1"><span class="small muted">Try:</span>${EX.map(([a, b]) => `<a href="${HS.rivalryHref(a, b)}">${esc(HS.sname(a))} vs. ${esc(HS.sname(b))}</a>`).join('')}</div>
        </form></div></section>
      <div id="mu"></div>`;
    let pa = A, pb = B;
    ui.autocomplete(U.$('#ma'), U.$('#ma-ac'), { onPick: r => { pa = HS.school(r.id); U.$('#ma').value = pa.n; }, noAll: true, filter: schoolOnly });
    ui.autocomplete(U.$('#mb'), U.$('#mb-ac'), { onPick: r => { pb = HS.school(r.id); U.$('#mb').value = pb.n; }, noAll: true, filter: schoolOnly });
    const resolve = v => { const t = U.norm(v); if (!t) return null; const hit = HS.search(v, 40).filter(schoolOnly)[0]; return hit ? HS.school(hit.id) : null; };
    U.$('#swap').onclick = () => { [pa, pb] = [pb, pa]; U.$('#ma').value = pa ? pa.n : ''; U.$('#mb').value = pb ? pb.n : ''; };
    U.$('#mp').onsubmit = e => { e.preventDefault(); if (!pa || U.$('#ma').value !== pa.n) pa = resolve(U.$('#ma').value); if (!pb || U.$('#mb').value !== pb.n) pb = resolve(U.$('#mb').value); const msg = U.$('#mp-msg');
      if (!pa || !pb) { msg.textContent = `Choose ${!pa ? 'the first' : 'the second'} school from the list.`; (!pa ? U.$('#ma') : U.$('#mb')).focus(); return; }
      if (pa.id === pb.id) { msg.textContent = 'Pick two different schools.'; return; }
      msg.textContent = ''; A = pa; B = pb; U.setqp({ a: A.id, b: B.id, from: null, to: null, post: null }, false); draw({}); };
    if (A && B) draw(q); else U.$('#mu').innerHTML = `<div class="wrap"><div class="empty"><h3>Pick two schools</h3><p>Every meeting between them in the archive appears here, with the series by decade and a shareable graphic.</p></div></div>`;

    function draw(f) {
      const host = U.$('#mu'); const a = A.id, b = B.id;
      const all = HS.series(a, b); const opts = { from: +f.from || null, to: +f.to || null, post: f.post || null };
      const se = HS.series(a, b, opts); const r = se.rec; const riv = HS.db.rivalries.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
      const ca = col(A), cb = col(B); const yrs = all.games.map(g => g.y); const y0 = yrs[0], y1 = yrs[yrs.length - 1];
      document.title = `${A.n} vs. ${B.n} | High School Football Historians Association`;
      if (!all.games.length) { host.innerHTML = `<div class="wrap sec tight"><div class="empty"><h3>No meetings on record</h3><p>The archive has no games between ${esc(A.n)} and ${esc(B.n)}. Know of one? <a href="portal.html#submit">Submit it with a source</a>.</p><div class="mu-ex" style="justify-content:center">${EX.map(([x, y]) => `<a href="${HS.rivalryHref(x, y)}">${esc(HS.sname(x))} vs. ${esc(HS.sname(y))}</a>`).join('')}</div></div></div>`; return; }
      const sk = s => s ? `${esc(HS.sname(s.who))} ${s.n}${s.n > 1 ? ` (${s.from}–${s.to})` : ` (${s.from})`}` : '—';
      const filtered = opts.from || opts.to || opts.post;
      host.innerHTML = `<section class="sec tight" style="padding-top:0"><div class="wrap">
        <div class="mu-board">
          <div class="mu-team a" style="--c:${ca.bg};--t:${ca.fg}">${ui.mono(A, 72)}<span class="nm"><a href="school.html?id=${a}">${esc(A.n)}</a></span><span class="ms">${esc(A.m || '')}</span><span class="w num">${r.w}<small>wins${filtered ? ' in this view' : ''}</small></span></div>
          <div class="mu-mid"><span class="kicker">${riv && riv.name ? esc(riv.name) : 'All-time series'}${filtered ? ' (filtered)' : ''}</span><b class="rec num">${r.w}–${r.l}${r.t ? '–' + r.t : ''}</b><dl><dt>Meetings</dt><dd class="num">${se.games.length}</dd><dt>First</dt><dd class="num">${se.first ? se.first.y : '—'}</dd><dt>Latest</dt><dd class="num">${se.last ? se.last.y : '—'}</dd><dt>Current streak</dt><dd>${sk(se.cur)}</dd><dt>Longest streak</dt><dd>${sk(se.longest)}</dd></dl>${ui.tag(se.demo === se.games.length ? 'd' : se.demo ? 'u' : 'v', se.demo === se.games.length ? 'Demo games' : se.demo ? 'Mixed: some verified' : 'Verified')}</div>
          <div class="mu-team b" style="--c:${cb.bg};--t:${cb.fg}">${ui.mono(B, 72)}<span class="nm"><a href="school.html?id=${b}">${esc(B.n)}</a></span><span class="ms">${esc(B.m || '')}</span><span class="w num">${r.l}<small>wins${filtered ? ' in this view' : ''}</small></span></div>
        </div>
        <div class="mu-stats">${[
          ['Average score', se.avgA != null ? `${se.avgA.toFixed(1)}–${se.avgB.toFixed(1)}` : '—', `${esc(A.n)} first`],
          [`${esc(A.n)} at home`, HS.recText(se.homeA), `${se.homeA.gp} games`],
          [`${esc(A.n)} on the road`, HS.recText(se.awayA), `${se.awayA.gp} games`],
          ['Neutral site', se.neutral.gp ? HS.recText(se.neutral) : '—', `${esc(A.n)} first`],
          ['Biggest margin', se.big ? `${Math.max(se.big.hs, se.big.as)}–${Math.min(se.big.hs, se.big.as)}` : '—', se.big ? `${esc(HS.sname(HS.resFor(se.big, a) === 'W' ? a : b))}, ${se.big.y}` : ''],
          ['Decided by 3 or fewer', String(se.close.length >= 5 ? se.games.filter(g => g.hs != null && Math.abs(g.hs - g.as) <= 3).length : se.close.length), 'games'],
          ['Postseason meetings', String(se.post.length), se.finals.length ? `${se.finals.length} in a state final` : 'none in a state final'],
          ['Unknown scores', String(se.unknownScores), 'not counted as 0–0']
        ].map(c => `<div><span>${c[0]}</span><b class="num">${c[1]}</b><small>${c[2]}</small></div>`).join('')}</div>
        ${riv ? verifiedBox(riv, A, B, all) : ''}
        <form class="filters" id="mf" style="margin-top:18px"><label class="fld"><span>From</span><select class="inp" name="from"><option value="">${y0}</option>${yrs.filter((v, i, z) => z.indexOf(v) === i).map(y => `<option ${+f.from === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label><label class="fld"><span>To</span><select class="inp" name="to"><option value="">${y1}</option>${yrs.filter((v, i, z) => z.indexOf(v) === i).map(y => `<option ${+f.to === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
          <fieldset class="fld"><legend>Games</legend><div class="seg" role="radiogroup">${[['', 'All'], ['reg', 'Regular season'], ['post', 'Postseason']].map(([v, l]) => `<label><input type="radio" name="post" value="${v}" ${(f.post || '') === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
          <button class="btn btn-sm btn-ghost" type="button" id="mf-x">Clear filters</button></form>
        <div class="row no-print" style="margin:6px 0 24px">${ui.shareBtn(`${A.n} vs. ${B.n}`)}<button class="btn btn-sm btn-gold" type="button" id="gfx">${I('image')}Generate matchup graphic</button><a class="btn btn-sm btn-ghost" href="media-guide.html?a=${a}&b=${b}">${I('print')}Print media guide</a>${ui.citeBtn(`${A.n} vs. ${B.n} series`)}${ui.favBtn('rivalries', a + '|' + b, 'Save rivalry')}</div>
        <div class="cols-2">
          <div><h2 class="h3">By decade</h2><p class="small muted">Select a decade to filter everything on this page to it.</p><div id="dec"></div></div>
          <div><h2 class="h3">Who led the series</h2><div id="lead"></div></div>
        </div>
        <div style="margin-top:28px"><h2 class="h3">Scoring by meeting</h2><div id="pts"></div></div>
        <div style="margin-top:28px"><h2 class="h3">Every meeting</h2><div id="res"></div></div>
        ${se.close.length ? `<div style="margin-top:28px"><h2 class="h3">Closest games</h2><ul class="feed">${se.close.map(g => `<li><time>${g.y}</time><span class="what"><a href="${HS.gameHref(g)}">${esc(HS.sname(HS.resFor(g, a) === 'L' ? b : a))} ${Math.max(g.hs, g.as)}–${Math.min(g.hs, g.as)}</a>${g.hs === g.as ? ' (tie)' : ''} ${ui.vtag(g)}</span></li>`).join('')}</ul></div>` : ''}
      </div></section>`;
      ui.bindAll(host);
      const mf = U.$('#mf', host); const apply = () => { const v = { from: mf.from.value || null, to: mf.to.value || null, post: mf.post.value || null }; U.setqp(v); draw(v); };
      mf.onchange = apply; U.$('#mf-x', host).onclick = () => { U.setqp({ from: null, to: null, post: null }); draw({}); };
      U.$('#gfx', host).onclick = () => graphic(A, B, se, riv);
      // decade table
      const dm = new Map(); se.games.forEach(g => { const d = HS.decade(g.y); let x = dm.get(d); if (!x) dm.set(d, x = { d, gs: [] }); x.gs.push(g); });
      const drows = [...dm.values()].map(x => Object.assign(x, HS.rec(x.gs, a)));
      ui.table(U.$('#dec', host), [
        { k: 'd', label: 'Decade', first: 'asc', render: x => `<button class="linkbtn" type="button" data-dec="${x.d}"><b class="num">${x.d}s</b></button>` },
        { k: 'gp', label: 'Games', r: 1, render: x => `<span class="num">${x.gs.length}</span>` },
        { k: 'w', label: esc(A.n), r: 1, render: x => `<span class="num">${x.w}</span>` },
        { k: 'l', label: esc(B.n), r: 1, render: x => `<span class="num">${x.l}</span>` },
        { k: 't', label: 'Ties', r: 1, render: x => `<span class="num">${x.t || ''}</span>` },
        { k: 'bar', label: 'Split', nosort: true, cls: 'bar-c', render: x => { const n = x.w + x.l + x.t || 1; return `<div class="split-bar" aria-hidden="true"><i style="width:${x.w / n * 100}%;background:${ink(A)}"></i><i style="width:${x.t / n * 100}%;background:#C9C1AE"></i><i style="width:${x.l / n * 100}%;background:${ink(B)}"></i></div>`; } }
      ], drows, { sortKey: 'd', sortDir: 'asc', caption: 'Series by decade', cls: 'dec-table' });
      U.$$('[data-dec]', host).forEach(btn => btn.onclick = () => { const d = +btn.dataset.dec; const v = { from: d, to: d + 9, post: f.post || null }; U.setqp(v); draw(v); });
      // cumulative lead
      let lead = 0; const lpts = se.games.map(g => { const rr = HS.resFor(g, a); lead += rr === 'W' ? 1 : rr === 'L' ? -1 : 0; return { x: g.y + (g.rd ? .5 : 0), y: lead, tip: `${g.y}: ${esc(HS.sname(rr === 'W' ? a : rr === 'L' ? b : a))} ${rr === 'T' ? 'tie' : 'won'} ${g.hs != null ? Math.max(g.hs, g.as) + '–' + Math.min(g.hs, g.as) : '(score unknown)'}<br>Series: ${esc(A.n)} ${lead >= 0 ? '+' : ''}${lead}`, href: HS.gameHref(g) }; });
      HS.chart.lead(U.$('#lead', host), lpts, { ca: ink(A), cb: ink(B), la: A.n, lb: B.n, label: `Cumulative series lead, ${A.n} vs. ${B.n}`, caption: 'Above the line, the first school leads the series; below it, the second.', table: { head: ['Year', 'Lead'], rows: lpts.map(p => [Math.floor(p.x), p.y]) } });
      // points by meeting
      const known = se.games.filter(g => g.hs != null && g.as != null);
      HS.chart.bars(U.$('#pts', host), known.map(g => ({ label: String(g.y), vals: [HS.ptsFor(g, a), HS.ptsFor(g, b)], tip: `${g.y}: ${esc(A.n)} ${HS.ptsFor(g, a)}, ${esc(B.n)} ${HS.ptsFor(g, b)}`, href: HS.gameHref(g) })), [{ label: A.n, color: ink(A) }, { label: B.n, color: ink(B) }], { label: `Points in each meeting`, caption: `${known.length} meetings with a known score. Select a bar to open the game.`, table: { head: ['Year', A.n, B.n], rows: known.map(g => [g.y, HS.ptsFor(g, a), HS.ptsFor(g, b)]) } });
      // results
      ui.table(U.$('#res', host), [
        { k: 'd', label: 'Date', sort: g => g.d || g.y + '', render: g => `<a href="${HS.gameHref(g)}">${g.d ? U.date(g.d, 'short') : g.y}</a>` },
        { k: 'w', label: 'Winner', sort: g => HS.resFor(g, a), render: g => { const rr = HS.resFor(g, a); return rr === 'W' ? ui.schoolLink(a, g.y, { size: 20 }) : rr === 'L' ? ui.schoolLink(b, g.y, { size: 20 }) : rr === 'T' ? 'Tie' : ui.tag('m', 'Unknown'); } },
        { k: 's', label: 'Score', nosort: true, render: g => g.hs != null ? `<span class="num">${Math.max(g.hs, g.as)}–${Math.min(g.hs, g.as)}</span>` : ui.tag('m', 'Score unknown') },
        { k: 'site', label: 'Site', nosort: true, render: g => g.site === 'N' ? 'Neutral' : g.site === '?' ? ui.tag('m', 'Unknown') : `at ${esc(HS.sname(g.h))}` },
        { k: 'rd', label: 'Type', sort: g => g.rd ? HS.RORD[g.rd] : 0, render: g => g.rd ? esc(HS.roundName(g)) : 'Regular season' },
        { k: 'v', label: 'Status', nosort: true, render: g => ui.vtag(g) + ' ' + ui.gameStatus(g) }
      ], se.games.slice().reverse(), { sortKey: 'd', sortDir: 'desc', pageSize: 20, caption: 'Every meeting', empty: { title: 'No meetings in this view', text: 'Widen the years or show all game types.' } });
      if (q.graphic === '1') { q.graphic = null; graphic(A, B, se, riv); }
    }
  };

  const verifiedBox = (riv, A, B, all) => {
    const ser = riv.series; const flip = ser && riv.a !== A.id;
    return `<div class="panel" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h2 class="h3" style="margin:0">${esc(riv.name || riv.label)} in the sources</h2>${ui.tag('v')}</div>
      ${ser ? `<p><b class="num">${esc(HS.sname(riv.a))} ${ser.a}–${ser.b}${ser.t ? '–' + ser.t : ''}</b> ${esc(ser.asOf || '')}. <span class="src small">${ui.srcLink(ser.src)}</span></p>` : ''}
      ${riv.count ? `<p class="small">${esc(riv.count.t || '')} <span class="src">${ui.srcLink(riv.count.src)}</span></p>` : ''}
      <ul class="facts-list">${(riv.facts || []).map(x => `<li>${esc(x.t)} <span class="src small">${ui.srcLink(x.src)}</span></li>`).join('')}</ul>
      ${(riv.alt || []).length ? `<p class="small" style="margin-top:8px">${ui.tag('x', 'Sources disagree')} Other published figures: ${riv.alt.map(x => `${esc(x.v)} (${ui.srcLink(x.src)})`).join('; ')}.</p>` : ''}
      <p class="small muted">The board above counts games in this concept’s archive; where it differs from a cited figure, the cited figure wins and the gap becomes a research assignment.</p></div>`;
  };

  /* ---------- matchup graphic (canvas, downloadable PNG) ---------- */
  async function graphic(A, B, se, riv) {
    const d = ui.modal({ title: 'Matchup graphic', wide: true, body: `<div class="gfx-wrap"><canvas id="gc" width="1200" height="675" role="img" aria-label="Matchup graphic: ${esc(A.n)} versus ${esc(B.n)}"></canvas></div><p class="small muted" style="margin-top:8px">1200 × 675, sized for social posts. Figures come from the archive; demo figures carry a note on the graphic.</p>`, foot: `<button class="btn btn-ghost" type="button" data-x>Close</button><a class="btn btn-red" id="gdl" download="${esc(A.id + '-vs-' + B.id)}.png" href="#">${I('download')}Download PNG</a>` });
    d.querySelector('[data-x]').onclick = () => d.close();
    try { await document.fonts.load('900 80px "Big Shoulders Display"'); await document.fonts.load('600 20px "Libre Franklin"'); } catch (e) { }
    const c = U.$('#gc', d), x = c.getContext('2d'); const W = 1200, H = 675; const ca = col(A), cb = col(B);
    const F = (w, s, f) => `${w} ${s}px ${f === 's' ? '"Libre Franklin", Arial, sans-serif' : '"Big Shoulders Display", "Arial Narrow", Impact, sans-serif'}`;
    x.fillStyle = '#0C192B'; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .56, 0); x.lineTo(W * .44, H); x.lineTo(0, H); x.closePath(); x.fillStyle = ca.bg; x.fill(); x.restore();
    x.save(); x.beginPath(); x.moveTo(W * .56, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * .44, H); x.closePath(); x.fillStyle = cb.bg; x.fill(); x.restore();
    x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,.06)'; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(W * i / 10, 0); x.lineTo(W * i / 10, H); x.stroke(); }
    x.strokeStyle = '#BC9653'; x.lineWidth = 6; x.strokeRect(14, 14, W - 28, H - 28);
    const fit = (t, w, s, wt) => { let z = s; x.font = F(wt || 900, z); while (x.measureText(t).width > w && z > 20) { z -= 2; x.font = F(wt || 900, z); } return z; };
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#fff'; x.textAlign = 'left'; fit(A.n.toUpperCase(), 470, 96); x.fillText(A.n.toUpperCase(), 60, 170);
    x.font = F(700, 28); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText((A.m || '').toUpperCase(), 62, 210);
    x.textAlign = 'right'; x.fillStyle = '#fff'; fit(B.n.toUpperCase(), 470, 96); x.fillText(B.n.toUpperCase(), W - 60, 170);
    x.font = F(700, 28); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText((B.m || '').toUpperCase(), W - 62, 210);
    // series plate
    x.fillStyle = '#08111F'; x.fillRect(W / 2 - 220, 250, 440, 220); x.strokeStyle = '#BC9653'; x.lineWidth = 3; x.strokeRect(W / 2 - 220, 250, 440, 220);
    x.textAlign = 'center'; x.fillStyle = '#D9BE86'; x.font = F(800, 24); x.fillText((riv && riv.name ? riv.name : 'ALL-TIME SERIES').toUpperCase(), W / 2, 288);
    x.fillStyle = '#F3D48C'; x.font = F(900, 120); x.fillText(`${se.rec.w}–${se.rec.l}${se.rec.t ? '–' + se.rec.t : ''}`, W / 2, 410);
    x.fillStyle = '#A9B4C2'; x.font = F(600, 19, 's'); x.fillText(`${A.n} first · ${se.games.length} meetings since ${se.first ? se.first.y : ''}`, W / 2, 448);
    // big wins numbers
    x.font = F(900, 150); x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(String(se.rec.w), 60, 440); x.textAlign = 'right'; x.fillText(String(se.rec.l), W - 60, 440);
    x.font = F(700, 22); x.fillStyle = 'rgba(255,255,255,.85)'; x.textAlign = 'left'; x.fillText('WINS', 64, 474); x.textAlign = 'right'; x.fillText('WINS', W - 64, 474);
    // last five
    const last = se.games.filter(g => g.hs != null).slice(-5).reverse(); x.textAlign = 'center'; x.font = F(800, 20); x.fillStyle = '#D9BE86'; x.fillText('LAST MEETINGS', W / 2, 520);
    x.font = F(600, 18, 's'); x.fillStyle = '#fff'; x.fillText(last.map(g => `${g.y}: ${HS.sname(HS.resFor(g, A.id) === 'L' ? B.id : A.id)} ${Math.max(g.hs, g.as)}–${Math.min(g.hs, g.as)}`).join('   ·   '), W / 2, 550);
    // footer
    x.fillStyle = '#0C192B'; x.fillRect(14, H - 78, W - 28, 64); x.fillStyle = '#D9BE86'; x.font = F(900, 24); x.textAlign = 'left'; x.fillText('HIGH SCHOOL FOOTBALL HISTORIANS ASSOCIATION', 40, H - 38);
    x.fillStyle = '#A9B4C2'; x.font = F(500, 14, 's'); x.textAlign = 'right'; x.fillText(se.demo ? 'Concept graphic · includes demonstration data, not an official record' : 'Concept graphic · archive figures', W - 40, H - 40);
    const dl = U.$('#gdl', d); c.toBlob(bl => { if (!bl) return; dl.href = URL.createObjectURL(bl); });
  }
  HS.matchupGraphic = graphic;

  /* ================= Game Day Media Guide (printable) ================= */
  HS.pages['media-guide'] = async (main, q) => {
    const A = HS.school(q.a), B = HS.school(q.b);
    if (!A) { main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Media guide']], title: 'Game Day Media Guide', deck: 'A one-page, printable guide for broadcasters and press boxes.' }) + `<div class="wrap sec tight"><div class="empty"><h3>Pick a matchup</h3><p>Open the guide from any rivalry page, or try one:</p><div class="mu-ex" style="justify-content:center">${EX.map(([a, b]) => `<a href="media-guide.html?a=${a}&b=${b}">${esc(HS.sname(a))} vs. ${esc(HS.sname(b))}</a>`).join('')}</div></div></div>`; return; }
    document.title = `Media Guide: ${A.n}${B ? ' vs. ' + B.n : ''} | High School Football Historians Association`;
    const se = B ? HS.series(A.id, B.id) : null; const riv = B && HS.db.rivalries.find(x => (x.a === A.id && x.b === B.id) || (x.a === B.id && x.b === A.id));
    const team = s => { const car = HS.career(s.id), ss = HS.seasons(s.id), last = ss.slice(-5).reverse(), ti = HS.titles(s.id), cur = ss[ss.length - 1]; const st = HS.stateOf(s.st);
      return `<div><div class="row" style="gap:12px">${ui.mono(s, 54)}<div><h2 class="h3" style="margin:0">${esc(s.full || s.n)}</h2><p class="small" style="margin:2px 0">${esc(s.m || '')} · ${esc(s.city || '')}, ${esc(s.st)}${s.cls26 ? ' · ' + esc(st.assoc) + ' ' + esc(s.cls26) : ''}</p></div></div>
        <h3>Program</h3><table><tbody>
          <tr><th>All-time record</th><td class="r">${s.total ? `${s.total.w}–${s.total.l}–${s.total.t} <small>(through ${s.total.thru}, cited)</small>` : car.gp ? HS.recText(car) + ' <small>(archive, demo)</small>' : '—'}</td></tr>
          <tr><th>State titles</th><td class="r">${ti.length}${ti.length ? ` <small>(last ${ti[ti.length - 1].y})</small>` : ''}</td></tr>
          <tr><th>Head coach</th><td class="r">${esc(s.coachNow || '—')}</td></tr>
          <tr><th>Home field</th><td class="r">${esc((HS.stadium(s.stadium) || {}).n || '—')}</td></tr>
          ${cur ? `<tr><th>${cur.y} season</th><td class="r">${HS.recText(cur)}${cur.finish ? ' · ' + esc(cur.finish) : ''}</td></tr>` : ''}
        </tbody></table>
        ${last.length ? `<h3>Last five seasons</h3><table><thead><tr><th>Year</th><th>Coach</th><th class="r">Record</th><th>Finish</th></tr></thead><tbody>${last.map(x => `<tr><td>${x.y}</td><td>${esc((HS.coach(x.coach) || {}).n || '—')}</td><td class="r">${HS.recText(x)}</td><td>${esc(x.finish || '')}</td></tr>`).join('')}</tbody></table>` : ''}
        ${(s.facts || []).length ? `<h3>Notes</h3><ul class="small" style="padding-left:18px">${s.facts.slice(0, 4).map(f => `<li>${esc(f.t)} <i>(${esc(f.src.t)})</i></li>`).join('')}</ul>` : ''}</div>`; };
    main.innerHTML = `<div class="wrap sec tight">
      <div class="row no-print" style="margin-bottom:16px"><a class="btn btn-sm btn-ghost" href="${B ? HS.rivalryHref(A.id, B.id) : 'school.html?id=' + A.id}">${I('left')}Back</a><span class="spacer"></span><label class="chk"><input type="checkbox" id="mg-demo" checked> Include demo figures</label><button class="btn btn-sm btn-red" type="button" data-print>${I('print')}Print or save as PDF</button></div>
      <article class="media-guide" id="mg">
        <h1 class="sr">Game Day Media Guide: ${esc(A.n)}${B ? ' vs. ' + esc(B.n) : ''}</h1><p class="kicker" style="text-align:center">Game Day Media Guide · High School Football Historians Association</p>
        <div class="mg-head"><div class="t">${ui.mono(A, 64)}<h2>${esc(A.n)}<br><small class="small" style="font:600 14px var(--f-sans);text-transform:none">${esc(A.m || '')}</small></h2></div><span class="vs">${B ? 'VS.' : ''}</span>${B ? `<div class="t b"><h2>${esc(B.n)}<br><small class="small" style="font:600 14px var(--f-sans);text-transform:none">${esc(B.m || '')}</small></h2>${ui.mono(B, 64)}</div>` : '<div></div>'}</div>
        ${se ? `<h3>The series</h3><p style="font-size:15px"><b>${esc(A.n)} leads ${se.rec.w}–${se.rec.l}${se.rec.t ? '–' + se.rec.t : ''}</b> in ${se.games.length} meetings in the archive (${se.first ? se.first.y : ''}–${se.last ? se.last.y : ''}).${se.cur ? ` Current streak: ${esc(HS.sname(se.cur.who))}, ${se.cur.n}.` : ''}${se.longest && se.longest.n > 1 ? ` Longest: ${esc(HS.sname(se.longest.who))}, ${se.longest.n} straight (${se.longest.from}–${se.longest.to}).` : ''}${se.post.length ? ` They have met ${se.post.length} time${se.post.length > 1 ? 's' : ''} in the playoffs.` : ''}</p>
          ${riv && riv.series ? `<p class="small">Cited figure: ${esc(HS.sname(riv.a))} ${riv.series.a}–${riv.series.b} ${esc(riv.series.asOf || '')} (${esc(riv.series.src.t)}).</p>` : ''}
          <table><thead><tr><th>Date</th><th>Winner</th><th class="r">Score</th><th>Site</th></tr></thead><tbody>${se.games.slice(-10).reverse().map(g => { const rr = HS.resFor(g, A.id); return `<tr class="${g.vf === 'v' ? '' : 'demo-row'}"><td>${g.d ? U.date(g.d, 'short') : g.y}</td><td>${rr === 'W' ? esc(A.n) : rr === 'L' ? esc(B.n) : rr === 'T' ? 'Tie' : 'Unknown'}</td><td class="r">${g.hs != null ? Math.max(g.hs, g.as) + '–' + Math.min(g.hs, g.as) : 'unknown'}</td><td>${g.site === 'N' ? 'Neutral' : esc(HS.sname(g.h))}${g.rd ? ' · ' + esc(HS.roundName(g)) : ''}</td></tr>`; }).join('')}</tbody></table>` : ''}
        <div class="mg-cols">${team(A)}${B ? team(B) : ''}</div>
        <p class="fine">Prepared ${U.date(U.today(), 'short')} from the HSFHA archive. ${esc(HS.db.attribution.replace('{url}', location.href).replace('{date}', new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })))}. <span class="demo-note">Figures marked “archive” or “demo” come from this concept’s demonstration data and are not historical records.</span></p>
      </article></div>`;
    ui.bindAll(main);
    U.$('#mg-demo').onchange = e => U.$('#mg').classList.toggle('no-demo', !e.target.checked);
  };
})();

;
/* js/pages/school.js */
/* HSFHA concept: School directory, School profile (eleven sections) and Season page.
   One game record feeds both schools: every figure here is computed from the shared HS store, so an approved
   correction or an admin edit shows up on both programs' pages, their rivalry and the brackets at once. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;

  /* ================= directory ================= */
  HS.pages.schools = async (main, q) => {
    const D = HS.db; const st = (q.st || '').toUpperCase();
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Schools']], title: 'Find your school', deck: `${U.n(D.totals.schools)} programs have records in the HSFHA archive. This concept loads the Alabama and Georgia schools behind its examples, plus every state’s record holders.` }) + `
      <section class="sec tight"><div class="wrap">
        <div class="sh"><div><p class="kicker">Featured programs</p><h2 class="h2">Profiles built out in this concept</h2></div></div>
        <div class="ft-grid">${HS.featured().map(s => { const c = HS.career(s.id); return `<a class="ft-card" href="school.html?id=${s.id}" style="${ui.schoolVars(s)}">${ui.mono(s, 56)}<span><b>${esc(s.n)}</b><small>${esc(s.m || '')} · ${esc(s.city)}, ${s.st}</small><small class="num">${HS.recText(c)} in the archive · ${HS.titles(s.id).length} state titles</small></span></a>`; }).join('')}</div>
      </div></section>
      <section class="sec band tight"><div class="wrap">
        <div class="sh"><div><p class="kicker">Directory</p><h2 class="h2">All schools in this concept</h2></div></div>
        <form class="filters" id="df" role="search"><label class="fld"><span>School, mascot or city</span><input class="inp" name="t" type="search" value="${esc(q.q || '')}" placeholder="Type to filter"></label>
          <label class="fld"><span>State</span><select class="inp" name="st"><option value="">All states</option>${D.states.map(s => `<option value="${s.ab}" ${s.ab === st ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
          <label class="chk"><input type="checkbox" name="ft"> Featured only</label><label class="chk"><input type="checkbox" name="ti"> State champions only</label></form>
        <div id="dt"></div></div></section>`;
    const all = HS.schools();
    const t = ui.table(U.$('#dt'), [
      { k: 'n', label: 'School', sort: 'n', first: 'asc', render: x => ui.schoolLink(x.id) + (x.m ? ` <span class="small muted">${esc(x.m)}</span>` : '') },
      { k: 'loc', label: 'Location', sort: x => (x.city || '') + x.st, first: 'asc', render: x => `${esc(x.city || '')}${x.city ? ', ' : ''}${x.st}` },
      { k: 'gp', label: 'Games', r: 1, sort: x => HS.gamesOf(x.id).length, render: x => `<span class="num">${U.n(HS.gamesOf(x.id).length) || '—'}</span>` },
      { k: 'rec', label: 'Record (archive)', r: 1, sort: x => HS.career(x.id).pct, render: x => { const c = HS.career(x.id); return c.gp ? `<span class="num">${HS.recText(c)}</span>` : '<span class="muted">—</span>'; } },
      { k: 'ti', label: 'Titles', r: 1, sort: x => HS.titles(x.id).length, render: x => `<span class="num">${HS.titles(x.id).length || '—'}</span>` }
    ], all, { sortKey: 'gp', pageSize: 25, caption: 'Schools', rowHref: x => 'school.html?id=' + x.id, empty: { title: 'No schools match', text: 'Try another spelling, or <a href="contribute.html#request">ask the association to add a school</a>.' } });
    const f = U.$('#df'); const run = () => { const tx = U.norm(f.t.value), s = f.st.value; U.setqp({ q: f.t.value || null, st: s || null }); t.rows = all.filter(x => (!tx || U.norm([x.n, x.m, x.city, x.full].join(' ')).includes(tx)) && (!s || x.st === s) && (!f.ft.checked || x.ft) && (!f.ti.checked || HS.titles(x.id).length)); };
    f.oninput = U.debounce(run, 120); f.onsubmit = e => { e.preventDefault(); run(); }; if (q.q || st) run();
  };

  /* ================= school profile ================= */
  HS.pages.school = async (main, q) => {
    await HS.loadMedia();
    const s = HS.school(q.id || 'al-auburn');
    if (!s) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>School not found</h3><p>No school matches “${esc(q.id)}”. <a href="schools.html">Browse the directory</a> or <a href="search.html?q=${encodeURIComponent(q.id || '')}">search</a>.</p></div></div>`; return; }
    const id = s.id, st = HS.stateOf(s.st), ss = HS.seasons(id), car = HS.career(id), titles = HS.titles(id), deep = !!s.ft;
    document.title = `${s.n}${s.m ? ' ' + s.m : ''} | High School Football Historians Association`;
    const v = s.v || {}; const vt = k => v[k] ? ui.tag('v', 'Verified', v[k].t) : '';
    const firstY = s.first || (ss[0] && ss[0].y);
    const recBig = s.total ? `${s.total.w}–${s.total.l}–${s.total.t}` : car.gp ? HS.recText(car) : '—';
    const riv = HS.db.rivalries.filter(r => r.a === id || r.b === id);
    const topOpp = (() => { const m = new Map(); HS.gamesOf(id).forEach(g => { const o = HS.opp(g, id); if (o) m.set(o, (m.get(o) || 0) + 1); }); return [...m].filter(([o]) => !riv.some(r => r.a === o || r.b === o)).sort((a, b) => b[1] - a[1]).slice(0, 2).filter(x => x[1] >= 20).map(([o, n]) => ({ o, n })); })();
    main.innerHTML = `
      <section class="sch-hero" style="${ui.schoolVars(s)}"><div class="wrap">
        <ol class="crumbs"><li><a href="index.html">Home</a></li><li><a href="state.html?s=${s.st}">${esc(st ? st.name : s.st)}</a></li><li><a href="schools.html?st=${s.st}">Schools</a></li><li>${esc(s.n)}</li></ol>
        ${ui.mono(s, 118)}
        <div><h1>${esc(s.n)}</h1>${s.m ? `<p class="masc">${esc(s.m)}</p>` : ''}
          <div class="meta">${s.city ? `<span>${esc(s.city)}${s.county ? `, ${esc(s.county)} County` : ''}, ${esc(st ? st.name : s.st)}</span>` : `<span>${esc(st ? st.name : s.st)}</span>`}${s.c ? `<span><span class="colorchips">${s.c.map(c => `<i style="background:${c}"></i>`).join('')}</span>${esc((s.cn || []).join(' and '))}${s.colorApprox ? ' (shades approximate)' : ''}</span>` : ''}${s.cls26 ? `<span>${esc(st.assoc)} ${esc(s.cls26)}${s.reg26 ? ', ' + esc(s.reg26) : ''} (2026–28)</span>` : ''}${firstY ? `<span>Football since ${firstY}${s.firstDemo ? ' (demo)' : ''}</span>` : ''}</div></div>
        <div class="acts">${ui.favBtn('schools', id, 'Save school')}${ui.shareBtn(s.n + ' football history')}${ui.citeBtn(s.n + ' football history')}${ui.suggestBtn({ what: s.n + ' (school profile)', school: id })}</div>
      </div></section>
      <section class="sch-facts" aria-label="${esc(s.n)} at a glance"><div class="wrap">
        <div class="f"><span>All-time record ${s.total ? ui.tag('v', 'Verified', s.total.src.t) : deep ? ui.tag('d') : ''}</span><b class="num">${recBig}</b><small>${s.total ? 'through ' + s.total.thru : car.gp ? 'games in this archive' : 'not loaded in this concept'}</small></div>
        <div class="f"><span>Seasons</span><b class="num">${ss.length || '—'}</b><small>${ss.length ? ss[0].y + '–' + ss[ss.length - 1].y : ''}</small></div>
        <div class="f"><span>State titles ${titles.length ? ui.tag('v') : ''}</span><b class="num">${titles.length}</b><small>${titles.length ? titles.slice(-3).map(t => t.y).join(', ') + (titles.length > 3 ? '…' : '') : 'none on the official list'}</small></div>
        <div class="f"><span>Playoff seasons ${deep ? ui.tag('d') : ''}</span><b class="num">${car.playoffs || '—'}</b><small>in this archive</small></div>
        <div class="f"><span>Unbeaten seasons ${deep ? ui.tag('d') : ''}</span><b class="num">${car.undef || '—'}</b><small>no losses, 5+ games</small></div>
        <div class="f"><span>Head coach ${vt('coachNow')}</span><b class="coachnow">${s.coachNow ? esc(s.coachNow) : '—'}</b><small>${s.coachNow ? '2026' : 'not documented'}</small></div>
      </div></section>
      <nav class="sch-nav" style="${ui.schoolVars(s)}" aria-label="${esc(s.n)} sections"><div class="wrap" id="tabbar"></div></nav>
      <div class="wrap sec tight" style="${ui.schoolVars(s)}"><div id="panel" role="tabpanel" tabindex="-1"></div></div>`;
    ui.bindAll(main);
    const TABS = [['overview', 'Overview'], ['seasons', 'Seasons'], ['schedule', 'Schedule'], ['coaches', 'Coaches'], ['championships', 'Championships'], ['opponents', 'Opponents'], ['playoffs', 'Playoffs'], ['records', 'Records'], ['stadium', 'Stadium'], ['timeline', 'Timeline'], ['gallery', 'Gallery']];
    const P = { overview, seasons, schedule, coaches, championships, opponents, playoffs, records, stadium, timeline, gallery };
    const c1 = (s.c && s.c[0]) || '#0C192B'; const lineCol = U.lum(c1) > .5 ? '#0C192B' : c1;
    const eras = coachEras(id, ss);
    const go = ui.tabPanel(main, TABS, q.tab || 'overview', (k, host) => { P[k](host); ui.bindAll(host); });

    function winChart(host, from, to) {
      const pts = ss.filter(x => x.gp && (!from || x.y >= from) && (!to || x.y <= to)).map(x => ({ x: x.y, y: x.pct, big: x.champ, tip: `<b>${x.y}</b>: ${HS.recText(x)} (${U.pct(x.pct)})${x.coach ? '<br>' + esc((HS.coach(x.coach) || {}).n || '') : ''}${x.finish ? '<br>' + esc(x.finish) : ''}`, href: HS.seasonHref(id, x.y) }));
      HS.chart.line(host, [{ label: 'Winning percentage', color: lineCol, pts }], { yMin: 0, yMax: 1, yFmt: v => U.pct(v), h: 250, ref: .5, bands: eras.filter(e => e.c && e.to - e.from >= 4).map(e => ({ from: e.from, to: e.to, label: (HS.coach(e.c) || {}).n ? (HS.coach(e.c).n.split(' ').pop()) : '' })), label: `${s.n} winning percentage by season`, caption: `Each point is a season; gold points are state championships. Shaded bands are head-coach tenures. Select a point to open the season.`, table: { head: ['Season', 'Record', 'Pct', 'Finish'], rows: ss.filter(x => x.gp).map(x => [x.y, HS.recText(x), U.pct(x.pct), x.finish || '']) }, legend: true, legendExtra: '<span><i style="background:var(--gold);border-radius:50%"></i>State title</span>' });
    }

    /* ----- overview ----- */
    function overview(host) {
      const decs = decadeRows(id, ss);
      host.innerHTML = `<div class="cols-split"><div class="stack">
          ${ss.length ? `<div class="sh"><div><p class="kicker">${ss[0].y} to ${ss[ss.length - 1].y}</p><h2 class="h2">Every season at a glance</h2></div>${deep ? '' : ''}</div><div id="wc"></div>
          <h3 class="h3" style="margin-top:22px">Head coach eras</h3><div class="era-strip" role="list">${eraStrip(eras, ss)}</div><p class="small muted">Hatched stretches have no head coach on record. <a href="portal.html#missing">Help fill them</a>.</p>` : `<div class="empty"><h3>Season detail not loaded</h3><p>${esc(s.n)}’s season-by-season record lives in the HSFHA database. This concept builds full profiles for its featured programs.</p><a class="btn btn-sm" href="school.html?id=al-auburn">See a full profile</a></div>`}
          ${(s.facts || []).length ? `<div><h3 class="h3" style="margin-top:22px">From the record ${ui.tag('v')}</h3><ul class="facts-list">${s.facts.map(f => `<li>${esc(f.t)} <span class="src small">${ui.srcLink(f.src)}</span></li>`).join('')}</ul></div>` : ''}
          ${decs.length ? `<div><h3 class="h3" style="margin-top:22px">By decade ${ui.tag('d')}</h3><div id="dt"></div></div>` : ''}
        </div>
        <aside class="stack">
          ${titles.length ? `<div class="panel"><h3 class="h3">State championships</h3><div class="banners-row">${titles.slice(-8).reverse().map(c => ui.banner(c, { cap: false, href: `championships.html?st=${c.st}&y=${c.y}` })).join('')}</div>${titles.length > 8 ? `<p class="small"><a href="#" data-goto="championships">All ${titles.length} titles</a></p>` : ''}<p class="small muted">${ui.tag('v')} ${ui.srcLink(titles[0].src)}</p></div>` : ''}
          ${(s.altRecords || []).length ? `<div class="panel"><h3 class="h3">Published records disagree ${ui.tag('x')}</h3><p class="small">Sources list different all-time records for ${esc(s.n)}. The archive shows each with its source until an editor reconciles them.</p><ul class="facts-list">${s.total ? `<li><b class="num">${s.total.w}–${s.total.l}–${s.total.t}</b> through ${s.total.thru} <span class="src small">${ui.srcLink(s.total.src)}</span></li>` : ''}${s.altRecords.map(a => `<li><b class="num">${esc(a.v)}</b> ${esc(a.note || '')} <span class="src small">${ui.srcLink(a.src)}</span></li>`).join('')}${!s.total && car.gp ? `<li><b class="num">${HS.recText(car)}</b> this concept’s sample archive ${ui.tag('d')}</li>` : ''}</ul></div>` : ''}
          ${(s.firstConflict || []).length ? `<div class="panel"><h3 class="h3">First season ${ui.tag('x')}</h3><p class="small">Sources give different first seasons for ${esc(s.n)} football.</p><ul class="facts-list">${s.firstConflict.map(f => `<li><b class="num">${esc(f.v)}</b> <span class="src small">${ui.srcLink(f.src)}</span></li>`).join('')}</ul></div>` : ''}
          ${s.colorsHist ? `<div class="panel"><h3 class="h3">School colours</h3><p class="small">${esc(s.colorsHist.t)} <span class="src">${ui.srcLink(s.colorsHist.src)}</span></p></div>` : ''}
          ${(s.names || []).length ? `<div class="panel"><h3 class="h3">Other names</h3><ul class="facts-list">${s.names.map(n => `<li><b>${esc(n.n)}</b> <span class="num small">${n.from}${n.to && n.to !== n.from ? '–' + n.to : ''}</span><br><span class="small">${esc(n.note || '')}</span> <span class="src small">${ui.srcLink(n.src)}</span></li>`).join('')}</ul></div>` : ''}
          ${(s.mascots || []).length ? `<div class="panel"><h3 class="h3">Mascots</h3><ul class="facts-list">${s.mascots.map(m => `<li><b>${esc(m.n)}</b> <span class="small">${m.from ? 'from ' + (m.approx || m.from) : 'until ' + (m.approx || m.to)}</span> <span class="src small">${ui.srcLink(m.src)}</span></li>`).join('')}</ul></div>` : ''}
          ${riv.length || topOpp.length ? `<div class="panel"><h3 class="h3">Rivalries</h3><ul class="facts-list">${riv.map(r => { const o = r.a === id ? r.b : r.a; const se = HS.series(id, o); return `<li><a href="${HS.rivalryHref(id, o)}"><b>${esc(r.name || r.label)}</b></a><br><span class="small">vs. ${esc(HS.sname(o))} · <span class="num">${HS.recText(se.rec)}</span> in the archive · since ${r.since || (se.first && se.first.y)}</span></li>`; }).join('')}${topOpp.map(o => `<li><a href="${HS.rivalryHref(id, o.o)}"><b>vs. ${esc(HS.sname(o.o))}</b></a><br><span class="small">Most-played opponent · <span class="num">${o.n}</span> meetings · <span class="num">${HS.recText(HS.rec(HS.meetings(id, o.o), id))}</span></span></li>`).join('')}</ul></div>` : ''}
          <div class="panel flat"><h3 class="h3">Use this record</h3><div class="stack"><a class="btn btn-sm btn-ghost" href="research.html?school=${id}">Search every ${esc(s.n)} game</a><a class="btn btn-sm btn-ghost" href="embed.html?id=${id}">Embed this school’s history</a><a class="btn btn-sm btn-ghost" href="media-guide.html?a=${id}&b=${riv[0] ? (riv[0].a === id ? riv[0].b : riv[0].a) : ''}">Print a game-day media guide</a></div>
            <p class="small muted" style="margin-top:12px">The mark beside the school name is a concept monogram in the school’s colours. The official emblem appears once the school authorizes it.</p></div>
        </aside></div>`;
      if (ss.length) winChart(U.$('#wc', host));
      if (decs.length) ui.table(U.$('#dt', host), [
        { k: 'd', label: 'Decade', render: r => `<b class="num">${r.d}s</b>`, first: 'asc' },
        { k: 'rec', label: 'Record', r: 1, sort: 'pct', render: r => `<span class="num">${HS.recText(r)}</span>` },
        { k: 'pct', label: 'Pct', r: 1, render: r => `<span class="num">${U.pct(r.pct)}</span>` },
        { k: 'bar', label: '', nosort: true, render: r => `<div class="bar" style="min-width:90px;background:var(--paper-3)"><i style="width:${(r.pct || 0) * 100}%;background:${lineCol}"></i></div>` },
        { k: 'ti', label: 'Titles', r: 1, render: r => r.ti ? `<b class="num">${r.ti}</b>` : '' },
        { k: 'co', label: 'Head coaches', nosort: true, render: r => r.co.length ? r.co.map(c => ui.coachLink(c)).join(', ') : ui.tag('m', 'Not on record') }
      ], decs, { sortKey: 'd', sortDir: 'desc', caption: 'Record by decade' });
      U.$$('[data-goto]', host).forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.goto); });
    }

    /* ----- seasons ----- */
    function seasons(host) {
      const decs = [...new Set(ss.map(x => HS.decade(x.y)))];
      host.innerHTML = `<div class="sh"><div><p class="kicker">Seasons</p><h2 class="h2">${esc(s.n)} season by season</h2></div><p class="deck">Sort any column. Select a season for its schedule, results and playoff run.</p></div>
        <div id="wc2" style="margin-bottom:18px"></div>
        <div class="filters"><div class="chips" role="group" aria-label="Decade" id="dc"><button class="chip" type="button" aria-pressed="true" data-d="">All decades</button>${decs.map(d => `<button class="chip" type="button" aria-pressed="false" data-d="${d}">${d}s</button>`).join('')}</div><label class="chk"><input type="checkbox" id="po"> Playoff seasons</label><label class="chk"><input type="checkbox" id="ud"> Unbeaten seasons</label></div><div id="st"></div>`;
      if (ss.length) winChart(U.$('#wc2', host));
      const t = ui.table(U.$('#st', host), seasonCols(id), ss.slice(), { sortKey: 'y', sortDir: 'desc', pageSize: 30, caption: `${s.n} seasons`, rowHref: x => HS.seasonHref(id, x.y), empty: { title: 'No seasons match', text: 'Clear the filters to see every season.' } });
      let dec = ''; const run = () => { t.rows = ss.filter(x => (!dec || HS.decade(x.y) === +dec) && (!U.$('#po', host).checked || x.finish) && (!U.$('#ud', host).checked || x.undefeated)); if (dec) winChart(U.$('#wc2', host), +dec, +dec + 9); else winChart(U.$('#wc2', host)); };
      U.$$('#dc .chip', host).forEach(b => b.onclick = () => { dec = b.dataset.d; U.$$('#dc .chip', host).forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
      U.$('#po', host).onchange = run; U.$('#ud', host).onchange = run;
    }

    /* ----- schedule ----- */
    function schedule(host) {
      if (!ss.length) { host.innerHTML = emptyDeep(); return; }
      let y = +(q.y || ss[ss.length - 1].y);
      host.innerHTML = `<div class="sh"><div><p class="kicker">Schedule</p><h2 class="h2">Schedule and results</h2></div><p class="deck">Choose a season. Opponents link to their own profiles; every game opens its full record.</p></div>
        <div class="row" style="margin-bottom:14px"><button class="btn btn-sm btn-ghost" type="button" id="sp" aria-label="Previous season">${I('left')}</button><label class="fld" style="min-width:140px"><span class="sr">Season</span><select class="inp" id="sy">${ss.slice().reverse().map(x => `<option value="${x.y}" ${x.y === y ? 'selected' : ''}>${x.y} (${HS.recText(x)})</option>`).join('')}</select></label><button class="btn btn-sm btn-ghost" type="button" id="sn" aria-label="Next season">${I('right')}</button><span class="spacer"></span><a class="btn btn-sm" id="so" href="#">Open the season page</a></div>
        <div id="sg"></div>`;
      const draw = () => { const se = ss.find(x => x.y === y); U.$('#sy', host).value = y; U.$('#so', host).href = HS.seasonHref(id, y); U.setqp({ y }); ui.gameTable(U.$('#sg', host), HS.seasonGames(id, y), id, { caption: `${y} schedule` }); U.$('#sg', host).insertAdjacentHTML('afterbegin', `<p class="small" style="margin:0 0 8px"><b class="num">${HS.recText(se)}</b>${se.coach ? ' · ' + ui.coachLink(se.coach) : ' · ' + ui.tag('m', 'Coach not on record')}${se.cls ? ' · ' + esc(se.cls) : ''}${se.finish ? ' · ' + esc(se.finish) : ''}</p>`); };
      const idx = () => ss.findIndex(x => x.y === y);
      U.$('#sy', host).onchange = e => { y = +e.target.value; draw(); };
      U.$('#sp', host).onclick = () => { const i = idx(); if (i > 0) { y = ss[i - 1].y; draw(); } };
      U.$('#sn', host).onclick = () => { const i = idx(); if (i < ss.length - 1) { y = ss[i + 1].y; draw(); } };
      draw();
    }

    /* ----- coaches ----- */
    function coaches(host) {
      if (!ss.length) { host.innerHTML = emptyDeep(); return; }
      const rows = eras.map(e => { const sub = ss.filter(x => x.y >= e.from && x.y <= e.to); const r = { w: 0, l: 0, t: 0, gp: 0 }; sub.forEach(x => { r.w += x.w; r.l += x.l; r.t += x.t; r.gp += x.gp; }); r.pct = r.gp ? (r.w + r.t / 2) / r.gp : null; return Object.assign(e, { r, ti: sub.filter(x => x.champ).length, n: sub.length }); }).reverse();
      host.innerHTML = `<div class="sh"><div><p class="kicker">Coaches</p><h2 class="h2">${esc(s.n)} head coaches</h2></div><a class="sh-link" href="coaches.html?school=${id}">Coaching moves map</a><p class="deck">Records are computed from the games in this archive. Gaps show seasons with no head coach on record.</p></div><div id="ct"></div>`;
      ui.table(U.$('#ct', host), [
        { k: 'c', label: 'Coach', nosort: true, render: e => e.c ? `<a href="coach.html?id=${e.c}"><b>${esc((HS.coach(e.c) || {}).n || e.c)}</b></a> ${ui.vtag(HS.coach(e.c))}` : `${ui.tag('m', 'Not on record')} <a class="small" href="portal.html#missing">Help find</a>` },
        { k: 'y', label: 'Seasons', nosort: true, render: e => `<span class="num">${e.from}${e.to !== e.from ? '–' + e.to : ''}</span> <span class="small muted">(${e.n})</span>` },
        { k: 'r', label: 'Record', r: 1, nosort: true, render: e => `<span class="num">${HS.recText(e.r)}</span>` },
        { k: 'p', label: 'Pct', r: 1, nosort: true, render: e => `<span class="num">${U.pct(e.r.pct)}</span>` },
        { k: 't', label: 'Titles', r: 1, nosort: true, render: e => e.ti ? `<b class="num">${e.ti}</b>` : '' }
      ], rows, { caption: 'Head coaches' });
    }

    /* ----- championships ----- */
    function championships(host) {
      const fin = HS.finals(id);
      host.innerHTML = `<div class="sh"><div><p class="kicker">Championships</p><h2 class="h2">Titles and state finals</h2></div><a class="sh-link" href="championships.html?view=trophy&school=${id}">Trophy room</a><p class="deck">From the ${esc(st.assoc)} official champions list. ${titles.length ? `${esc(s.n)} has ${titles.length} state title${titles.length === 1 ? '' : 's'} there.` : 'No state titles on the official list.'}</p></div>
        ${s.titleConflict ? `<div class="note red" style="margin-bottom:16px">${ui.tag('x')} ${esc(s.titleConflict.t || s.titleConflict)} ${s.titleConflict.src ? ui.srcLink(s.titleConflict.src) : ''}</div>` : ''}
        ${titles.length ? `<div class="banners-row" style="margin-bottom:24px">${titles.slice().reverse().map(c => ui.banner(c, { href: c.ch && HS.bracket(c.st, c.y, c.cls) ? `bracket.html?st=${c.st}&y=${c.y}&c=${encodeURIComponent(c.cls)}` : `championships.html?st=${c.st}&y=${c.y}` })).join('')}</div>` : ''}
        <div id="fn"></div>`;
      ui.table(U.$('#fn', host), HS.ui.champCols(s.st), fin, { sortKey: 'y', caption: 'State finals', empty: { title: 'No state finals on record', text: 'This program has no appearances in the official finals list.' } });
    }

    /* ----- opponents ----- */
    function opponents(host) {
      if (!ss.length) { host.innerHTML = emptyDeep(); return; }
      const by = new Map(); HS.gamesOf(id).forEach(g => { const o = HS.opp(g, id); if (!o) return; let a = by.get(o); if (!a) by.set(o, a = []); a.push(g); });
      const rows = [...by].map(([o, gs]) => { const r = HS.rec(gs, id); return Object.assign({ o, n: HS.sname(o), first: gs[0].y, last: gs[gs.length - 1].y, games: gs.length }, r); });
      host.innerHTML = `<div class="sh"><div><p class="kicker">Opponents</p><h2 class="h2">Everyone ${esc(s.n)} has played</h2></div><p class="deck">${rows.length} opponents in this archive. Open any series in the Matchup Center.</p></div>
        <form class="filters" role="search" onsubmit="return false"><label class="fld"><span>Opponent</span><input class="inp" id="of" type="search" placeholder="Type to filter"></label></form><div id="ot"></div>`;
      const t = ui.table(U.$('#ot', host), [
        { k: 'n', label: 'Opponent', first: 'asc', render: r => ui.schoolLink(r.o) },
        { k: 'games', label: 'Games', r: 1, render: r => `<span class="num">${r.games}</span>` },
        { k: 'rec', label: `${s.n} record`, r: 1, sort: 'pct', render: r => `<span class="num">${HS.recText(r)}</span>` },
        { k: 'pct', label: 'Pct', r: 1, render: r => `<span class="num">${U.pct(r.pct)}</span>` },
        { k: 'first', label: 'First', r: 1, first: 'asc', render: r => `<span class="num">${r.first}</span>` },
        { k: 'last', label: 'Latest', r: 1, render: r => `<span class="num">${r.last}</span>` },
        { k: 'h', label: '', nosort: true, render: r => `<a class="btn btn-xs btn-ghost" href="${HS.rivalryHref(id, r.o)}">Head-to-head</a>` }
      ], rows, { sortKey: 'games', pageSize: 25, caption: 'Opponents' });
      U.$('#of', host).oninput = U.debounce(e => { const tx = U.norm(e.target.value); t.rows = rows.filter(r => U.norm(r.n).includes(tx)); }, 120);
    }

    /* ----- playoffs ----- */
    function playoffs(host) {
      if (!ss.length) { host.innerHTML = emptyDeep(); return; }
      const po = HS.gamesOf(id).filter(g => g.rd); const r = HS.rec(po, id);
      const byRd = ['R32', 'R16', 'QF', 'SF', 'F'].map(k => ({ k, r: HS.rec(po.filter(g => g.rd === k), id) })).filter(x => x.r.gp);
      host.innerHTML = `<div class="sh"><div><p class="kicker">Playoffs</p><h2 class="h2">Postseason record</h2></div><p class="deck">${po.length} playoff games in this archive, ${car.playoffs} playoff seasons. Each links to its bracket.</p></div>
        <div class="statrow" style="margin-bottom:20px"><div><b class="num">${HS.recText(r)}</b><span>Playoff record ${ui.tag('d')}</span></div>${byRd.map(x => `<div><b class="num">${HS.recText(x.r)}</b><span>${esc(HS.ROUNDS[x.k])}${x.k === 'R16' ? ' or first round' : ''}</span></div>`).join('')}</div><div id="pt"></div>`;
      ui.table(U.$('#pt', host), [
        { k: 'y', label: 'Season', render: g => `<a href="${HS.seasonHref(id, g.y)}" class="num">${g.y}</a>` },
        { k: 'rd', label: 'Round', sort: g => HS.RORD[g.rd], render: g => esc(HS.roundName(g)) },
        { k: 'o', label: 'Opponent', nosort: true, render: g => HS.opp(g, id) ? ui.schoolLink(HS.opp(g, id), g.y) : ui.tag('m', 'Unknown') },
        { k: 'r', label: 'Result', nosort: true, render: g => `<a href="${HS.gameHref(g)}">${ui.score(g, id)}</a>` },
        { k: 'b', label: 'Bracket', nosort: true, render: g => { const b = HS.bracketOf(g); return b ? `<a href="bracket.html?st=${b.st}&y=${b.y}&c=${encodeURIComponent(b.cls)}">${esc(b.cls)} bracket</a>` : ''; } },
        { k: 's', label: '', nosort: true, render: g => ui.vtag(g) }
      ], po, { sortKey: 'y', pageSize: 25, caption: 'Playoff games' });
    }

    /* ----- records ----- */
    function records(host) {
      if (!ss.length) { host.innerHTML = emptyDeep(); return; }
      const gs = HS.gamesOf(id).filter(g => g.hs != null && g.as != null && g.stt !== 'FF' && g.stt !== 'C' && !g.sus);
      const mostPts = gs.slice().sort((a, b) => HS.ptsFor(b, id) - HS.ptsFor(a, id)).slice(0, 5);
      const bigWin = gs.slice().sort((a, b) => (HS.ptsFor(b, id) - HS.ptsAg(b, id)) - (HS.ptsFor(a, id) - HS.ptsAg(a, id))).slice(0, 5);
      const mostW = ss.slice().sort((a, b) => b.w - a.w || b.pct - a.pct).slice(0, 5);
      const mostPF = ss.filter(x => x.scored >= 8).sort((a, b) => b.pf - a.pf).slice(0, 5);
      const fewPA = ss.filter(x => x.scored >= 8 && x.scored === x.gp).sort((a, b) => a.pa / a.gp - b.pa / b.gp).slice(0, 5);
      const ls = HS.longestStreak(id); const lu = unbeaten(id);
      const list = (title, rows, fmt) => `<div class="panel flat"><h3 class="h3">${title}</h3><ol class="rec-list">${rows.map(fmt).join('')}</ol></div>`;
      const gl = g => `<a href="${HS.gameHref(g)}">${g.y} vs. ${esc(HS.oppName(g, id))}</a>`;
      host.innerHTML = `<div class="sh"><div><p class="kicker">Records ${ui.tag('d')}</p><h2 class="h2">${esc(s.n)} record book</h2></div><p class="deck">Computed from this concept’s sample games, so the figures are illustrative. Flagged scores and forfeits are left out.</p></div>
        <div class="statrow" style="margin-bottom:20px"><div><b class="num">${ls.n}</b><span>Longest winning streak${ls.n ? ` (${ls.from}–${ls.to})` : ''}</span></div><div><b class="num">${lu.n}</b><span>Longest unbeaten run${lu.n ? ` (${lu.from}–${lu.to})` : ''}</span></div><div><b class="num">${car.undef}</b><span>Unbeaten seasons</span></div><div><b class="num">${U.n(car.pf)}</b><span>Points scored, all time</span></div></div>
        <div class="cols-3">
          ${list('Most points in a game', mostPts, g => `<li><b class="num">${HS.ptsFor(g, id)}</b> ${gl(g)}</li>`)}
          ${list('Biggest wins', bigWin, g => `<li><b class="num">${HS.ptsFor(g, id)}–${HS.ptsAg(g, id)}</b> ${gl(g)}</li>`)}
          ${list('Most wins in a season', mostW, x => `<li><b class="num">${x.w}</b> <a href="${HS.seasonHref(id, x.y)}">${x.y}</a> <span class="small muted">${HS.recText(x)}</span></li>`)}
          ${list('Most points in a season', mostPF, x => `<li><b class="num">${U.n(x.pf)}</b> <a href="${HS.seasonHref(id, x.y)}">${x.y}</a> <span class="small muted">${x.gp} games</span></li>`)}
          ${list('Fewest points allowed per game', fewPA, x => `<li><b class="num">${(x.pa / x.gp).toFixed(1)}</b> <a href="${HS.seasonHref(id, x.y)}">${x.y}</a> <span class="small muted">${x.pa} in ${x.gp}</span></li>`)}
        </div>`;
    }

    /* ----- stadium ----- */
    function stadium(host) {
      const sd = s.stadium && HS.stadium(s.stadium); const homes = s.homes || [];
      const pics = (HS.MEDIA_SCHOOL[id] || []).filter(x => x.startsWith('st-'));
      const byV = homes.map(h => { const gs = HS.gamesOf(id).filter(g => g.h === id && g.site === 'H' && g.y >= h[0] && g.y <= h[1]); return { h, r: HS.rec(gs, id) }; });
      host.innerHTML = `<div class="sh"><div><p class="kicker">Stadium</p><h2 class="h2">${sd ? esc(sd.n) : 'Home field'}</h2></div><a class="sh-link" href="venues.html?st=${s.st}">Stadium directory</a></div>
        ${sd ? HS.ui.venueRow(sd) : `<div class="empty"><h3>Home field not documented</h3><p>Know where ${esc(s.n)} played its home games? <a href="#" data-sg>Suggest it with a source</a>.</p></div>`}
        ${pics.length ? `<div class="cols-2" style="margin-top:20px">${pics.map(p => ui.fig(p, { cls: 'st-fig color' })).join('')}</div>` : ''}
        ${homes.length ? `<h3 class="h3" style="margin-top:24px">Home fields over time</h3><div id="hv"></div><p class="small muted">${s.homesSrc ? `${ui.tag('v')} ${ui.srcLink(s.homesSrc)}` : ''}${s.homesDemo ? ' ' + ui.tag('d', 'Some years are demo') : ''}</p>` : ''}`;
      if (homes.length) ui.table(U.$('#hv', host), [
        { k: 'y', label: 'Seasons', nosort: true, render: x => `<span class="num">${x.h[0]}–${x.h[1] >= 2026 ? 'present' : x.h[1]}</span>` },
        { k: 'v', label: 'Venue', nosort: true, render: x => x.h[2] ? esc((HS.stadium(x.h[2]) || {}).n || x.h[2]) : ui.tag('m', 'Not documented') },
        { k: 'r', label: 'Home record (archive)', r: 1, nosort: true, render: x => `<span class="num">${HS.recText(x.r)}</span> ${ui.tag('d')}` }
      ], byV, { caption: 'Home fields' });
      const sg = U.$('[data-sg]', host); if (sg) sg.onclick = e => { e.preventDefault(); ui.suggest({ what: s.n + ' home field', school: id, field: 'fact' }); };
    }

    /* ----- timeline ----- */
    function timeline(host) {
      const ev = timelineEvents(s, ss, titles);
      const decs = [...new Set(ev.map(e => HS.decade(e.y)))].sort((a, b) => a - b);
      host.innerHTML = `<div class="sh"><div><p class="kicker">Timeline</p><h2 class="h2">${esc(s.n)} through the years</h2></div><p class="deck">Milestones from the record. ${ui.tag('v')} items cite a source; ${ui.tag('d')} items come from the sample archive.</p></div>
        <div class="tl"><div class="tl-dec" role="group" aria-label="Decade"><button type="button" aria-pressed="true" data-d="">All</button>${decs.map(d => `<button type="button" aria-pressed="false" data-d="${d}">${d}s</button>`).join('')}</div><ol class="tl-list" id="tl"></ol></div>`;
      const draw = d => { U.$('#tl', host).innerHTML = ev.filter(e => !d || HS.decade(e.y) === +d).map(e => `<li class="${e.big ? 'big' : ''}"><span class="y num">${e.y}</span><h4>${e.href ? `<a href="${e.href}">${esc(e.t)}</a>` : esc(e.t)}</h4>${e.p ? `<p>${esc(e.p)}</p>` : ''}<p>${e.src ? ui.tag('v') + ' <span class="src small">' + ui.srcLink(e.src) + '</span>' : ui.tag('d')}</p></li>`).join('') || '<li>No milestones in this decade.</li>'; };
      U.$$('.tl-dec button', host).forEach(b => b.onclick = () => { U.$$('.tl-dec button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.d); });
      draw('');
    }

    /* ----- gallery ----- */
    function gallery(host) {
      const ids = HS.MEDIA_SCHOOL[id] || [];
      host.innerHTML = `<div class="sh"><div><p class="kicker">Gallery</p><h2 class="h2">Photographs and documents</h2></div><a class="sh-link" href="media.html">Media library</a><p class="deck">Every item shows its source and licence. Captions describe only what the image shows.</p></div>
        ${ids.length ? `<div class="media-grid">${ids.map(m => mediaTile(ui.mediaById(m))).join('')}</div>` : `<div class="empty"><h3>No photographs yet</h3><p>Have a team photo, program or clipping from ${esc(s.n)}? Share it with its rights information and an editor will review it.</p><a class="btn btn-sm btn-red" href="media.html#submit">Share a photograph</a></div>`}
        ${ids.length ? `<p class="row" style="margin-top:16px"><a class="btn btn-sm btn-red" href="media.html#submit">Share a photograph of ${esc(s.n)}</a></p>` : ''}`;
    }
    function emptyDeep() { return `<div class="empty"><h3>Not loaded in this concept</h3><p>${esc(s.n)}’s full game history lives in the HSFHA database. This concept builds complete profiles for ten featured programs, such as <a href="school.html?id=al-auburn">Auburn</a> and <a href="school.html?id=ga-valdosta">Valdosta</a>.</p></div>`; }
  };

  const mediaTile = m => m ? `<a class="mi" href="media.html?id=${m.id}"><span class="th"><img src="${ui.imgSrc(m.id, true)}" alt="${esc(m.alt)}" loading="lazy"><span class="ty">${esc(m.kind)}</span></span><span class="bd"><h3>${esc(m.title || m.cap.split('.')[0])}</h3><p>${esc(String(m.date || ''))} · ${esc(m.lic)}</p></span></a>` : '';
  HS.ui.mediaTile = mediaTile;
  const seasonCols = id => [
    { k: 'y', label: 'Season', render: x => `<a href="${HS.seasonHref(id, x.y)}" class="num"><b>${x.y}</b></a>` },
    { k: 'coach', label: 'Head coach', sort: x => (HS.coach(x.coach) || {}).n || '', first: 'asc', render: x => ui.coachLink(x.coach, 'Not on record') },
    { k: 'cls', label: 'Class', sort: x => x.cls || '', render: x => esc(x.cls || '—') },
    { k: 'rec', label: 'Record', r: 1, sort: 'w', render: x => `<span class="num">${HS.recText(x)}</span>${x.unk ? ` <span class="tag tag-m" title="${x.unk} result(s) unknown">+${x.unk}?</span>` : ''}` },
    { k: 'pct', label: 'Pct', r: 1, render: x => `<span class="num">${U.pct(x.pct)}</span>` },
    { k: 'pf', label: 'PF', r: 1, render: x => `<span class="num">${x.scored ? x.pf : '—'}</span>` },
    { k: 'pa', label: 'PA', r: 1, render: x => `<span class="num">${x.scored ? x.pa : '—'}</span>` },
    { k: 'fin', label: 'Finish', sort: x => x.champ ? 9 : x.finish ? 4 : 0, render: x => x.champ ? ui.tag('v', x.finish || 'State champion') : x.undefeated && !x.finish ? '<span class="small">Unbeaten</span>' : esc(x.finish || '') },
    { k: 'v', label: 'Data', nosort: true, render: x => x.demo ? ui.tag('d') : ui.tag('v', 'Has verified games') }
  ];
  HS.ui.seasonCols = seasonCols;
  const coachEras = (id, ss) => { const out = []; for (const x of ss) { const last = out[out.length - 1]; if (last && last.c === (x.coach || null) && x.y - last.to <= 2) last.to = x.y; else out.push({ c: x.coach || null, from: x.y, to: x.y }); } return out; };
  const eraStrip = (eras, ss) => { const span = ss[ss.length - 1].y - ss[0].y + 1; return eras.map(e => { const w = (e.to - e.from + 1) / span * 100; const c = e.c && HS.coach(e.c); const sch = HS.school(c && c.stints && c.stints[0] && c.stints[0].s); return c ? `<a role="listitem" href="coach.html?id=${c.id}" style="width:${w}%;background:var(--sc1);color:var(--sc-on)" title="${esc(c.n)}, ${e.from}–${e.to}">${w > 6 ? esc(c.n.split(' ').pop()) : ''}</a>` : `<a role="listitem" class="miss" href="portal.html#missing" style="width:${w}%" title="No head coach on record, ${e.from}–${e.to}">${w > 8 ? 'Unknown' : ''}</a>`; }).join(''); };
  const decadeRows = (id, ss) => { const m = new Map(); ss.forEach(x => { const d = HS.decade(x.y); let r = m.get(d); if (!r) m.set(d, r = { d, w: 0, l: 0, t: 0, gp: 0, ti: 0, co: [] }); r.w += x.w; r.l += x.l; r.t += x.t; r.gp += x.gp; if (x.champ) r.ti++; if (x.coach && !r.co.includes(x.coach)) r.co.push(x.coach); }); return [...m.values()].map(r => Object.assign(r, { pct: r.gp ? (r.w + r.t / 2) / r.gp : null })); };
  const unbeaten = id => { let run = 0, best = { n: 0 }, start = null; for (const g of HS.gamesOf(id)) { const r = HS.resFor(g, id); if (r === 'C' || r == null) continue; if (r !== 'L') { if (!run) start = g.y; run++; if (run > best.n) best = { n: run, from: start, to: g.y }; } else run = 0; } return best; };
  const timelineEvents = (s, ss, titles) => {
    const ev = [];
    if (s.founded) ev.push({ y: s.founded, t: `${s.full || s.n} founded`, src: s.v && s.v.founded });
    if (s.first) ev.push({ y: s.first, t: 'First recorded football season', src: !s.firstDemo && s.v && s.v.first, p: s.firstDemo ? 'Earliest season in this concept’s sample archive.' : '' });
    (s.names || []).forEach(n => ev.push({ y: n.from, t: `Known as ${n.n}`, p: n.note, src: n.src }));
    const sd = s.stadium && HS.stadium(s.stadium); if (sd && sd.opened) ev.push({ y: sd.opened, t: `${sd.n} opens`, p: sd.openedText ? 'Opened ' + sd.openedText + '.' : '', src: sd.src });
    titles.forEach(c => ev.push({ y: c.y, t: `${c.type === 'mythical' ? 'Mythical state champion' : (c.co && c.co.length) || c.shared ? 'State co-champions' : 'State champions'} (${c.cls})`, p: c.sc ? `${c.sc}${c.run ? ' over ' + c.run : ''}` : c.chRec ? 'Record ' + c.chRec : '', src: c.src, big: 1, href: HS.bracket(c.st, c.y, c.cls) ? `bracket.html?st=${c.st}&y=${c.y}&c=${encodeURIComponent(c.cls)}` : null }));
    HS.coaches().forEach(c => (c.stints || []).forEach(x => { if (x.s === s.id) ev.push({ y: x.from, t: `${c.n} becomes head coach`, p: x.note || '', src: x.src || (c.vf === 'v' ? c.src : null), href: 'coach.html?id=' + c.id }); }));
    let w = 0; const marks = [100, 250, 500, 600, 700, 800, 900]; HS.gamesOf(s.id).forEach(g => { if (HS.resFor(g, s.id) === 'W') { w++; if (marks.includes(w) && !s.total) ev.push({ y: g.y, t: `Win No. ${w} in the archive`, p: `${HS.scoreText(g, s.id)} vs. ${HS.oppName(g, s.id)}`, href: HS.gameHref(g) }); else if (marks.includes(w) && g.m700) ev.push({ y: g.y, t: 'Win No. 700', p: g.n || '', href: HS.gameHref(g) }); } });
    ss.filter(x => x.undefeated && !x.champ).forEach(x => ev.push({ y: x.y, t: `Unbeaten season, ${HS.recText(x)}`, href: HS.seasonHref(s.id, x.y) }));
    return ev.sort((a, b) => a.y - b.y);
  };

  /* ================= season page ================= */
  HS.pages.season = async (main, q) => {
    const s = HS.school(q.id); const y = +q.y;
    if (!s || !y) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>Season not found</h3><p>Open a season from a school’s Seasons tab. <a href="schools.html">Browse schools</a>.</p></div></div>`; return; }
    const id = s.id, ss = HS.seasons(id), se = ss.find(x => x.y === y), i = ss.indexOf(se), st = HS.stateOf(s.st);
    document.title = `${y} ${s.n} | High School Football Historians Association`;
    if (!se) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>No ${y} season on record</h3><p>The archive has no ${esc(s.n)} games in ${y}. <a href="school.html?id=${id}&tab=seasons">See the seasons it has</a>, or <a href="portal.html#submit">submit a ${y} schedule with sources</a>.</p></div></div>`; return; }
    const gs = HS.seasonGames(id, y); const meta = HS.seasonMeta(id, y) || {}; const coach = se.coach && HS.coach(se.coach);
    const po = gs.filter(g => g.rd); const b = po.length ? HS.bracketOf(po[po.length - 1]) : null; const reg = se.regRec;
    main.innerHTML = `
      <section class="sch-hero season" style="${ui.schoolVars(s)}"><div class="wrap">
        <ol class="crumbs"><li><a href="index.html">Home</a></li><li><a href="state.html?s=${s.st}">${esc(st.name)}</a></li><li><a href="school.html?id=${id}">${esc(s.n)}</a></li><li><a href="school.html?id=${id}&tab=seasons">Seasons</a></li><li>${y}</li></ol>
        ${ui.mono(s, 96)}
        <div><p class="masc">${y} season</p><h1>${esc(HS.nameIn(s, y))} ${esc(s.m || '')}</h1>
          <div class="meta"><span class="num"><b>${HS.recText(se)}</b>${se.unk ? ` plus ${se.unk} result${se.unk > 1 ? 's' : ''} unknown` : ''}</span>${se.finish ? `<span>${esc(se.finish)}</span>` : ''}<span>${coach ? `Coach ${esc(coach.n)}` : 'Head coach not on record'}</span>${meta.cls ? `<span>${esc(st.assoc)} ${esc(meta.cls)}${meta.reg ? ', ' + esc(meta.reg) : ''}</span>` : ''}</div></div>
        <div class="acts">${ui.favBtn('seasons', id + '|' + y, 'Save season')}${ui.shareBtn(`${y} ${s.n}`)}${ui.citeBtn(`${y} ${s.n} season`)}${ui.suggestBtn({ what: `${y} ${s.n} season`, school: id, y })}</div>
      </div></section>
      <nav class="seasonnav" aria-label="Other seasons" style="${ui.schoolVars(s)}"><div class="wrap row">
        ${i > 0 ? `<a class="btn btn-sm btn-ghost" href="${HS.seasonHref(id, ss[i - 1].y)}">${I('left')}${ss[i - 1].y}</a>` : ''}
        <label class="fld" style="min-width:150px"><span class="sr">Jump to season</span><select class="inp" id="jy">${ss.slice().reverse().map(x => `<option value="${x.y}" ${x.y === y ? 'selected' : ''}>${x.y} (${HS.recText(x)})</option>`).join('')}</select></label>
        ${i < ss.length - 1 ? `<a class="btn btn-sm btn-ghost" href="${HS.seasonHref(id, ss[i + 1].y)}">${ss[i + 1].y}${I('right')}</a>` : ''}
        <span class="spacer"></span>${ui.printBtn('Print season')}</div></nav>
      <div class="wrap sec tight" style="${ui.schoolVars(s)}"><div class="cols-split">
        <div class="stack">
          <div class="statrow"><div><b class="num">${HS.recText(se)}</b><span>Overall</span></div><div><b class="num">${HS.recText(reg)}</b><span>Regular season</span></div><div><b class="num">${se.scored ? se.pf : '—'}</b><span>Points for</span></div><div><b class="num">${se.scored ? se.pa : '—'}</b><span>Points against</span></div></div>
          <div><h2 class="h3">Schedule and results</h2><div id="sg"></div></div>
          <div><h2 class="h3">Game by game</h2><div id="sc"></div></div>
        </div>
        <aside class="stack">
          ${po.length ? `<div class="panel"><h3 class="h3">Playoff run</h3><ol class="rec-list">${po.map(g => `<li><span class="small muted">${esc(HS.roundName(g))}</span><br><a href="${HS.gameHref(g)}">${ui.score(g, id)} vs. ${esc(HS.oppName(g, id))}</a></li>`).join('')}</ol>${b ? `<a class="btn btn-sm btn-ghost" href="bracket.html?st=${b.st}&y=${b.y}&c=${encodeURIComponent(b.cls)}">Full ${esc(b.cls)} bracket</a>` : ''}</div>` : ''}
          ${se.champRec ? `<div class="panel dk"><h3 class="h3">State champions</h3>${ui.banner(se.champRec, { cap: false })}<p class="small">${ui.tag('v')} ${ui.srcLink(se.champRec.src)}</p></div>` : ''}
          <div class="panel flat"><h3 class="h3">About this record</h3><dl class="kv"><dt>Head coach</dt><dd>${coach ? ui.coachLink(coach.id) + ' ' + (meta.vf === 'v' || coach.vf === 'v' ? ui.tag('v') : ui.tag('d')) : `${ui.tag('m', 'Not on record')} <a class="small" href="portal.html#missing">Help find</a>`}</dd><dt>Games</dt><dd>${gs.length} (${gs.filter(g => g.vf === 'v').length} verified)</dd><dt>Unknown scores</dt><dd>${gs.filter(g => g.hs == null && g.stt !== 'C').length}</dd></dl>${ui.provLegend()}</div>
          <div class="panel flat"><h3 class="h3">${esc(s.n)} in ${HS.decade(y)}s</h3><div class="mini-seasons">${ss.filter(x => HS.decade(x.y) === HS.decade(y)).map(x => `<a href="${HS.seasonHref(id, x.y)}" class="${x.y === y ? 'on' : ''} ${x.champ ? 'ch' : ''}" ${x.y === y ? 'aria-current="page"' : ''}><b>${x.y}</b><span class="num">${HS.recText(x)}</span></a>`).join('')}</div></div>
        </aside></div></div>`;
    ui.bindAll(main);
    U.$('#jy').onchange = e => location.href = HS.seasonHref(id, e.target.value);
    ui.gameTable(U.$('#sg'), gs, id, { caption: `${y} ${s.n} schedule` });
    const cats = gs.filter(g => g.hs != null && g.as != null).map(g => ({ label: (g.d ? U.date(g.d, 'md') : '') || String(g.y), vals: [HS.ptsFor(g, id), HS.ptsAg(g, id)], tip: `${esc(HS.oppName(g, id))}: ${HS.scoreText(g, id)}`, href: HS.gameHref(g) }));
    const c1 = (s.c && s.c[0]) || '#0C192B';
    HS.chart.bars(U.$('#sc'), cats, [{ label: s.n, color: U.lum(c1) > .5 ? '#0C192B' : c1 }, { label: 'Opponents', color: '#B9AE95' }], { label: `${y} ${s.n} points by game`, caption: 'Points scored and allowed in each game with a known score.', table: { head: ['Game', s.n, 'Opponent'], rows: cats.map(c => [c.label, c.vals[0], c.vals[1]]) } });
  };
})();

;
/* js/pages/state.js */
/* HSFHA concept: Explore States (index) and the State Archive page.
   Every state shows its verified HSFHA homepage figures. Alabama and Georgia also carry the demonstration
   archive (schools, seasons, brackets, coaches, data gaps); the other nine explain where their detail lives. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const DEEP = ['AL', 'GA'];
  const pctKnown = s => s.games ? 1 - s.missingSite / s.games : null;
  const vsrc = () => `<a href="https://hsfha.org/" target="_blank" rel="noopener">HSFHA homepage</a>, read Dec. 28, 2026`;

  /* ================= states index ================= */
  HS.pages.states = async (main) => {
    const D = HS.db;
    main.innerHTML = ui.ph({ crumbs: [['Home', 'index.html'], ['Explore States']], title: 'Explore the eleven state archives', deck: 'Each state archive is built by volunteers who know its schools, newspapers and coaches. Pick a state to open it.', right: `<div class="row">${ui.provLegend()}</div>` }) + `
      <section class="sec tight"><div class="wrap">
        <div class="mapmod"><div><div id="usmap" class="map-host"><div class="skel" style="height:420px"></div></div>
          <div class="map-legend"><span><i style="background:var(--navy)"></i>Member state</span><span><i style="background:#E2DACA"></i>Not covered yet: select it to register interest</span></div></div>
          <div id="stcard" aria-live="polite"></div></div>
      </div></section>
      <section class="sec band tight"><div class="wrap">
        <div class="sh"><div><p class="kicker">Compare</p><h2 class="h2">What each archive holds</h2></div><p class="deck">Figures as listed on the ${vsrc()}. Sort any column.</p></div>
        <div id="st-table"></div>
      </div></section>`;
    const card = ab => { const s = HS.stateOf(ab); U.$('#stcard').innerHTML = stateCard(s); };
    HS.map.us(U.$('#usmap'), { onHover: ab => HS.stateOf(ab) && card(ab), onOther: (ab, name) => ui.interest(name), sel: 'AL' });
    card('AL');
    ui.table(U.$('#st-table'), [
      { k: 'name', label: 'State', sort: 'name', first: 'asc', render: s => `<a class="school-chip" href="state.html?s=${s.ab}"><span class="stico">${ui.sil(s.ab)}</span><span>${esc(s.name)}</span></a>` },
      { k: 'assoc', label: 'Association', render: s => `<abbr title="${esc(s.assocName || s.assoc)}">${esc(s.assoc)}</abbr>` },
      { k: 'games', label: 'Games', r: 1, render: s => `<span class="num">${U.n(s.games)}</span>` },
      { k: 'schools', label: 'Schools', r: 1, render: s => `<span class="num">${U.n(s.schools)}</span>` },
      { k: 'coaches', label: 'Head coaches', r: 1, render: s => `<span class="num">${U.n(s.coaches)}</span>` },
      { k: 'from', label: 'Earliest season', r: 1, first: 'asc', render: s => `<span class="num">${s.from}</span>` },
      { k: 'site', label: 'Games with a known site', r: 1, sort: pctKnown, render: s => `<span class="num">${U.p1(pctKnown(s))}</span>` },
      { k: 'weekEdits', label: 'Edits this week', r: 1, render: s => `<span class="num">${U.n(s.weekEdits)}</span>` }
    ], D.states, { sortKey: 'games', caption: 'State archives compared', cls: 'compact' });
  };

  const stateCard = s => {
    const hw = HS.db.helpWanted || {}; const need = (hw.few || []).includes(s.ab) ? 'Needs a few volunteers.' : (hw.army || []).includes(s.ab) ? 'Needs “a small army” of volunteers.' : '';
    return `<div class="stcard"><div class="stcard-h">${ui.sil(s.ab)}<div><div class="h3">${esc(s.name)}</div><p>${esc(s.assocName || s.assoc)} (${esc(s.assoc)})</p></div></div>
      <div class="stcard-b"><dl class="kv"><dt>Games</dt><dd class="num">${U.n(s.games)}</dd><dt>Schools</dt><dd class="num">${U.n(s.schools)}</dd><dt>Earliest season</dt><dd class="num">${s.from}</dd><dt>Head coaches</dt><dd class="num">${U.n(s.coaches)}</dd><dt>Games with a known site</dt><dd class="num">${U.p1(pctKnown(s))}</dd></dl>
      <div class="bar g" style="margin:8px 0 12px" aria-hidden="true"><i style="width:${(pctKnown(s) * 100).toFixed(1)}%"></i></div>
      ${need ? `<p class="small"><b>${esc(need)}</b></p>` : ''}
      <div class="row"><a class="btn btn-red btn-sm" href="state.html?s=${s.ab}">Open the ${esc(s.name)} archive</a><a class="btn btn-ghost btn-sm" href="contribute.html?st=${s.ab}#gaps">Help in ${esc(s.name)}</a></div>
      <p class="small muted" style="margin-top:10px">${ui.tag('v')} Figures from the ${vsrc()}.</p></div></div>`;
  };

  /* ================= state archive ================= */
  HS.pages.state = async (main, q) => {
    await HS.loadMedia();
    const ab = (q.s || 'AL').toUpperCase(); const s = HS.stateOf(ab);
    if (!s) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>No archive for “${esc(q.s)}”</h3><p>The association covers eleven states. <a href="states.html">See them all</a>.</p></div></div>`; return; }
    document.title = `${s.name} Archive | High School Football Historians Association`;
    const deep = DEEP.includes(ab); const img = HS.STATE_IMG[ab] || 'now-tower'; const m = ui.mediaById(img);
    const hw = HS.db.helpWanted || {}; const need = (hw.few || []).includes(ab) ? 'a few volunteers' : (hw.army || []).includes(ab) ? '“a small army” of volunteers' : null;
    main.innerHTML = `
      <section class="st-hero" style="--sa:${s.acc || 'var(--red)'}">
        <div class="bgimg" aria-hidden="true"><img src="${ui.imgSrc(img)}" alt=""></div>
        <div class="wrap"><div>
          <ol class="crumbs on-dark"><li><a href="index.html">Home</a></li><li><a href="states.html">States</a></li><li>${esc(s.name)}</li></ol>
          <span class="patch">${ui.sil(ab, { fill: '#D9BE86' })}<span><b>${esc(s.assoc)} archive</b><span>${esc(s.assocName || '')}</span></span></span>
          <h1 class="disp st-h1">${esc(s.name)}</h1>
          <p class="lede on-dark">${deep ? `From the first recorded season in ${s.from} to last Friday night: schools, seasons, playoff brackets, coaches and the gaps volunteers are filling.` : `${U.n(s.games)} games from ${s.from} on. This concept shows the full archive tools for Alabama and Georgia; the same layout serves every state once connected to the HSFHA database.`}</p>
          <div class="statrow dk-stat">${[['Games', U.n(s.games)], ['Schools', U.n(s.schools)], ['Head coaches', U.n(s.coaches)], ['Seasons', U.n(s.seasons) + '<small> since ' + s.from + '</small>'], ['Known game sites', U.p1(pctKnown(s))]].map(c => `<div><b class="num">${c[1]}</b><span>${c[0]}</span></div>`).join('')}</div>
          <p class="small on-dark" style="margin-top:10px">${ui.tag('v')} As listed on the ${vsrc()}. ${m ? `Photo: ${esc(m.cap)} ${ui.credit(m)}` : ''}</p>
        </div><div class="sil" aria-hidden="true">${ui.sil(ab)}</div></div>
      </section>
      <nav class="subnav" aria-label="${esc(s.name)} archive sections"><div class="wrap" id="tabbar"></div></nav>
      <div class="wrap sec tight"><div id="panel" role="tabpanel" tabindex="-1"></div></div>`;
    const TABS = [['overview', 'Overview'], ['schools', 'Schools'], ['seasons', 'Seasons'], ['champs', 'Championships'], ['coaches', 'Coaches'], ['stadiums', 'Stadiums'], ['records', 'Records'], ['gaps', 'Missing info'], ['updates', 'Updates']];
    const P = { overview, schools, seasons, champs, coaches, stadiums, records, gaps, updates };
    let yr = +(q.y || (deep ? 2025 : 2026));
    ui.tabPanel(main, TABS, q.tab || 'overview', (k, host) => P[k](host));

    /* ----- overview ----- */
    function overview(host) {
      const ch26 = HS.champsOf(ab, 2026);
      host.innerHTML = `<div class="cols-split">
        <div class="stack">
          <div class="sh"><div><p class="kicker">Map</p><h2 class="h2">Schools by county</h2></div><p class="deck">${deep ? 'Featured programs are labelled. Select a county to list its schools.' : `This concept loads only the ${s.name} schools it needs for its examples. Select a county to see which.`}</p></div>
          <div id="stmap"><div class="skel" style="height:380px"></div></div>
          <div id="county" class="panel flat" aria-live="polite"><p class="small muted" style="margin:0">Select a county on the map, or choose one: <select class="inp" id="cty" style="max-width:240px;display:inline-block;margin-left:6px" aria-label="County"><option value="">Choose a county</option></select></p></div>
        </div>
        <aside class="stack">
          <div class="panel"><h3 class="h3">2026 state champions</h3>
            <ul class="facts-list">${(s.champs || []).map(c => `<li class="row" style="justify-content:space-between"><span><b>${esc(c[0])}</b> ${ui.nameLink(ab, c[1])}</span>${(() => { const x = ch26.find(z => z.cls === c[0] || (z.chn || '') === c[1]); return x && x.sc ? `<span class="num small">${esc(x.sc)}${x.run ? ' vs. ' + esc(x.run) : ''}</span>` : ''; })()}</li>`).join('')}</ul>
            <p class="small muted">${ui.tag('v')} ${vsrc()}${deep ? `; scores from the ${ab === 'AL' ? 'AHSAA' : 'GHSA'} champions list` : ''}.</p>
            <a class="btn btn-sm btn-ghost" href="championships.html?st=${ab}&y=2026">All ${s.name} champions</a></div>
          <div class="panel"><h3 class="h3">Record holders</h3>
            <dl class="kv">
              <dt>Most program wins</dt><dd><a href="school.html?id=${s.mostWinsId}">${esc(s.mostWins[0])}</a> <span class="num">${s.mostWins[1]}–${s.mostWins[2]}–${s.mostWins[3]}</span></dd>
              <dt>Longest active win streak</dt><dd><a href="school.html?id=${s.streakId}">${esc(s.streak[0])}</a>, <span class="num">${s.streak[1]}</span> games</dd>
              <dt>Winningest coach</dt><dd>${esc(s.coachAll[0])}, <span class="num">${s.coachAll[1]}</span> wins</dd>
              <dt>Winningest active coach</dt><dd>${esc(s.coachActive[0])}, <span class="num">${s.coachActive[1]}</span> wins</dd>
            </dl><p class="small muted">${ui.tag('v')} ${vsrc()}.</p></div>
          ${(s.experts || []).length || (s.historians || []).length ? `<div class="panel"><h3 class="h3">State historians</h3><p>${[...(s.experts || []), ...(s.historians || [])].map(esc).join(', ')}</p><p class="small muted">${ui.tag('v')} Named on the HSFHA homepage.</p></div>` : ''}
          <div class="panel dk"><h3 class="h3">Help build this archive</h3><p>${need ? `The association says ${esc(s.name)} needs ${need}.` : `Every season, score and coach in ${esc(s.name)} came from a volunteer.`} No experience needed: a couple of hours a month helps.</p><div class="row"><a class="btn btn-gold btn-sm" href="contribute.html?st=${ab}">Start contributing</a><a class="btn btn-sm btn-ghost lt" href="state.html?s=${ab}&tab=gaps">See what’s missing</a></div></div>
        </aside></div>
        ${(s.formats || []).length ? `<div class="sec tight" style="padding-bottom:0"><div class="sh"><div><p class="kicker">Playoff history</p><h2 class="h2">How ${esc(s.name)} crowned champions</h2></div><p class="deck">Formats changed over the years; brackets in this archive follow each era’s format.</p></div>
          <ol class="tl-list fmt">${s.formats.map(f => `<li><span class="y">${f.y}</span><p>${esc(f.t)} <span class="src small">${ui.srcLink(f.src)}</span></p></li>`).join('')}</ol></div>` : ''}
        ${storiesFor(ab)}`;
      const cty = U.$('#cty', host); const all = HS.stateSchools(ab);
      const showCounty = name => { cty.value = name; const list = all.filter(x => x.county === name).sort((a, b) => (b.ft || 0) - (a.ft || 0) || a.n.localeCompare(b.n));
        U.$('#county', host).innerHTML = `<div class="row" style="justify-content:space-between"><h3 class="h3" style="margin:0">${esc(name)} County</h3><button class="linkbtn small" type="button" id="cty-x">Clear</button></div>${list.length ? `<ul class="chips" style="margin-top:10px">${list.map(x => `<li style="list-style:none">${ui.schoolLink(x.id)}</li>`).join('')}</ul>` : `<p class="small muted">No ${esc(name)} County schools are loaded in this concept. In production this list comes from the HSFHA database.</p>`}`;
        U.$('#cty-x', host).onclick = () => overview(host); };
      HS.map.state(U.$('#stmap', host), ab, { schools: all.filter(x => x.x != null), label: `${s.name} counties with school locations`, countyClick: showCounty }).then(g => {
        const names = g.counties.map(c => c.name).sort(); cty.insertAdjacentHTML('beforeend', names.map(n => `<option>${esc(n)}</option>`).join('')); cty.onchange = () => cty.value && showCounty(cty.value);
      }).catch(() => { U.$('#stmap', host).innerHTML = '<div class="empty"><p>The county map didn’t load. The school directory tab lists every school.</p></div>'; });
    }

    /* ----- schools directory ----- */
    function schools(host) {
      const all = HS.stateSchools(ab).filter(x => !x.light || HS.gamesOf(x.id).length || HS.titles(x.id).length);
      const counties = [...new Set(all.map(x => x.county).filter(Boolean))].sort();
      host.innerHTML = `<div class="sh"><div><p class="kicker">Directory</p><h2 class="h2">${esc(s.name)} schools</h2></div><p class="deck">${U.n(all.length)} of ${U.n(s.schools)} ${esc(s.name)} schools are loaded in this concept. The production directory pages through the full list from the HSFHA database instead of loading it into the browser.</p></div>
        <form class="filters" id="sf" role="search"><label class="fld"><span>School or city</span><input class="inp" name="t" type="search" placeholder="Type to filter"></label>${counties.length ? `<label class="fld"><span>County</span><select class="inp" name="c"><option value="">All counties</option>${counties.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>` : ''}<label class="chk"><input type="checkbox" name="ft"> Featured programs only</label></form><div id="st-sch"></div>`;
      const cols = [
        { k: 'n', label: 'School', sort: 'n', first: 'asc', render: x => ui.schoolLink(x.id) + (x.ft ? ' ' + ui.tag('n', 'Featured') : '') },
        { k: 'city', label: 'City', sort: x => x.city || '', first: 'asc', render: x => esc(x.city || '—') },
        { k: 'county', label: 'County', sort: x => x.county || '', first: 'asc', render: x => esc(x.county || '—') },
        { k: 'gp', label: 'Games in archive', r: 1, sort: x => HS.gamesOf(x.id).length, render: x => `<span class="num">${U.n(HS.gamesOf(x.id).length)}</span>` },
        { k: 'rec', label: 'Record (archive)', r: 1, sort: x => HS.career(x.id).pct, render: x => { const c = HS.career(x.id); return c.gp ? `<span class="num">${HS.recText(c)}</span>` : '<span class="muted">—</span>'; } },
        { k: 'ti', label: 'State titles', r: 1, sort: x => HS.titles(x.id).length, render: x => `<span class="num">${HS.titles(x.id).length || '—'}</span>` }
      ];
      const t = ui.table(U.$('#st-sch', host), cols, all, { sortKey: 'gp', pageSize: 25, caption: `${s.name} schools`, rowHref: x => 'school.html?id=' + x.id, empty: { title: 'No schools match', text: 'Clear the filters to see every school loaded for this state.' } });
      const f = U.$('#sf', host); const run = () => { const tx = U.norm(f.t.value), c = f.c ? f.c.value : '', ft = f.ft.checked; t.rows = all.filter(x => (!tx || U.norm(x.n + ' ' + (x.city || '')).includes(tx)) && (!c || x.county === c) && (!ft || x.ft)); };
      f.oninput = U.debounce(run, 120); f.onsubmit = e => { e.preventDefault(); run(); };
    }

    /* ----- seasons: selector + rankings by record ----- */
    function seasons(host) {
      const from = deep ? Math.max(s.from, 1892) : 2026, to = 2026;
      host.innerHTML = `<div class="sh"><div><p class="kicker">Season by season</p><h2 class="h2">${esc(s.name)} in <span id="yr-h">${yr}</span></h2></div><p class="deck">${deep ? 'Drag through the years or jump by decade. Standings rank programs with games in this archive by winning percentage.' : 'Season-by-season detail for this state lives in the HSFHA database. This concept shows it for Alabama and Georgia; here you see the season it has verified champions for.'}</p></div>
        <div class="seasonbar"><button class="btn btn-sm btn-ghost lt" type="button" id="yp" aria-label="Previous season">${I('left')}</button><span class="yr num" id="yv">${yr}</span><button class="btn btn-sm btn-ghost lt" type="button" id="yn" aria-label="Next season">${I('right')}</button>
          <input type="range" id="yr" min="${from}" max="${to}" value="${Math.min(to, Math.max(from, yr))}" aria-label="Season">
          <div class="decades" role="group" aria-label="Jump to decade">${deep ? decs(from, to).map(d => `<button type="button" data-d="${d}" aria-pressed="false">${d}s</button>`).join('') : ''}</div></div>
        <div id="ss-body" style="margin-top:20px" aria-live="polite"></div>`;
      const r = U.$('#yr', host);
      const set = y => { yr = Math.min(to, Math.max(from, y)); r.value = yr; U.$('#yv', host).textContent = yr; U.$('#yr-h', host).textContent = yr; U.setqp({ y: yr }); U.$$('.decades button', host).forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === HS.decade(yr))); drawSeason(U.$('#ss-body', host)); };
      r.oninput = () => set(+r.value); U.$('#yp', host).onclick = () => set(yr - 1); U.$('#yn', host).onclick = () => set(yr + 1);
      U.$$('.decades button', host).forEach(b => b.onclick = () => set(+b.dataset.d));
      set(yr);
    }
    function drawSeason(host) {
      const champs = HS.champsOf(ab, yr).sort((a, b) => clsOrd(a.cls) - clsOrd(b.cls));
      const ids = new Set(); HS.games().forEach(g => { if (g.y === yr && g.st === ab) { ids.add(g.h); g.a && ids.add(g.a); } });
      const rows = [...ids].map(id => HS.school(id)).filter(x => x && x.st === ab).map(x => { const ss = HS.seasons(x.id).find(z => z.y === yr); return ss ? Object.assign({ s: x }, ss) : null; }).filter(x => x && x.gp >= 3);
      const nGames = HS.games().filter(g => g.y === yr && g.st === ab).length;
      host.innerHTML = `<div class="cols-split"><div>
          <h3 class="h3">Standings by record ${ui.tag('d')}</h3><p class="small muted">Programs with at least three games in this concept’s archive for ${yr}: ${U.n(rows.length)} schools, ${U.n(nGames)} games. Sample data, ranked by winning percentage then wins.</p><div id="rk"></div></div>
        <aside class="stack"><div class="panel"><h3 class="h3">${yr} champions</h3>${champs.length ? `<ul class="facts-list">${champs.map(c => `<li><b>${esc(c.cls)}</b> ${c.ch ? ui.schoolLink(c.ch, yr, { mono: false }) : esc(c.chn)}${c.co && c.co.length ? ' and ' + c.co.map(z => ui.schoolLink(z, yr, { mono: false })).join(', ') + ' (co-champions)' : ''}${c.sc ? ` <span class="num small">${esc(c.sc)}</span>` : ''}${c.run ? ` <span class="small muted">vs. ${esc(c.run)}</span>` : ''}${HS.bracket(ab, yr, c.cls) ? ` <a class="small" href="bracket.html?st=${ab}&y=${yr}&c=${encodeURIComponent(c.cls)}">Bracket</a>` : ''}</li>`).join('')}</ul><p class="small muted">${ui.tag('v')} ${ui.srcLink(champs[0].src)}</p>` : `<p class="small muted">No champions recorded for ${yr}${yr < 1920 ? ' (before state playoffs or selections)' : ''}.</p>`}</div>
          <div class="panel flat"><h3 class="h3">More from ${yr}</h3><div class="stack"><a class="btn btn-sm btn-ghost" href="scoreboard.html?y=${yr}&st=${ab}">Scoreboard for ${yr}</a><a class="btn btn-sm btn-ghost" href="research.html?st=${ab}&from=${yr}&to=${yr}">Every ${yr} game in Research</a></div></div></aside></div>`;
      ui.table(U.$('#rk', host), [
        { k: 'rk', label: '#', nosort: true, render: (x, i) => `<span class="num">${i + 1}</span>`, w: '40px' },
        { k: 'n', label: 'School', sort: x => x.s.n, first: 'asc', render: x => ui.schoolLink(x.s.id, yr) },
        { k: 'rec', label: 'Record', r: 1, sort: 'pct', render: x => `<a class="num" href="${HS.seasonHref(x.s.id, yr)}">${HS.recText(x)}</a>` },
        { k: 'pf', label: 'Pts for', r: 1, render: x => `<span class="num">${x.scored ? U.n(x.pf) : '—'}</span>` },
        { k: 'pa', label: 'Pts against', r: 1, render: x => `<span class="num">${x.scored ? U.n(x.pa) : '—'}</span>` },
        { k: 'fin', label: 'Finish', sort: x => x.champ ? 9 : x.finish ? 5 : 0, render: x => x.finish ? `<span class="${x.champ ? 'tag tag-v' : 'small'}">${esc(x.finish)}</span>` : '<span class="muted small">—</span>' }
      ], rows.sort((a, b) => (b.pct - a.pct) || (b.w - a.w)), { sortKey: null, pageSize: 20, caption: `${yr} standings`, empty: { title: 'No season detail', text: deep ? 'This concept’s archive has no games for this season.' : 'Season detail for this state comes from the HSFHA database in production.' } });
    }

    /* ----- championships ----- */
    function champs(host) {
      const all = HS.champsOf(ab).sort((a, b) => b.y - a.y || clsOrd(a.cls) - clsOrd(b.cls));
      const classes = [...new Set(all.map(c => c.cls))].sort((a, b) => clsOrd(a) - clsOrd(b));
      host.innerHTML = `<div class="sh"><div><p class="kicker">Championships</p><h2 class="h2">Every ${esc(s.name)} champion we can cite</h2></div><a class="sh-link" href="championships.html?st=${ab}">Championship Center</a><p class="deck">${deep ? `From the ${ab === 'AL' ? 'AHSAA' : 'GHSA'} official champions list, including mythical selections, shared titles and finals where sources disagree.` : 'The 2026 champions from the HSFHA homepage. Earlier champions come from the HSFHA database in production.'}</p></div>
        <div class="row" style="margin-bottom:14px"><div class="chips" role="group" aria-label="Classification" id="cc"><button class="chip" type="button" aria-pressed="true" data-c="">All</button>${classes.map(c => `<button class="chip" type="button" aria-pressed="false" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div><div id="ct"></div>`;
      const t = ui.table(U.$('#ct', host), champCols(ab), all, { sortKey: 'y', pageSize: 30, caption: `${s.name} champions` });
      U.$$('#cc .chip', host).forEach(b => b.onclick = () => { U.$$('#cc .chip', host).forEach(x => x.setAttribute('aria-pressed', x === b)); t.rows = all.filter(c => !b.dataset.c || c.cls === b.dataset.c); });
    }

    /* ----- coaches ----- */
    function coaches(host) {
      const cs = HS.coaches().filter(c => (c.stints || []).some(x => x.st === ab));
      const miss = deep ? HS.missingCoaches(ab) : [];
      host.innerHTML = `<div class="sh"><div><p class="kicker">Coaches</p><h2 class="h2">${esc(s.name)} head coaches</h2></div><a class="sh-link" href="coaches.html?st=${ab}">Coaching directory</a><p class="deck">The archive lists ${U.n(s.coaches)} ${esc(s.name)} head coaches (${vsrc()}). This concept profiles the ${cs.length} tied to its featured programs, each with a cited source.</p></div>
        ${deep ? `<div class="note red" style="margin-bottom:16px"><b>${U.n(miss.length)} featured-program seasons have no head coach on record.</b> <a href="coaches.html?view=missing&st=${ab}">See the missing seasons</a> or <a href="portal.html#assignments">claim a coaching assignment</a>.</div>` : ''}
        ${(HS.db.coachGaps || {})[ab] ? `<div class="note red" style="margin-bottom:16px">Head coaches over the years: ${esc(HS.db.coachGaps[ab])}, according to the HSFHA homepage. ${ui.tag('v')}</div>` : ''}
        <div id="cl"></div>`;
      ui.table(U.$('#cl', host), [
        { k: 'n', label: 'Coach', sort: 'n', first: 'asc', render: c => `<a href="coach.html?id=${c.id}"><b>${esc(c.n)}</b></a>` },
        { k: 'sch', label: `${s.name} programs`, sort: c => c.stints[0].from, render: c => c.stints.filter(x => x.st === ab).map(x => `${x.s && HS.school(x.s) ? ui.schoolLink(x.s, null, { mono: false }) : esc(x.sn || '')} <span class="num small muted">${x.from}–${x.to || 'present'}</span>`).join('<br>') },
        { k: 'v', label: 'Source', nosort: true, render: c => ui.vtag(c) }
      ], cs, { sortKey: 'sch', sortDir: 'asc', caption: 'Coaches', empty: { title: 'No coach profiles yet', text: 'Coach profiles for this state come from the HSFHA database in production.' } });
    }

    /* ----- stadiums ----- */
    function stadiums(host) {
      const st = HS.stadiums().filter(x => x.st === ab);
      host.innerHTML = `<div class="sh"><div><p class="kicker">Stadiums</p><h2 class="h2">Where ${esc(s.name)} plays</h2></div><a class="sh-link" href="venues.html?st=${ab}">Stadium directory</a></div>
        ${st.length ? `<div class="venue-list">${st.map(venueRow).join('')}</div>` : `<div class="empty"><h3>No stadiums profiled yet</h3><p>Stadium records for this state come from the HSFHA database in production. ${U.p1(1 - s.missingSite / s.games)} of its games have a documented site.</p><a class="btn btn-sm" href="contribute.html?st=${ab}">Help document venues</a></div>`}`;
    }

    /* ----- records ----- */
    function records(host) {
      const feats = HS.stateSchools(ab).filter(x => x.ft);
      const streaks = feats.map(x => ({ s: x, st: longestStreak(x.id) })).sort((a, b) => b.st.n - a.st.n);
      const bestSeason = feats.flatMap(x => HS.seasons(x.id).map(z => Object.assign({ s: x }, z))).filter(z => z.gp).sort((a, b) => b.w - a.w || b.pf - a.pf).slice(0, 8);
      host.innerHTML = `<div class="sh"><div><p class="kicker">Records</p><h2 class="h2">${esc(s.name)} record book</h2></div><a class="sh-link" href="records.html?st=${ab}">Full record book</a></div>
        <div class="lead-figs">${[['Most program wins', s.mostWins[0], `${s.mostWins[1]}–${s.mostWins[2]}–${s.mostWins[3]}`], ['Longest active win streak', s.streak[0], s.streak[1] + ' games'], ['Winningest coach', s.coachAll[0], s.coachAll[1] + ' wins'], ['Winningest active coach', s.coachActive[0], s.coachActive[1] + ' wins']].map(c => `<div><span>${c[0]}</span><b class="num">${esc(c[2])}</b><span>${esc(c[1])}</span></div>`).join('')}</div>
        <p class="small muted" style="margin:8px 0 28px">${ui.tag('v')} ${vsrc()}.</p>
        ${deep ? `<div class="cols-2"><div><h3 class="h3">Longest winning streaks ${ui.tag('d')}</h3><p class="small muted">Featured programs, computed from this concept’s sample games.</p><div id="r1"></div></div><div><h3 class="h3">Most wins in a season ${ui.tag('d')}</h3><p class="small muted">Featured programs, sample data.</p><div id="r2"></div></div></div>` : ''}`;
      if (!deep) return;
      ui.table(U.$('#r1', host), [{ k: 's', label: 'School', nosort: true, render: x => ui.schoolLink(x.s.id) }, { k: 'n', label: 'Games', r: 1, nosort: true, render: x => `<span class="num">${x.st.n}</span>` }, { k: 'y', label: 'Seasons', r: 1, nosort: true, render: x => x.st.n ? `<span class="num">${x.st.from}–${x.st.to}</span>` : '—' }], streaks, { caption: 'Longest winning streaks' });
      ui.table(U.$('#r2', host), [{ k: 's', label: 'Season', nosort: true, render: x => `<a href="${HS.seasonHref(x.s.id, x.y)}">${x.y} ${esc(x.s.n)}</a>` }, { k: 'r', label: 'Record', r: 1, nosort: true, render: x => `<span class="num">${HS.recText(x)}</span>` }, { k: 'f', label: 'Finish', nosort: true, render: x => esc(x.finish || '') }], bestSeason, { caption: 'Most wins in a season' });
    }

    /* ----- missing info ----- */
    function gaps(host) {
      const vq = 1 - s.missingSite / s.games; const gaps = (HS.db.coachGaps || {})[ab];
      host.innerHTML = `<div class="sh"><div><p class="kicker">Missing info</p><h2 class="h2">What ${esc(s.name)} still needs</h2></div><a class="sh-link" href="portal.html#missing">Open research assignments</a></div>
        <div class="cols-split"><div class="stack">
          <div class="panel"><h3 class="h3">From the HSFHA homepage ${ui.tag('v')}</h3><div class="gap-row"><span>Games with no documented site</span><b class="num">${U.n(s.missingSite)}</b></div><div class="bar r" aria-hidden="true"><i style="width:${(100 - vq * 100).toFixed(1)}%"></i></div><p class="small muted">${U.p1(1 - vq)} of ${U.n(s.games)} games.</p>${gaps ? `<p>Head coaches over the years: ${esc(gaps)}.</p>` : ''}${need ? `<p>The association says ${esc(s.name)} needs ${need}.</p>` : ''}</div>
          ${deep ? `<div class="panel"><h3 class="h3">Completeness by decade ${ui.tag('d')}</h3><p class="small muted">Featured ${esc(s.name)} programs in this concept’s sample archive. Each cell is the share of games with that detail on record.</p><div id="hm"></div></div>` : ''}
        </div><aside class="stack">${deep ? `<div class="panel"><h3 class="h3">Open gaps ${ui.tag('d')}</h3><div id="mg"></div></div>` : `<div class="empty"><h3>Gap tracking</h3><p>Score, site, date, opponent and coach completeness for ${esc(s.name)} is calculated from the HSFHA database in production, as shown here for Alabama and Georgia.</p><a class="btn btn-sm" href="state.html?s=AL&tab=gaps">See Alabama’s</a></div>`}</aside></div>`;
      if (!deep) return;
      const decs = []; for (let d = 1890; d <= 2020; d += 10) decs.push(d);
      const rows = [['score', 'Score'], ['site', 'Site'], ['date', 'Exact date'], ['opp', 'Opponent'], ['coach', 'Head coach']];
      const qs = decs.map(d => HS.quality(ab, d, d + 9));
      U.$('#hm', host).innerHTML = `<div class="tscroll"><table class="ledger heat-t"><thead><tr><th>Detail</th>${decs.map(d => `<th class="r">${String(d).slice(2)}s</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[1]}</th>${qs.map((q, i) => { const v = q[r[0]]; return `<td class="hc" style="background:${heat(v)}" title="${decs[i]}s ${r[1]}: ${v == null ? 'no games' : U.p1(v)}"><span class="num">${v == null ? '' : Math.round(v * 100)}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
      const mg = HS.missingGames(ab), mc = HS.missingCoaches(ab);
      const cnt = k => mg.filter(x => x.what.includes(k)).length;
      U.$('#mg', host).innerHTML = `<dl class="kv"><dt>Scores unknown</dt><dd class="num">${cnt('Score unknown')}</dd><dt>Results unknown</dt><dd class="num">${cnt('Result unknown')}</dd><dt>Opponents unknown</dt><dd class="num">${cnt('Opponent unknown')}</dd><dt>Sites unknown</dt><dd class="num">${cnt('Site unknown')}</dd><dt>Seasons with no coach</dt><dd class="num">${mc.length}</dd></dl>
        <ul class="feed" style="margin-top:12px">${mg.slice(0, 6).map(x => `<li><time>${x.g.y}</time><span class="what"><a href="${HS.gameHref(x.g)}">${esc(HS.sname(x.g.h, 'Unknown'))} vs. ${esc(HS.sname(x.g.a, x.g.an || 'unknown'))}</a><br><span class="small muted">${x.what.map(esc).join(', ')}</span></span></li>`).join('')}</ul>
        <a class="btn btn-sm btn-red" href="portal.html#missing">Help fill these</a>`;
    }

    /* ----- updates ----- */
    function updates(host) {
      const au = HS.state.audit.filter(a => (a.note || '').match(new RegExp(s.name + '|' + ab, 'i')) || refState(a) === ab).slice(0, 12);
      const ppl = HS.state.contributors.filter(p => (p.st || []).includes(ab));
      host.innerHTML = `<div class="cols-split"><div><div class="sh"><div><p class="kicker">Updates</p><h2 class="h2">Recent changes</h2></div><a class="sh-link" href="admin.html#activity">Activity log</a></div>
          <ul class="feed">${au.map(a => `<li><time>${U.MO[new Date(a.ts).getMonth()]} ${new Date(a.ts).getDate()}</time><span class="what"><b>${esc(a.actor)}</b> ${esc(a.note || a.action)} ${ui.tag('d', 'Demo activity')}</span></li>`).join('')}${HS.champsOf(ab, 2026).map(c => `<li><time>2026</time><span class="what"><b>${esc(c.chn || HS.sname(c.ch))}</b> added as ${esc(c.cls)} champion ${ui.tag('v')}</span></li>`).join('')}</ul></div>
        <aside class="stack"><div class="panel"><h3 class="h3">This week ${ui.tag('v')}</h3><div class="statrow"><div><b class="num">${U.n(s.weekEdits)}</b><span>edits</span></div><div><b class="num">${s.weekMembers}</b><span>active members</span></div></div><p class="small muted">${vsrc()}.</p></div>
          <div class="panel"><h3 class="h3">Contributors ${ui.tag('d', 'Demo profiles')}</h3>${ppl.length ? `<ul class="facts-list">${ppl.map(p => `<li><b>${esc(p.name)}</b> <span class="small muted">${esc((HS.ROLES[p.role] || {}).label || '')} · ${U.n(p.pts)} points</span></li>`).join('')}</ul>` : `<p class="small muted">No demo contributors are assigned to ${esc(s.name)}.</p>`}<a class="btn btn-sm btn-ghost" href="contribute.html?st=${ab}#request">Join them</a></div></aside></div>`;
    }
  };

  /* ---------- helpers ---------- */
  const decs = (a, b) => { const o = []; for (let d = HS.decade(a); d <= b; d += 10) o.push(d); return o; };
  const heat = v => v == null ? 'repeating-linear-gradient(135deg,#E8DFCC 0 5px,#F5F1E7 5px 10px)' : `color-mix(in srgb, #2E5E3B ${Math.round(v * 85)}%, #F3E2DF)`;
  const refState = a => { if (a.type === 'game') { const g = HS.game(a.ref); return g && g.st; } if (a.type === 'season') { const s = HS.school(a.ref.split('|')[0]); return s && s.st; } return null; };
  const CLS = ['7A', '6A', '5A', '4A', '3A', '2A', '1A', 'AAAAAAA', 'AAAAAA', 'AAAAA', 'AAAA', 'AAA', 'AA', 'A'];
  const clsOrd = c => { const i = CLS.indexOf(c); return i < 0 ? 50 + String(c).length : i; };
  HS.clsOrd = clsOrd;
  const longestStreak = id => { let run = 0, best = { n: 0 }, start = null; for (const g of HS.gamesOf(id)) { const r = HS.resFor(g, id); if (r === 'C') continue; if (r === 'W') { if (!run) start = g.y; run++; if (run > best.n) best = { n: run, from: start, to: g.y }; } else run = 0; } return best; };
  HS.longestStreak = longestStreak;
  const venueRow = v => { const sc = HS.school(v.school); const img = Object.entries(HS.MEDIA_SCHOOL).find(([k, ids]) => k === v.school) ; const pic = img ? img[1].find(x => x.startsWith('st-')) : null; return `<article class="venue">${pic ? `<img src="${ui.imgSrc(pic, true)}" alt="${esc((ui.mediaById(pic) || {}).alt || v.n)}" loading="lazy">` : `<div class="venue-ph" aria-hidden="true">${I('map')}</div>`}<div><h3 class="h3">${esc(v.n)}${v.nick ? ` <span class="muted small">“${esc(v.nick)}”</span>` : ''}</h3><p class="small">${sc ? ui.schoolLink(sc.id, null, { mono: false }) + ' · ' : ''}${esc(v.city)}, ${esc(v.st)}${v.opened ? ' · opened ' + esc(v.openedText || v.opened) : ''}${v.cap ? ' · ' + U.n(v.cap) + ' seats' : ''}</p>${v.note ? `<p class="small">${esc(v.note)}</p>` : ''}<p class="small muted">${ui.tag('v')} ${ui.srcLink(v.src)}</p></div></article>`; };
  HS.ui.venueRow = venueRow;
  const champCols = ab => [
    { k: 'y', label: 'Year', render: c => `<span class="num"><b>${c.y}</b></span>` },
    { k: 'cls', label: 'Class', sort: c => clsOrd(c.cls), first: 'asc', render: c => esc(c.cls) },
    { k: 'ch', label: 'Champion', sort: c => c.chn || '', first: 'asc', render: c => `${c.ch ? ui.schoolLink(c.ch, c.y, { size: 20 }) : esc(c.chn)}${c.co && c.co.length ? ' <span class="small">and</span> ' + c.co.map(z => ui.schoolLink(z, c.y, { size: 20 })).join(' ') : ''}${c.type === 'mythical' ? ' ' + ui.tag('n', 'Mythical') : ''}${c.shared || (c.co && c.co.length) ? ' ' + ui.tag('n', 'Shared') : ''}${c.listedAs ? ` <span class="small muted" title="Spelling in the official list">listed as “${esc(c.listedAs)}”</span>` : ''}` },
    { k: 'ru', label: 'Runner-up', sort: c => c.run || '', first: 'asc', render: c => c.ru ? ui.schoolLink(c.ru, c.y, { size: 20 }) : `<span class="muted">${esc(c.run || '—')}</span>` },
    { k: 'sc', label: 'Final', nosort: true, render: c => `${c.sc ? `<span class="num">${esc(c.sc)}</span>` : c.type === 'mythical' ? '<span class="small muted">Selected</span>' : '<span class="small muted">—</span>'}${c.ot ? ' <span class="small">OT</span>' : ''}${c.alt && c.alt.length ? ' ' + ui.tag('x', 'Sources disagree', c.alt.map(a => (a.sc || a.v || '') + ' (' + ((a.src && a.src.t) || '') + ')').join('; ')) : ''}` },
    { k: 'b', label: 'Bracket', nosort: true, render: c => HS.bracket(c.st, c.y, c.cls) ? `<a href="bracket.html?st=${c.st}&y=${c.y}&c=${encodeURIComponent(c.cls)}">View</a>` : '' },
    { k: 'src', label: 'Source', nosort: true, render: c => `${ui.tag('v', 'Verified', c.src && c.src.t)} <span class="small">${ui.srcLink(c.src)}</span>` }
  ];
  HS.ui.champCols = champCols;
  const storiesFor = ab => { const st = (HS.STORIES || []).filter(x => JSON.stringify(x.links || []).includes('=' + ab.toLowerCase() + '-') || (ab === 'AL' && /bham|mgm/.test(x.img || ''))); return st.length ? `<div class="sec tight" style="padding-bottom:0"><div class="sh"><div><p class="kicker">Stories</p><h2 class="h2">From the ${esc(HS.stateOf(ab).name)} archive</h2></div><a class="sh-link" href="stories.html">All stories</a></div><div class="cols-3">${st.slice(0, 3).map(x => `<a class="story-card" href="story.html?id=${x.id}">${x.img ? `<img src="${ui.imgSrc(x.img, true)}" alt="" loading="lazy">` : ''}<span class="kicker">${esc(x.kind)}</span><h3>${esc(x.title)}</h3><p>${esc(x.dek)}</p></a>`).join('')}</div></div>` : ''; };
})();

;
/* js/app-shell.js */
/* HSFHA concept: shared shell for the Historian Portal and Administration (sidebar, hash routing, demo role gate)
   plus the workflow logic both use: correction statuses, applying an approved correction to the public record. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon;
  const A = HS.A = {};

  /* ---------- statuses + people ---------- */
  A.ST = { draft: ['n', 'Draft'], submitted: ['u', 'Submitted'], review: ['u', 'Under review'], info: ['x', 'Additional information needed'], approved: ['v', 'Approved'], rejected: ['m', 'Rejected'], withdrawn: ['n', 'Withdrawn'] };
  A.status = s => { const t = A.ST[s] || ['n', s]; return `<span class="tag tag-${t[0]} st-${esc(s)}">${esc(t[1])}</span>`; };
  A.ASG = { open: ['n', 'Open'], claimed: ['u', 'Claimed'], in_progress: ['u', 'In progress'], submitted: ['u', 'Submitted for review'], done: ['v', 'Complete'] };
  A.astatus = s => { const t = A.ASG[s] || ['n', s]; return `<span class="tag tag-${t[0]}">${esc(t[1])}</span>`; };
  A.person = id => (HS.state.contributors || []).find(p => p.id === id);
  A.who = (by, byName) => by === 'me' ? (byName || (HS.can('review') ? HS.ROLES.volunteer.demoName : HS.actor().name)) + (HS.can('review') && !byName ? ' (you, in the portal)' : ' (you)') : by === 'guest' ? (byName || 'Visitor') + ' (visitor)' : (A.person(by) || {}).name || byName || by || 'Unknown';
  A.mine = c => c.by === 'me' || (c.byName && c.byName === HS.actor().name && c.by !== 'guest');
  A.gameText = g => g ? `${HS.sname(g.a, g.an || 'Unknown')} at ${HS.sname(g.h)}, ${g.d ? U.date(g.d, 'short') : g.y}` : '';
  A.FIELD = { score: 'Final score', date: 'Date', site: 'Site or venue', opponent: 'Opponent', result: 'Result or status', coach: 'Head coach', record: 'Season record', fact: 'A fact', note: 'Citation or note', delete: 'Remove duplicate', venue: 'Venue', newgame: 'New game', other: 'Something else' };
  A.target = c => { const g = c.game && HS.game(c.game); if (g) return `<a href="${HS.gameHref(g)}" target="_blank" rel="noopener">${esc(A.gameText(g))}</a>`; if (c.after && c.after.school) return `${esc(HS.sname(c.after.school))}${c.after.years ? ', ' + esc(c.after.years.join('–')) : ''}`; if (c.school) return `${esc(HS.sname(c.school))}${c.y ? ' ' + c.y : ''}`; return esc(c.what || '—'); };
  A.fmtVal = (k, v) => v == null || v === '' ? '<span class="muted">Not recorded</span>' : k === 'site' ? ({ H: 'Home', A: 'Away', N: 'Neutral', '?': 'Unknown' })[v] || esc(v) : k === 'h' || k === 'a' ? esc(HS.sname(v) || v) : Array.isArray(v) ? esc(v.join(', ')) : typeof v === 'object' ? esc(JSON.stringify(v)) : esc(String(v));
  // side-by-side comparison of a record now vs. a proposed change
  A.compare = (before, after, labels = {}) => { const keys = [...new Set([...Object.keys(before || {}), ...Object.keys(after || {})])].filter(k => !['id', 'text'].includes(k) || (after || {})[k] != null);
    if (!keys.length) return `<p class="small muted">No structured fields. See the note.</p>`;
    return `<table class="cmp-t"><thead><tr><th>Field</th><th>In the archive now</th><th>Proposed</th></tr></thead><tbody>${keys.map(k => { const a = (before || {})[k], b = (after || {})[k]; const ch = JSON.stringify(a) !== JSON.stringify(b); return `<tr class="${ch ? 'chg' : ''}"><th scope="row">${esc(labels[k] || k)}</th><td><span class="${ch ? 'del' : ''}">${A.fmtVal(k, a)}</span></td><td>${b === undefined ? '<span class="muted">unchanged</span>' : `<span class="${ch ? 'ins' : ''}">${A.fmtVal(k, b)}</span>`}</td></tr>`; }).join('')}</tbody></table>`; };

  /* ---------- apply an approved correction to the public record ---------- */
  // Returns a sentence describing what changed, or null when an editor must apply it by hand.
  HS.applyCorrection = c => {
    const src = (c.sources || []).map(s => ({ t: s.t + (c.byName || A.person(c.by) ? ' (contributed by ' + (c.byName || A.person(c.by).name) + ')' : ''), url: s.url || null }));
    const g = c.game && HS.game(c.game); const after = c.after || {};
    const meta = { note: 'Correction ' + c.id + ' approved', extra: { correction: c.id } };
    if (g && c.field === 'score' && after.hs != null && after.as != null) {
      const ng = Object.assign({}, g, { hs: +after.hs, as: +after.as, res: +after.hs > +after.as ? 'W' : +after.hs < +after.as ? 'L' : 'T', src: (g.src || []).concat(src) }); delete ng.unk; delete ng.sus; ng.unk = null; ng.sus = null;
      const e = HS.saveGame(ng, Object.assign({ silent: true }, meta)); c.auditId = e.id; return `Score set to ${HS.sname(g.h)} ${after.hs}, ${HS.sname(g.a, g.an || 'Unknown opponent')} ${after.as}.`;
    }
    if (g && (c.field === 'site' || c.field === 'venue') && after.site) {
      const ng = Object.assign({}, g, { site: after.site, src: (g.src || []).concat(src) }); if (after.vn) ng.vn = after.vn;
      const e = HS.saveGame(ng, Object.assign({ silent: true }, meta)); c.auditId = e.id; return `Site recorded as ${A.fmtVal('site', after.site)}${after.vn ? ' (' + after.vn + ')' : ''}.`;
    }
    if (g && c.field === 'date' && /^\d{4}-\d\d-\d\d$/.test(after.d || '')) { const ng = Object.assign({}, g, { d: after.d, y: +after.d.slice(0, 4), du: null, src: (g.src || []).concat(src) }); const e = HS.saveGame(ng, Object.assign({ silent: true }, meta)); c.auditId = e.id; return `Date set to ${U.date(after.d, 'short')}.`; }
    if (g && c.field === 'opponent' && (after.a || after.an)) { const ng = Object.assign({}, g, { uo: null, src: (g.src || []).concat(src) }); if (after.a) { ng.a = after.a; ng.an = null; } else ng.an = after.an; const e = HS.saveGame(ng, Object.assign({ silent: true }, meta)); c.auditId = e.id; return `Opponent recorded as ${after.a ? HS.sname(after.a) : after.an}.`; }
    if (g && c.field === 'delete') { const e = HS.deleteGame(g.id, Object.assign({ silent: true }, meta)); c.auditId = e && e.id; return 'Duplicate entry removed; the original is kept.'; }
    if (c.field === 'coach' && after.school && after.coach) {
      const ys = after.years && after.years.length === 2 ? Array.from({ length: after.years[1] - after.years[0] + 1 }, (_, i) => after.years[0] + i) : (after.years || []);
      let co = HS.coaches().find(x => U.norm(x.n) === U.norm(after.coach));
      const stint = { s: after.school, st: (HS.school(after.school) || {}).st, from: ys[0], to: ys[ys.length - 1], src: src[0] || null, contrib: true };
      if (!co) { co = { id: 'c-' + U.norm(after.coach).replace(/ /g, '-') + '-' + U.uid('').slice(-3), n: after.coach, vf: 'd', stints: [stint] }; HS.saveCoach(co, { silent: true, note: meta.note }); }
      else HS.saveCoach(Object.assign({}, co, { stints: (co.stints || []).concat([stint]) }), { silent: true, note: meta.note });
      ys.forEach(y => HS.saveSeasonMeta(after.school, y, { c: co.id, vf: 'c' }, { silent: true, note: meta.note }));
      return `${after.coach} recorded as head coach of ${HS.sname(after.school)}, ${ys.length > 1 ? ys[0] + '–' + ys[ys.length - 1] : ys[0]}.`;
    }
    return null;
  };

  /* ---------- the shell ---------- */
  HS.app = (main, cfg) => {
    document.body.classList.add('app-body-' + cfg.kind);
    const secs = cfg.sections; const byId = id => secs.find(s => s.id === id);
    main.innerHTML = `<div class="app app-${cfg.kind}">
      <aside class="app-side" id="app-side"><div class="app-side-in">
        <a class="app-brand" href="index.html" aria-label="Public site">${ui.emblem()}<span><b>${esc(cfg.title)}</b><small>High School Football Historians Association</small></span></a>
        <nav class="app-nav" id="app-nav" aria-label="${esc(cfg.title)} sections"></nav>
        <div class="app-who" id="app-who"></div></div></aside>
      <div class="app-scrim" id="app-scrim" hidden></div>
      <div class="app-main"><header class="app-top"><button class="app-menu btn btn-sm btn-ghost" type="button" id="app-menu" aria-controls="app-side" aria-expanded="false">${I('menu')}Sections</button><p class="app-crumb" id="app-crumb"></p><div class="app-top-r" id="app-top-r"></div></header>
        <div class="app-demo-bar" role="note"><b>Demonstration.</b> ${esc(cfg.demoNote)}</div>
        <section class="app-content" id="app-content" tabindex="-1" aria-live="polite"></section></div></div>`;
    const nav = U.$('#app-nav'), content = U.$('#app-content'), side = U.$('#app-side'), scrim = U.$('#app-scrim'), menu = U.$('#app-menu');
    const setMenu = open => { side.classList.toggle('open', open); scrim.hidden = !open; menu.setAttribute('aria-expanded', String(open)); if (open) (U.$('a[aria-current]', nav) || U.$('a', nav)).focus(); };
    menu.onclick = () => setMenu(!side.classList.contains('open')); scrim.onclick = () => setMenu(false);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('open')) { setMenu(false); menu.focus(); } });
    const cur = () => { const h = decodeURIComponent(location.hash.slice(1)); const [id, ...rest] = h.split('/'); return { id: byId(id) ? id : secs[0].id, rest }; };
    const drawNav = () => {
      const { id } = cur(); const groups = [...new Set(secs.map(s => s.group))];
      nav.innerHTML = groups.map(g => `<p class="app-g">${esc(g)}</p><ul>${secs.filter(s => s.group === g).map(s => { const b = s.badge ? s.badge() : 0; const locked = s.cap && !HS.can(s.cap); return `<li><a href="#${s.id}" ${s.id === id ? 'aria-current="page"' : ''} class="${locked ? 'locked' : ''}">${esc(s.label)}${b ? `<span class="app-badge" aria-label="${b} waiting">${b}</span>` : ''}${locked ? `<span class="sr-only"> (not available to your demo role)</span>` : ''}</a></li>`; }).join('')}</ul>`).join('');
      const r = HS.ROLES[HS.state.role] || HS.ROLES.public; const unread = HS.state.notifications.filter(n => !n.read && cfg.notifFor(n)).length;
      U.$('#app-who').innerHTML = `<p class="small">Demo role</p><b>${esc(r.label)}</b><span class="small">${r.scope === 'all' ? 'All states' : r.scope.length ? r.scope.join(', ') : 'No state access'}</span><a class="small" href="login.html">Switch role</a>`;
      U.$('#app-top-r').innerHTML = `<a class="app-bell" href="${cfg.kind === 'portal' ? '#notifications' : 'portal.html#notifications'}" aria-label="Notifications, ${unread} unread">${I('bell')}${unread ? `<span class="app-badge">${unread}</span>` : ''}</a><a class="btn btn-sm btn-ghost" href="${cfg.kind === 'portal' ? 'admin.html' : 'portal.html'}">${cfg.kind === 'portal' ? 'Admin' : 'Portal'}</a><a class="btn btn-sm" href="index.html">Public site</a>`;
    };
    const ctx = {
      go: h => { if (location.hash === '#' + h) render(); else location.hash = h; },
      refresh: () => render(true),
      nav: drawNav,
      q: U.qp(),
      head: (title, deck, acts) => `<header class="app-h"><div><h1 class="app-t">${esc(title)}</h1>${deck ? `<p class="app-d">${deck}</p>` : ''}</div>${acts ? `<div class="app-acts">${acts}</div>` : ''}</header>`
    };
    const gate = (s) => `${ctx.head(s.label, '')}<div class="panel gate"><h2 class="h3">Your demo role can’t open this section</h2><p>You’re viewing as <b>${esc((HS.ROLES[HS.state.role] || HS.ROLES.public).label)}</b>. ${esc(s.label)} is for ${esc(cfg.gateWho(s))}.</p><p class="small muted">In production the server decides this from your real account. Here you can switch the demo role to see the section.</p><div class="row">${cfg.gateRoles(s).map(k => `<button class="btn btn-sm ${k === cfg.gateRoles(s)[0] ? 'btn-red' : 'btn-ghost'}" type="button" data-asrole="${k}">View as ${esc(HS.ROLES[k].label)}</button>`).join('')}</div></div>`;
    let last = null;
    const render = (keepScroll) => {
      const { id, rest } = cur(); const s = byId(id); drawNav(); setMenu(false);
      U.$('#app-crumb').innerHTML = `<a href="#${secs[0].id}">${esc(cfg.title)}</a> <span aria-hidden="true">/</span> ${esc(s.label)}`;
      document.title = `${s.label} | ${cfg.title} | High School Football Historians Association`;
      content.innerHTML = '';
      if (cfg.need && !HS.can(cfg.need) && !s.open) content.innerHTML = gate(s);
      else if (s.cap && !HS.can(s.cap)) content.innerHTML = gate(s);
      else { try { s.render(content, rest, ctx); } catch (e) { console.error(e); content.innerHTML = `<div class="errbox" role="alert"><h3>This section couldn’t be drawn</h3><p>${esc(e.message)}. Reset the demo data from the Concept demo button and try again.</p></div>`; } }
      U.$$('[data-asrole]', content).forEach(b => b.onclick = () => { HS.setRole(b.dataset.asrole); ui.toast('Now viewing as ' + HS.ROLES[b.dataset.asrole].label + ' (demo).', 'ok'); render(); });
      ui.bindAll && ui.bindAll(content);
      const det = rest[0] && innerWidth <= 1040 && U.$('.co-d, #asg-d, #sub-d', content); if (det && det.textContent.trim().length > 60) det.scrollIntoView({ block: 'start' });
      if (!keepScroll && last !== id && !det) { window.scrollTo(0, 0); content.focus({ preventScroll: true }); }
      last = id;
    };
    window.addEventListener('hashchange', () => render());
    HS.on(why => { if (why === 'role' || why === 'reset' || why === 'sync') render(true); else drawNav(); });
    render();
    return ctx;
  };

  /* ---------- small shared widgets ---------- */
  A.bars = (rows) => rows.map(([l, v, extra]) => `<div class="qbar"><span>${esc(l)}</span><span class="qb"><i style="width:${Math.round((v || 0) * 100)}%"></i></span><b class="num">${v == null ? '—' : Math.round(v * 100) + '%'}</b>${extra || ''}</div>`).join('');
  A.kpis = items => `<div class="statrow app-kpis">${items.map(([v, l, href, tone]) => `<div class="${tone || ''}">${href ? `<a href="${href}">` : ''}<b class="num">${v}</b><span>${esc(l)}</span>${href ? '</a>' : ''}</div>`).join('')}</div>`;
  A.empty = (t, p, act) => `<div class="empty"><h3>${esc(t)}</h3><p>${p}</p>${act || ''}</div>`;
  A.ago = ts => U.ago ? U.ago(ts) : new Date(ts).toLocaleDateString();
  A.form = (sel, root) => { const f = U.$(sel, root); const errBox = U.$('.errs', f); return { f, err: list => { if (!errBox) return; if (!list.length) { errBox.hidden = true; return false; } errBox.hidden = false; errBox.innerHTML = `<b>Fix ${list.length === 1 ? 'this' : 'these'} first:</b><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; errBox.scrollIntoView({ block: 'nearest' }); return true; } }; };
  A.schoolField = (id, label, val) => `<label class="fld ac-wrap"><span>${esc(label)}</span><input class="inp" id="${id}" type="search" value="${esc(val ? HS.sname(val) : '')}" data-val="${esc(val || '')}" role="combobox" aria-autocomplete="list" aria-controls="${id}-ac" aria-expanded="false" autocomplete="off" placeholder="Search a school"><div class="ac" id="${id}-ac" role="listbox" hidden></div></label>`;
  A.bindSchool = (id, root, onPick) => { const inp = U.$('#' + id, root); ui.autocomplete(inp, U.$('#' + id + '-ac', root), { onPick: r => { inp.value = HS.sname(r.id); inp.dataset.val = r.id; onPick && onPick(r.id); }, noAll: true, filter: r => r.g === 'Schools' && r.id }); inp.addEventListener('input', () => { inp.dataset.val = ''; }); return () => inp.dataset.val || null; };
  // missing head-coach seasons as runs, split at each decade so one assignment is a manageable piece of research
  A.coachRuns = ab => { const by = new Map(); HS.missingCoaches(ab).forEach(m => { let a = by.get(m.school); if (!a) by.set(m.school, a = []); a.push(m.y); }); const out = [];
    by.forEach((ys, id) => { ys.sort((a, b) => a - b); let a = ys[0], b = ys[0]; for (let i = 1; i <= ys.length; i++) { if (ys[i] === b + 1 && Math.floor(ys[i] / 10) === Math.floor(a / 10)) b = ys[i]; else { out.push({ id, a, b, n: b - a + 1 }); a = b = ys[i]; } } }); return out; };
  A.points = (who, n, why) => { const p = A.person(who); if (p) { p.pts = (p.pts || 0) + n; } else if (who === 'me') { HS.state.myPts = (HS.state.myPts || 0) + n; } };
})();

;
/* js/portal/portal.js */
/* HSFHA concept: Historian / Contributor Portal (14 sections). Everything is stored in this browser (demo). */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui, esc = U.esc, I = ui.icon, A = HS.A;
  const S = () => HS.state;
  const myStates = () => { const r = HS.ROLES[S().role] || HS.ROLES.public; return r.scope === 'all' ? HS.db.states.map(s => s.ab) : r.scope.length ? r.scope : [...new Set(S().favorites.schools.map(id => (HS.school(id) || {}).st).filter(Boolean))]; };
  const featured = st => HS.stateSchools(st).filter(s => s.ft);
  const myCorr = () => S().corrections.filter(A.mine);
  const myAsg = () => S().assignments.filter(a => a.claimedBy === 'me');
  const forMe = n => n.to === 'me' || n.to === S().role || (n.to === 'reviewer' && HS.can('review')) || (n.to === 'admin' && HS.can('accounts'));
  const KIND = { score: 'Score', coach: 'Head coach', venue: 'Venue', opponent: 'Opponent', date: 'Date', other: 'Other' };
  const SRCK = ['Newspaper', 'Yearbook', 'Game program', 'School history', 'Web page', 'Other'];
  const stSel = (name, cur, list) => `<label class="fld"><span>State</span><select class="inp" name="${name}">${list.map(ab => `<option value="${ab}" ${ab === cur ? 'selected' : ''}>${esc(HS.stateOf(ab).name)}</option>`).join('')}</select></label>`;
  const claimGap = (o) => { const ex = S().assignments.find(a => JSON.stringify(a.ref) === JSON.stringify(o.ref) && a.status !== 'done'); if (ex) { if (ex.claimedBy && ex.claimedBy !== 'me') { ui.toast(`${A.who(ex.claimedBy)} is already working on this.`, 'bad'); return null; } ex.claimedBy = 'me'; ex.status = 'claimed'; ex.claimed = Date.now(); HS.audit('assignment', ex.id, 'claim', null, null, 'Claimed: ' + ex.title); HS.persist('assignment'); return ex; }
    const a = Object.assign({ id: U.uid('as'), status: 'claimed', claimedBy: 'me', priority: 'Medium', created: Date.now(), claimed: Date.now(), selfClaimed: true }, o); S().assignments.unshift(a); HS.audit('assignment', a.id, 'claim', null, null, 'Claimed: ' + a.title); HS.persist('assignment'); return a; };
  const shrink = (file, max = 900) => new Promise((res, rej) => { if (!/^image\//.test(file.type)) return res(null); const r = new FileReader(); r.onerror = () => rej(new Error('That file could not be read.')); r.onload = () => { const im = new Image(); im.onerror = () => res(null); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .78)); }; im.src = r.result; }; r.readAsDataURL(file); });
  const BADGES = [['First correction', 'Have a correction approved', c => c.approved >= 1], ['Source citer', 'Cite three or more sources', c => c.sources >= 3], ['Gap filler', 'Claim a missing record', c => c.claims >= 1], ['Coach finder', 'Submit a head coach', c => c.coach >= 1], ['Archivist', 'Upload a document', c => c.uploads >= 1], ['Century of seasons', 'Have 100 seasons improved', c => c.approved >= 100]];
  const myStats = () => { const mc = myCorr(); return { subs: mc.filter(c => c.status !== 'draft').length, approved: mc.filter(c => c.status === 'approved').length, info: mc.filter(c => c.status === 'info').length, sources: mc.reduce((n, c) => n + (c.sources || []).length, 0), claims: myAsg().length, coach: mc.filter(c => c.field === 'coach').length, uploads: (S().media || []).filter(m => m.by === 'me').length, pts: (S().myPts || 0) + mc.filter(c => c.status === 'approved').length * 50 + mc.filter(c => c.status !== 'draft').length * 10 }; };

  /* ---------- sections ---------- */
  const dashboard = (host, rest, ctx) => {
    const st = myStats(), me = HS.actor(), sts = myStates(); const asg = myAsg().filter(a => a.status !== 'done');
    const open = S().assignments.filter(a => a.status === 'open' && sts.includes(a.st)).slice(0, 3); const drafts = Object.values(S().drafts || {});
    const notes = S().notifications.filter(forMe).slice(0, 4);
    host.innerHTML = ctx.head(`Welcome, ${me.name}`, `${esc((HS.ROLES[me.role] || {}).label || '')}${sts.length ? ' · ' + sts.map(ab => HS.stateOf(ab).name).join(', ') : ''}`, `<a class="btn btn-red" href="#submit">${I('plus')}Submit information</a>`) +
      A.kpis([[st.subs, 'submissions', '#submissions'], [st.approved, 'approved', '#submissions'], [st.info, 'waiting on you', '#feedback', st.info ? 'warn' : ''], [asg.length, 'assignments in progress', '#assignments'], [U.n(st.pts), 'points (demo)', '#profile']]) + `
      <div class="app-grid2">
        <div class="panel"><h2 class="h3">Pick up where you left off</h2>${asg.length || drafts.length ? `<ul class="gap-list">${asg.map(a => `<li><span><a href="#assignments/${a.id}">${esc(a.title)}</a><br><span class="small muted">${A.astatus(a.status)} ${a.progress ? Math.round(a.progress * 100) + '% done' : ''}</span></span><a class="btn btn-xs btn-ghost" href="#submit/asg/${a.id}">Submit findings</a></li>`).join('')}${drafts.map(d => `<li><span><a href="#submit/draft/${d.id}">${esc(d.what || 'Untitled draft')}</a><br><span class="small muted">${A.status('draft')} saved ${A.ago(d.ts)}</span></span><a class="btn btn-xs btn-ghost" href="#submit/draft/${d.id}">Continue</a></li>`).join('')}</ul>` : A.empty('Nothing in progress', 'Claim a missing score or coach to get started.', `<a class="btn btn-sm btn-red" href="#missing-games">Find a missing score</a>`)}</div>
        <div class="panel"><h2 class="h3">Open assignments in your states</h2>${open.length ? `<ul class="gap-list">${open.map(a => `<li><span><a href="#assignments/${a.id}">${esc(a.title)}</a><br><span class="small muted">${esc(KIND[a.kind] || a.kind)} · ${esc(a.priority)} priority · ${esc(a.st)}</span></span><button class="btn btn-xs btn-red" type="button" data-claim="${a.id}">Claim</button></li>`).join('')}</ul>` : `<p class="small">No open assignments in your states. <a href="#missing-coaches">Browse the gaps</a> instead.</p>`}</div>
        <div class="panel"><h2 class="h3">Notifications</h2>${notes.length ? `<ul class="gap-list">${notes.map(n => `<li><span class="${n.read ? '' : 'unread'}">${n.link ? `<a href="${esc(n.link)}">${esc(n.text)}</a>` : esc(n.text)}</span><span class="small muted">${A.ago(n.ts)}</span></li>`).join('')}</ul><a class="small" href="#notifications">All notifications</a>` : '<p class="small">You’re all caught up.</p>'}</div>
        <div class="panel"><h2 class="h3">Achievements</h2><div class="badges">${BADGES.map(([b, d, ok]) => `<span class="badge ${ok(st) ? 'on' : ''}" title="${esc(d)}">${ok(st) ? I('check') : ''}${esc(b)}</span>`).join('')}</div><p class="small muted">Earned by approved work. Points are a demonstration.</p></div></div>`;
    U.$$('[data-claim]', host).forEach(b => b.onclick = () => { const a = S().assignments.find(x => x.id === b.dataset.claim); a.claimedBy = 'me'; a.status = 'claimed'; a.claimed = Date.now(); HS.audit('assignment', a.id, 'claim', null, null, 'Claimed: ' + a.title); HS.persist('assignment'); ui.toast('Claimed. It’s yours until you submit or release it.', 'ok'); ctx.refresh(); });
  };

  const schools = (host, rest, ctx) => {
    S().adopted = S().adopted || [];
    const ids = [...new Set(S().adopted.concat(S().favorites.schools))];
    const sugg = myStates().flatMap(featured).map(s => s.id).filter(id => !ids.includes(id)).slice(0, 6);
    const card = id => { const s = HS.school(id); if (!s) return ''; const gs = HS.gamesOf(id); const unk = gs.filter(g => HS.status(g).some(t => t[0] === 'm')).length; const ss = HS.seasons(id); const noC = ss.filter(x => !x.coach).length; const adopted = S().adopted.includes(id);
      return `<article class="panel sch-c"><header>${ui.mono(s, 40)}<div><h2 class="h3"><a href="school.html?id=${id}">${esc(s.n)}</a></h2><p class="small muted">${esc(s.city || '')}, ${esc(s.st)}${adopted ? ' · Adopted by you' : ''}</p></div></header>
        ${A.bars([['Scores known', gs.length ? 1 - gs.filter(g => g.hs == null && g.stt !== 'C').length / gs.length : null], ['Coaches known', ss.length ? 1 - noC / ss.length : null]])}
        <p class="small">${U.plural(unk, 'game')} with missing details · ${U.plural(noC, 'season')} with no coach</p>
        <div class="row"><a class="btn btn-xs btn-ghost" href="#missing-games/${id}">Missing games</a><a class="btn btn-xs btn-ghost" href="#missing-coaches/${id}">Missing coaches</a><button class="btn btn-xs ${adopted ? 'btn-ghost' : 'btn-red'}" type="button" data-adopt="${id}">${adopted ? 'Stop adopting' : 'Adopt this school'}</button></div></article>`; };
    host.innerHTML = ctx.head('My schools', 'Schools you’ve adopted or saved. Adopting a school puts its gaps on your dashboard and tells editors you know it.') +
      (ids.length ? `<div class="app-cards">${ids.map(card).join('')}</div>` : A.empty('No schools yet', 'Adopt a school below, or press Save on any school page.')) +
      (sugg.length ? `<h2 class="h3" style="margin-top:26px">Schools in your states</h2><div class="app-cards">${sugg.map(card).join('')}</div>` : '');
    U.$$('[data-adopt]', host).forEach(b => b.onclick = () => { const a = S().adopted; const i = a.indexOf(b.dataset.adopt); if (i >= 0) a.splice(i, 1); else a.unshift(b.dataset.adopt); HS.audit('school', b.dataset.adopt, i >= 0 ? 'unadopt' : 'adopt', null, null, (i >= 0 ? 'Stopped adopting ' : 'Adopted ') + HS.sname(b.dataset.adopt)); HS.persist('adopt'); ctx.refresh(); });
  };

  const states = (host, rest, ctx) => {
    const sts = myStates(); const hw = HS.db.helpWanted;
    host.innerHTML = ctx.head('My states', 'Completeness in each state you work on. State figures marked Verified come from the association’s homepage; the bars are worked out from the sample archive.') + (sts.length ? `<div class="app-cards">${sts.map(ab => { const s = HS.stateOf(ab), q = HS.quality(ab); return `<article class="panel"><h2 class="h3"><a href="state.html?s=${ab}">${esc(s.name)}</a></h2>${hw.few.includes(ab) || hw.army.includes(ab) ? `<p class="small">${ui.tag('v')} Needs ${hw.army.includes(ab) ? '“a small army”' : '“a few volunteers”'}</p>` : ''}<dl class="kv"><dt>Games on file</dt><dd>${U.n(s.games)} ${ui.tag('v')}</dd><dt>No site recorded</dt><dd>${U.n(s.missingSite)} ${ui.tag('v')}</dd></dl><h3 class="vw-h">Sample archive ${ui.tag('d')}</h3>${A.bars([['Scores', q.score], ['Sites', q.site], ['Dates', q.date], ['Coaches', q.coach]])}<div class="row" style="margin-top:10px"><a class="btn btn-xs btn-ghost" href="#missing-games" data-st="${ab}" data-to="missing-games">Missing games</a><a class="btn btn-xs btn-ghost" href="#missing-coaches" data-st="${ab}" data-to="missing-coaches">Missing coaches</a></div></article>`; }).join('')}</div>` : A.empty('No states yet', 'Registered members can save schools; contributors are given states when their account is approved.', `<a class="btn btn-sm btn-red" href="contribute.html#request">Request contributor access</a>`));
    U.$$('[data-to]', host).forEach(a => a.onclick = e => { e.preventDefault(); S().portalSt = a.dataset.st; ctx.go(a.dataset.to); });
  };

  const assignments = (host, rest, ctx) => {
    const sts = myStates(); let f = S().asgFilter || 'mine';
    const draw = () => {
      const all = S().assignments.filter(a => HS.can('review') || sts.includes(a.st) || a.claimedBy === 'me');
      const L = all.filter(a => f === 'mine' ? a.claimedBy === 'me' && a.status !== 'done' : f === 'open' ? a.status === 'open' : f === 'done' ? a.status === 'done' : true);
      const sel = rest[0] && all.find(a => a.id === rest[0]);
      host.innerHTML = ctx.head('Research assignments', 'Gaps an editor has asked for help with, and the ones you’ve claimed yourself. Claiming one stops two people chasing the same record.') + `
        <div class="seg" role="group" aria-label="Show">${[['mine', 'Claimed by me'], ['open', 'Open'], ['done', 'Complete'], ['all', 'All']].map(([k, l]) => `<button type="button" aria-pressed="${k === f}" data-f="${k}">${l} <span class="muted">${all.filter(a => k === 'mine' ? a.claimedBy === 'me' && a.status !== 'done' : k === 'open' ? a.status === 'open' : k === 'done' ? a.status === 'done' : true).length}</span></button>`).join('')}</div>
        <div class="app-split"><div class="asg-list">${L.length ? L.map(a => `<a class="asg ${sel && sel.id === a.id ? 'on' : ''}" href="#assignments/${a.id}"><span class="asg-k">${esc(KIND[a.kind] || a.kind)} · ${esc(a.st)}</span><b>${esc(a.title)}</b><span>${A.astatus(a.status)} <span class="tag tag-n">${esc(a.priority || 'Medium')}</span>${a.claimedBy ? ` <span class="small muted">${esc(A.who(a.claimedBy))}</span>` : ''}</span></a>`).join('') : A.empty(f === 'mine' ? 'You haven’t claimed anything yet' : 'Nothing here', f === 'mine' ? 'Open assignments and missing records are waiting.' : 'Try another filter.', f === 'mine' ? `<button class="btn btn-sm btn-red" type="button" data-f="open">See open assignments</button>` : '')}</div>
        <div class="asg-detail" id="asg-d">${sel ? detail(sel) : `<p class="small muted">Choose an assignment to see the details.</p>`}</div></div>`;
      U.$$('[data-f]', host).forEach(b => b.onclick = () => { f = S().asgFilter = b.dataset.f; draw(); });
      bindDetail(sel);
    };
    const detail = a => { const g = a.ref && a.ref.game && HS.game(a.ref.game); const mine = a.claimedBy === 'me';
      return `<div class="panel"><p class="kicker">${esc(KIND[a.kind] || a.kind)} · ${esc(HS.stateOf(a.st).name)}</p><h2 class="h3">${esc(a.title)}</h2><p>${esc(a.detail || '')}</p>
        <dl class="kv"><dt>Status</dt><dd>${A.astatus(a.status)}</dd><dt>Priority</dt><dd>${esc(a.priority || 'Medium')}</dd>${a.due ? `<dt>Due</dt><dd>${U.date(a.due, 'short')}</dd>` : ''}<dt>Created</dt><dd>${A.ago(a.created)}</dd>${a.claimedBy ? `<dt>Claimed by</dt><dd>${esc(A.who(a.claimedBy))}</dd>` : ''}${g ? `<dt>Game</dt><dd><a href="${HS.gameHref(g)}" target="_blank" rel="noopener">${esc(A.gameText(g))}</a></dd>` : ''}${a.ref && a.ref.school ? `<dt>School</dt><dd>${ui.schoolLink(a.ref.school)}${a.ref.years ? ' ' + esc(a.ref.years.length === 2 && a.ref.years[1] - a.ref.years[0] > 1 ? a.ref.years.join('–') : a.ref.years.join(', ')) : ''}</dd>` : ''}</dl>
        ${mine && a.status !== 'submitted' && a.status !== 'done' ? `<label class="fld" style="margin-top:12px"><span>Progress: <b id="pg-v">${Math.round((a.progress || 0) * 100)}%</b></span><input type="range" id="pg" min="0" max="100" step="5" value="${Math.round((a.progress || 0) * 100)}"></label>` : ''}
        <div class="row" style="margin-top:14px">${a.status === 'open' ? `<button class="btn btn-red" type="button" id="a-claim">Claim this assignment</button>` : ''}${mine && a.status !== 'done' && a.status !== 'submitted' ? `<a class="btn btn-red" href="#submit/asg/${a.id}">Submit findings</a><button class="btn btn-ghost" type="button" id="a-rel">Release</button>` : ''}${a.status === 'submitted' ? `<a class="btn btn-ghost" href="#submissions">Track the submission</a>` : ''}</div></div>`; };
    const bindDetail = a => { if (!a) return; const cl = U.$('#a-claim', host); if (cl) cl.onclick = () => { a.claimedBy = 'me'; a.status = 'claimed'; a.claimed = Date.now(); HS.audit('assignment', a.id, 'claim', null, null, 'Claimed: ' + a.title); HS.persist('assignment'); ui.toast('Claimed. Submit your findings when you have a source.', 'ok'); f = 'mine'; draw(); };
      const rl = U.$('#a-rel', host); if (rl) rl.onclick = async () => { if (!(await ui.confirm('Release this assignment?', 'It goes back to the open list for someone else to pick up.', 'Release'))) return; a.claimedBy = null; a.status = 'open'; a.progress = 0; HS.audit('assignment', a.id, 'release', null, null, 'Released: ' + a.title); HS.persist('assignment'); draw(); };
      const pg = U.$('#pg', host); if (pg) { pg.oninput = () => { U.$('#pg-v', host).textContent = pg.value + '%'; }; pg.onchange = () => { a.progress = +pg.value / 100; a.status = 'in_progress'; HS.persist('assignment'); ui.toast('Progress saved.', 'ok'); }; } };
    draw();
  };

  const missingGames = (host, rest, ctx) => {
    const sts = myStates(); if (!sts.length) { host.innerHTML = ctx.head('Missing games') + A.empty('No states assigned', 'Contributors work on the states their account is approved for.', `<a class="btn btn-sm btn-red" href="login.html">Switch demo role</a>`); return; }
    const presetSchool = rest[0] && HS.school(rest[0]) ? rest[0] : null;
    let st = presetSchool ? HS.school(presetSchool).st : (ctx.q.st && sts.includes(ctx.q.st) ? ctx.q.st : (S().portalSt && sts.includes(S().portalSt) ? S().portalSt : sts[0])); let sch = presetSchool || '', what = '';
    host.innerHTML = ctx.head('Missing games', 'Games in the archive with a missing score, site, opponent or result. Claim one, find it in a newspaper, and send it with the source.') + `<form class="filters" id="mg-f">${stSel('st', st, sts)}<label class="fld"><span>School</span><select class="inp" name="sch"></select></label><label class="fld"><span>What’s missing</span><select class="inp" name="what"><option value="">Anything</option>${['Score unknown', 'Site unknown', 'Opponent unknown', 'Result unknown'].map(w => `<option>${w}</option>`).join('')}</select></label></form><div id="mg-t"></div>`;
    const F = U.$('#mg-f', host);
    const fillS = () => { F.sch.innerHTML = `<option value="">All featured schools</option>` + featured(st).map(s => `<option value="${s.id}" ${s.id === sch ? 'selected' : ''}>${esc(s.n)}</option>`).join(''); };
    const claimedRef = id => S().assignments.find(a => a.ref && a.ref.game === id && a.status !== 'done');
    const fieldOf = w => /Score/.test(w) ? 'score' : /Site/.test(w) ? 'site' : /Opponent/.test(w) ? 'opponent' : 'result';
    const draw = () => { let L = HS.missingGames(st).filter(m => (!sch || m.school === sch || m.g.h === sch || m.g.a === sch) && (!what || m.what.includes(what))); L = L.sort((a, b) => b.g.y - a.g.y);
      ui.table(U.$('#mg-t', host), [
        { k: 'g', label: 'Game', sort: m => m.g.d || m.g.y + '', render: m => `<a href="${HS.gameHref(m.g)}" target="_blank" rel="noopener">${esc(A.gameText(m.g))}</a>`, first: 'desc' },
        { k: 'w', label: 'Missing', nosort: true, render: m => m.what.map(w => ui.tag('m', w)).join(' ') },
        { k: 'c', label: 'Claimed', nosort: true, render: m => { const a = claimedRef(m.g.id); return a ? (a.claimedBy === 'me' ? '<b>You</b>' : esc(A.who(a.claimedBy) || 'Open assignment')) : '<span class="muted">No one</span>'; } },
        { k: 'x', label: '', nosort: true, render: m => { const a = claimedRef(m.g.id); const f = fieldOf(m.what[0]); return a && a.claimedBy && a.claimedBy !== 'me' ? '' : `<span class="row nowrap">${!a || !a.claimedBy ? `<button class="btn btn-xs btn-ghost" type="button" data-cg="${m.g.id}" data-w="${esc(m.what[0])}">Claim</button>` : ''}<a class="btn btn-xs btn-red" href="#submit/game/${m.g.id}/${f}">Submit</a></span>`; } }
      ], L, { sortKey: 'g', sortDir: 'desc', pageSize: 20, caption: 'Games with missing details', countLabel: 'games', empty: { title: 'Nothing missing here', text: 'Every game for this selection has a score, site and opponent. Try another school.' } });
    };
    U.$('#mg-t', host).addEventListener('click', e => { const b = e.target.closest('[data-cg]'); if (!b) return; const g = HS.game(b.dataset.cg); const w = b.dataset.w; const a = claimGap({ st: g.st || HS.school(g.h).st, kind: fieldOf(w) === 'site' ? 'venue' : fieldOf(w) === 'opponent' ? 'opponent' : 'score', title: `${w.replace(' unknown', '')} needed: ${A.gameText(g)}`, detail: `${w} in the archive.`, ref: { game: g.id } }); if (a) { ui.toast('Claimed. It’s in your assignments.', 'ok', { href: '#assignments/' + a.id, label: 'Open it' }); draw(); } });
    F.onchange = e => { if (e.target.name === 'st') { st = F.st.value; sch = ''; fillS(); } sch = F.sch.value; what = F.what.value; draw(); };
    fillS(); draw();
  };

  const missingCoaches = (host, rest, ctx) => {
    const sts = myStates(); if (!sts.length) { host.innerHTML = ctx.head('Missing coaches') + A.empty('No states assigned', 'Contributors work on the states their account is approved for.', `<a class="btn btn-sm btn-red" href="login.html">Switch demo role</a>`); return; }
    const pre = rest[0] && HS.school(rest[0]) ? rest[0] : null; let st = pre ? HS.school(pre).st : (S().portalSt && sts.includes(S().portalSt) ? S().portalSt : sts[0]);
    host.innerHTML = ctx.head('Missing coaches', 'Seasons with no head coach on record, grouped into runs of years. Yearbooks, school histories and newspaper previews usually name the coach.') + `<form class="filters" id="mc-f">${stSel('st', st, sts)}</form><div id="mc-t"></div>`;
    const draw = () => { const rows = A.coachRuns(st);
      const L = rows.filter(r => !pre || r.id === pre); const asgOf = r => S().assignments.find(x => x.ref && x.ref.school === r.id && x.ref.years && x.ref.years[0] <= r.a && x.ref.years[x.ref.years.length - 1] >= r.b && x.status !== 'done');
      ui.table(U.$('#mc-t', host), [
        { k: 's', label: 'School', sort: r => HS.sname(r.id), render: r => ui.schoolLink(r.id, null, { size: 20 }) },
        { k: 'y', label: 'Seasons', sort: r => r.a, render: r => `<a href="season.html?id=${r.id}&y=${r.a}" target="_blank" rel="noopener">${r.a === r.b ? r.a : r.a + '–' + r.b}</a>` },
        { k: 'n', label: 'Years', r: true, sort: r => r.n, render: r => r.n, first: 'desc' },
        { k: 'c', label: 'Claimed', nosort: true, render: r => { const a = asgOf(r); return a && a.claimedBy ? (a.claimedBy === 'me' ? '<b>You</b>' : esc(A.who(a.claimedBy))) : a ? 'Open assignment' : '<span class="muted">No one</span>'; } },
        { k: 'x', label: '', nosort: true, render: r => { const a = asgOf(r); return a && a.claimedBy && a.claimedBy !== 'me' ? '' : `<span class="row nowrap">${!a || !a.claimedBy ? `<button class="btn btn-xs btn-ghost" type="button" data-cc="${r.id}|${r.a}|${r.b}">Claim</button>` : ''}<a class="btn btn-xs btn-red" href="#submit/coach/${r.id}/${r.a}-${r.b}">Submit</a></span>`; } }
      ], L, { sortKey: 'n', sortDir: 'desc', pageSize: 20, caption: 'Seasons with no head coach', countLabel: 'runs of seasons', empty: { title: 'Every season has a coach', text: 'Nothing missing for this selection.' } });
    };
    U.$('#mc-t', host).addEventListener('click', e => { const b = e.target.closest('[data-cc]'); if (!b) return; const [id, a, z] = b.dataset.cc.split('|'); const r = claimGap({ st: HS.school(id).st, kind: 'coach', title: `Head coach: ${HS.sname(id)}, ${a === z ? a : a + '–' + z}`, detail: 'No head coach on record for these seasons.', ref: { school: id, years: [+a, +z] } }); if (r) { ui.toast('Claimed. It’s in your assignments.', 'ok', { href: '#assignments/' + r.id, label: 'Open it' }); draw(); } });
    U.$('#mc-f', host).onchange = e => { st = e.target.value; draw(); };
    draw();
  };

  const missingVenues = (host, rest, ctx) => {
    const sts = myStates(); if (!sts.length) { host.innerHTML = ctx.head('Missing venues') + A.empty('No states assigned', 'Contributors work on the states their account is approved for.', `<a class="btn btn-sm btn-red" href="login.html">Switch demo role</a>`); return; }
    let st = S().portalSt && sts.includes(S().portalSt) ? S().portalSt : sts[0];
    host.innerHTML = ctx.head('Missing venues', 'Games with no site on record, and stadium entries missing basic facts.') + `<form class="filters" id="mv-f">${stSel('st', st, sts)}</form><div id="mv-v"></div>`;
    const draw = () => { const s = HS.stateOf(st); const gs = HS.missingGames(st).filter(m => m.what.includes('Site unknown')); const by = new Map(); gs.forEach(m => { let a = by.get(m.g.h); if (!a) by.set(m.g.h, a = []); a.push(m.g); });
      const stads = HS.stadiums().filter(x => x.st === st); const gaps = stads.map(x => ({ x, miss: [['cap', 'Capacity'], ['opened', 'Year opened'], ['src', 'Source']].filter(([k]) => !x[k]).map(z => z[1]) })).filter(z => z.miss.length);
      U.$('#mv-v', host).innerHTML = `<p class="note small">${ui.tag('v')} The association’s homepage counts <b>${U.n(s.missingSite)}</b> ${esc(s.name)} games with no site recorded. The list below comes from the sample archive.</p>
        <div class="app-grid2"><div class="panel"><h2 class="h3">Home games with no site ${ui.tag('d')}</h2>${by.size ? `<ul class="gap-list">${[...by].sort((a, b) => b[1].length - a[1].length).map(([h, L]) => `<li><span>${ui.schoolLink(h, null, { size: 18 })} <span class="small muted">${U.plural(L.length, 'game')}, ${Math.min(...L.map(g => g.y))}–${Math.max(...L.map(g => g.y))}</span></span><a class="btn btn-xs btn-red" href="#submit/game/${L[L.length - 1].id}/site">Submit a venue</a></li>`).join('')}</ul>` : '<p class="small">No site gaps in the sample.</p>'}</div>
        <div class="panel"><h2 class="h3">Stadiums missing facts</h2>${gaps.length ? `<ul class="gap-list">${gaps.map(z => `<li><span><a href="venues.html?id=${z.x.id}" target="_blank" rel="noopener">${esc(z.x.n)}</a><br><span class="small muted">Missing: ${esc(z.miss.join(', '))}</span></span><a class="btn btn-xs btn-ghost" href="#submit/venue/${z.x.id}">Submit</a></li>`).join('')}</ul>` : `<p class="small">Every stadium in ${esc(s.name)} has its capacity, opening year and a source. ${stads.length ? '' : 'No stadiums are on file for this state yet.'}</p>`}</div></div>`; };
    U.$('#mv-f', host).onchange = e => { st = e.target.value; draw(); }; draw();
  };

  /* submit historical information (the heart of the portal) */
  const submit = (host, rest, ctx) => {
    let draft = null, preset = {}; const [mode, a1, a2] = rest;
    if (mode === 'draft') { draft = (S().drafts || {})[a1]; if (draft) preset = draft; }
    else if (mode === 'game' && HS.game(a1)) preset = { type: a2 === 'site' ? 'site' : a2 === 'opponent' ? 'opponent' : a2 === 'date' ? 'date' : 'score', game: a1 };
    else if (mode === 'coach' && HS.school(a1)) { const [y1, y2] = (a2 || '').split('-').map(Number); preset = { type: 'coach', school: a1, y1, y2: y2 || y1 }; }
    else if (mode === 'venue') preset = { type: 'other', what: 'Stadium facts: ' + ((HS.stadium(a1) || {}).n || ''), stadium: a1 };
    else if (mode === 'asg') { const as = S().assignments.find(x => x.id === a1); if (as) { preset.asg = as.id; if (as.ref && as.ref.game) preset = Object.assign(preset, { type: as.kind === 'venue' ? 'site' : as.kind === 'opponent' ? 'opponent' : 'score', game: as.ref.game }); else if (as.ref && as.ref.school) preset = Object.assign(preset, { type: 'coach', school: as.ref.school, y1: as.ref.years[0], y2: as.ref.years[as.ref.years.length - 1] }); } }
    const TYPES = [['score', 'Final score'], ['site', 'Game site or venue'], ['date', 'Game date'], ['opponent', 'Opponent'], ['coach', 'Head coach'], ['other', 'Something else']];
    const asg = preset.asg && S().assignments.find(x => x.id === preset.asg);
    host.innerHTML = ctx.head('Submit historical information', 'Every change needs a source an editor can check. You’ll see the archive’s current record beside your change before you send it.') + `
      ${asg ? `<p class="note small">For assignment: <a href="#assignments/${asg.id}">${esc(asg.title)}</a></p>` : ''}
      <form class="sub-form app-form" id="sb" novalidate><div class="app-form-grid">
        <div class="stack">
          <label class="fld"><span>What are you adding?</span><select class="inp" name="type">${TYPES.map(([k, l]) => `<option value="${k}" ${k === (preset.type || 'score') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <div id="sb-target"></div>
          <div id="sb-fields"></div>
          <fieldset class="fld srcs"><legend class="lg">Sources <span class="muted small">(at least one)</span></legend><div id="sb-src"></div><button class="btn btn-xs btn-ghost" type="button" id="sb-add">${I('plus')}Add another source</button></fieldset>
          <label class="fld"><span>Attach scans or photos (optional)</span><input class="inp" type="file" name="files" multiple accept="image/*,application/pdf"><small class="muted">Images are shrunk and kept in this browser. PDFs are listed by name only in the demo.</small></label>
          <label class="fld"><span>Note to the editor</span><textarea class="inp" name="note" rows="3" maxlength="1200" placeholder="How you found it, and anything that doesn’t match">${esc(preset.note || '')}</textarea></label>
          <div class="errs" role="alert" hidden></div>
          <div class="row"><button class="btn btn-red" type="submit">${I('check')}Submit for review</button><button class="btn btn-ghost" type="button" id="sb-draft">Save draft</button>${draft ? `<button class="btn btn-ghost" type="button" id="sb-del">${I('trash')}Delete draft</button>` : ''}</div></div>
        <aside class="sb-cmp"><h2 class="h3">Compare</h2><div id="sb-cmp"><p class="small muted">Choose a record to compare.</p></div><p class="small muted">An editor sees the same comparison and decides. Nothing public changes until they approve it.</p></aside></div></form>`;
    const F = U.$('#sb', host); const form = A.form('#sb', host);
    let gameId = preset.game || null, schoolId = preset.school || null, oppId = preset.oppA || null;
    const srcRow = (s = {}) => `<div class="src-row"><select class="inp" name="sk" aria-label="Source type">${SRCK.map(k => `<option ${k === s.kind ? 'selected' : ''}>${k}</option>`).join('')}</select><input class="inp" name="st" placeholder="Valdosta Daily Times, Oct. 8, 1971, p. 6" value="${esc(s.t || '')}" aria-label="Citation"><input class="inp" name="su" type="url" placeholder="https:// (optional)" value="${esc(s.url || '')}" aria-label="Link"><button class="btn btn-xs btn-ghost" type="button" data-rmsrc aria-label="Remove this source">${I('x')}</button></div>`;
    U.$('#sb-src', host).innerHTML = (preset.sources && preset.sources.length ? preset.sources : [{}]).map(srcRow).join('');
    U.$('#sb-add', host).onclick = () => U.$('#sb-src', host).insertAdjacentHTML('beforeend', srcRow());
    U.$('#sb-src', host).onclick = e => { const b = e.target.closest('[data-rmsrc]'); if (b && U.$$('.src-row', host).length > 1) b.parentElement.remove(); };
    const T = () => F.type.value;
    const drawTarget = () => {
      const t = T(); const tg = U.$('#sb-target', host);
      if (t === 'coach') { tg.innerHTML = `<div class="grid2">${A.schoolField('sb-sch', 'School', schoolId)}<div class="grid2"><label class="fld"><span>From season</span><input class="inp" name="y1" inputmode="numeric" maxlength="4" value="${preset.y1 || ''}"></label><label class="fld"><span>To season</span><input class="inp" name="y2" inputmode="numeric" maxlength="4" value="${preset.y2 || ''}"></label></div></div>`; A.bindSchool('sb-sch', host, id => { schoolId = id; drawCmp(); }); }
      else if (t === 'other') tg.innerHTML = `<label class="fld"><span>What does it concern?</span><input class="inp" name="what" value="${esc(preset.what || '')}" placeholder="School, season or game"></label>`;
      else { const g = gameId && HS.game(gameId); tg.innerHTML = g ? `<div class="game-pick"><span>${ui.icon('flag')}<b>${esc(A.gameText(g))}</b> ${ui.gameStatus(g)}</span><button class="btn btn-xs btn-ghost" type="button" id="sb-chg">Choose another game</button></div>` : `<div class="grid2">${A.schoolField('sb-gs', 'School', schoolId)}<label class="fld"><span>Season</span><input class="inp" name="gy" inputmode="numeric" maxlength="4" placeholder="1971"></label></div><label class="fld"><span>Game</span><select class="inp" name="gid" disabled><option>Choose a school and season first</option></select></label>`;
        const chg = U.$('#sb-chg', host); if (chg) chg.onclick = () => { gameId = null; drawTarget(); drawFields(); drawCmp(); };
        if (!g) { const fillG = () => { const sel = F.gid; const y = +F.gy.value; if (!schoolId || !y) { sel.disabled = true; return; } const gs = HS.seasonGames(schoolId, y); sel.disabled = !gs.length; sel.innerHTML = gs.length ? `<option value="">Choose a game</option>` + gs.map(x => `<option value="${x.id}">${esc(x.d ? U.date(x.d, 'short') : x.y)}: ${esc(HS.sname(x.a, x.an || 'Unknown'))} at ${esc(HS.sname(x.h))}${HS.status(x).some(s => s[0] === 'm') ? ' (missing details)' : ''}</option>`).join('') : `<option>No games on record that season</option>`; };
          A.bindSchool('sb-gs', host, id => { schoolId = id; fillG(); }); F.gy.oninput = fillG; F.gid.onchange = () => { gameId = F.gid.value || null; if (gameId) { drawTarget(); drawFields(); drawCmp(); } }; } }
    };
    const drawFields = () => {
      const t = T(), g = gameId && HS.game(gameId), fl = U.$('#sb-fields', host);
      if (t === 'score') fl.innerHTML = g ? `<div class="grid2"><label class="fld"><span>${esc(HS.sname(g.h))} (home)</span><input class="inp" name="hs" inputmode="numeric" value="${preset.hs != null ? preset.hs : ''}"></label><label class="fld"><span>${esc(HS.sname(g.a, g.an || 'Visitors'))}</span><input class="inp" name="as" inputmode="numeric" value="${preset.as != null ? preset.as : ''}"></label></div><p class="small muted">A score you can’t find stays unknown. Never enter 0 for an unknown score.</p>` : '';
      else if (t === 'site') fl.innerHTML = `<fieldset class="fld"><legend class="lg">Where was it played?</legend><div class="seg">${[['H', 'Home team’s field'], ['A', 'The other team’s field'], ['N', 'Neutral site']].map(([k, l]) => `<label><input type="radio" name="site" value="${k}" ${preset.site === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset><label class="fld"><span>Venue name (if known)</span><input class="inp" name="vn" value="${esc(preset.vn || '')}" placeholder="Cramton Bowl, Montgomery"></label>`;
      else if (t === 'date') fl.innerHTML = `<label class="fld"><span>Correct date</span><input class="inp" type="date" name="d" min="1892-01-01" max="2026-12-31" value="${esc(preset.d || '')}"></label>`;
      else if (t === 'opponent') { fl.innerHTML = `${A.schoolField('sb-opp', 'Opponent (if it’s in the archive)', oppId)}<label class="fld"><span>…or the opponent’s name as printed</span><input class="inp" name="an" value="${esc(preset.an || '')}"></label>`; A.bindSchool('sb-opp', host, id => { oppId = id; drawCmp(); }); }
      else if (t === 'coach') fl.innerHTML = `<label class="fld"><span>Head coach’s name</span><input class="inp" name="coach" value="${esc(preset.coach || '')}" placeholder="First and last name" autocomplete="off"></label>`;
      else fl.innerHTML = `<label class="fld"><span>The correct information</span><textarea class="inp" name="text" rows="3">${esc(preset.text || '')}</textarea></label>`;
    };
    const collect = () => { const t = T(), g = gameId && HS.game(gameId); const sources = U.$$('.src-row', host).map(r => ({ kind: U.$('[name=sk]', r).value, t: U.$('[name=st]', r).value.trim(), url: U.$('[name=su]', r).value.trim() || null })).filter(s => s.t);
      let before = null, after = null, what = '';
      if (t === 'score' && g) { before = { hs: g.hs ?? null, as: g.as ?? null }; after = { hs: F.hs.value === '' ? null : +F.hs.value, as: F.as.value === '' ? null : +F.as.value }; what = 'Score: ' + A.gameText(g); }
      else if (t === 'site' && g) { before = { site: g.site, vn: g.vn || null }; const v = (U.$('input[name=site]:checked', host) || {}).value; after = { site: v || null, vn: F.vn.value.trim() || null }; what = 'Site: ' + A.gameText(g); }
      else if (t === 'date' && g) { before = { d: g.d || null }; after = { d: F.d.value || null }; what = 'Date: ' + A.gameText(g); }
      else if (t === 'opponent' && g) { before = { a: g.a || null, an: g.an || null }; after = { a: oppId, an: oppId ? null : (F.an.value.trim() || null) }; what = 'Opponent: ' + A.gameText(g); }
      else if (t === 'coach') { const y1 = +F.y1.value, y2 = +(F.y2.value || F.y1.value); const cur = schoolId && y1 ? [...new Set(Array.from({ length: Math.max(0, Math.min(40, y2 - y1 + 1)) }, (_, i) => (HS.coachOf(schoolId, y1 + i) || {}).n).filter(Boolean))] : []; before = { coach: cur.length ? cur.join(', ') : null }; after = { coach: F.coach.value.trim() || null, school: schoolId, years: y1 ? [y1, y2] : null }; what = schoolId ? `Head coach: ${HS.sname(schoolId)}, ${y1 === y2 ? y1 : y1 + '–' + y2}` : 'Head coach'; }
      else { after = { text: (F.text && F.text.value.trim()) || '' }; what = (F.what && F.what.value.trim()) || 'Other information'; }
      return { type: t, game: g ? g.id : null, school: schoolId, before, after, what, sources, note: F.note.value.trim() }; };
    const drawCmp = () => { const c = collect(); const LBL = { hs: 'Home score', as: 'Visitor score', site: 'Site', vn: 'Venue', d: 'Date', a: 'Opponent', an: 'Opponent as printed', coach: 'Head coach', school: 'School', years: 'Seasons', text: 'Information' }; const cmpBox = U.$('#sb-cmp', host); if (!cmpBox) return; cmpBox.innerHTML = c.before || (c.after && c.after.text) ? A.compare(c.before || {}, c.after || {}, LBL) : `<p class="small muted">Choose a record to compare.</p>`; };
    F.addEventListener('input', U.debounce(drawCmp, 120)); F.addEventListener('change', e => { if (e.target.name === 'type') { drawTarget(); drawFields(); } drawCmp(); });
    drawTarget(); drawFields(); drawCmp();
    const valid = c => { const e = [];
      if (['score', 'site', 'date', 'opponent'].includes(c.type) && !c.game) e.push('Choose the game this is about.');
      if (c.type === 'score' && c.game) { if (c.after.hs == null || c.after.as == null || isNaN(c.after.hs) || isNaN(c.after.as) || c.after.hs < 0 || c.after.as < 0 || c.after.hs > 200 || c.after.as > 200 || !Number.isInteger(c.after.hs) || !Number.isInteger(c.after.as)) e.push('Enter both scores as whole numbers.'); }
      if (c.type === 'site' && c.game && !c.after.site) e.push('Say where the game was played.');
      if (c.type === 'date' && c.game && !c.after.d) e.push('Enter the correct date.');
      if (c.type === 'opponent' && c.game && !c.after.a && !c.after.an) e.push('Name the opponent.');
      if (c.type === 'coach') { if (!c.school) e.push('Choose the school.'); if (!c.after.years || c.after.years[0] < 1892 || c.after.years[1] < c.after.years[0] || c.after.years[1] > 2026) e.push('Enter the seasons, for example 1943 to 1945.'); if (!c.after.coach) e.push('Enter the head coach’s name.'); }
      if (c.type === 'other' && !c.after.text) e.push('Write the correct information.');
      if (!c.sources.length) e.push('Add at least one source: a newspaper, yearbook, program or web page.');
      return e; };
    const saveDraft = (quiet) => { const c = collect(); const id = draft ? draft.id : U.uid('dr'); S().drafts[id] = Object.assign({ id, ts: Date.now(), asg: preset.asg || null, hs: c.after && c.after.hs, as: c.after && c.after.as, site: c.after && c.after.site, vn: c.after && c.after.vn, d: c.after && c.after.d, coach: c.after && c.after.coach, y1: c.after && c.after.years && c.after.years[0], y2: c.after && c.after.years && c.after.years[1], text: c.after && c.after.text, an: c.after && c.after.an, oppA: oppId }, c); HS.persist('draft'); if (!quiet) { ui.toast('Draft saved in this browser.', 'ok'); ctx.go('submit/draft/' + id); } return id; };
    U.$('#sb-draft', host).onclick = () => saveDraft();
    const del = U.$('#sb-del', host); if (del) del.onclick = () => { delete S().drafts[draft.id]; HS.persist('draft'); ui.toast('Draft deleted.', 'ok'); ctx.go('submissions'); };
    F.onsubmit = async e => { e.preventDefault(); const c = collect(); if (form.err(valid(c))) return;
      const files = []; for (const f of [...(F.files.files || [])].slice(0, 4)) { try { files.push({ name: f.name, size: f.size, type: f.type, data: await shrink(f) }); } catch (er) { } }
      const me = HS.actor(); const field = c.type === 'other' ? 'fact' : c.type;
      const rec = { id: U.uid('co'), status: 'submitted', ts: Date.now(), by: 'me', byName: me.name, game: c.game, school: c.school, y: c.after && c.after.years ? c.after.years[0] : null, what: c.what, field, before: c.before, after: c.after, note: c.note, sources: c.sources, files, asg: preset.asg || null };
      S().corrections.unshift(rec); if (draft) delete S().drafts[draft.id];
      if (asg) { asg.status = 'submitted'; asg.correction = rec.id; }
      HS.audit('correction', rec.id, 'submit', null, null, 'Submitted: ' + c.what); HS.notify('reviewer', 'New submission to review: ' + c.what, 'admin.html#corrections/' + rec.id);
      try { HS.persist('correction'); } catch (er) { }
      ui.toast('Sent for review. An editor will compare it with the record.', 'ok', { href: 'admin.html#corrections/' + rec.id, label: 'See the review queue' }); ctx.go('submissions/' + rec.id); };
  };

  const uploads = (host, rest, ctx) => {
    const mine = (S().media || []).filter(m => m.by === 'me'); const files = myCorr().flatMap(c => (c.files || []).map(f => Object.assign({ corr: c }, typeof f === 'string' ? { name: f } : f)));
    host.innerHTML = ctx.head('Upload documents', 'Scans of newspapers, yearbooks and programs that back up your submissions. Photos for the public library go through a rights check first.') + `
      <div class="app-grid2"><form class="sub-form stack" id="up" novalidate><h2 class="h3">Upload a document</h2>
        <label class="fld"><span>File</span><input class="inp" type="file" name="f" accept="image/*,application/pdf" required></label>
        <div class="grid2"><label class="fld"><span>Type</span><select class="inp" name="kind"><option value="clipping">Newspaper page</option><option value="program">Program or media guide</option><option value="other">Yearbook page</option><option value="team">Team photograph</option></select></label><label class="fld"><span>Year or date</span><input class="inp" name="date" required maxlength="40" placeholder="1971"></label></div>
        <label class="fld"><span>Title</span><input class="inp" name="title" required maxlength="90" placeholder="Valdosta Daily Times, Nov. 27, 1971, sports page"></label>
        ${A.schoolField('up-s', 'School (optional)')}
        <fieldset class="fld"><legend class="lg">Rights</legend>${[['self', 'I made it'], ['perm', 'I have the owner’s permission'], ['pd', 'Published before 1930'], ['ref', 'Reference only: don’t show it publicly'], ['unsure', 'I’m not sure']].map(([v, l]) => `<label class="chk"><input type="radio" name="rights" value="${v}" ${v === 'ref' ? 'checked' : ''}> ${l}</label>`).join('')}</fieldset>
        <div class="errs" role="alert" hidden></div><button class="btn btn-red" type="submit">${I('upload')}Upload</button><p class="small muted">Demonstration: images are shrunk and kept in this browser. Nothing is uploaded.</p></form>
        <div><h2 class="h3">Your documents</h2>${mine.length || files.length ? `<ul class="doc-list">${mine.map(m => `<li>${m.data ? `<img src="${m.data}" alt="" width="56" height="56">` : `<span class="doc-ph">${I('file')}</span>`}<span><b>${esc(m.title)}</b><br><span class="small muted">${esc(m.date)} · ${m.rights === 'ref' ? 'Reference only' : 'For the public library'} · ${A.status(m.status === 'approved' ? 'approved' : m.status === 'rejected' ? 'rejected' : 'submitted')}</span></span></li>`).join('')}${files.map(f => `<li>${f.data ? `<img src="${f.data}" alt="" width="56" height="56">` : `<span class="doc-ph">${I('file')}</span>`}<span><b>${esc(f.name)}</b><br><span class="small muted">Attached to <a href="#submissions/${f.corr.id}">${esc(f.corr.what || 'a submission')}</a></span></span></li>`).join('')}</ul>` : A.empty('No documents yet', 'Upload a scan here, or attach one when you submit information.')}</div></div>`;
    const getS = A.bindSchool('up-s', host); const form = A.form('#up', host); const F = form.f;
    F.onsubmit = async e => { e.preventDefault(); const f = F.f.files[0]; const er = []; if (!f) er.push('Choose a file.'); else if (f.size > 15e6) er.push('That file is over 15 MB.'); if (!F.date.value.trim()) er.push('Add the year or date.'); if (!F.title.value.trim()) er.push('Add a title.'); if (form.err(er)) return;
      let data = null; try { data = await shrink(f, 1000); } catch (x) { }
      const rec = { id: U.uid('md'), status: 'pending', ts: Date.now(), kind: F.kind.value, date: F.date.value.trim(), title: F.title.value.trim(), desc: '', school: getS(), creator: 'Unknown', rights: F.rights.value, people: 'no', by: 'me', byName: HS.actor().name, data, w: 1000, h: 1000, file: f.name };
      S().media.unshift(rec); HS.audit('media', rec.id, 'submit', null, null, 'Document uploaded: ' + rec.title); HS.notify('reviewer', 'New document to review: ' + rec.title, 'admin.html#media');
      try { HS.persist('media'); } catch (x) { S().media.shift(); form.err(['This browser’s demo storage is full. Reset the demo data and try again.']); return; }
      ui.toast('Uploaded (demo). An editor will review it.', 'ok'); ctx.refresh(); };
  };

  const submissions = (host, rest, ctx) => {
    let f = 'all'; const sel = rest[0];
    const draw = () => {
      const L = myCorr().filter(c => f === 'all' || c.status === f || (f === 'open' && ['submitted', 'review', 'info'].includes(c.status)));
      const drafts = Object.values(S().drafts || {}); const c = sel && myCorr().find(x => x.id === sel);
      host.innerHTML = ctx.head('My submissions', 'Everything you’ve sent, and where it stands.', `<a class="btn btn-red" href="#submit">${I('plus')}New submission</a>`) + `
        <div class="seg" role="group" aria-label="Filter">${[['all', 'All'], ['open', 'In review'], ['info', 'Needs your reply'], ['approved', 'Approved'], ['rejected', 'Rejected']].map(([k, l]) => `<button type="button" aria-pressed="${k === f}" data-f="${k}">${l}</button>`).join('')}</div>
        ${drafts.length ? `<div class="panel" style="margin:14px 0"><h2 class="h3">Drafts</h2><ul class="gap-list">${drafts.map(d => `<li><a href="#submit/draft/${d.id}">${esc(d.what || 'Untitled draft')}</a><span class="small muted">${A.status('draft')} ${A.ago(d.ts)}</span></li>`).join('')}</ul></div>` : ''}
        <div class="app-split"><div id="sub-t"></div><div id="sub-d">${c ? subDetail(c) : '<p class="small muted">Choose a submission to see its history.</p>'}</div></div>`;
      ui.table(U.$('#sub-t', host), [
        { k: 'ts', label: 'Sent', sort: x => x.ts, render: x => `<a href="#submissions/${x.id}">${U.date(new Date(x.ts).toISOString().slice(0, 10), 'short')}</a>`, first: 'desc' },
        { k: 'w', label: 'About', sort: x => x.what || '', render: x => `${esc(A.FIELD[x.field] || x.field)}<br><span class="small muted">${A.target(x)}</span>` },
        { k: 's', label: 'Status', sort: x => x.status, render: x => A.status(x.status) }
      ], L, { sortKey: 'ts', sortDir: 'desc', pageSize: 12, caption: 'My submissions', rowCls: x => x.id === sel ? 'sel' : '', empty: { title: 'No submissions yet', text: 'When you send a score, coach or venue, it appears here with its review status.' } });
      U.$$('[data-f]', host).forEach(b => b.onclick = () => { f = b.dataset.f; draw(); });
      const wd = U.$('#sub-wd', host); if (wd) wd.onclick = async () => { if (!(await ui.confirm('Withdraw this submission?', 'The editor will no longer see it in the queue.', 'Withdraw'))) return; c.status = 'withdrawn'; HS.audit('correction', c.id, 'withdraw', null, null, 'Withdrawn by contributor'); HS.persist('correction'); draw(); };
    };
    const subDetail = c => { const hist = S().audit.filter(e => e.ref === c.id).slice().reverse(); const out = c.decided && c.status === 'approved' && c.applied;
      return `<div class="panel"><p class="kicker">${esc(A.FIELD[c.field] || c.field)}</p><h2 class="h3">${esc(c.what || 'Submission')}</h2><p>${A.status(c.status)}</p>
        <h3 class="vw-h">Your change</h3>${A.compare(c.before || {}, c.after || {})}${c.note ? `<p class="small"><b>Your note:</b> ${esc(c.note)}</p>` : ''}
        <h3 class="vw-h">Sources</h3><ul class="vw-used">${(c.sources || []).map(s => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.t)}</a>` : esc(s.t)} <span class="small muted">${esc(s.kind || '')}</span></li>`).join('') || '<li class="muted">None</li>'}</ul>
        ${c.reply ? `<div class="note ${c.status === 'rejected' ? 'red' : ''}" style="margin-top:12px"><b>Editor:</b> ${esc(c.reply)}${c.status === 'info' ? ` <a href="#feedback/${c.id}">Reply</a>` : ''}</div>` : ''}
        ${out ? `<p class="note green" style="margin-top:12px"><b>Live on the public site.</b> ${esc(c.applied)} ${c.game ? `<a href="${HS.gameHref(HS.game(c.game) || { id: c.game })}" target="_blank" rel="noopener">See the record</a>` : c.after && c.after.school ? `<a href="season.html?id=${c.after.school}&y=${c.after.years ? c.after.years[0] : ''}" target="_blank" rel="noopener">See the season</a>` : ''}</p>` : ''}
        <h3 class="vw-h">History</h3><ol class="tl-list small">${hist.map(e => `<li><b>${esc(e.action)}</b> ${esc(e.note || '')} <span class="muted">${esc(e.actor)}, ${A.ago(e.ts)}</span></li>`).join('') || `<li>Submitted ${A.ago(c.ts)}</li>`}</ol>
        ${['submitted', 'review'].includes(c.status) ? `<button class="btn btn-sm btn-ghost" type="button" id="sub-wd">Withdraw</button>` : ''}</div>`; };
    draw();
  };

  const feedback = (host, rest, ctx) => {
    const L = myCorr().filter(c => c.reply || ['approved', 'rejected', 'info'].includes(c.status)).sort((a, b) => (b.decided || b.ts) - (a.decided || a.ts));
    host.innerHTML = ctx.head('Review feedback', 'What editors said about your submissions. Requests for more information wait for your reply.') + (L.length ? L.map(c => `<article class="panel fb ${c.status === 'info' ? 'fb-info' : ''}" id="fb-${c.id}"><header><span>${A.status(c.status)}</span><a href="#submissions/${c.id}">${esc(c.what || A.FIELD[c.field])}</a><span class="small muted">${c.decidedBy ? esc(c.decidedBy) + ', ' : ''}${A.ago(c.decided || c.ts)}</span></header>
      <p>${c.reply ? esc(c.reply) : c.status === 'approved' ? 'Approved. Thank you.' : 'No message.'}</p>
      ${c.status === 'info' ? `<form class="stack fb-f" data-c="${c.id}" novalidate><label class="fld"><span>Add a source</span><input class="inp" name="t" placeholder="Newspaper, date and page" required></label><label class="fld"><span>Link (optional)</span><input class="inp" name="u" type="url" placeholder="https://"></label><label class="fld"><span>Reply</span><textarea class="inp" name="m" rows="2"></textarea></label><div class="errs" role="alert" hidden></div><button class="btn btn-sm btn-red" type="submit">Send reply</button></form>` : ''}</article>`).join('') : A.empty('No feedback yet', 'Editors’ replies to your submissions will appear here.'));
    U.$$('.fb-f', host).forEach(F => F.onsubmit = e => { e.preventDefault(); const c = S().corrections.find(x => x.id === F.dataset.c); const box = U.$('.errs', F); if (!F.t.value.trim()) { box.hidden = false; box.textContent = 'Add the source the editor asked for.'; return; }
      c.sources = (c.sources || []).concat([{ t: F.t.value.trim(), url: F.u.value.trim() || null, kind: 'Added on request' }]); c.responses = (c.responses || []).concat([{ ts: Date.now(), m: F.m.value.trim() }]); c.status = 'submitted'; c.reply = null;
      HS.audit('correction', c.id, 'respond', null, null, 'Contributor added a source: ' + F.t.value.trim()); HS.notify('reviewer', 'A contributor replied with a source: ' + (c.what || c.id), 'admin.html#corrections/' + c.id); HS.persist('correction'); ui.toast('Reply sent. It’s back in the review queue.', 'ok'); ctx.refresh(); });
    if (rest[0]) { const el = U.$('#fb-' + rest[0], host); if (el) el.scrollIntoView({ block: 'start' }); }
  };

  const notifications = (host, rest, ctx) => {
    const L = S().notifications.filter(forMe);
    host.innerHTML = ctx.head('Notifications', 'Approvals, requests for information and new assignments in your states.', L.some(n => !n.read) ? `<button class="btn btn-sm btn-ghost" type="button" id="nt-all">${I('check')}Mark all read</button>` : '') + (L.length ? `<ul class="nt-list">${L.map(n => `<li class="${n.read ? '' : 'unread'}"><span class="nt-dot" aria-hidden="true"></span><span>${n.link ? `<a href="${esc(n.link)}" data-nt="${n.id}">${esc(n.text)}</a>` : esc(n.text)}<br><span class="small muted">${A.ago(n.ts)}${n.read ? '' : ' · Unread'}</span></span>${n.read ? '' : `<button class="btn btn-xs btn-ghost" type="button" data-rd="${n.id}">Mark read</button>`}</li>`).join('')}</ul>` : A.empty('No notifications', 'You’re all caught up.'));
    const mark = id => { const n = S().notifications.find(x => x.id === id); if (n) n.read = true; };
    U.$$('[data-rd]', host).forEach(b => b.onclick = () => { mark(b.dataset.rd); HS.persist('notif'); ctx.refresh(); });
    U.$$('[data-nt]', host).forEach(a => a.addEventListener('click', () => { mark(a.dataset.nt); HS.persist('notif'); }));
    const all = U.$('#nt-all', host); if (all) all.onclick = () => { L.forEach(n => n.read = true); HS.persist('notif'); ctx.refresh(); };
  };

  const profile = (host, rest, ctx) => {
    const me = HS.actor(); const P = S().profile = S().profile || { name: me.name, bio: '', spec: '', credit: 'full', public: true }; const st = myStats();
    host.innerHTML = ctx.head('Contributor profile', 'How your name appears in change histories and credits.') + `<div class="app-grid2"><form class="sub-form stack" id="pf" novalidate>
      <label class="fld"><span>Display name</span><input class="inp" name="name" value="${esc(P.name)}" required maxlength="60"></label>
      <label class="fld"><span>About you</span><textarea class="inp" name="bio" rows="3" maxlength="400" placeholder="Retired sports editor; I have the Dothan Eagle on microfilm">${esc(P.bio)}</textarea></label>
      <label class="fld"><span>What you know best</span><input class="inp" name="spec" value="${esc(P.spec)}" placeholder="Wiregrass schools, 1950s–70s"></label>
      <fieldset class="fld"><legend class="lg">Credit me as</legend>${[['full', 'My full name'], ['initials', 'My initials'], ['anon', 'A contributor (no name)']].map(([k, l]) => `<label class="chk"><input type="radio" name="credit" value="${k}" ${P.credit === k ? 'checked' : ''}> ${l}</label>`).join('')}</fieldset>
      <label class="chk"><input type="checkbox" name="pub" ${P.public ? 'checked' : ''}> Show my profile on the contributors page</label>
      <div class="errs" role="alert" hidden></div><button class="btn btn-red" type="submit">Save profile</button></form>
      <div class="panel"><h2 class="h3">Your work</h2>${A.kpis([[st.subs, 'submissions'], [st.approved, 'approved'], [U.n(st.pts), 'points (demo)']])}<h3 class="vw-h">Achievements</h3><ul class="gap-list">${BADGES.map(([b, d, ok]) => `<li><span>${ok(st) ? `<b>${esc(b)}</b>` : `<span class="muted">${esc(b)}</span>`}<br><span class="small muted">${esc(d)}</span></span>${ok(st) ? ui.tag('v', 'Earned') : ''}</li>`).join('')}</ul></div></div>`;
    const form = A.form('#pf', host); form.f.onsubmit = e => { e.preventDefault(); const F = form.f; if (form.err(F.name.value.trim() ? [] : ['Add a display name.'])) return; Object.assign(P, { name: F.name.value.trim(), bio: F.bio.value.trim(), spec: F.spec.value.trim(), credit: F.credit.value, public: F.pub.checked }); HS.persist('profile'); ui.toast('Profile saved.', 'ok'); };
  };

  const help = (host, rest, ctx) => {
    const QA = [
      ['What counts as a source?', 'Something an editor can check: a newspaper page (name, date, page), a yearbook, a game program, a school or association history, or a web page from a newspaper or school. Memories are welcome in the note, but a change needs a document.'],
      ['How do I cite a newspaper?', 'Paper name, date, page and, if you have it, a link to the scan. For example: Valdosta Daily Times, Nov. 27, 1971, p. 8.'],
      ['What if I can’t find the score?', 'Leave it unknown. An unknown score is shown with a question mark and is never treated as 0–0.'],
      ['How are forfeits recorded?', 'The result on the field and the forfeit are both kept, with the source for the forfeit. Records count the forfeit result.'],
      ['Two sources disagree. What do I do?', 'Send both. Editors can record a game as disputed and show each account with its source.'],
      ['Can I add photos of current students?', 'Only with the school’s or a parent’s permission. Mark the photo as showing people who may be under 18 and an editor will check.'],
      ['Who sees my email address?', 'Only editors and administrators. Your display name appears in change histories, as you choose on your profile.']
    ];
    host.innerHTML = ctx.head('Help center', 'Source standards, how the review works and what each status means.') + `<div class="app-grid2"><div><h2 class="h3">Questions</h2>${QA.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
      <div><div class="panel"><h2 class="h3">What the statuses mean</h2><dl class="kv">${Object.keys(A.ST).filter(k => k !== 'withdrawn').map(k => `<dt>${A.status(k)}</dt><dd>${esc({ draft: 'Saved for you only. Not sent yet.', submitted: 'Waiting for an editor.', review: 'An editor is checking it.', info: 'The editor needs a source or detail from you.', approved: 'The public record has been updated.', rejected: 'Not accepted. The editor says why.' }[k])}</dd>`).join('')}</dl></div>
      <div class="panel" style="margin-top:16px"><h2 class="h3">Ask an editor</h2><form class="stack" id="hp" novalidate><label class="fld"><span>Question</span><textarea class="inp" name="m" rows="3" required></textarea></label><div class="errs" role="alert" hidden></div><button class="btn btn-sm btn-red" type="submit">Send question</button><p class="small muted">Demonstration: saved in this browser and shown to editors in Notifications.</p></form></div></div></div>`;
    const form = A.form('#hp', host); form.f.onsubmit = e => { e.preventDefault(); if (form.err(form.f.m.value.trim() ? [] : ['Write your question.'])) return; HS.notify('reviewer', `${HS.actor().name} asked: ${form.f.m.value.trim().slice(0, 120)}`, 'portal.html#help'); HS.persist('question'); form.f.reset(); ui.toast('Question sent to editors (demo).', 'ok'); };
  };

  HS.pages.portal = async (main) => {
    HS.state.drafts = HS.state.drafts || {}; HS.state.media = HS.state.media || [];
    HS.app(main, { kind: 'portal', title: 'Historian Portal', need: 'submit', demoNote: 'Submissions, claims and uploads are saved only in this browser. No account, email or external system is involved.',
      notifFor: forMe, gateWho: () => 'signed-in members and contributors', gateRoles: () => ['volunteer', 'researcher', 'member'],
      sections: [
        { id: 'dashboard', label: 'My dashboard', group: 'Overview', render: dashboard },
        { id: 'schools', label: 'My schools', group: 'Overview', render: schools },
        { id: 'states', label: 'My states', group: 'Overview', render: states },
        { id: 'assignments', label: 'Research assignments', group: 'Find work', cap: 'claim', render: assignments, badge: () => myAsg().filter(a => a.status !== 'done' && a.status !== 'submitted').length },
        { id: 'missing-games', label: 'Missing games', group: 'Find work', cap: 'claim', render: missingGames },
        { id: 'missing-coaches', label: 'Missing coaches', group: 'Find work', cap: 'claim', render: missingCoaches },
        { id: 'missing-venues', label: 'Missing venues', group: 'Find work', cap: 'claim', render: missingVenues },
        { id: 'submit', label: 'Submit historical information', group: 'Contribute', render: submit },
        { id: 'uploads', label: 'Upload documents', group: 'Contribute', cap: 'upload', render: uploads },
        { id: 'submissions', label: 'My submissions', group: 'Contribute', render: submissions },
        { id: 'feedback', label: 'Review feedback', group: 'Contribute', render: feedback, badge: () => myCorr().filter(c => c.status === 'info').length },
        { id: 'notifications', label: 'Notifications', group: 'Account', render: notifications, badge: () => S().notifications.filter(n => !n.read && forMe(n)).length },
        { id: 'profile', label: 'Contributor profile', group: 'Account', render: profile },
        { id: 'help', label: 'Help center', group: 'Account', render: help, open: true }
      ] });
  };
})();

;
/* js/boot.js */
/* HSFHA concept: page boot. Loads the archive, draws the shell, then the page module named by <body data-page>. */
(function () {
  const HS = window.HS, U = HS.u, ui = HS.ui;
  const NAVK = { states: 'states', state: 'states', schools: 'schools', school: 'schools', season: 'schools', venues: 'schools', 'my-history': 'schools', scoreboard: 'seasons', research: 'seasons', search: 'seasons', coaches: 'coaches', coach: 'coaches', records: 'records', championships: 'champs', bracket: 'champs', rivalry: 'rivals', 'media-guide': 'rivals', game: 'seasons', about: 'history', stories: 'history', story: 'history', media: 'history', embed: 'history', contribute: 'contribute', login: 'contribute' };
  async function start() {
    const page = document.body.dataset.page; const main = U.$('#main');
    main.innerHTML = ui.loading();
    try { await HS.load(); }
    catch (e) { console.error(e); main.innerHTML = ui.error(e); U.$('#retry').onclick = () => location.reload(); return; }
    const bare = document.body.dataset.bare === '1';
    if (!bare) { ui.header(NAVK[page]); ui.footer(); }
    if (page !== 'widget') ui.dock();
    const fn = HS.pages && HS.pages[page];
    if (!fn) { main.innerHTML = `<div class="wrap sec"><div class="empty"><h3>Page not found</h3><p>This part of the concept doesn’t exist. Try the <a href="index.html">home page</a>.</p></div></div>`; return; }
    try { await fn(main, U.qp()); }
    catch (e) { console.error(e); main.innerHTML = `<div class="wrap sec"><div class="errbox" role="alert"><h3>This page couldn’t be drawn</h3><p>${U.esc(e.message)}. Reload the page, or reset the demo data from the Concept demo button.</p><button class="btn btn-red" id="retry" type="button">Reload</button></div></div>`; U.$('#retry').onclick = () => location.reload(); }
    HS.on(why => { if (why === 'ticker' || why === 'role' || why === 'sync' || why === 'reset') { if (!bare) ui.header(NAVK[page]); if (page !== 'widget') ui.dock(); } });
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
  }
  HS.pages = HS.pages || {};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
