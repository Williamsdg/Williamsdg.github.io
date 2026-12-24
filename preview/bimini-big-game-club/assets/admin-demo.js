/* Big Game Management: the guided demonstration, "Change Tonight's Special". */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, ADM = window.ADM, e = BG.esc, $ = U.$, $$ = U.$$;
  var step = 0, done = {}, raf, el = null;
  var SAMPLE = 'Sample edit for this demonstration: join us on the deck for a real Bahamian fish fry, with whole snapper coming out of the fryer from half past five.';
  var STEPS = [
    { t: 'Pick the night', d: 'Every night of the week has its own page. Tap <b>Friday</b>, the Bimini Fish Fry.', sel: '.daytab[data-day="fri"]', auto: function () { ADM.day = 'fri'; ADM.render(); }, ok: function () { return ADM.day === 'fri'; } },
    { t: 'Rewrite the description', d: 'Click into the description and type. There is no save button: it is kept as a draft as you go.', sel: '[data-tour="desc"]', auto: function () { setField('week.fri.desc', SAMPLE); }, ok: function () { return ADM.draft().week.fri.desc !== ADM.live().week.fri.desc; } },
    { t: 'Change the serving time', d: 'Say the fryer is starting early this week. Change <b>Serving from</b> to a sample time.', sel: '[data-tour="time"]', auto: function () { setField('week.fri.from', '17:30'); }, ok: function () { var a = ADM.draft().week.fri, b = ADM.live().week.fri; return a.from !== b.from || a.to !== b.to || a.timeNote !== b.timeNote; } },
    { t: 'Swap the featured photo', d: 'Press <b>Change photo</b> and choose another from the club’s own gallery, or upload one from your phone.', sel: '[data-tour="photo"]', auto: function () { ADM.edit(function (d) { d.week.fri.img = d.week.fri.img === 'fishfry2' ? 'fishfry' : 'fishfry2'; }, { render: true }); }, ok: function () { return ADM.draft().week.fri.img !== ADM.live().week.fri.img; } },
    { t: 'Check it on a phone', d: 'This is exactly what a guest will see. It is still only your draft: nothing is public yet.', sel: '[data-tour="phone"]', auto: function () { }, ok: function () { return true; }, free: true },
    { t: 'Press Publish', d: 'One button. Press <b>Publish</b> at the top of the screen.', sel: '.adm-top [data-publish]', auto: function () { ADM.publish(); }, ok: function () { return !!done.published; } },
    { t: 'It’s live', final: true }
  ];
  function setField(path, v) { ADM.edit(function (d) { ADM.setP(d, path, v); }, { force: true }); var inp = document.querySelector('[data-path="' + path + '"]'); if (inp) { inp.value = v; inp.classList.add('flash'); setTimeout(function () { inp.classList.remove('flash'); }, 900); } var tag = $('.formhead-a'); if (tag) tag.innerHTML = '<span class="tag tag-draft">Unpublished changes</span>'; }

  function place() {
    if (!el || el.hidden) return; var s = STEPS[step], ring = $('.tour-ring', el), t = s.sel && document.querySelector(s.sel);
    if (!t || s.final) { ring.style.display = 'none'; return; }
    var r = t.getBoundingClientRect(); ring.style.display = 'block'; ring.style.left = (r.left - 8) + 'px'; ring.style.top = (r.top - 8) + 'px'; ring.style.width = (r.width + 16) + 'px'; ring.style.height = (r.height + 16) + 'px';
  }
  function loop() { place(); raf = window.requestAnimationFrame(loop); }
  function show() {
    var s = STEPS[step], card = $('.tour-card', el); el.classList.toggle('is-final', !!s.final);
    if (s.final) {
      card.innerHTML = '<div class="tour-final"><div class="tf-text"><span class="tour-n">Step 7 of 7</span><h2>It’s live.</h2><p>That is the whole job: pick the night, change it, publish. The phone on the right is the <b>public dining guide</b>, and it already shows your change.</p><p>Open the guide in another tab, or on another screen, and watch it update the moment you publish.</p>' +
        '<div class="tour-actions"><a class="abtn abtn-pub" href="index.html?day=fri#tonight" target="bgc-public">' + A.icon('ext') + 'Open the public guide</a><button type="button" class="abtn" data-tour-reset>' + A.icon('undo') + 'Reset demo</button><button type="button" class="abtn" data-tour-end>Finish</button></div>' +
        '<p class="tour-fine">' + A.icon('info') + 'This demonstration uses data saved in this browser. No real restaurant information has been changed.</p></div>' + ADM.phone(ADM.frameSrc('index.html#tonight', 'day=fri', false), 'phone-sm tour-phone') + '</div>';
    } else {
      var ok = s.ok();
      card.innerHTML = '<div class="tour-head"><span class="tour-n">Step ' + (step + 1) + ' of ' + STEPS.length + '</span><span class="tour-name">Change Tonight’s Special</span><button type="button" class="tour-x" data-tour-end aria-label="Close the guided demo">' + A.icon('x') + '</button></div>' +
        '<div class="tour-prog"><i style="width:' + ((step + (ok ? 1 : .300)) / STEPS.length * 100).toFixed(0) + '%"></i></div><h2>' + s.t + '</h2><p>' + s.d + '</p>' +
        '<div class="tour-actions">' + (step ? '<button type="button" class="abtn" data-tour-back>Back</button>' : '') + (s.free ? '' : '<button type="button" class="abtn" data-tour-auto' + (ok ? ' disabled' : '') + '>' + A.icon('play') + 'Do it for me</button>') + '<button type="button" class="abtn abtn-pub" data-tour-next' + (ok ? '' : ' disabled') + '>' + (ok && !s.free ? A.icon('check') + 'Done. Next' : 'Next') + '</button></div>';
      var t = document.querySelector(s.sel); if (t) { var r = t.getBoundingClientRect(); if (r.top < 150 || r.bottom > window.innerHeight - 230) window.scrollTo({ top: Math.max(0, window.scrollY + r.top - 190), behavior: U.reduce ? 'auto' : 'smooth' }); }
    }
    place();
  }
  function go(n) { step = Math.max(0, Math.min(STEPS.length - 1, n)); if (ADM.route !== 'weekly') { ADM.route = 'weekly'; ADM.render(); } if (step > 0 && ADM.day !== 'fri') { ADM.day = 'fri'; ADM.render(); } show(); }
  function end() { ADM.touring = false; if (el) el.hidden = true; window.cancelAnimationFrame(raf); document.body.classList.remove('is-touring'); ADM.tourEvent = null; ADM.onPublish = null; try { history.replaceState(null, '', '#weekly'); } catch (er) { } }

  ADM.startDemo = function () {
    el = $('[data-tourbox]'); el.hidden = false; el.innerHTML = '<div class="tour-ring"></div><div class="tour-card" role="dialog" aria-label="Guided demonstration: Change Tonight’s Special" aria-live="polite"></div>';
    ADM.touring = true; done = {}; document.body.classList.add('is-touring'); ADM.closePreview();
    ADM.tourEvent = function () { if (!STEPS[step].final) setTimeout(show, 30); };
    ADM.onPublish = function () { done.published = true; if (ADM.touring) { ADM.render(); go(STEPS.length - 1); } };
    try { history.replaceState(null, '', '#demo'); } catch (er) { }
    window.cancelAnimationFrame(raf); loop(); go(ADM.day === 'fri' && false ? 1 : 0);
  };
  document.addEventListener('click', function (ev) {
    if (!ADM.touring) return; var t = ev.target;
    if (t.closest('[data-tour-end]')) return end();
    if (t.closest('[data-tour-back]')) return go(step - 1);
    if (t.closest('[data-tour-next]')) return go(step + 1);
    if (t.closest('[data-tour-auto]')) { STEPS[step].auto(); return setTimeout(show, 60); }
    if (t.closest('[data-tour-reset]')) { BG.reset(); ADM.undo = []; done = {}; ADM.render(); U.toast('Demo reset. The fish fry is back to the club’s published details.'); return go(0); }
  });
  document.addEventListener('keydown', function (ev) { if (ADM.touring && ev.key === 'Escape' && !document.querySelector('.dlg-back')) end(); });
})();
