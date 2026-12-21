/* Printable inventory tags with QR codes (concept). */
(function () {
  'use strict';
  var SC = window.SC, esc = SC.esc, q = new URLSearchParams(location.search);
  var ids = (q.get('ids') || '').split(',').filter(Boolean);
  var list = ids.length ? ids.map(SC.item).filter(Boolean) : SC.items().filter(function (i) { return i.status === 'available' && i.kind === 'found'; });
  function qr(url) { var c = qrcode(0, 'M'); c.addData(url); c.make(); return c.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  document.querySelector('[data-count]').textContent = list.length + (list.length === 1 ? ' tag' : ' tags');
  document.querySelector('[data-tags]').innerHTML = list.length ? list.map(function (it) {
    var n = 'No. ' + parseInt(it.id.replace(/\D/g, ''), 10);
    return '<article class="ptag"><div class="no">' + n + '</div><div><h2>' + esc(it.title) + '</h2><div class="meta">' + esc([it.era, it.dims, it.materials].filter(Boolean).join('. ')) + '</div><div class="pr">' + esc(it.status === 'sold' ? 'Sold' : SC.priceText(it)) + '</div></div><div class="qr" role="img" aria-label="QR code for ' + esc(it.title) + '">' + qr(SC.pieceUrl(it)) + '</div><div class="scan">Scan for photos and the story</div><footer>Sienna Cloud Creative, 113 N. Three Notch St., Troy</footer></article>';
  }).join('') : '<p class="tags-note">No pieces chosen. Go back to the dashboard and select some.</p>';
  document.title = list.length + ' printable tags | Sienna Cloud Creative (concept)';
})();
