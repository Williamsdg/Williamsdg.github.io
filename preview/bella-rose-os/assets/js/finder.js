/* Bella Rose concept — Find Your Perfect Dress
 * Matching uses the shop's own data: size = an AVAILABLE variant in that size
 * (re-checked live against bellaroseboutique.com when the page loads),
 * occasion/length/colour = their tags and colour names, budget = current price. */
(function () {
  'use strict';
  var BR = window.BR, C = BR.C, esc = BR.esc, qs = BR.qs, qsa = BR.qsa;
  var S = window.BR_SNAPSHOT;

  var st = { size: null, occasion: null, length: null, color: [], budget: null };
  var dresses = BR.dresses();
  var PAGE = 24, shown = PAGE, sort = 'best';
  var SIZES = ['XS', 'S', 'M', 'L'];

  var Q = [
    { key: 'size', title: 'Your size', hint: 'Only dresses with your size in stock.' },
    { key: 'occasion', title: 'The occasion', hint: 'Where are you wearing it?' },
    { key: 'length', title: 'Length', hint: 'Mini, midi or maxi.' },
    { key: 'color', title: 'Colour', hint: 'Pick as many as you like.' },
    { key: 'budget', title: 'Budget', hint: 'Current prices, sale prices included.' }
  ];
  function options(key) {
    if (key === 'size') return SIZES.map(function (s) { return { v: s, label: s }; });
    if (key === 'occasion') return C.OCCASIONS.map(function (o) { return { v: o.key, label: o.label, note: o.note }; });
    if (key === 'length') return C.LENGTHS.map(function (o) { return { v: o.key, label: o.label, note: o.note }; });
    if (key === 'color') return C.FAMILIES.map(function (f) { return { v: f.key, label: f.label, sw: f.sw }; });
    if (key === 'budget') return C.BUDGETS.map(function (b) { return { v: b.key, label: b.label }; });
  }
  function matches(r, s, skip) {
    if (!r.av) return false;
    if (skip !== 'size' && s.size && !C.sizeAvailable(r, s.size)) return false;
    if (skip !== 'occasion' && s.occasion && r.occ.indexOf(s.occasion) < 0) return false;
    if (skip !== 'length' && s.length && r.len.indexOf(s.length) < 0) return false;
    if (skip !== 'color' && s.color.length && !s.color.some(function (c) { return r.fam.indexOf(c) >= 0; })) return false;
    if (skip !== 'budget' && s.budget && C.budgetOf(r.p) !== s.budget) return false;
    return true;
  }
  function countFor(key, v) {
    var s2 = Object.assign({}, st, { color: st.color.slice() });
    if (key === 'color') s2.color = [v]; else s2[key] = v;
    return BR.dedupe(dresses.filter(function (r) { return matches(r, s2); })).length;
  }
  function isOn(key, v) { return key === 'color' ? st.color.indexOf(v) >= 0 : st[key] === v; }
  function results() {
    var best = S.best.dresses || [];
    var rank = function (r) { var i = best.indexOf(r.h); return i < 0 ? 999 : i; };
    var list = BR.dedupe(dresses.filter(function (r) { return matches(r, st); }), st.size);
    list.sort(function (a, b) {
      if (sort === 'low') return a.p - b.p;
      if (sort === 'high') return b.p - a.p;
      if (sort === 'new') return b.pub - a.pub;
      return rank(a) - rank(b) || b.pub - a.pub;
    });
    return list;
  }

  /* ---------- chips ---------- */
  function chip(key, o) {
    var n = countFor(key, o.v), on = isOn(key, o.v);
    var zero = n === 0 && !on;
    var dot = o.sw ? '<span class="dot" style="background:' + (o.sw === 'print' ? 'repeating-linear-gradient(45deg,#d79aae 0 3px,#fff 3px 6px)' : o.sw) + '"></span>' : '';
    if (key === 'occasion' || key === 'length') {
      return '<button type="button" class="chip occ' + (zero ? ' zero' : '') + '" role="' + (key === 'color' ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-q="' + key + '" data-v="' + o.v + '"' + (zero ? ' aria-disabled="true"' : '') + '><span>' + esc(o.label) + ' <span class="n">' + n + '</span></span><small>' + esc(o.note) + '</small></button>';
    }
    return '<button type="button" class="chip' + (key === 'size' ? ' big' : '') + (zero ? ' zero' : '') + '" role="' + (key === 'color' ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-q="' + key + '" data-v="' + o.v + '"' + (zero ? ' aria-disabled="true"' : '') + ' aria-label="' + esc(o.label) + ', ' + n + ' dresses">' + dot + esc(o.label) + ' <span class="n">' + n + '</span></button>';
  }
  function renderPanel() {
    qs('#fyPanel').innerHTML = Q.map(function (q, i) {
      var active = q.key === 'color' ? st.color.length : st[q.key];
      return '<div class="q"><div class="q-h"><h2><span class="num">' + (i + 1) + '</span>' + q.title + '</h2>' + (active ? '<button type="button" data-clear="' + q.key + '">Clear</button>' : '') + '</div>' +
        '<div class="chips" role="' + (q.key === 'color' ? 'group' : 'radiogroup') + '" aria-label="' + q.title + '">' + options(q.key).map(function (o) { return chip(q.key, o); }).join('') + '</div></div>';
    }).join('') + (anyActive() ? '<button class="btn ghost wide" data-clear="all" style="margin-top:8px">Start over</button>' : '');
  }
  function anyActive() { return st.size || st.occasion || st.length || st.color.length || st.budget; }
  function labelOf(key, v) { var o = options(key).filter(function (x) { return x.v === v; })[0]; return o ? o.label : v; }
  function renderMobBar() {
    var bits = [];
    if (st.size) bits.push(['size', st.size, 'Size ' + st.size]);
    if (st.occasion) bits.push(['occasion', st.occasion, labelOf('occasion', st.occasion)]);
    if (st.length) bits.push(['length', st.length, labelOf('length', st.length)]);
    st.color.forEach(function (c) { bits.push(['color', c, labelOf('color', c)]); });
    if (st.budget) bits.push(['budget', st.budget, labelOf('budget', st.budget)]);
    qs('#fyMobBar').innerHTML = '<button class="btn" id="fyEdit">' + (bits.length ? 'Edit answers' : 'Answer the questions') + '</button>' +
      bits.map(function (b) { return '<button type="button" class="chip" aria-checked="true" data-q="' + b[0] + '" data-v="' + b[1] + '" aria-label="Remove ' + esc(b[2]) + '">' + esc(b[2]) + ' ×</button>'; }).join('');
  }

  /* ---------- results ---------- */
  function flipRender(html) {
    var grid = qs('#fyGrid');
    var before = {};
    if (!BR.reduced) qsa('.card', grid).slice(0, 36).forEach(function (c) { before[c.getAttribute('data-h')] = c.getBoundingClientRect(); });
    grid.innerHTML = html;
    if (BR.reduced) return;
    qsa('.card', grid).slice(0, 36).forEach(function (c, i) {
      var b = before[c.getAttribute('data-h')];
      if (b) {
        var a = c.getBoundingClientRect();
        var dx = b.left - a.left, dy = b.top - a.top;
        if (dx || dy) {
          c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; c.style.transition = 'none';
          requestAnimationFrame(function () { c.style.transition = 'transform .6s cubic-bezier(.2,.75,.15,1)'; c.style.transform = ''; });
        }
      } else {
        c.style.opacity = '0'; c.style.transform = 'translateY(14px)';
        requestAnimationFrame(function () { setTimeout(function () { c.style.transition = 'opacity .5s, transform .6s cubic-bezier(.2,.75,.15,1)'; c.style.opacity = ''; c.style.transform = ''; }, Math.min(i, 12) * 30); });
      }
    });
  }
  function render() {
    var list = results();
    var total = BR.dedupe(dresses.filter(function (r) { return r.av; })).length;
    qs('#fyStart').hidden = !!anyActive();
    qs('#fyCount').innerHTML = list.length + ' dress' + (list.length === 1 ? '' : 'es') + '<small>' + (anyActive() ? 'match your answers, of ' + total + ' in stock' : 'in stock right now') + '</small>';
    flipRender(list.slice(0, shown).map(function (r) {
      return BR.card(r, {
        want: st.size, sizes: '(max-width: 1200px) 46vw, 30vw',
        extra: function (x) {
          return (st.size ? '<span class="fit">Your size (' + st.size + ') is in stock</span>' : '') +
            '<button type="button" class="style-btn" data-qv="' + esc(x.h) + '" data-outfit>Style it with accessories</button>';
        }
      });
    }).join(''));
    qs('#fyMore').hidden = list.length <= shown;
    qs('#fyMore').textContent = 'Show ' + Math.min(PAGE, list.length - shown) + ' more';
    renderEmpty(list.length);
    renderPanel(); renderMobBar(); syncURL();
  }
  function renderEmpty(n) {
    var box = qs('#fyEmpty');
    if (n) { box.innerHTML = ''; return; }
    var tries = [];
    ['budget', 'length', 'color', 'occasion', 'size'].forEach(function (k) {
      if (k === 'color' ? !st.color.length : !st[k]) return;
      var s2 = Object.assign({}, st, { color: st.color.slice() }); if (k === 'color') s2.color = []; else s2[k] = null;
      var c = BR.dedupe(dresses.filter(function (r) { return matches(r, s2); })).length;
      if (c) tries.push('<button type="button" class="chip" data-drop="' + k + '">Any ' + Q.filter(function (q) { return q.key === k; })[0].title.toLowerCase().replace('your ', '') + ' <span class="n">' + c + '</span></button>');
    });
    box.innerHTML = '<div class="fy-empty"><h3>Nothing in stock matches all five</h3><p class="muted">Loosen one answer and these open up:</p><div class="chips">' + tries.join('') + '</div><p class="muted small" style="margin-top:22px">Or call the shop at <a class="link" href="tel:+12283345118">228-334-5118</a> and we’ll check the racks for you.</p></div>';
  }
  function syncURL() {
    var p = new URLSearchParams();
    if (st.size) p.set('size', st.size);
    if (st.occasion) p.set('occasion', st.occasion);
    if (st.length) p.set('length', st.length);
    if (st.color.length) p.set('color', st.color.join(','));
    if (st.budget) p.set('budget', st.budget);
    var s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }
  function set(key, v) {
    if (key === 'color') { var i = st.color.indexOf(v); if (i >= 0) st.color.splice(i, 1); else st.color.push(v); }
    else st[key] = st[key] === v ? null : v;
    shown = PAGE;
  }

  /* ---------- mobile stepper ---------- */
  var step = 0;
  function renderStep() {
    var q = Q[step];
    qs('#sCount').textContent = 'Question ' + (step + 1) + ' of 5';
    qsa('#sProg i').forEach(function (b, i) { b.classList.toggle('on', i <= step); });
    qs('#sBody').innerHTML = '<div class="s-step"><h2>' + q.title + '</h2><p>' + q.hint + '</p><div class="chips" role="' + (q.key === 'color' ? 'group' : 'radiogroup') + '" aria-label="' + q.title + '">' + options(q.key).map(function (o) { return chip(q.key, o); }).join('') + '</div></div>';
    var n = results().length;
    qs('#sLive').textContent = n + ' dress' + (n === 1 ? '' : 'es') + ' match so far';
    qs('#sBack').disabled = step === 0;
    var answered = q.key === 'color' ? st.color.length : st[q.key];
    qs('#sNext').textContent = step === 4 ? 'Show ' + n + ' dress' + (n === 1 ? '' : 'es') : (answered ? 'Next' : 'Skip');
  }
  function openStepper(at) {
    step = at || 0; renderStep();
    BR.openLayer(qs('#stepper'), { scrim: false, focus: '.chip' });
  }

  /* ---------- wire up ---------- */
  function readParams() {
    var p = new URLSearchParams(location.search);
    var sz = (p.get('size') || '').toUpperCase(); if (SIZES.indexOf(sz) >= 0) st.size = sz;
    var oc = p.get('occasion'); if (C.OCCASIONS.some(function (o) { return o.key === oc; })) st.occasion = oc;
    var ln = p.get('length'); if (C.LENGTHS.some(function (o) { return o.key === ln; })) st.length = ln;
    (p.get('color') || '').split(',').forEach(function (c) { if (C.FAMILIES.some(function (f) { return f.key === c; })) st.color.push(c); });
    var bd = p.get('budget'); if (C.BUDGETS.some(function (b) { return b.key === bd; })) st.budget = bd;
    return p.get('start') === '1';
  }
  document.addEventListener('DOMContentLoaded', function () {
    var autostart = readParams();
    render();
    document.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-q][data-v]'))) {
        if (t.getAttribute('aria-disabled') === 'true') return;
        set(t.getAttribute('data-q'), t.getAttribute('data-v'));
        if (t.closest('#stepper')) {
          var q = Q[step];
          renderStep(); render();
          if (q.key !== 'color' && st[q.key] && step < 4) setTimeout(function () { step++; renderStep(); }, 260);
        } else render();
        return;
      }
      if ((t = e.target.closest('[data-clear]'))) {
        var k = t.getAttribute('data-clear');
        if (k === 'all') st = { size: null, occasion: null, length: null, color: [], budget: null };
        else if (k === 'color') st.color = []; else st[k] = null;
        shown = PAGE; render(); return;
      }
      if ((t = e.target.closest('[data-drop]'))) { var d = t.getAttribute('data-drop'); if (d === 'color') st.color = []; else st[d] = null; render(); return; }
      if (e.target.closest('#fyEdit') || e.target.closest('#fyStart')) { openStepper(0); return; }
      if (e.target.closest('[data-close-stepper]')) { BR.closeLayer(qs('#stepper')); return; }
    });
    qs('#sBack').addEventListener('click', function () { if (step > 0) { step--; renderStep(); } });
    qs('#sNext').addEventListener('click', function () {
      if (step < 4) { step++; renderStep(); }
      else { BR.closeLayer(qs('#stepper')); var top = qs('.fy-results'); if (top) top.scrollIntoView({ behavior: BR.reduced ? 'auto' : 'smooth' }); }
    });
    qs('#fyMore').addEventListener('click', function () { shown += PAGE; render(); });
    qs('#fySort').addEventListener('change', function (e) { sort = e.target.value; render(); });
    if (autostart && matchMedia('(max-width: 900px)').matches) openStepper(0);

    // live stock check against their store
    var live = qs('#fyLive');
    BR.live.collection('dresses').then(function (res) {
      dresses = res.list;
      live.classList.add('ok');
      live.lastChild.textContent = 'Stock checked live with the shop at ' + BR.timeLabel(res.at) + '. ' + BR.dedupe(dresses.filter(function (r) { return r.av; })).length + ' dresses in stock.';
      render(); if (qs('#stepper').classList.contains('open')) renderStep();
    }).catch(function () {
      live.lastChild.textContent = 'Showing stock as of ' + BR.dateLabel(BR.snapshotAt) + '. The live check didn’t answer.';
    });
  });
})();
