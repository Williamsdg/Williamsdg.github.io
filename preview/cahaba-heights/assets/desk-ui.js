/* Heights Desk UI helpers shared by admin.js and merchant.js. window.Desk
 *   Desk.el(html)                         -> first element built from an HTML string
 *   Desk.toast(message, {bad, action:{label, href|onClick}})
 *   Desk.confirm({title, body, confirmLabel, cancelLabel, danger}) -> Promise<boolean>
 *   Desk.sheet({title, body, footer, wide, onClose}) -> {el, body, foot, close()}
 *        body/footer: HTML string or element. Closes on Escape, scrim click and [data-close].
 *   Desk.pictures(container, {value:[src...], multiple, logo, actor, onChange(list)})
 *        renders an upload + remove picker bound to CH.media. Returns {get()}.
 *   Desk.read(formOrEl)                   -> {name: value} from [name] inputs (checkboxes -> boolean)
 *   Desk.fill(formOrEl, obj)
 *   Desk.badge(text, tone)                -> HTML string. tone: green | gold | red | blue | ''
 *   Desk.demo(text)                       -> HTML string for the dashed "demonstration" tag
 *   Desk.icon(name)                       -> inline SVG string
 *   Desk.statusBadge(status)              -> badge HTML for published/draft/pending/etc.
 */
(function () {
  'use strict';
  var esc = function (s) { return window.CH.util.esc(s); };
  var Desk = {};

  Desk.el = function (html) { var t = document.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };

  var ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8L12 3.5z"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>', download: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4v-9z"/>', store: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
    calendar: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>', page: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 010 6.4M17.5 14.6c2.2.6 3.6 2.4 4 5.4"/>',
    mail: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>', image: '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="9.5" r="1.5"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="8" cy="8" r="1.5"/>', doc: '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7a4.3 4.3 0 017.5 2.8C19.5 15.4 12 20 12 20z"/>',
    inbox: '<path d="M3 13l3-9h12l3 9v7H3v-7zM3 13h5l1.5 3h5L16 13h5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    card: '<path d="M3 6h18v12H3zM3 10h18M7 15h4"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', out: '<path d="M14 4h6v16h-6M10 8l-4 4 4 4M6 12h11"/>', external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    megaphone: '<path d="M4 10v4h3l8 4V6l-8 4H4zM18 9a4 4 0 010 6M8 14l1 5h3"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    shield: '<path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.400-7-4.600-7-9V6l7-3z"/>', back: '<path d="M10 6l-6 6 6 6M4 12h16"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>'
  };
  Desk.icon = function (name) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  };

  Desk.badge = function (text, tone) { return '<span class="dk-badge' + (tone ? ' dk-badge--' + tone : '') + '">' + esc(text) + '</span>'; };
  Desk.demo = function (text) { return '<span class="dk-demo">' + esc(text || 'Demonstration data') + '</span>'; };
  var STATUS = {
    published: ['Published', 'green'], draft: ['Draft', ''], pending: ['Waiting for approval', 'gold'], approved: ['Approved', 'green'], declined: ['Declined', 'red'],
    active: ['Active', 'green'], renewal: ['Renewal due', 'gold'], invited: ['Invited', 'blue'], none: ['Not a member', ''], lapsed: ['Lapsed', 'red'],
    paid: ['Paid', 'green'], invoiced: ['Invoiced', 'gold'], committed: ['Committed', 'blue'], prospect: ['Prospect', ''],
    sent: ['Sent', 'green'], 'new': ['New', 'gold'], read: ['Read', ''], archived: ['Archived', ''], confirmed: ['Confirmed', 'green'], unpublished: ['Unpublished', '']
  };
  Desk.statusBadge = function (status) { var s = STATUS[status] || [status || '', '']; return Desk.badge(s[0], s[1]); };

  /* toast */
  var toasts = null;
  Desk.toast = function (message, opts) {
    opts = opts || {};
    if (!toasts) { toasts = Desk.el('<div class="dk-toasts" role="status" aria-live="polite"></div>'); document.body.appendChild(toasts); }
    var t = Desk.el('<div class="dk-toast' + (opts.bad ? ' dk-toast--bad' : '') + '"><span>' + esc(message) + '</span></div>');
    if (opts.action) {
      var a = opts.action.href ? Desk.el('<a target="_blank" rel="noopener"></a>') : Desk.el('<button type="button"></button>');
      a.textContent = opts.action.label;
      if (opts.action.href) a.href = opts.action.href;
      if (opts.action.onClick) a.addEventListener('click', opts.action.onClick);
      t.appendChild(a);
    }
    toasts.appendChild(t);
    setTimeout(function () { t.remove(); }, opts.ms || (opts.action ? 6500 : 3200));
  };

  /* focus handling shared by sheet + dialog */
  function trap(el, onEsc) {
    var prev = document.activeElement;
    function key(e) {
      if (e.key === 'Escape') { e.stopPropagation(); onEsc(); return; }
      if (e.key !== 'Tab') return;
      var f = el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    el.addEventListener('keydown', key);
    return function () { el.removeEventListener('keydown', key); if (prev && prev.focus) { try { prev.focus(); } catch (e) { /* ignore */ } } };
  }
  var openCount = 0;
  function lock(on) { openCount += on ? 1 : -1; document.documentElement.style.overflow = openCount > 0 ? 'hidden' : ''; if (openCount < 0) openCount = 0; }

  Desk.sheet = function (o) {
    var scrim = Desk.el('<div class="dk-scrim"></div>');
    var el = Desk.el('<section class="dk-sheet' + (o.wide ? ' dk-sheet--wide' : '') + '" role="dialog" aria-modal="true" tabindex="-1"><header class="dk-sheet__head"><h2></h2><button class="dk-x" type="button" aria-label="Close" data-close>' + Desk.icon('x') + '</button></header><div class="dk-sheet__body"></div><footer class="dk-sheet__foot"></footer></section>');
    el.querySelector('h2').textContent = o.title || '';
    el.setAttribute('aria-label', o.title || 'Panel');
    var body = el.querySelector('.dk-sheet__body'), foot = el.querySelector('.dk-sheet__foot');
    var put = function (target, c) { if (c == null) return; if (typeof c === 'string') target.innerHTML = c; else target.appendChild(c); };
    put(body, o.body); put(foot, o.footer);
    if (!o.footer) foot.hidden = true;
    document.body.appendChild(scrim); document.body.appendChild(el);
    lock(true);
    var closed = false, release;
    function close() {
      if (closed) return; closed = true;
      el.classList.remove('is-open'); scrim.classList.remove('is-open');
      document.removeEventListener('keydown', docKey);
      release(); lock(false);
      setTimeout(function () { el.remove(); scrim.remove(); }, 230);
      if (o.onClose) o.onClose();
    }
    release = trap(el, close);
    var docKey = function (e) { if (e.key === 'Escape' && !document.querySelector('.dk-dialog') && !el.contains(document.activeElement) && document.querySelectorAll('.dk-sheet.is-open').length && el === Array.prototype.slice.call(document.querySelectorAll('.dk-sheet.is-open')).pop()) close(); };
    document.addEventListener('keydown', docKey);
    scrim.addEventListener('click', close);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    requestAnimationFrame(function () { el.classList.add('is-open'); scrim.classList.add('is-open'); });
    /* On touch screens focus the panel, not the first input, so the keyboard does not jump up. */
    setTimeout(function () {
      var coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
      var first = !coarse && body.querySelector('input:not([type=hidden]):not([type=file]),select,textarea');
      (first || el).focus({ preventScroll: true });
    }, 60);
    return { el: el, body: body, foot: foot, close: close, setTitle: function (t) { el.querySelector('h2').textContent = t; } };
  };

  Desk.confirm = function (o) {
    return new Promise(function (resolve) {
      var scrim = Desk.el('<div class="dk-scrim dk-scrim--top"></div>');
      var el = Desk.el('<div class="dk-dialog" role="alertdialog" aria-modal="true" tabindex="-1"><h2></h2><p></p><div class="dk-btnrow" style="justify-content:flex-end"><button type="button" class="dk-btn" data-no></button><button type="button" class="dk-btn ' + (o.danger ? 'dk-btn--danger' : 'dk-btn--primary') + '" data-yes></button></div></div>');
      el.querySelector('h2').textContent = o.title || 'Are you sure?';
      el.querySelector('p').textContent = o.body || '';
      if (!o.body) el.querySelector('p').hidden = true;
      el.querySelector('[data-no]').textContent = o.cancelLabel || 'Cancel';
      el.querySelector('[data-yes]').textContent = o.confirmLabel || 'Confirm';
      document.body.appendChild(scrim); document.body.appendChild(el);
      lock(true);
      var release;
      function done(v) { release(); lock(false); el.remove(); scrim.remove(); resolve(v); }
      release = trap(el, function () { done(false); });
      el.querySelector('[data-no]').addEventListener('click', function () { done(false); });
      el.querySelector('[data-yes]').addEventListener('click', function () { done(true); });
      scrim.addEventListener('click', function () { done(false); });
      requestAnimationFrame(function () { el.classList.add('is-open'); scrim.classList.add('is-open'); el.querySelector('[data-yes]').focus(); });
    });
  };

  /* picture picker bound to the media library */
  Desk.pictures = function (container, o) {
    o = o || {};
    var list = (o.value || []).filter(Boolean).slice();
    function draw() {
      container.innerHTML = '';
      var wrap = Desk.el('<div class="dk-pics"></div>');
      list.forEach(function (src, i) {
        var p = Desk.el('<div class="dk-pic' + (o.logo ? ' dk-pic--logo' : '') + '"><img alt=""><button type="button" aria-label="Remove picture">&times;</button></div>');
        p.querySelector('img').src = window.CH.img(src);
        p.querySelector('button').addEventListener('click', function () { list.splice(i, 1); draw(); if (o.onChange) o.onChange(list.slice()); });
        wrap.appendChild(p);
      });
      if (o.multiple || !list.length) {
        var d = Desk.el('<label class="dk-drop"><input type="file" accept="image/*"' + (o.multiple ? ' multiple' : '') + '><span>' + esc(o.label || (o.logo ? 'Upload logo' : 'Add picture')) + '</span></label>');
        var input = d.querySelector('input');
        var take = function (files) {
          files = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type); });
          if (!files.length) return;
          d.querySelector('span').textContent = 'Uploading';
          Promise.all(files.map(function (f) { return window.CH.media.add(f, f.name, o.actor); })).then(function (srcs) {
            if (o.multiple) list = list.concat(srcs); else list = [srcs[0]];
            draw(); if (o.onChange) o.onChange(list.slice());
          }).catch(function (err) { Desk.toast(err.message || 'That picture could not be added.', { bad: true }); draw(); });
        };
        input.addEventListener('change', function () { take(input.files); });
        d.addEventListener('dragover', function (e) { e.preventDefault(); d.classList.add('is-over'); });
        d.addEventListener('dragleave', function () { d.classList.remove('is-over'); });
        d.addEventListener('drop', function (e) { e.preventDefault(); d.classList.remove('is-over'); take(e.dataTransfer.files); });
        wrap.appendChild(d);
      }
      container.appendChild(wrap);
    }
    draw();
    return { get: function () { return list.slice(); }, set: function (v) { list = (v || []).slice(); draw(); } };
  };

  Desk.read = function (root) {
    var out = {};
    root.querySelectorAll('[name]').forEach(function (n) {
      if (n.type === 'file') return;
      if (n.type === 'checkbox') out[n.name] = n.checked;
      else if (n.type === 'radio') { if (n.checked) out[n.name] = n.value; }
      else out[n.name] = n.value.trim ? n.value.trim() : n.value;
    });
    return out;
  };
  Desk.fill = function (root, obj) {
    root.querySelectorAll('[name]').forEach(function (n) {
      var v = window.CH.util.get(obj, n.name);
      if (n.type === 'file') return;
      if (n.type === 'checkbox') n.checked = !!v;
      else if (n.type === 'radio') n.checked = String(v) === n.value;
      else n.value = v == null ? '' : v;
    });
  };

  window.Desk = Desk;
})();
