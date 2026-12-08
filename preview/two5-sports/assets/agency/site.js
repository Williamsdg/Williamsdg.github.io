/* TWO5 Sports agency site: behaviour.
 * Content comes from the shared store (T5). Anything marked data-t5 or data-t5-list is
 * redrawn when the store changes, which is how a dashboard edit reaches this site.
 */
(function (w, d) {
  'use strict';
  var T5 = w.T5, R = w.T5R;
  if (!T5 || !R) return;

  var html = d.documentElement;
  var page = html.getAttribute('data-page');
  var reduced = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s, c) { return (c || d).querySelector(s); };
  var qa = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var h = { base: T5.base, esc: T5.esc, img: T5.img, profileUrl: T5.profileUrl, playerUrl: T5.playerUrl, src: T5.src, date: T5.date };

  /* ---------------------------------------------------------------- store -> page */
  function read(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, T5.get());
  }
  function bind() {
    qa('[data-t5]').forEach(function (el) {
      var v = read(el.getAttribute('data-t5'));
      if (v == null) return;
      if (el.textContent !== String(v)) el.textContent = v;
      if (el.hasAttribute('data-t5-mailto')) el.setAttribute('href', 'mailto:' + v);
    });
  }
  var POSTER_POS = { 'shady-smile': '50% 14%', 'shady-portrait': '50% 10%', 'shady-eagles': '50% 8%', 'chalk-talk': '72% 30%', 'shady-cut': '50% 20%', 'shady-hero': '78% 20%' };
  function lists() {
    var s = T5.get();
    qa('[data-t5-list]').forEach(function (el) {
      var kind = el.getAttribute('data-t5-list'), out = '';
      if (kind === 'showcase') {
        var feat = T5.featured(), rest = T5.athletes().filter(function (a) { return feat.indexOf(a) < 0; });
        out = feat.concat(rest).map(function (a) { return R.card(a, h); }).join('') + R.joinCard(h);
      } else if (kind === 'media') out = R.media(s.agency.media, h);
      else if (kind === 'news') out = R.news(s.agency.news, h);
      else if (kind === 'testimonials') out = R.testimonials(s.agency.testimonials, h);
      if (el.innerHTML !== out) el.innerHTML = out;
    });
    qa('.vtile img').forEach(function (img) {
      var m = /\/([\w-]+?)(-sm)?\.webp/.exec(img.getAttribute('src') || '');
      if (m && POSTER_POS[m[1]]) img.style.objectPosition = POSTER_POS[m[1]];
    });
  }

  /* ---------------------------------------------------------------- header + menu */
  var hd = q('[data-hd]');
  function stuck() { if (hd) hd.classList.toggle('is-stuck', w.scrollY > 10); }
  var menu = q('[data-menu]');
  d.addEventListener('click', function (e) {
    if (e.target.closest('[data-menu-open]') && menu) { menu.showModal ? menu.showModal() : menu.setAttribute('open', ''); }
    if (e.target.closest('[data-menu-close]') && menu) menu.close();
  });

  /* ---------------------------------------------------------------- in-view: wipes, plates, counters */
  var io = 'IntersectionObserver' in w ? new w.IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      if (en.target.hasAttribute('data-count')) count(en.target);
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }) : null;

  function watch() {
    qa('.tile:not(.is-in), [data-plate]:not(.is-in), [data-count]:not(.is-in)').forEach(function (el) {
      if (io) io.observe(el); else el.classList.add('is-in');
    });
    paintWipes();
  }
  /* Headings start fully clipped, and a fully clipped element never registers with an
     IntersectionObserver, so these are checked by position instead. */
  function paintWipes() {
    var vh = w.innerHeight;
    qa('.wipe:not(.is-in)').forEach(function (el) { if (el.getBoundingClientRect().top < vh * 0.9) el.classList.add('is-in'); });
  }

  /* Counts up plain numbers ("6,792"). Anything else ("14-0", "No. 20") is left as it is. */
  function count(el) {
    var raw = el.getAttribute('data-count');
    if (reduced || !/^[\d,]+$/.test(raw)) return;
    var to = parseInt(raw.replace(/,/g, ''), 10), t0 = null, dur = clamp(600 + to / 6, 700, 1600);
    function step(t) {
      if (t0 === null) t0 = t;
      var p = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-US');
      if (p < 1) w.requestAnimationFrame(step); else el.textContent = to.toLocaleString('en-US');
    }
    el.textContent = '0';
    w.requestAnimationFrame(step);
    w.setTimeout(function () { el.textContent = to.toLocaleString('en-US'); }, dur + 400);   // background tabs throttle rAF
  }

  /* ---------------------------------------------------------------- philosophy: the sentence fills in as you read */
  var fill = q('[data-fill]'), words = [];
  function splitFill() {
    if (!fill || reduced) return;
    var text = fill.textContent;
    fill.setAttribute('aria-label', text);
    fill.innerHTML = text.split(/\s+/).map(function (x) { return '<span class="w" aria-hidden="true">' + T5.esc(x) + '</span>'; }).join(' ');
    words = qa('.w', fill);
    paintFill();
  }
  function paintFill() {
    if (!words.length) return;
    var r = fill.getBoundingClientRect(), vh = w.innerHeight;
    var p = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.36), 0, 1), n = Math.round(p * words.length);
    for (var i = 0; i < words.length; i++) words[i].classList.toggle('is-lit', i < n);
  }

  /* ---------------------------------------------------------------- talent showcase: scroll down, the roster moves sideways */
  var show = q('[data-showcase]'), rail, track, pinned = false, dist = 0;
  function measureShow() {
    if (!show) return;
    rail = q('[data-rail]', show); track = q('[data-track]', show);
    var want = !reduced && w.matchMedia('(min-width: 1024px) and (min-height: 620px) and (hover: hover) and (pointer: fine)').matches;
    show.classList.toggle('is-pinned', want);
    pinned = want;
    if (!want) { show.style.height = ''; track.style.transform = ''; updateRailBtns(); return; }
    var pin = q('.talent__pin', show);
    dist = Math.max(0, track.scrollWidth + 2 * parseFloat(getComputedStyle(rail).paddingLeft) - rail.clientWidth);
    show.style.height = (pin.offsetHeight + dist) + 'px';
    paintShow();
  }
  function showProgress() {
    var top = show.getBoundingClientRect().top - hd.offsetHeight;
    return dist ? clamp(-top / dist, 0, 1) : 0;
  }
  function paintShow() {
    if (!pinned) return;
    track.style.transform = 'translate3d(' + (-showProgress() * dist).toFixed(1) + 'px,0,0)';
    updateRailBtns();
  }
  function updateRailBtns() {
    if (!show) return;
    var prev = q('[data-rail-prev]', show), next = q('[data-rail-next]', show), p;
    if (pinned) p = showProgress();
    else { var max = rail.scrollWidth - rail.clientWidth; p = max > 0 ? rail.scrollLeft / max : 0; }
    prev.disabled = p <= 0.005; next.disabled = p >= 0.995;
  }
  function railStep(dir) {
    var card = q('.acard', track), stepW = card ? (card.offsetWidth + 20) * 2 : 600;
    if (pinned) w.scrollBy({ top: dir * stepW, behavior: 'smooth' });
    else rail.scrollBy({ left: dir * stepW, behavior: reduced ? 'auto' : 'smooth' });
  }
  if (show) {
    show.addEventListener('click', function (e) {
      if (e.target.closest('[data-rail-prev]')) railStep(-1);
      if (e.target.closest('[data-rail-next]')) railStep(1);
    });
    // keyboard users tabbing through a pinned rail: bring the focused card into view
    show.addEventListener('focusin', function (e) {
      var card = e.target.closest('.acard');
      if (!pinned || !card) return;
      var want = clamp((card.offsetLeft - rail.clientWidth * 0.3) / (dist || 1), 0, 1);
      var topAbs = show.getBoundingClientRect().top + w.scrollY - hd.offsetHeight;
      w.scrollTo({ top: topAbs + want * dist, behavior: 'auto' });
    });
    q('[data-rail]', show).addEventListener('scroll', updateRailBtns, { passive: true });
    q('[data-rail]', show).addEventListener('keydown', function (e) {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'ArrowRight') { railStep(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { railStep(-1); e.preventDefault(); }
    });
  }

  /* ---------------------------------------------------------------- about: the year follows the story */
  var tl = q('[data-timeline]'), tlItems = [], tlNow = -1;
  function paintTimeline() {
    if (!tl) return;
    var mid = w.innerHeight * 0.42, best = 0;
    for (var i = 0; i < tlItems.length; i++) if (tlItems[i].getBoundingClientRect().top <= mid) best = i;
    if (best === tlNow) return;
    tlNow = best;
    tlItems.forEach(function (it, i) { it.classList.toggle('is-now', i === best); });
    q('[data-tl-year]', tl).textContent = tlItems[best].getAttribute('data-year');
    q('[data-tl-bar]', tl).style.transform = 'scaleX(' + (best / (tlItems.length - 1)).toFixed(3) + ')';
  }

  /* ---------------------------------------------------------------- services: tabs + index highlight */
  qa('[data-tabs]').forEach(function (box) {
    var tabs = qa('[role="tab"]', box), panels = qa('[role="tabpanel"]', box);
    function pick(i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { pick((i + 1) % tabs.length, true); e.preventDefault(); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { pick((i - 1 + tabs.length) % tabs.length, true); e.preventDefault(); }
      });
    });
  });
  var spy = q('[data-spy]'), spyLinks = spy ? qa('a', spy) : [], spyOn = null;
  function paintSpy() {
    if (!spy) return;
    var mid = w.innerHeight * 0.4, cur = spyLinks[0];
    spyLinks.forEach(function (a) {
      var t = d.getElementById(a.getAttribute('href').slice(1));
      if (t && t.getBoundingClientRect().top <= mid) cur = a;
    });
    if (cur === spyOn) return;
    spyOn = cur;
    spyLinks.forEach(function (a) { a.classList.toggle('is-on', a === cur); if (a === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (spy.scrollWidth > spy.clientWidth) spy.scrollTo({ left: cur.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------------------------------------------------------------- video modal */
  var vm = q('[data-vmodal]'), lastTile = null;
  function slate(title) {
    var bars = ''; for (var i = 0; i < 7; i++) bars += '<i style="--i:' + i + '"></i>';
    return '<div class="slate"><div class="slate__in"><img class="slate__mark" src="' + T5.base + 'assets/img/two5-mark.svg" alt="">' +
      '<p class="slate__h">Video slot</p><p class="slate__p">Reserved for rights-cleared footage. Add a YouTube or Vimeo link for “' + T5.esc(title) + '” in the dashboard and it plays right here.</p>' +
      '<div class="slate__bars" aria-hidden="true">' + bars + '</div></div></div>';
  }
  function openVideo(id, from) {
    var m = T5.get().agency.media.filter(function (x) { return x.id === id; })[0];
    if (!m || !vm) return;
    lastTile = from || null;
    q('[data-vmodal-title]', vm).textContent = m.title;
    var em = T5.embed(m.url), stage = q('[data-vmodal-stage]', vm);
    if (!em) stage.innerHTML = slate(m.title);
    else if (em.kind === 'file') stage.innerHTML = '<video src="' + T5.esc(em.src) + '" controls autoplay playsinline></video>';
    else stage.innerHTML = '<iframe src="' + T5.esc(em.src) + '" title="' + T5.esc(m.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    vm.showModal ? vm.showModal() : vm.setAttribute('open', '');
  }
  if (vm) {
    vm.addEventListener('close', function () { q('[data-vmodal-stage]', vm).innerHTML = ''; if (lastTile && lastTile.focus) lastTile.focus(); });
    vm.addEventListener('click', function (e) { if (e.target === vm || e.target.closest('[data-vmodal-close]')) vm.close(); });
  }
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-video]');
    if (t) openVideo(t.getAttribute('data-video'), t);
  });

  /* ---------------------------------------------------------------- directory */
  var dirForm = q('[data-dir-form]');
  function paintDir() {
    if (!dirForm) return;
    var grid = q('[data-dir-grid]'), empty = q('[data-dir-empty]'), countEl = q('[data-dir-count]');
    var all = T5.athletes();
    ['sport', 'position', 'level'].forEach(function (k) {         // keep the menus in step with the roster
      var sel = dirForm.elements[k], cur = sel.value, first = sel.options[0].outerHTML;
      var vals = all.map(function (a) { return a[k]; }).filter(function (v, i, arr) { return v && arr.indexOf(v) === i; }).sort();
      var want = first + vals.map(function (v) { return '<option>' + T5.esc(v) + '</option>'; }).join('');
      if (sel.innerHTML !== want) { sel.innerHTML = want; sel.value = vals.indexOf(cur) >= 0 ? cur : ''; }
    });
    var f = { q: dirForm.elements.q.value.trim().toLowerCase(), sport: dirForm.elements.sport.value, position: dirForm.elements.position.value, level: dirForm.elements.level.value };
    var list = all.filter(function (a) {
      if (f.sport && a.sport !== f.sport) return false;
      if (f.position && a.position !== f.position) return false;
      if (f.level && a.level !== f.level) return false;
      if (f.q) {
        var hay = [a.name, a.nick, a.school, a.location, a.position, a.pos, a.sport, a.level, a.next].join(' ').toLowerCase();
        if (hay.indexOf(f.q) < 0) return false;
      }
      return true;
    });
    var feat = T5.featured();
    list.sort(function (a, b) { return (feat.indexOf(b) >= 0) - (feat.indexOf(a) >= 0); });
    var out = list.map(function (a) { return R.card(a, h); }).join('');
    if (grid.innerHTML !== out) grid.innerHTML = out;
    grid.hidden = !list.length; empty.hidden = !!list.length;
    var filtered = f.q || f.sport || f.position || f.level;
    countEl.textContent = list.length + (list.length === 1 ? ' athlete' : ' athletes') + (filtered ? ' match' + (list.length === 1 ? 'es' : '') : '');
  }
  if (dirForm) {
    dirForm.addEventListener('input', paintDir);
    dirForm.addEventListener('change', paintDir);
    d.addEventListener('click', function (e) { if (e.target.closest('[data-dir-reset]')) { dirForm.reset(); w.setTimeout(paintDir, 0); } });
  }

  /* ---------------------------------------------------------------- athlete profile */
  var pfBox = q('[data-profile]');
  function paintProfile() {
    if (!pfBox) return;
    var a = T5.athlete(T5.pageSlug());
    var out = R.profile(a, h);
    if (pfBox.innerHTML !== out) pfBox.innerHTML = out;
    d.title = (a && a.visible ? a.name + ' | ' + a.position : 'Athlete profile') + ' | TWO5 Sports';
  }

  /* ---------------------------------------------------------------- forms */
  function labelOf(el) {
    var l = el.id && q('label[for="' + el.id + '"]');
    return l ? l.childNodes[0].textContent.trim() : '';
  }
  function problem(el) {
    var v = (el.value || '').trim(), label = labelOf(el);
    if (el.type === 'checkbox') return el.required && !el.checked ? 'Check this box to confirm.' : '';
    if (el.required && !v) {
      if (el.tagName === 'SELECT') return 'Choose ' + (/^[aeiou]/i.test(label) ? 'an ' : 'a ') + label.toLowerCase() + '.';
      if (/^Tell us/.test(label)) return label + ' before sending.';
      if (/^Their/.test(label)) return 'Enter ' + label.toLowerCase() + '.';
      return 'Enter your ' + label.replace(/^Your /, '').toLowerCase() + '.';
    }
    if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter an email address like name@example.com.';
    if (v && el.type === 'url' && !/^https?:\/\/\S+\.\S+/.test(v)) return 'Enter a full link that starts with https://';
    return '';
  }
  function showError(el, msg) {
    var err = d.getElementById(el.id + '-e');
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (err) { err.textContent = msg; err.hidden = !msg; }
  }
  function validate(scope) {
    var bad = null;
    qa('input, select, textarea', scope).forEach(function (el) {
      if (el.disabled || el.type === 'radio' || (el.type === 'checkbox' && !el.required)) return;
      var msg = problem(el);
      if (el.type === 'checkbox') { var ce = q('#jn-gk-e'); if (ce) { ce.textContent = msg; ce.hidden = !msg; } }
      else showError(el, msg);
      if (msg && !bad) bad = el;
    });
    var radios = qa('input[type="radio"][required]', scope);
    if (radios.length && !radios[0].disabled && !q('input[name="' + radios[0].name + '"]:checked', scope)) {
      var re = q('#jn-minor-e'); if (re) { re.textContent = 'Choose yes or no.'; re.hidden = false; }
      if (!bad) bad = radios[0];
    } else if (radios.length) { var re2 = q('#jn-minor-e'); if (re2) re2.hidden = true; }
    return bad;
  }

  qa('[data-form]').forEach(function (form) {
    var kind = form.getAttribute('data-form');
    var sent = form.parentNode.querySelector('[data-sent]');
    var status = q('[data-form-status]', form);
    var steps = qa('[data-step]', form), cur = 0;
    var prog = qa('[data-progress] li', form);
    var guardian = q('[data-guardian]', form);

    function setGuardian() {
      if (!guardian) return;
      var on = !!q('input[name="minor"][value="yes"]:checked', form);
      guardian.hidden = !on;
      qa('input, select', guardian).forEach(function (el) { el.disabled = !on; });
    }
    function showStep(i, focus) {
      cur = i;
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      prog.forEach(function (p, j) { p.classList.toggle('is-on', j === i); p.classList.toggle('is-done', j < i); if (j === i) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
      q('[data-prev]', form).hidden = i === 0;
      q('[data-next]', form).hidden = i === steps.length - 1;
      q('[data-submit]', form).hidden = i !== steps.length - 1;
      if (focus) { var first = q('input:not([disabled]), select:not([disabled]), textarea', steps[i]); if (first) first.focus({ preventScroll: true }); form.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' }); }
    }
    if (steps.length) {
      showStep(0);
      q('[data-next]', form).addEventListener('click', function () {
        var bad = validate(steps[cur]);
        if (bad) { bad.focus(); return; }
        showStep(cur + 1, true);
      });
      q('[data-prev]', form).addEventListener('click', function () { showStep(cur - 1, true); });
      form.addEventListener('change', function (e) { if (e.target.name === 'minor') setGuardian(); });
      setGuardian();
    }
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) showError(e.target, problem(e.target)); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      if (steps.length) {       // check every step, jump to the first with a problem
        for (var i = 0; i < steps.length && !bad; i++) { bad = validate(steps[i]); if (bad) showStep(i); }
      } else bad = validate(form);
      if (bad) { status.textContent = 'Some details need another look. The first one is highlighted.'; status.hidden = false; bad.focus(); return; }
      status.hidden = true;
      var fd = new w.FormData(form), g = function (k) { return (fd.get(k) || '').toString().trim(); };
      var rec, first;
      if (kind === 'brand') {
        var picks = fd.getAll('athletes'); if (!picks.length) picks = ['Open to recommendations'];
        first = g('name').split(' ')[0];
        rec = { type: 'brand', name: g('name'), org: g('org'), email: g('email'), role: g('role'), athletes: picks, campaign: g('campaign'), timeline: g('timeline'), message: g('message'), source: 'Agency site' };
      } else if (kind === 'application') {
        first = g('first');
        var minor = g('minor') === 'yes';
        rec = { type: 'application', name: g('first') + ' ' + g('last'), org: '', email: g('email'), phone: g('phone'), sport: g('sport'), position: g('position'), level: g('level'), gradYear: g('gradYear'), school: g('school'), location: g('location'),
          minor: minor, guardian: minor ? g('guardian') : '', guardianRelation: minor ? g('guardianRelation') : '', guardianEmail: minor ? g('guardianEmail') : '', guardianPhone: minor ? g('guardianPhone') : '',
          commitment: g('commitment'), links: g('links'), help: fd.getAll('help'), message: g('message'), source: 'Agency site' };
      } else {
        first = g('first');
        rec = { type: 'message', name: g('first') + ' ' + g('last'), org: '', email: g('email'), topic: g('topic'), message: g('message'), source: 'Agency site' };
      }
      T5.addInquiry(rec);
      var what = kind === 'brand' ? 'inquiry' : kind === 'application' ? 'application' : 'message';
      q('[data-sent-text]', sent).textContent = 'Thanks, ' + first + '. On the live site your ' + what + ' would go straight to TWO5 Sports. In this demo it is now the newest item in the dashboard inbox' + (rec.minor ? ', with your parent or guardian’s details attached.' : '.');
      form.hidden = true; sent.hidden = false; sent.focus();
      sent.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    });
    if (sent) sent.addEventListener('click', function (e) {
      if (!e.target.closest('[data-again]')) return;
      form.reset(); qa('[aria-invalid]', form).forEach(function (el) { showError(el, ''); });
      sent.hidden = true; form.hidden = false;
      if (steps.length) { setGuardian(); showStep(0, true); } else form.scrollIntoView({ block: 'start' });
    });
  });

  // Arriving from an athlete profile or a service: pre-select what the visitor was looking at.
  (function prefill() {
    var p = new w.URLSearchParams(w.location.search);
    var slug = p.get('athlete'), topic = p.get('topic');
    if (slug) {
      var box = q('input[name="athletes"][data-slug="' + (w.CSS && CSS.escape ? CSS.escape(slug) : slug) + '"]');
      var a = T5.athlete(slug);
      if (!box && a && a.visible) {                    // an athlete added in the dashboard after this page was built
        var row = q('[data-athlete-chips]');
        if (row) { row.insertAdjacentHTML('beforeend', '<label class="chip"><input type="checkbox" name="athletes" value="' + T5.esc(a.name) + '" data-slug="' + T5.esc(a.slug) + '"><span>' + T5.esc(a.name) + '</span></label>'); box = row.lastElementChild.firstElementChild; }
      }
      if (box) { box.checked = true; var open = q('input[name="athletes"][value="Open to recommendations"]'); if (open) open.checked = false; }
    }
    if (topic) { var sel = q('select[name="topic"]'); if (sel) qa('option', sel).forEach(function (o) { if (o.textContent === topic) sel.value = o.value || o.textContent; }); }
  })();

  var nl = q('[data-newsletter]');
  if (nl) nl.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = nl.elements.email, msg = q('[data-newsletter-msg]', nl), v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { msg.textContent = 'Enter an email address like name@example.com.'; msg.classList.add('is-err'); input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    input.removeAttribute('aria-invalid'); msg.classList.remove('is-err');
    T5.subscribe(v);
    msg.textContent = 'You are on the list. This is a demo, so the address is only saved in this browser.';
    nl.reset();
  });

  /* ---------------------------------------------------------------- page-to-page wipe */
  if (!reduced) {
    var wipe = d.createElement('div'); wipe.className = 'pagewipe'; wipe.setAttribute('aria-hidden', 'true'); d.body.appendChild(wipe);
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || a.hasAttribute('data-curtain') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var u; try { u = new w.URL(a.href); } catch (x) { return; }
      if (u.origin !== w.location.origin || (u.pathname === w.location.pathname && u.hash) || /^mailto:|^tel:/.test(a.getAttribute('href'))) return;
      e.preventDefault();
      html.classList.add('is-leaving');
      w.setTimeout(function () { w.location.href = a.href; }, 240);
    });
    w.addEventListener('pageshow', function () { html.classList.remove('is-leaving'); });
  }

  /* ---------------------------------------------------------------- run */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    w.requestAnimationFrame(function () { ticking = false; stuck(); paintWipes(); paintFill(); paintShow(); paintTimeline(); paintSpy(); });
  }
  function refresh() {
    bind(); lists(); splitFill(); paintDir(); paintProfile(); watch(); measureShow();
  }

  if (tl) { tlItems = qa('.tl__item', tl); if (!reduced) tl.classList.add('is-live'); }
  refresh();
  stuck(); paintTimeline(); paintSpy();
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', function () { measureShow(); onScroll(); });
  w.addEventListener('load', function () { measureShow(); paintFill(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { measureShow(); });
  T5.on(refresh);
})(window, document);
