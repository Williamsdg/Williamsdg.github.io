/* QR materials page */
(function () {
  var D = window.BGDATA, BG = window.BG, A = window.BGA, U = window.BGU, S = window.BGS, e = BG.esc, $ = U.$, $$ = U.$$;
  function render() {
    var c = BG.content(), ps = c.qr.placements;
    $('[data-signs]').innerHTML = ps.map(function (p, i) { var sz = S.sizes[p.size] || S.sizes.tent; return '<article class="sign' + (sz.w > sz.h ? ' sign-land' : '') + '"><div class="sign-art"><canvas data-sign="' + i + '" width="10" height="10" role="img" aria-label="Printable sign for ' + e(p.name) + ' with the headline What’s Cooking at Big Game and a QR code"></canvas></div><div class="sign-b"><span class="caps">' + e(sz.label) + '</span><h2>' + e(p.name) + '</h2><p>Opens: <b>' + e(S.targetLabel(p.target)) + '</b></p><div class="sign-a"><button type="button" class="btn btn-navy btn-s" data-dl="png:' + i + '">' + A.icon('download') + 'PNG</button><button type="button" class="btn btn-s" data-dl="pdf:' + i + '">' + A.icon('print') + 'Print PDF</button><a class="link" href="go.html?c=' + encodeURIComponent(p.id) + '">Test the link ' + A.icon('chev') + '</a></div></div></article>'; }).join('');
    S.ready(function () {
      $$('[data-sign]').forEach(function (cv) { var p = ps[+cv.getAttribute('data-sign')]; if (p) S.draw(cv, p, 110); });
      var wk = ps.filter(function (p) { return p.id === 'weekly'; })[0] || ps[0], url = S.url(wk), code = window.qrcode(0, 'M'); code.addData(url); code.make();
      var n = code.getModuleCount(), cell = 10, pad = 4, cv = $('[data-test]'), size = (n + pad * 2) * cell; cv.width = cv.height = size; var x = cv.getContext('2d'); x.fillStyle = '#FFFCF5'; x.fillRect(0, 0, size, size); x.fillStyle = '#082D3A';
      for (var r = 0; r < n; r++) for (var cc = 0; cc < n; cc++) if (code.isDark(r, cc)) x.fillRect((cc + pad) * cell, (r + pad) * cell, cell, cell);
      cv.setAttribute('data-url', url); $('[data-test-url]').textContent = url;
    });
  }
  window.BGPAGE = {
    init: function () { document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-dl]'); if (!b) return; var q = b.getAttribute('data-dl').split(':'); S.download(BG.content().qr.placements[+q[1]], q[0]); U.toast(q[0] === 'pdf' ? 'Building a print-ready PDF…' : 'Saving the PNG…'); }); },
    render: render
  };
})();
