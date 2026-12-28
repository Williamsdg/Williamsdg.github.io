/* LF.Bag: draws real products into the illustrated bag. Items are keyed so additions drop in and removals lift out. */
(function () {
  'use strict';
  var SLOTS = [
    [35, 12, -3], [14, 19, -12], [56, 17, 10], [25, 3, 7], [46, 1, -6],
    [9, 28, -6], [60, 27, 8], [34, 25, 3], [62, 4, 13]
  ];
  LF.Bag = function (root) {
    var box = root.querySelector('[data-bag-items]');
    var shown = {}; // key -> element
    function itemEl(it, i, isNew, delay) {
      var p = it.p, v = it.v, s = SLOTS[i % SLOTS.length];
      var el = shown[it.key];
      if (!el) {
        el = document.createElement('figure');
        el.className = 'bag-item';
        el.setAttribute('data-key', it.key);
        el.innerHTML = p.im.length ? '<img alt="" src="' + LF.pimg(p, 240, v[5] || 0) + '">' : LF.noimg;
        box.appendChild(el);
        shown[it.key] = el;
      }
      el.style.setProperty('--x', s[0] + '%');
      el.style.setProperty('--y', s[1] + '%');
      el.style.setProperty('--r', s[2] + 'deg');
      el.style.zIndex = 2 + Math.round(s[1]);
      el.title = p.t;
      if (isNew) { el.style.setProperty('--d', (delay || 0) + 's'); el.classList.remove('drop'); void el.offsetWidth; el.classList.add('drop'); }
      return el;
    }
    var api = {
      render: function (items, o) {
        o = o || {};
        var keep = {};
        var visible = items.slice(0, SLOTS.length);
        visible.forEach(function (it, i) {
          keep[it.key] = 1;
          var isNew = !shown[it.key];
          itemEl(it, i, isNew && !o.quiet, o.stagger ? i * o.stagger + (o.delay || 0) : 0);
        });
        Object.keys(shown).forEach(function (k) {
          if (keep[k]) return;
          var el = shown[k];
          delete shown[k];
          if (LF.reduced() || o.quiet) { el.remove(); return; }
          el.classList.remove('drop'); el.classList.add('out');
          setTimeout(function () { el.remove(); }, 420);
        });
        var more = root.querySelector('.bag-more');
        var extra = items.length - visible.length;
        if (extra > 0) {
          if (!more) { more = document.createElement('span'); more.className = 'bag-more'; root.appendChild(more); }
          more.textContent = '+' + extra + ' more';
        } else if (more) more.remove();
      },
      jiggle: function () {
        if (LF.reduced()) return;
        root.classList.remove('jiggle'); void root.offsetWidth; root.classList.add('jiggle');
      },
      label: function (lines) {
        var g = root.querySelector('[data-bag-label]');
        if (!g) return;
        var ys = lines.length === 3 ? [326, 356, 374] : [330, 358];
        g.innerHTML = lines.map(function (l, i) {
          return '<text x="200" y="' + ys[i] + '" text-anchor="middle" font-family="' + (l.hand ? 'Delicious Handrawn, cursive' : 'Bodoni Moda, Didot, Georgia, serif') + '" font-size="' + l.size + '" fill="' + (l.color || '#FBF4E9') + '">' + LF.esc(l.t) + '</text>';
        }).join('');
      }
    };
    return api;
  };
})();
