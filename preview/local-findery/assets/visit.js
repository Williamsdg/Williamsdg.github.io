/* Visit page: local vendors and brands from the catalog, demo contact form. */
(function () {
  'use strict';
  var $ = LF.$, $$ = LF.$$, esc = LF.esc, D = LF.D;

  $('[data-vendors]').innerHTML = D.locals.map(function (l, i) {
    var ps = LF.filter({ l: [i] }).filter(LF.giftable).slice(0, 3);
    return '<li><a class="vv" href="shop.html?l=' + i + '"><span class="vv-imgs" aria-hidden="true">' +
      ps.map(function (p) { return '<img src="' + LF.pimg(p, 300) + '" alt="" loading="lazy">'; }).join('') + '</span>' +
      '<span class="vv-t">' + esc(l.label) + '</span><span class="vv-n">' + LF.plural(l.n, 'piece') + ' in stock</span></a></li>';
  }).join('');

  var counts = {};
  LF.P.forEach(function (p) { if (p.b > -1) counts[p.b] = (counts[p.b] || 0) + 1; });
  $('[data-brands]').innerHTML = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 14).map(function (b) {
    return '<li><a class="chip" href="shop.html?b=' + b + '">' + esc(D.brands[b].label) + ' <span class="n">' + counts[b] + '</span></a></li>';
  }).join('');

  var form = $('[data-contact]');
  function err(i, msg) {
    var e = i.parentNode.querySelector('.err');
    if (e) { e.textContent = msg || ''; e.hidden = !msg; e.id = i.id + '-err'; }
    i.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) i.setAttribute('aria-describedby', i.id + '-err'); else i.removeAttribute('aria-describedby');
  }
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') err(e.target, ''); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    $$('[required]', form).forEach(function (i) {
      var v = i.value.trim(), m = '';
      if (!v) m = i.id === 'c-msg' ? 'Write a short message.' : 'Enter your ' + i.previousElementSibling.textContent.toLowerCase() + '.';
      else if (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) m = 'Enter an email like name@example.com.';
      err(i, m);
      if (m && !bad) bad = i;
    });
    if (bad) { bad.focus(); return; }
    var name = form.elements.name.value.trim().split(' ')[0];
    var done = $('[data-contact-done]');
    done.innerHTML = '<p class="h3">Thanks, ' + esc(name) + '.</p><p>This is a demo form, so nothing was sent. On the live site your note would go to info@shopthelocalfindery.com. For now, call <a href="tel:+12565884841">256-588-4841</a>.</p><button class="textbtn" type="button" data-contact-again>Write another note</button>';
    done.hidden = false;
    $$('.form-grid, .vc-act', form).forEach(function (el) { el.hidden = true; });
    done.focus();
  });
  form.addEventListener('click', function (e) {
    if (!e.target.closest('[data-contact-again]')) return;
    form.reset();
    $('[data-contact-done]').hidden = true;
    $$('.form-grid, .vc-act', form).forEach(function (el) { el.hidden = false; });
    $('#c-name').focus();
  });
})();
