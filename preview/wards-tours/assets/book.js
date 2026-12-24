/* Book Now page: shows Ward's existing Bokun booking pages inside the site.
   Nothing here handles dates, prices or payment. */
(function () {
  var WT = window.WT, $ = WT.$, $$ = WT.$$, frame = $('#bookframe'); if (!frame) return;
  function show(key) {
    var tabs = $$('[data-book-tab]'), t = tabs.filter(function (b) { return b.dataset.bookTab === key; })[0] || tabs[0];
    tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b === t)); });
    if (frame.getAttribute('src') !== t.dataset.url) frame.src = t.dataset.url;
    $('#book-open').href = t.dataset.url;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book-tab]');
    if (b) { history.replaceState(null, '', '#' + b.dataset.bookTab); show(b.dataset.bookTab); }
  });
  var start = function () { show(location.hash.slice(1) || 'all'); };
  document.addEventListener('wt:applied', start);
  if (WT.content) start();
})();
