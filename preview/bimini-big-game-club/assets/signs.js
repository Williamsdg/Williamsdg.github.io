/* Branded QR signage: drawn on canvas so the preview, the PNG and the print-ready PDF are the same artwork. */
(function () {
  var D = window.BGDATA, BG = window.BG;
  var S = window.BGS = {};
  S.sizes = {
    tent: { w: 4, h: 6, label: '4 × 6 in table tent' }, card: { w: 5, h: 7, label: '5 × 7 in card' },
    slip: { w: 7, h: 5, label: '7 × 5 in dock sign' }, poster: { w: 8.500, h: 11, label: '8.5 × 11 in poster' }
  };
  S.url = function (p) { return D.biz.preview + 'go.html?c=' + encodeURIComponent(p.id); };
  S.targetLabel = function (t) { var m = D.content.qr.targets.filter(function (x) { return x[0] === t; })[0]; return m ? m[1] : t; };
  var logo = null, logoReady = false, fontsReady = false, started = false, waiters = [];
  function flush() { if (logoReady && fontsReady) waiters.splice(0).forEach(function (f) { f(); }); }
  S.ready = function (cb) {
    waiters.push(cb); if (logoReady && fontsReady) return flush(); if (started) return; started = true;
    logo = new Image(); logo.onload = logo.onerror = function () { logoReady = true; flush(); }; logo.src = 'img/logo.png';
    var done = function () { fontsReady = true; flush(); };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("600 80px 'Fraunces'"), document.fonts.load("italic 500 80px 'Fraunces'"), document.fonts.load("60px 'Yellowtail'"), document.fonts.load("700 30px 'Instrument Sans'"), document.fonts.load("500 30px 'Instrument Sans'")]).then(done, done); else done();
    setTimeout(done, 3500);
  };
  function fit(ctx, text, max, size, font) { do { ctx.font = font.replace('%', size); if (ctx.measureText(text).width <= max) break; size -= 1; } while (size > 8); return size; }
  function wrap(ctx, text, x, y, max, lh, align) { var words = String(text).split(' '), ln = '', lines = []; words.forEach(function (w) { var t = ln ? ln + ' ' + w : w; if (ctx.measureText(t).width > max && ln) { lines.push(ln); ln = w; } else ln = t; }); if (ln) lines.push(ln); lines.forEach(function (l, i) { ctx.fillText(l, x, y + i * lh); }); return y + lines.length * lh; }
  var MARLIN = ['M6 104c30-3 62-5 96-8 6-10 16-20 30-25 22-8 54-7 86-1 40 7 78 17 112 22 16-20 34-38 58-52-7 22-12 42-10 60 2 20 10 40 22 62-26-14-46-32-64-52-30 12-64 26-104 34-36 7-72 8-98-2-12-5-20-14-24-24-4-2-10-6-16-9-28-2-58-3-88-5z', 'M128 74c2-24 10-48 26-66 4 20 12 36 28 46 22 6 60 8 96 20-34-3-70-10-106-9-18 0-32 3-44 9z', 'M150 134c14 18 30 38 52 52-8-22-18-40-30-54zM138 140c0 16 2 32 10 46 2-16 2-30 0-44zM268 146c8 12 18 20 30 26-4-12-8-22-14-30z'];
  function marlin(ctx, x, y, w, rot, color) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); var s = w / 420; ctx.scale(-s, s); ctx.translate(-210, -105); ctx.fillStyle = color; MARLIN.forEach(function (d) { ctx.fill(new Path2D(d)); }); ctx.restore(); }

  S.draw = function (cv, p, pxPerIn) {
    var sz = S.sizes[p.size] || S.sizes.tent, W = Math.round(sz.w * pxPerIn), H = Math.round(sz.h * pxPerIn), land = sz.w > sz.h, u = (land ? H : W) / 1000;
    cv.width = W; cv.height = H; var ctx = cv.getContext('2d');
    var SER = "'Fraunces', Georgia, serif", SAN = "'Instrument Sans', Arial, sans-serif", HAND = "'Yellowtail', cursive";
    ctx.fillStyle = '#082D3A'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(131,223,213,.07)'; ctx.lineWidth = Math.max(1, u); for (var gx = 0; gx < W; gx += 60 * u) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); } for (var gy = 0; gy < H; gy += 60 * u) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    ctx.strokeStyle = '#C49A51'; ctx.lineWidth = 5 * u; ctx.strokeRect(34 * u, 34 * u, W - 68 * u, H - 68 * u); ctx.lineWidth = 1.500 * u; ctx.strokeRect(48 * u, 48 * u, W - 96 * u, H - 96 * u);
    // QR
    var code = window.qrcode(0, 'M'); code.addData(S.url(p)); code.make(); var n = code.getModuleCount();
    var qs = land ? H * .560 : Math.min(W * .560, H * .340), qx, qy;
    var tx, tw, ty;   // text block
    if (land) { qx = W - qs - 110 * u; qy = (H - qs) / 2 - 16 * u; tx = 96 * u; tw = qx - tx - 60 * u; ty = 150 * u; }
    else { qx = (W - qs) / 2; qy = H * .500; tx = 90 * u; tw = W - 180 * u; ty = 120 * u; }
    // brand line
    var ls = 92 * u; if (logoReady && logo.naturalWidth) { ctx.fillStyle = '#FFFCF5'; ctx.beginPath(); ctx.arc(tx + ls / 2, ty + ls / 2, ls / 2 + 4 * u, 0, 7); ctx.fill(); ctx.drawImage(logo, tx, ty, ls, ls); }
    ctx.fillStyle = '#E4C98F'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = '700 ' + (26 * u) + 'px ' + SAN; try { ctx.letterSpacing = (5 * u) + 'px'; } catch (er) { }
    ctx.fillText('BIMINI BIG GAME CLUB', tx + ls + 22 * u, ty + 42 * u); ctx.fillStyle = 'rgba(255,252,245,.75)'; ctx.font = '600 ' + (19 * u) + 'px ' + SAN; ctx.fillText('RESORT & MARINA · ALICE TOWN', tx + ls + 22 * u, ty + 74 * u); try { ctx.letterSpacing = '0px'; } catch (er) { }
    // headline
    var hy = ty + ls + (land ? 120 : 150) * u, hs = fit(ctx, 'What’s Cooking', tw, (land ? 104 : 128) * u, '600 %px ' + SER);
    ctx.fillStyle = '#FFFCF5'; ctx.font = '600 ' + hs + 'px ' + SER; ctx.fillText('What’s Cooking', tx, hy);
    ctx.fillStyle = '#E4C98F'; ctx.font = 'italic 500 ' + hs + 'px ' + SER; ctx.fillText('at Big Game?', tx, hy + hs * .980);
    ctx.fillStyle = '#83DFD5'; ctx.font = (46 * u) + 'px ' + HAND; var ey = wrap(ctx, p.line || '', tx, hy + hs * .980 + 82 * u, tw, 54 * u);
    marlin(ctx, land ? tx + tw - 120 * u : W - 190 * u, land ? H - 290 * u : ty + 60 * u, (land ? 200 : 230) * u, -.350, 'rgba(22,184,176,.9)');
    // QR panel
    var pad = 26 * u; ctx.fillStyle = '#FFFCF5'; ctx.fillRect(qx - pad, qy - pad, qs + pad * 2, qs + pad * 2);
    var cell = qs / n; ctx.fillStyle = '#082D3A'; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (code.isDark(r, c)) ctx.fillRect(qx + c * cell - .300, qy + r * cell - .300, cell + .600, cell + .600);
    ctx.fillStyle = '#EF7656'; ctx.textAlign = 'center'; ctx.font = '700 ' + (25 * u) + 'px ' + SAN; try { ctx.letterSpacing = (5 * u) + 'px'; } catch (er) { } ctx.fillText('POINT YOUR CAMERA HERE', qx + qs / 2, qy + qs + pad + 50 * u); try { ctx.letterSpacing = '0px'; } catch (er) { }
    // footer
    ctx.textAlign = land ? 'left' : 'center'; var fx = land ? tx : W / 2, fy = H - 118 * u;
    ctx.fillStyle = '#FFFCF5'; ctx.font = '500 ' + (30 * u) + 'px ' + SER; ctx.fillText('Tonight’s special  ·  Every menu  ·  Marina map', fx, land ? Math.max(ey + 40 * u, fy) : fy);
    ctx.fillStyle = 'rgba(255,252,245,.65)'; ctx.font = '500 ' + (19 * u) + 'px ' + SAN; ctx.fillText('Updated by the Big Game team. This code never needs reprinting.', fx, (land ? Math.max(ey + 40 * u, fy) : fy) + 36 * u);
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(228,201,143,.7)'; ctx.font = '600 ' + (14 * u) + 'px ' + SAN; ctx.fillText('SIGN: ' + String(p.name).toUpperCase(), W - 62 * u, H - 60 * u); ctx.textAlign = 'left';
    cv.setAttribute('data-url', S.url(p));
    return { W: W, H: H, inW: sz.w, inH: sz.h };
  };

  /* A one-page PDF with the artwork placed at exact print size. */
  S.pdfBlob = function (cv, inW, inH) {
    var jpeg = atob(cv.toDataURL('image/jpeg', .920).split(',')[1]), img = new Uint8Array(jpeg.length); for (var i = 0; i < jpeg.length; i++) img[i] = jpeg.charCodeAt(i);
    var wpt = (inW * 72).toFixed(2), hpt = (inH * 72).toFixed(2), enc = function (s) { var a = new Uint8Array(s.length); for (var k = 0; k < s.length; k++) a[k] = s.charCodeAt(k) & 255; return a; };
    var parts = [], offs = [], pos = 0, push = function (x) { var a = typeof x === 'string' ? enc(x) : x; parts.push(a); pos += a.length; };
    var content = 'q ' + wpt + ' 0 0 ' + hpt + ' 0 0 cm /Im0 Do Q';
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    offs[1] = pos; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offs[2] = pos; push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    offs[3] = pos; push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wpt + ' ' + hpt + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n');
    offs[4] = pos; push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n'); push(img); push('\nendstream\nendobj\n');
    offs[5] = pos; push('5 0 obj\n<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream\nendobj\n');
    var xref = pos, pad10 = function (n) { return ('0000000000' + n).slice(-10); };
    push('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(function (k) { return pad10(offs[k]) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  };
  S.download = function (p, kind) {
    S.ready(function () {
      var cv = document.createElement('canvas'), r = S.draw(cv, p, 300), name = 'big-game-qr-' + p.id;
      if (kind === 'pdf') window.BGU.download(name + '.pdf', S.pdfBlob(cv, r.inW, r.inH));
      else cv.toBlob(function (b) { window.BGU.download(name + '.png', b); }, 'image/png');
    });
  };
})();
