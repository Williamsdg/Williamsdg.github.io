/* Ward's Website Manager: the live visual editor.
   Left: simple controls. Right: the real website. Click any words or photo to change it.
   Only content changes: the layout, colours and code are never touched. */
(function () {
  var AD = window.AD, R = AD.R, S = AD.S, $ = AD.$, $$ = AD.$$, esc = AD.esc, ic = AD.ic, V = AD.views;
  var view = function () { return $('#view'); };
  var EDIT_PAGES = AD.PAGES.filter(function (p) { return p[0] !== 'plan' && p[0] !== 'book'; });

  V.editor = function (arg) {
    var parts = (arg || '').split('/'), page = EDIT_PAGES.some(function (p) { return p[0] === parts[0]; }) ? parts[0] : 'index', hint = parts[1] || '';
    var dev = window.innerWidth < 900 ? 'mobile' : 'desktop', sel = null, undo = [], redo = [], lastSnap = 0, frame = null, st;
    var file = function () { return AD.PAGES.filter(function (p) { return p[0] === page; })[0][2]; };
    var url = function () { return file() + '?preview=draft&edit=1&embed=1'; };
    var W = function () { return AD.W(); };

    function snap(force) { var now = Date.now(); if (force || now - lastSnap > 900) { undo.push(JSON.stringify(W())); if (undo.length > 60) undo.shift(); redo = []; } lastSnap = now; tools(); }
    function push() { clearTimeout(st); st = setTimeout(function () { AD.save().then(tools); }, 110); }
    function tools() {
      var d = AD.diff().length, u = $('[data-undo]'); if (!u) return;
      u.disabled = !undo.length; $('[data-redo]').disabled = !redo.length; $('[data-cancel]').disabled = !d; $('[data-pub]').disabled = !d;
      $('#ed-state').innerHTML = d ? ic('edit', 16) + d + (d === 1 ? ' change' : ' changes') + ' not published' : ic('check', 16) + 'Everything is published';
      $('#ed-state').className = 'ed-state' + (d ? ' dirty' : '');
    }
    function doc() { try { return frame && frame.contentDocument; } catch (e) { return null; } }
    function mark() { var d = doc(); if (!d) return; $$('.wt-sel', d).forEach(function (x) { x.classList.remove('wt-sel'); }); if (sel) $$('[data-' + (sel.type === 'photo' ? 'photo' : 'edit') + '="' + sel.path + '"]', d).forEach(function (x) { x.classList.add('wt-sel'); }); }
    function listItems() {
      var d = doc(), seen = {}, txt = [], ph = []; if (!d) return { txt: txt, ph: ph };
      $$('[data-edit]', d).forEach(function (el) { var p = el.dataset.edit; if (seen['e' + p] || !el.getClientRects().length) return; seen['e' + p] = 1; txt.push(p); });
      $$('[data-photo]', d).forEach(function (el) { var p = el.dataset.photo; if (seen['p' + p]) return; seen['p' + p] = 1; ph.push(p); });
      return { txt: txt, ph: ph };
    }
    function sliders(pos, key) { var p = (pos || '50% 50%').split(' '); return '<div class="sliders"><label>Left to right<input type="range" min="0" max="100" value="' + (parseFloat(p[0]) || 50) + '" data-ps="' + key + 'x"></label><label>Top to bottom<input type="range" min="0" max="100" value="' + (parseFloat(p[1]) || 50) + '" data-ps="' + key + 'y"></label></div>'; }
    function panel() {
      var el = $('#ed-panel'), c = W(); if (!el) return;
      if (!sel) {
        var it = listItems();
        el.innerHTML = '<div class="ed-intro"><h2>' + (window.innerWidth < 1001 ? 'Tap anything on your website' : 'Click anything on your website') + '</h2><p>' + (window.innerWidth < 1001 ? 'Tap any words or photo on the page below, or pick one from these lists.' : 'Move over the page on the right. Anything you can change gets an outline and a small Edit button. Click it and type.') + '</p></div>' +
          (it.ph.length ? '<h3>Photos on this page</h3><div class="ed-phs">' + it.ph.map(function (p) { var ref = R.getPhoto(c, p), m = ref && R.photo(c, ref.id); return '<button data-pick="photo|' + p + '" title="' + esc(R.label(c, p, S.schema)) + '">' + (m ? AD.thumb(m) : '') + '</button>'; }).join('') + '</div>' : '') +
          (it.txt.length ? '<h3>Words on this page</h3><ul class="ed-list">' + it.txt.map(function (p) { var v = String(R.get(c, p) || ''); return '<li><button data-pick="text|' + p + '"><b>' + esc(R.label(c, p, S.schema)) + '</b><span>' + esc(v.length > 64 ? v.slice(0, 62) + '…' : v || 'Empty') + '</span></button></li>'; }).join('') + '</ul>' : '<p class="muted">Loading the page…</p>');
        return;
      }
      var label = R.label(c, sel.path, S.schema);
      if (sel.type === 'text') {
        var v = String(R.get(c, sel.path) || ''), longish = /:(full|blurb|a|info)$/.test(sel.path) || v.length > 70, base = String(R.get(AD.P(), sel.path) || '').length || 40;
        el.innerHTML = '<button class="backlink" data-desel>' + ic('back', 16) + 'All editable items</button><h2>' + esc(label) + '</h2><label class="fl"><span class="sr-only">' + esc(label) + '</span><textarea id="ed-text" rows="' + (longish ? Math.min(12, Math.max(4, Math.ceil(v.length / 34))) : 2) + '">' + esc(v) + '</textarea><small id="ed-count"></small></label><p class="muted">' + ic('desktop', 15) + ' ' + ic('mobile', 15) + ' Change it once here. It updates on computers, tablets and phones.</p><div class="btnline"><button class="ab ab-primary" data-desel>' + ic('check', 18) + 'Done</button><button class="ab ab-ghost" data-revert>Put back the published wording</button></div>';
        var ta = $('#ed-text'), cnt = function () { var n = ta.value.length; $('#ed-count').textContent = n + ' characters' + (n > base * 1.7 + 20 ? '. This is quite a bit longer than before, so check how it looks on a phone.' : ''); }; cnt(); ta.addEventListener('input', cnt);
        setTimeout(function () { if (window.innerWidth > 900) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }, 30);
      } else {
        var ref = R.getPhoto(c, sel.path) || { id: '', pos: '50% 50%' }, m = R.photo(c, ref.id);
        el.innerHTML = '<button class="backlink" data-desel>' + ic('back', 16) + 'All editable items</button><h2>' + esc(label) + '</h2><div class="ed-cur">' + (m ? '<img src="' + esc(m.src) + '" alt="" style="object-position:' + esc(ref.pos || '50% 50%') + '">' : '') + '</div>' +
          '<div class="ed-acts"><label class="ab ab-primary ab-file">' + ic('upload', 18) + 'Upload a new photo<input type="file" accept="image/*" class="sr-only" data-edfile></label><button class="ab ab-ghost" data-edchoose>' + ic('photo', 18) + 'Choose from my photos</button><button class="ab ab-ghost" data-edcrop>' + ic('crop', 18) + 'Crop</button></div>' +
          '<h3>Position</h3><p class="muted">Slide the photo so the important part shows.</p>' + sliders(ref.pos, '') +
          '<label class="ck ck-box"><input type="checkbox" data-mposon' + (ref.mpos ? ' checked' : '') + '><span><b>Use a different position on phones</b><i>Handy when a wide photo is cropped on a narrow screen.</i></span></label>' + (ref.mpos ? sliders(ref.mpos, 'm') : '') +
          '<label class="fl"><span>Describe the photo <i>for visitors who cannot see it</i></span><input value="' + esc(m ? m.alt : '') + '" disabled></label>' +
          '<div class="btnline"><button class="ab ab-primary" data-desel>' + ic('check', 18) + 'Done</button></div>';
      }
    }
    function select(type, path, fromList) {
      sel = { type: type, path: path }; panel(); mark();
      var d = doc(); if (d && fromList) { var el = d.querySelector('[data-' + (type === 'photo' ? 'photo' : 'edit') + '="' + path + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      if (window.innerWidth < 900) $('#ed-panel').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function setPhoto(ref) { snap(true); R.setPhoto(W(), sel.path, ref); push(); panel(); }

    /* connect to the page inside the preview */
    function hook() {
      var d = doc(); if (!d || d.__wt) return; d.__wt = true;
      var tag = d.createElement('div'); tag.className = 'wt-tag'; tag.hidden = true; tag.innerHTML = ic('edit', 13) + '<span>Edit</span>'; d.body.appendChild(tag);
      var find = function (x, y) {
        var els = d.elementsFromPoint(x, y), i, e;
        for (i = 0; i < els.length; i++) { e = els[i].closest('[data-edit]'); if (e) return { el: e, type: 'text', path: e.dataset.edit }; }
        for (i = 0; i < els.length; i++) { e = els[i].matches('[data-photo]') ? els[i] : els[i].querySelector && els[i].querySelector(':scope > [data-photo]'); if (e) return { el: e, type: 'photo', path: e.dataset.photo }; }
        // photos sitting under a tint or a headline
        var imgs = $$('img[data-photo]', d); for (i = 0; i < imgs.length; i++) { var r = imgs[i].getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return { el: imgs[i], type: 'photo', path: imgs[i].dataset.photo }; }
        return null;
      };
      var hov = null;
      d.addEventListener('mousemove', function (e) {
        var f = find(e.clientX, e.clientY); if (hov && (!f || f.el !== hov)) hov.style.outlineColor = '';
        if (!f) { tag.hidden = true; hov = null; return; }
        hov = f.el; if (f.type === 'photo') hov.style.outlineColor = '#00BFC5';
        var r = f.el.getBoundingClientRect(), w = d.defaultView; tag.querySelector('span').textContent = f.type === 'photo' ? 'Change photo' : 'Edit';
        tag.hidden = false; tag.style.left = Math.max(6, Math.min(w.innerWidth - 120, r.left)) + w.scrollX + 'px'; tag.style.top = Math.max(w.scrollY + 6, r.top + w.scrollY - 30) + 'px';
      });
      d.addEventListener('mouseleave', function () { tag.hidden = true; });
      d.addEventListener('click', function (e) { var f = find(e.clientX, e.clientY); e.preventDefault(); e.stopPropagation(); if (f) select(f.type, f.path); }, true);
      var openAll = function () { $$('details', d).forEach(function (x) { x.open = true; }); }; openAll();
      d.addEventListener('wt:applied', function () { openAll(); mark(); if (!sel) panel(); });
      if (hint === 'photo') d.documentElement.classList.add('hint-photo');
      mark(); panel();
    }
    function load() {
      $('#ed-stage').innerHTML = AD.device(url(), dev, 'ed-frame'); frame = $('#ed-frame'); AD.fit();
      frame.addEventListener('load', function () { var tries = 0, t = setInterval(function () { var d = doc(); if ((d && d.documentElement.classList.contains('wt-ready')) || ++tries > 40) { clearInterval(t); hook(); } }, 80); });
    }
    function draw() {
      view().innerHTML = '<div class="ed"><div class="ed-bar"><div class="ed-bar-l"><label class="fl fl-in"><span>Page</span><select data-edpage>' + EDIT_PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === page ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></label>' + AD.deviceTabs(dev) + '</div>' +
        '<div class="ed-tools"><span class="ed-state" id="ed-state"></span><button class="ab ab-ghost ab-sm" data-undo>' + ic('undo', 16) + 'Undo</button><button class="ab ab-ghost ab-sm" data-redo>' + ic('redo', 16) + 'Redo</button><button class="ab ab-ghost ab-sm" data-cancel>Cancel Changes</button><button class="ab ab-ghost ab-sm" data-savedraft>Save Draft</button><a class="ab ab-ghost ab-sm" data-prevlink href="' + file() + '?preview=draft" target="_blank" rel="noopener">' + ic('eye', 16) + 'Preview</a><button class="ab ab-gold ab-sm" data-pub>Publish Changes</button></div></div>' +
        '<div class="ed-body"><aside class="ed-panel" id="ed-panel" aria-label="Editing controls"></aside><div class="ed-stage pvstage" id="ed-stage"></div></div></div>';
      load(); panel(); tools();
      if (hint === 'photo') AD.toast('Click any photo on your website to change it.'); if (hint === 'text') AD.toast('Click any words on your website to change them.');
    }
    AD.leave = function () { clearTimeout(st); AD.save(true); };

    AD.handlers.input = function (e) {
      var t = e.target;
      if (t.id === 'ed-text' && sel) { snap(); R.set(W(), sel.path, t.value); push(); return; }
      if (t.dataset.ps && sel) {
        snap(); var ref = S.clone(R.getPhoto(W(), sel.path)), m = t.dataset.ps[0] === 'm';
        var x = $('[data-ps="' + (m ? 'm' : '') + 'x"]').value, y = $('[data-ps="' + (m ? 'm' : '') + 'y"]').value; ref[m ? 'mpos' : 'pos'] = x + '% ' + y + '%';
        R.setPhoto(W(), sel.path, ref); push(); var ci = $('.ed-cur img'); if (ci && !m) ci.style.objectPosition = ref.pos; return;
      }
    };
    AD.handlers.change = function (e) {
      var t = e.target;
      if (t.matches('[data-edpage]')) { page = t.value; sel = null; hint = ''; history.replaceState(null, '', '#editor/' + page); $('[data-prevlink]').href = file() + '?preview=draft'; load(); panel(); return; }
      if (t.matches('[data-edfile]') && sel) { AD.upload(t.files).then(function (ms) { if (ms[0]) setPhoto({ id: ms[0].id, pos: '50% 50%', mpos: '' }); }); return; }
      if (t.matches('[data-mposon]') && sel) { var ref = S.clone(R.getPhoto(W(), sel.path)); ref.mpos = t.checked ? (ref.pos || '50% 50%') : ''; snap(true); R.setPhoto(W(), sel.path, ref); push(); panel(); if (t.checked && dev !== 'mobile') AD.toast('Switch the preview to Mobile to see the phone position.'); }
    };
    AD.handlers.click = function (e) {
      var t = e.target, b;
      if ((b = t.closest('[data-devbtn]'))) { dev = b.dataset.devbtn; $$('.ed-bar [data-devbtn]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); load(); return; }
      if ((b = t.closest('[data-pick]'))) { var p = b.dataset.pick.split('|'); select(p[0], p.slice(1).join('|'), true); return; }
      if (t.closest('[data-desel]')) { sel = null; panel(); mark(); return; }
      if (t.closest('[data-revert]') && sel) { snap(true); R.set(W(), sel.path, R.get(AD.P(), sel.path)); push(); panel(); return; }
      if (t.closest('[data-edchoose]') && sel) { AD.pickPhoto({ title: 'Choose a photo' }).then(function (id) { if (id) setPhoto({ id: id, pos: (R.photo(W(), id) || {}).focal || '50% 50%', mpos: '' }); }); return; }
      if (t.closest('[data-edcrop]') && sel) { var cur = R.getPhoto(W(), sel.path); AD.cropPhoto(cur.id).then(function (id) { if (id) setPhoto({ id: id, pos: '50% 50%', mpos: '' }); }); return; }
      if (t.closest('[data-undo]') && undo.length) { redo.push(JSON.stringify(W())); S.state.working = JSON.parse(undo.pop()); lastSnap = 0; AD.save().then(function () { panel(); tools(); AD.toast('Undone.'); }); return; }
      if (t.closest('[data-redo]') && redo.length) { undo.push(JSON.stringify(W())); S.state.working = JSON.parse(redo.pop()); lastSnap = 0; AD.save().then(function () { panel(); tools(); AD.toast('Redone.'); }); return; }
      if (t.closest('[data-cancel]')) { AD.confirm({ title: 'Cancel your changes?', body: '<p>Everything you changed since you last published will go back to how it is on your website now. Draft tours and uploaded photos are kept.</p>', ok: 'Cancel My Changes', cancel: 'Keep Editing', danger: true }).then(function (y) { if (!y) return; S.discardPages().then(function () { undo = []; redo = []; sel = null; panel(); tools(); AD.badge(); AD.toast('Your changes were cancelled.'); }); }); return; }
      if (t.closest('[data-savedraft]')) { clearTimeout(st); AD.save().then(function () { AD.toast('Draft saved. Only you can see it until you publish.', 'ok'); }); return; }
      if (t.closest('[data-pub]')) { clearTimeout(st); AD.save().then(AD.publishAll).then(function (ok) { if (ok) { undo = []; redo = []; tools(); } }); return; }
    };
    draw();
  };
})();
