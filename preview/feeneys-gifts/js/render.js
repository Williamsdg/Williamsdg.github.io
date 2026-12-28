/* Shared renderers: used by build.js (Node, for static HTML) and by app.js (browser). */
(function (g) {
  var C = g.FEENEYS_CONFIG || (typeof require !== 'undefined' ? require('./config.js') : null);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(c) { var d = c / 100; return '$' + (d % 1 ? d.toFixed(2) : d.toFixed(0)); }
  function plink(p) { return 'product.html?p=' + encodeURIComponent(p.h); }
  function live(p) { return C.store.live + '/products/' + p.h; }

  var I = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-9.2-9.4C1.7 7.6 3.8 4.6 7 4.6c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.2 0 5.3 3 4.2 6.3-1.6 4.8-9.2 9.4-9.2 9.4z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2H6.2L5 8z"/><path d="M9 10V6.8a3 3 0 0 1 6 0V10"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.6 4.2-2.3 1.5a11 11 0 0 0 6 6l1.5-2.3L20 15v4a1.6 1.6 0 0 1-1.7 1.6C10.4 20.1 3.9 13.6 3.4 5.7A1.6 1.6 0 0 1 5 4z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5"/><path d="M2.5 9h19M12 9v11.5M12 9c-1.5-3.5-6-4.6-6-1.9C6 9 12 9 12 9zm0 0c1.5-3.5 6-4.6 6-1.9C18 9 12 9 12 9z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.3h-3c-3.3 0-4 2.4-4 4v2.2H8V12h2v9.7h4V12h2.7l.4-3.5H14z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1"/></svg>'
  };

  /* hand-drawn style botanicals, stroked in currentColor */
  var ART = {
    magnolia: '<svg class="art art-magnolia" viewBox="0 0 220 160" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M8 150c30-18 62-30 98-44 26-10 52-26 74-48"/>' +
      '<path d="M44 132c-6-16-2-34 12-46 6 18 2 34-12 46z"/><path d="M50 128c0-12 2-24 6-40"/>' +
      '<path d="M70 120c4-20 20-32 40-34-6 18-20 30-40 34z"/><path d="M76 116c10-10 20-18 32-26"/>' +
      '<path d="M120 100c18-8 38-4 50 8-18 6-36 4-50-8z"/><path d="M126 101c14 0 28 2 40 7"/>' +
      '<path d="M178 58c-6-14-20-20-30-18 2 12 14 20 30 18z"/>' +
      '<path d="M180 58c4-18 16-30 28-32-2 14-12 26-28 32z"/>' +
      '<path d="M181 57c-14 6-22 18-22 30 12-4 20-14 22-30z"/>' +
      '<path d="M182 56c10 6 18 16 18 28-10-4-16-14-18-28z"/>' +
      '<path d="M181 57c-2-14 2-26 10-34 4 12 0 24-10 34z"/><circle cx="181" cy="57" r="2.2"/></svg>',
    bow: '<svg class="art art-bow" viewBox="0 0 120 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M60 34C44 16 18 6 12 18c-6 13 20 22 48 16z"/><path d="M60 34c16-18 42-28 48-16 6 13-20 22-48 16z"/>' +
      '<path d="M54 32c-2 4-2 8 0 10h12c2-2 2-6 0-10z"/><path d="M56 42c-8 12-18 24-26 34M64 42c8 12 18 24 26 34"/>' +
      '<path d="M30 76l6-2 -2 6M90 76l-6-2 2 6"/></svg>',
    sprig: '<svg class="art art-sprig" viewBox="0 0 60 120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M30 118C30 80 28 44 32 4"/><path d="M30 92c-10-4-16-12-16-22 10 4 16 12 16 22z"/><path d="M30 76c10-4 16-12 16-22-10 4-16 12-16 22z"/>' +
      '<path d="M30 58c-9-4-14-11-14-20 9 4 14 11 14 20z"/><path d="M31 42c9-4 13-10 13-19-9 4-13 10-13 19z"/><path d="M32 24c-6-3-9-8-9-14 6 3 9 8 9 14z"/></svg>'
  };

  function tile(p, o) {
    o = o || {};
    var img2 = p.img[1] ? '<img class="pt-img2" src="' + esc(p.img[1]) + '" alt="" loading="lazy" decoding="async" width="760" height="760">' : '';
    var sale = p.cp && p.cp > p.p ? ' <s>' + money(p.cp) + '</s>' : '';
    var from = p.vars && p.vars.length > 1 && p.vars.some(function (v) { return v.p !== p.p; }) ? 'From ' : '';
    return '<article class="pt' + (o.cls ? ' ' + o.cls : '') + '" data-id="' + p.id + '">' +
      '<a class="pt-media" href="' + plink(p) + '" tabindex="-1" aria-hidden="true">' +
      '<img class="pt-img" src="' + esc(p.img[0]) + '" alt="" loading="lazy" decoding="async" width="760" height="760">' + img2 + '</a>' +
      '<button class="pt-heart" type="button" data-wish="' + p.id + '" aria-pressed="false"><span class="sr">Save ' + esc(p.t) + ' to your wishlist</span>' + I.heart + '</button>' +
      '<div class="pt-actions"><button class="pt-btn" type="button" data-quick="' + p.id + '">Quick view<span class="sr"> of ' + esc(p.t) + '</span></button>' +
      '<button class="pt-btn pt-add" type="button" data-add="' + p.id + '">' + (p.vars && p.vars.length > 1 ? 'Choose' : 'Add to bag') + '<span class="sr"> ' + esc(p.t) + '</span></button></div>' +
      '<div class="pt-meta"><p class="pt-vendor">' + esc(p.v) + '</p><h3 class="pt-title"><a href="' + plink(p) + '">' + esc(p.t) + '</a></h3>' +
      '<p class="pt-price">' + from + money(p.p) + sale + '</p>' + (o.why ? '<p class="pt-why">' + esc(o.why) + '</p>' : '') + '</div></article>';
  }

  function chips(name, list, sel) {
    return list.map(function (x) {
      return '<label class="chip"><input type="radio" name="' + name + '" value="' + x.k + '"' + (sel === x.k ? ' checked' : '') + '><span>' + esc(x.n) + '</span></label>';
    }).join('');
  }

  /* The gift finder: a hanging gift tag that fills itself in by hand as you choose. */
  function finder(o) {
    o = o || {};
    return '<div class="gf" data-finder' + (o.full ? ' data-full' : '') + '>' +
      '<div class="gf-tagwrap" aria-hidden="true"><div class="gf-string"></div>' +
      '<div class="gf-tag"><span class="gf-hole"></span>' +
      '<p class="gf-line"><span class="gf-k">To</span><span class="gf-v" data-tag="rec">&nbsp;</span></p>' +
      '<p class="gf-line"><span class="gf-k">For</span><span class="gf-v" data-tag="occ">&nbsp;</span></p>' +
      '<p class="gf-line"><span class="gf-k">Spend</span><span class="gf-v" data-tag="budget">&nbsp;</span></p>' +
      '<p class="gf-sig">wrapped by Feeney’s</p></div></div>' +
      '<form class="gf-form" novalidate>' +
      '<fieldset><legend>Who is it for?</legend><div class="chips">' + chips('rec', C.rec, o.rec) + '</div></fieldset>' +
      '<fieldset><legend>What’s the occasion?</legend><div class="chips">' + chips('occ', C.occ, o.occ) + '</div></fieldset>' +
      '<fieldset><legend>What would you like to spend?</legend><div class="chips">' + chips('budget', C.budget, o.budget) + '</div></fieldset>' +
      '<div class="gf-foot"><button class="btn btn-ghost-light gf-reset" type="reset">Start over</button></div>' +
      '</form>' +
      '<div class="gf-results" aria-live="polite"><p class="gf-prompt">Choose who it’s for, the occasion and a budget. Gifts from the shop appear here as you go.</p></div>' +
      '</div>';
  }

  var R = { esc: esc, money: money, plink: plink, live: live, I: I, ART: ART, tile: tile, finder: finder };
  g.FEENEYS_RENDER = R;
  if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
