// FAQ: filter questions by topic.
(function () {
  const { $$ } = window.GD;
  const btns = $$('[data-ftag]');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', x === b));
    const k = b.dataset.ftag;
    $$('[data-faq] details').forEach(d => { d.hidden = !(k === 'all' || d.dataset.tag === k); });
  }));
})();
