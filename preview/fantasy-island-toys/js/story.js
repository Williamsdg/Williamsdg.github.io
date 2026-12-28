/* Story page: timeline arrows */
(function () {
  const t = document.getElementById('timeline');
  const by = d => t.scrollBy({ left: d * t.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  document.getElementById('tl-prev').onclick = () => by(-1);
  document.getElementById('tl-next').onclick = () => by(1);
})();
