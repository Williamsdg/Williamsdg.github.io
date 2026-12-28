/* Homepage: hero parallax + window display, product rails, educational and outdoor filters. */
(function () {
  const { $, $$, card, initRails, esc } = FITUI;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = $('.hero');

  /* parallax: pointer on desktop, scroll everywhere (one rAF, CSS does the maths) */
  if (hero && !reduce) {
    let px = 0, py = 0, sy = 0, raf = 0;
    const paint = () => { raf = 0; hero.style.setProperty('--px', px.toFixed(3)); hero.style.setProperty('--py', py.toFixed(3)); hero.style.setProperty('--sy', sy.toFixed(1)); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; ask();
    });
    hero.addEventListener('pointerleave', () => { px = py = 0; ask(); });
    addEventListener('scroll', () => { const y = scrollY; if (y < innerHeight * 1.2) { sy = y; ask(); } }, { passive: true });
  }

  /* motion pause button (WCAG 2.2.2) */
  const mb = $('#motion-btn');
  if (mb) {
    const set = off => { hero.classList.toggle('motion-off', off); mb.setAttribute('aria-pressed', off); mb.querySelector('span').textContent = off ? 'Start the train' : 'Pause the train'; };
    if (reduce) mb.hidden = true;
    mb.addEventListener('click', () => set(mb.getAttribute('aria-pressed') !== 'true'));
  }

  /* window display tooltips */
  const tip = $('#win-tip'), stage = $('.hero-stage');
  if (tip && stage) {
    const show = a => {
      const r = a.getBoundingClientRect(), s = stage.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(a.dataset.price)}</b>${esc(a.dataset.name)}`;
      tip.style.left = (r.left - s.left + r.width / 2) + 'px'; tip.style.top = (r.top - s.top) + 'px'; tip.hidden = false;
    };
    $$('.win-toy').forEach(a => {
      a.addEventListener('mouseenter', () => show(a)); a.addEventListener('focus', () => show(a));
      a.addEventListener('mouseleave', () => { tip.hidden = true; }); a.addEventListener('blur', () => { tip.hidden = true; });
    });
  }

  /* rails */
  const C = window.FIT_CURATED || null;
  const pick = (list, n) => list.map(h => FIT.get(h)).filter(Boolean).slice(0, n);
  const best = FIT.all().filter(p => p.flags & FIT.F.BEST);
  const BEST = best.length ? best : FIT.all().slice(0, 12);
  const newest = FIT.filter({ flags: ['new'], sort: 'new' }).filter(p => FIT.M.cats[p.cat] !== 'Jewelry & accessories' && p.ratio >= .6 && p.ratio <= 1.6);
  const fill = (id, list) => { const el = $('#' + id); if (el) el.innerHTML = list.map((p, i) => card(p, { eager: i < 4 })).join(''); };
  fill('rail-best', BEST.slice(0, 18));
  fill('rail-new', newest.slice(0, 16));
  initRails(document);

  /* educational toys: skill chips filter live */
  const SKILL_NOTES = {
    all: ['All learning toys', 'STEM kits, logic games, early learning and books, all in one place.'],
    'Creative Play': ['Creative play', 'Open-ended toys with no single right answer: craft kits, building sets, pretend play.'],
    'Motor Skills': ['Motor skills', 'Grabbing, stacking, threading and balancing for hands and bodies that are still learning.'],
    'Logical Thought': ['Logical thought', 'Puzzles, strategy games and brain teasers that reward thinking a step ahead.'],
    'Language Development': ['Language development', 'Books, storytelling and talking toys that grow vocabulary.'],
    'Visual Learning': ['Visual learning', 'Shapes, colors, patterns and picture play.'],
    'Cooperative Play': ['Cooperative play', 'Games and sets meant for two or more, where kids win together.'],
    'Independent Play': ['Independent play', 'Toys a child can happily take on alone.'],
  };
  const eduEl = $('#edu-cards');
  const showEdu = skill => {
    const opts = skill === 'all' ? { flags: ['edu'] } : { skills: [+skill] };
    const ALL = FIT.filter(opts), L = ALL.filter(p => p.ratio >= .55 && p.ratio <= 1.7);
    eduEl.innerHTML = L.slice(0, 6).map(p => card(p)).join('');
    const key = skill === 'all' ? 'all' : FIT.M.skills[+skill];
    const n = SKILL_NOTES[key] || [key, ''];
    $('#skill-note').innerHTML = `<b>${esc(n[0])}</b>${esc(n[1])} ${ALL.length} toys.`;
    $('#edu-more').href = skill === 'all' ? 'shop.html?show=edu' : 'shop.html?skill=' + skill;
    $('#edu-more').textContent = skill === 'all' ? 'See every learning toy' : 'See all ' + ALL.length + ' toys for ' + n[0].toLowerCase();
  };
  $$('[data-skill]').forEach(b => b.addEventListener('click', () => {
    $$('[data-skill]').forEach(x => x.setAttribute('aria-pressed', x === b)); showEdu(b.dataset.skill);
  }));
  if (eduEl) showEdu('all');

  /* outdoor */
  const OUT = { kite: /kite/i, bubble: /bubble/i, ball: /\bball|catch|frisbee|aerobie|disc\b|ollyball/i, water: /water|splash|squirt|pool|beach|sand/i };
  const outEl = $('#out-cards');
  const showOut = k => {
    let L = FIT.filter({ flags: ['outdoor'] }).filter(p => p.ratio >= .55 && p.ratio <= 1.7);
    if (k === 'sports') L = L.filter(p => p.ints >> FIT.intIdx('sports') & 1);
    else if (OUT[k]) L = L.filter(p => OUT[k].test(p.t));
    outEl.innerHTML = L.slice(0, 8).map(p => card(p)).join('') || '<p class="muted">Nothing here right now. Try another idea.</p>';
  };
  $$('[data-out]').forEach(b => b.addEventListener('click', () => {
    $$('[data-out]').forEach(x => x.setAttribute('aria-pressed', x === b)); showOut(b.dataset.out);
  }));
  if (outEl) showOut('all');
  FITUI.syncButtons();
})();
