(function () {
var E = window.EHS, V = window.EHS_V, _ = V._, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var main = $('#main'), page = main.dataset.page, arg = main.dataset.arg, S, Q = {}, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
var qs = new URLSearchParams(location.search);
E.root = document.documentElement.dataset.root || ''; E.preview = qs.get('preview') === '1';
var framed = window.top !== window.self;

/* ---------- render ---------- */
function body() {
  if (page === 'home') return V.home(S);
  if (page === 'projects') { Q = { cat: qs.get('type') || '', city: qs.get('location') || '', q: qs.get('q') || '', sort: qs.get('show') || '' }; return V.projects(S, Q); }
  if (page === 'project') return V.project(S, arg || qs.get('job') || '');
  if (page === 'service') return V.service(S, arg);
  if (page === 'consult') return V.consult(S, { project: qs.get('project') || '', service: qs.get('service') || '', city: qs.get('city') || '' });
  return V[page](S);
}
function shell() {
  var c = S.C.company;
  $('#ft').innerHTML = V.footer(S);
  $$('[data-tel]').forEach(function (a) { a.href = _.tel(c.phone); if (a.dataset.tel === 'n') a.textContent = c.phone; });
  if (c.logo) $$('.hd-logo').forEach(function (a) { a.innerHTML = _.img(c.logo, { alt: c.name, eager: 1 }); });
  mineUI();
  if (E.preview) $$('.hd a[href],.mn a[href]').forEach(function (a) { if (!/^tel|preview=1/.test(a.getAttribute('href'))) a.search = (a.search ? a.search + '&' : '?') + 'preview=1'; });
}
/* a signed-in homeowner gets a way back to the portal, and can save any project to My Next Project */
function mineUI() {
  var w = E.preview ? '' : E.who(); if (!w) return;
  $$('[data-cl]').forEach(function (a) { a.href = E.root + 'client.html'; a.textContent = 'My Projects'; });
  $$('[data-keep]').forEach(function (b) {
    var on = function () { return E.mine(w).items.some(function (i) { return i.pid === b.dataset.keep && !i.photo; }); }, show = function () { var o = on(); b.setAttribute('aria-pressed', o); b.textContent = o ? 'Saved to My Next Project' : 'Save to My Next Project'; };
    b.hidden = false; show();
    b.onclick = function () {
      var m = E.mine(w), had = on(), p = S.all.filter(function (x) { return x.id === b.dataset.keep; })[0];
      if (had) m.items = m.items.filter(function (i) { return i.pid !== p.id || i.photo; }); else m.items.unshift({ id: E.uid('i'), name: p.title, pid: p.id, photo: '', col: '', note: '', at: Date.now() });
      E.saveMine(w, m); show(); toast(had ? 'Removed from My Next Project' : 'Saved to My Next Project');
    };
  });
}
function draw() {
  S = E.site(); main.innerHTML = body(); shell(); E.hydrate(); start();
  if (page === 'project') { var p = S.all.filter(function (x) { return x.slug === (arg || qs.get('job')); })[0]; document.title = (p ? p.title : 'Project not found') + ' | Elite Home Solutions'; }
}
var needs = E.changed() || E.preview || (page === 'project' && !arg) || (page === 'projects' && /type=|location=|q=|show=/.test(location.search)) || (page === 'consult' && /project=|service=|city=/.test(location.search));
if (needs) draw(); else { S = E.site(); if (page === 'projects') Q = { cat: '', city: '', q: '', sort: '' }; E.hydrate(); start(); }
if (E.preview && !framed) { var pb = $('#pvbar'); pb.hidden = false; }
window.addEventListener('storage', function (e) {
  if (e.key && e.key.indexOf('ehs-demo-site') !== 0) return;
  if (page === 'consult' || page === 'contact') { if ($('form[data-dirty]')) return; }
  var y = scrollY; E.load(); draw(); scrollTo(0, y);
});

/* ---------- hero: the drawing goes first, then the finished job ---------- */
function start() {
  var h = $('[data-hero]'); if (h) hero(h);
  document.documentElement.classList.add('js');
}
function hero(h) {
  var sl = $$('.hs', h), now = 0, svg = $('.trace', h), gg = $('g', svg), path = $('path', svg), links = $$('.hero-now a', h), t;
  function fit() {
    var s = sl[now], r = s.getBoundingClientRect(), w = +s.dataset.w, ht = +s.dataset.h, k = Math.max(r.width / w, r.height / ht), ox = (r.width - w * k) * s.dataset.x / 100, oy = (r.height - ht * k) * s.dataset.y / 100;
    var box = s.parentNode.getBoundingClientRect(); svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    gg.setAttribute('transform', 'translate(' + (ox + r.left - box.left) + ' ' + (oy + r.top - box.top) + ') scale(' + k * w / 1000 + ')');
  }
  function show(i, first) {
    sl[now].classList.remove('on', 'plan'); now = (i + sl.length) % sl.length; var s = sl[now], tr = s.dataset.trace;
    links.forEach(function (a, j) { a.hidden = j !== now; }); $('.hero-n b', h).textContent = now + 1;
    svg.classList.remove('go'); path.setAttribute('d', tr || ''); fit(); clearTimeout(t);
    if (tr && !calm && !(first && (framed || scrollY > 200))) { s.classList.add('on', 'plan'); void svg.getBoundingClientRect(); svg.classList.add('go'); t = setTimeout(function () { s.classList.remove('plan'); }, 1150); }
    else s.classList.add('on');
  }
  h._show = function (d) { show(now + d); };
  new ResizeObserver(fit).observe(h);
  var im = $('img', sl[0]), go = function () { show(0, 1); };
  im.complete ? go() : im.addEventListener('load', go, { once: true });
  var x0 = null, pc = $('.hero-pics', h);
  h.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  h.addEventListener('touchend', function (e) { if (x0 == null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) show(now + (d < 0 ? 1 : -1)); x0 = null; }, { passive: true });
}

/* ---------- project library ---------- */
function lib(ch) {
  Object.assign(Q, ch); var root = $('[data-lib]'), g = $('[data-grid]', root);
  var u = new URLSearchParams(); if (E.preview) u.set('preview', '1'); if (Q.cat) u.set('type', Q.cat); if (Q.city) u.set('location', Q.city); if (Q.q) u.set('q', Q.q); if (Q.sort) u.set('show', Q.sort);
  history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
  $$('[data-cat]', root).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === Q.cat); });
  $$('[data-sort]', root).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sort === Q.sort); });
  if (ch.q == null || ch.all) $('[data-q]', root).value = Q.q; var cs = $('[data-city-f]', root); if (cs) cs.value = Q.city;
  $('.lib-bar [data-clear]', root).hidden = !(Q.cat || Q.q || Q.city || Q.sort); $('[data-n]', root).textContent = V.count(S, Q);
  var put = function () { g.innerHTML = V.grid(S, Q); E.hydrate(g); };
  if (document.startViewTransition && !calm && ch.q == null) { var vt = document.startViewTransition(put); vt.ready.catch(function () {}); vt.finished.catch(function () {}); } else put();
}

/* ---------- lightbox ---------- */
var lb = $('#lb'), LB = { list: [], i: 0, z: 1, x: 0, y: 0 };
function lbOpen(id) {
  var p = S.all.filter(function (x) { return x.slug === (arg || qs.get('job')); })[0]; if (!p) return;
  var ord = { after: 0, during: 1, before: 2 }; LB.list = p.photos.filter(function (x) { return E.photo(x.id); }).map(function (x, i) { return [ord[x.stage] == null ? 3 : ord[x.stage], i, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  LB.i = Math.max(0, LB.list.map(function (x) { return x.id; }).indexOf(id)); LB.t = p.title; lb.showModal(); lbDraw();
}
function lbDraw() {
  var x = LB.list[LB.i], one = LB.list.length < 2; zoom(1);
  $('.lb-pic', lb).innerHTML = _.img(x.id, { sizes: '100vw', eager: 1 }); E.hydrate(lb);
  var st = { during: 'During construction', before: 'Before' }[x.stage];
  $('.lb-cap', lb).textContent = [st, x.cap].filter(Boolean).join(': ') || LB.t; $('.lb-n', lb).textContent = (LB.i + 1) + ' of ' + LB.list.length;
  $$('[data-lbgo]', lb).forEach(function (b) { b.hidden = one; });
}
function lbGo(d) { if (LB.list.length < 2) return; LB.i = (LB.i + d + LB.list.length) % LB.list.length; lbDraw(); }
function zoom(z, x, y) {
  LB.z = Math.max(1, Math.min(4, z)); var pic = $('.lb-pic', lb), mx = pic.clientWidth * (LB.z - 1) / 2, my = pic.clientHeight * (LB.z - 1) / 2;
  LB.x = LB.z === 1 ? 0 : Math.max(-mx, Math.min(mx, x == null ? LB.x : x)); LB.y = LB.z === 1 ? 0 : Math.max(-my, Math.min(my, y == null ? LB.y : y));
  pic.style.transform = 'translate(' + LB.x + 'px,' + LB.y + 'px) scale(' + LB.z + ')'; pic.classList.toggle('zoomed', LB.z > 1);
  var b = $('[data-zoom]', lb); b.textContent = LB.z > 1 ? 'Zoom out' : 'Zoom in'; b.setAttribute('aria-pressed', LB.z > 1);
}
(function () {
  var st = $('.lb-stage', lb), P = {}, s0, moved, tap = 0;
  st.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; P[e.pointerId] = [e.clientX, e.clientY]; try { st.setPointerCapture(e.pointerId); } catch (x) {} var k = Object.keys(P); moved = false; s0 = { x: e.clientX, y: e.clientY, ox: LB.x, oy: LB.y, z: LB.z, d: k.length > 1 ? dist() : 0 }; });
  function dist() { var k = Object.keys(P); return Math.hypot(P[k[0]][0] - P[k[1]][0], P[k[0]][1] - P[k[1]][1]); }
  st.addEventListener('pointermove', function (e) {
    if (!P[e.pointerId] || !s0) return; P[e.pointerId] = [e.clientX, e.clientY]; var n = Object.keys(P).length;
    if (n > 1) { if (s0.d) { moved = true; s0.pinch = 1; zoom(s0.z * dist() / s0.d); } return; }
    var dx = e.clientX - s0.x, dy = e.clientY - s0.y; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (LB.z > 1 && !s0.pinch) zoom(LB.z, s0.ox + dx, s0.oy + dy);
  });
  function up(e) {
    if (!P[e.pointerId]) return; delete P[e.pointerId]; if (Object.keys(P).length || !s0) return; var dx = e.clientX - s0.x, dy = e.clientY - s0.y;
    if (e.type === 'pointerup' && !s0.pinch) {
      if (LB.z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbGo(dx < 0 ? 1 : -1);
      else if (!moved) { var t = Date.now(); if (e.pointerType === 'mouse' || t - tap < 320) { zoom(LB.z > 1 ? 1 : 2.2); tap = 0; } else tap = t; }
    }
    s0 = null;
  }
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') lbGo(1); else if (e.key === 'ArrowLeft') lbGo(-1); else if (e.key === '+' || e.key === '=') zoom(LB.z + .6); else if (e.key === '-') zoom(LB.z - .6); });
})();

/* ---------- clicks ---------- */
var toastT; function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 3200); }
function copy(u) { return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u) : Promise.reject(); }
document.addEventListener('click', function (e) {
  var t = e.target.closest('button,a,.pt'); if (!t) return; var d = t.dataset;
  if (d.menu != null) { $('#mn').showModal(); $('[data-menu]').setAttribute('aria-expanded', 'true'); }
  else if (d.close != null) t.closest('dialog').close();
  else if (d.hs) t.closest('[data-hero]')._show(+d.hs);
  else if (d.cat != null) { lib({ cat: d.cat }); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); }
  else if (d.sort != null) lib({ sort: d.sort });
  else if (d.clear != null) lib({ cat: '', city: '', q: '', sort: '', all: 1 });
  else if (d.lb) lbOpen(d.lb);
  else if (d.lbgo) lbGo(+d.lbgo);
  else if (d.zoom != null) zoom(LB.z > 1 ? 1 : 2.2);
  else if (d.city) pick(d.city);
  else if (d.unref != null) { t.closest('.ref').remove(); toast('Project removed from this request'); }
  else if (d.share != null) {
    var u = location.href.replace(/[?&]preview=1/, '').split('#')[0], ti = $('h1').textContent;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: ti, url: u }).catch(function () {});
    else copy(u).then(function () { toast('Project link copied'); }, function () { prompt('Copy this link', u); });
  } else if (t.closest('.rev-n') && t.getAttribute('aria-controls')) {
    $$('.rev-n button').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); $$('.rev-q blockquote').forEach(function (q) { q.hidden = q.id !== t.getAttribute('aria-controls'); });
  } else if (d.rmi != null) { insp.splice(+d.rmi, 1); inspDraw(); }
  else if (d.pvx != null) { qs.delete('preview'); location.search = qs.toString(); }
});
function pick(c) {
  var b = $$('.area [data-city]').filter(function (x) { return x.dataset.city === c; }); $$('.area [data-city]').forEach(function (x) { var on = x.dataset.city === c; x.classList.toggle('on', on); if (x.dataset.full) x.setAttribute('aria-pressed', on); });
  var full = b.filter(function (x) { return x.dataset.full; })[0].dataset.full, a = $('[data-areago]'); a.href = _.U('consultation.html?city=' + encodeURIComponent(full)); a.textContent = 'Request a Consultation in ' + c;
}
$('#mn').addEventListener('close', function () { $('[data-menu]').setAttribute('aria-expanded', 'false'); });
$$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.closest('.cmp')) t.closest('.cmp').style.setProperty('--p', t.value + '%');
  else if (t.dataset.q != null) lib({ q: t.value });
  var f = t.closest('form'); if (f) { f.dataset.dirty = 1; if (t.id && t.getAttribute('aria-invalid')) check(t); }
});
document.addEventListener('change', function (e) { var t = e.target; if (t.dataset.cityF != null) lib({ city: t.value }); else if (t.dataset.insp != null) addInsp(t); else if (t.name === 'services') err('services', ''); });

/* ---------- forms ---------- */
var insp = [];
function err(id, m) { var p = document.getElementById(id + '-e'); if (!p) return; p.textContent = m; p.hidden = !m; var i = document.getElementById(id); if (i) m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); }
var NEED = { name: 'Add your name so we know who to ask for.', phone: 'Add a 10-digit phone number.', email: 'Add an email address, like name@example.com.', desc: 'Tell us a little about what you want done.', place: 'Add the city or ZIP code for the project.', msg: 'Write a short message.' };
function check(i) {
  var v = i.value.trim(), ok = i.required ? !!v : true;
  if (ok && i.id === 'phone') { var dg = v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); ok = dg.length === 10; }
  if (ok && i.id === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  err(i.id, ok ? '' : NEED[i.id] || 'Fill this in.'); return ok;
}
function inspDraw() { $('[data-insplist]').innerHTML = insp.map(function (x, i) { return '<li><img src="' + x.url + '" alt="Inspiration photo ' + (i + 1) + '"><button type="button" data-rmi="' + i + '" aria-label="Remove photo ' + (i + 1) + '">Remove</button></li>'; }).join(''); }
function addInsp(t) {
  var fs = [].slice.call(t.files), room = 6 - insp.length, bad = 0; t.value = ''; err('insp', fs.length > room ? 'You can send up to 6 photos. The first ' + room + ' were added.' : '');
  fs.slice(0, room).reduce(function (c, f) { return c.then(function () { return E.shrink(f, 1400, .8).then(function (r) { r.url = URL.createObjectURL(new Blob([r.buf], { type: r.type })); insp.push(r); inspDraw(); }, function () { bad++; }); }); }, Promise.resolve()).then(function () { if (bad) err('insp', bad + (bad === 1 ? ' file' : ' files') + ' could not be read as a photo. Try a JPG or PNG.'); });
}
document.addEventListener('submit', function (e) {
  var f = e.target; if (!f.dataset.form) return; e.preventDefault();
  var bad = $$('input[id],textarea[id]', f).filter(function (i) { return !check(i); }), v = function (n) { var x = f.elements[n]; return x ? String(x.value || '').trim() : ''; }, c = f.dataset.form === 'consult';
  var sv = $$('[name=services]:checked', f).map(function (x) { return x.value; }); if (c) { err('services', sv.length ? '' : 'Choose at least one, or pick Something else.'); if (!sv.length) bad.unshift($('[name=services]', f)); }
  if (bad.length) { bad[0].focus(); return; }
  if (v('website')) return done();
  var b = $('[type=submit]', f), old = b.textContent; b.disabled = true; b.textContent = 'Sending...';
  var ref = $('.ref', f), row = { id: E.uid(c ? 'c' : 'm'), at: new Date().toISOString(), name: v('name'), phone: v('phone'), email: v('email'), contact: v('contact') };
  var ph = Promise.resolve();
  if (c) { Object.assign(row, { place: v('place'), services: sv, desc: v('desc'), when: v('when'), budget: v('budget'), project: ref ? ref.dataset.ref : '', photos: [], status: 'new' }); insp.forEach(function (x, i) { var k = 'in-' + row.id + '-' + i; ph = ph.then(function () { return E.blobs.put(k, x.buf, x.type); }).then(function () { row.photos.push(k); }); }); }
  else Object.assign(row, { city: v('city'), msg: v('msg'), read: false, archived: false });
  ph.then(function () { var box = E.inbox(); box[c ? 'consults' : 'messages'].unshift(row); if (!E.saveInbox(box)) throw new Error('full'); }).then(function () { setTimeout(done, 450); }, function () { b.disabled = false; b.textContent = old; toast('That did not save. This browser may be blocking storage. Please try again.'); });
  function done() {
    insp = []; var first = v('name').split(' ')[0], d = document.createElement('div'); d.className = 'okay'; d.tabIndex = -1;
    d.innerHTML = '<svg viewBox="0 0 120 70" fill="none" aria-hidden="true"><path pathLength="1" d="M4 62L60 8L116 62M24 62H96M44 44L56 56L78 34"/></svg><h2>' + (c ? 'We have your request' : 'Message sent') + '</h2><p>' + (c ? 'Thank you' + (first ? ', ' + _.esc(first) : '') + '. We will read through it and contact you by ' + _.esc(v('contact').toLowerCase()) + ' to arrange a time. Nothing is on the calendar until we have talked.' : 'Thank you' + (first ? ', ' + _.esc(first) : '') + '. We will get back to you by ' + _.esc(v('contact').toLowerCase()) + '.') + '</p><p class="acts"><a class="btn dark" href="' + _.U('projects.html') + '">See More of Our Work</a></p><p class="demo-n">Demo: nothing was emailed. Open the <a href="' + E.root + 'admin.html#' + (c ? 'requests' : 'messages') + '">owner dashboard</a> to see it arrive.</p>';
    f.replaceWith(d); d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }
});

/* header goes solid once the hero scrolls away */
var hd = $('.hd'); if (hd && page === 'home') { var on = function () { hd.classList.toggle('solid', scrollY > 40); }; on(); addEventListener('scroll', on, { passive: true }); }
})();
