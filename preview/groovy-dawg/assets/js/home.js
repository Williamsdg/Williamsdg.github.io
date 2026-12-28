// Home: hero entrance (one orchestrated moment), confetti burst, category tabs.
(function () {
  const GD = window.GD, { $, $$ } = GD;
  const hero = $('[data-hero]');
  if (hero) {
    const start = () => {
      hero.classList.add('go');
      const cv = $('[data-confetti]', hero);
      const h1 = $('h1', hero).getBoundingClientRect(), hr = hero.getBoundingClientRect();
      setTimeout(() => GD.confetti(cv, { x: h1.left - hr.left + h1.width / 2, y: h1.top - hr.top + h1.height * 0.4 }), 650);
    };
    const go = () => requestAnimationFrame(start);
    if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(go); else go();
  }

  // Tabs (roving tabindex)
  const tabs = $$('[data-tab]');
  function select(tab, focus) {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#shelf-' + t.dataset.tab).hidden = !on; });
    if (focus) tab.focus();
    const shelf = $('#shelf-' + tab.dataset.tab); if (shelf) shelf.scrollLeft = 0;
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });
})();
