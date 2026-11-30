(function () {
  'use strict';

  /* ---------- menu ---------- */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = 'Menu';
      }
    });
  }

  /* ---------- today board ----------
     Hours as published on mooresmillclub.com. Index 0 = Sunday.
     Times are decimal hours, Auburn (Central) time. */
  var HOURS = [
    { name: 'Fitness Center', href: 'amenities.html#fitness',
      days: [[[7, 17]], [[5, 21]], [[5, 21]], [[5, 21]], [[5, 21]], [[5, 19]], [[6, 17]]] },
    { name: 'Childcare', href: 'amenities.html#kids',
      days: [[], [[8, 12], [15, 19]], [[8, 12], [15, 19]], [[8, 12], [15, 19]], [[8, 12], [15, 19]], [[8, 12]], [[8, 12]]] },
    { name: 'Dining Room', href: 'amenities.html#dining',
      days: [[[10, 13.5]], [], [[11, 14]], [[11, 21]], [[11, 21]], [[11, 21]], [[11, 21]]],
      notes: { 0: 'Brunch', 2: 'Lunch only' } },
    { name: 'Tennis and pickleball courts', href: 'amenities.html#tennis',
      days: [[[7, 22]], [[7, 22]], [[7, 22]], [[7, 22]], [[7, 22]], [[7, 22]], [[7, 22]]] }
  ];
  var START = 5, END = 22, SPAN = END - START;
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function clubNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
      }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var h = parseInt(o.hour, 10) % 24;
      return { day: DAYS.indexOf(o.weekday), t: h + parseInt(o.minute, 10) / 60 };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), t: d.getHours() + d.getMinutes() / 60 };
    }
  }
  function fmt(t) {
    var h = Math.floor(t), m = Math.round((t - h) * 60);
    var ap = h >= 12 ? 'pm' : 'am';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap;
  }
  function pct(t) { return ((t - START) / SPAN) * 100; }

  var rows = document.getElementById('rows');
  if (rows) {
    var now = clubNow();
    var shown = now.day;
    var dayBox = document.getElementById('days');
    var when = document.getElementById('when');

    DAYS.forEach(function (d, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = d;
      b.setAttribute('aria-label', LONG[i]);
      if (i === now.day) b.className = 'is-today';
      b.addEventListener('click', function () { shown = i; draw(); });
      dayBox.appendChild(b);
    });

    var draw = function () {
      now = clubNow();
      var isToday = shown === now.day;
      Array.prototype.forEach.call(dayBox.children, function (b, i) {
        b.setAttribute('aria-pressed', i === shown ? 'true' : 'false');
      });
      when.textContent = isToday
        ? LONG[now.day] + ', ' + fmt(Math.floor(now.t * 60) / 60) + ' in Auburn'
        : LONG[shown] + ' hours';

      var html = '';
      HOURS.forEach(function (v) {
        var segs = v.days[shown];
        var note = v.notes && v.notes[shown];
        var status = '', open = false;
        if (!segs.length) {
          status = 'Closed ' + (isToday ? 'today' : LONG[shown] + 's');
        } else if (isToday) {
          var cur = null, next = null;
          segs.forEach(function (s) {
            if (now.t >= s[0] && now.t < s[1]) cur = s;
            else if (now.t < s[0] && !next) next = s;
          });
          if (cur) { open = true; status = (note ? note + ', open' : 'Open') + ' until ' + fmt(cur[1]); }
          else if (next) status = 'Opens at ' + fmt(next[0]) + (note ? ' (' + note.toLowerCase() + ')' : '');
          else status = 'Closed for the day';
        } else {
          status = segs.map(function (s) { return fmt(s[0]) + ' to ' + fmt(s[1]); }).join(', ') + (note ? ' (' + note.toLowerCase() + ')' : '');
        }
        var bars = segs.map(function (s) {
          var past = isToday && now.t >= s[1];
          return '<i class="seg' + (past ? ' past' : '') + '" style="left:' + pct(s[0]) + '%;width:' + (pct(s[1]) - pct(s[0])) + '%"></i>';
        }).join('');
        var line = (isToday && now.t >= START && now.t <= END)
          ? '<i class="now" style="left:' + pct(now.t) + '%"></i>' : '';
        html += '<div class="row"><div class="what"><strong><a class="plain" href="' + v.href + '">' + v.name +
          '</a></strong><span' + (open ? ' class="open"' : '') + '>' + status + '</span></div>' +
          '<div class="track" aria-hidden="true">' + bars + line + '</div></div>';
      });
      rows.innerHTML = html;
    };

    var ticks = document.getElementById('ticks');
    [[6, '6 am'], [9, '9 am'], [12, 'Noon'], [15, '3 pm'], [18, '6 pm'], [21, '9 pm']].forEach(function (t) {
      var s = document.createElement('span');
      s.style.left = pct(t[0]) + '%';
      s.textContent = t[1];
      ticks.appendChild(s);
    });
    draw();
    setInterval(function () { if (shown === clubNow().day) draw(); }, 60000);
  }

  /* ---------- forms that open a filled-in email ---------- */
  function mailForm(id, to, build) {
    var f = document.getElementById(id);
    if (!f) return;
    var msg = f.querySelector('.form-msg');
    var first = msg ? msg.textContent : '';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      Array.prototype.forEach.call(f.querySelectorAll('[required]'), function (el) {
        if (!bad && !el.value.trim()) bad = el;
      });
      var em = f.querySelector('input[type=email]');
      if (!bad && em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) bad = em;
      if (bad) {
        msg.textContent = bad === em && em.value.trim()
          ? 'That email address looks incomplete. Check it and try again.'
          : 'Fill in "' + bad.closest('label').firstChild.textContent.trim() + '" to continue.';
        msg.className = 'form-msg err';
        bad.focus();
        return;
      }
      var m = build(f);
      msg.className = 'form-msg';
      msg.textContent = 'Your email app should now be open with the message ready to send. ' + first;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body);
    });
  }
  mailForm('info-form', 'membership@mooresmillclub.com', function (f) {
    var v = function (n) { return f.elements[n].value.trim(); };
    return {
      subject: v('subject') || 'Membership information',
      body: v('message') + '\n\n' + v('first') + ' ' + v('last') + '\n' + v('email')
    };
  });

  /* ---------- venue finder ---------- */
  var finder = document.getElementById('finder');
  if (finder) {
    var out = document.getElementById('finder-out');
    var venues = document.querySelectorAll('.venue');
    var run = function () {
      var n = parseInt(finder.elements.guests.value, 10);
      var style = finder.elements.style.value;
      var fits = [];
      Array.prototype.forEach.call(venues, function (v) {
        var cap = parseInt(v.getAttribute('data-' + style), 10);
        v.classList.remove('dim', 'fits');
        var a = v.querySelector('.inquire');
        var base = a.getAttribute('data-base');
        if (!n || n < 1) { a.href = base; return; }
        if (!cap) { /* the Lawn has no published capacity */ }
        else if (n <= cap) { v.classList.add('fits'); fits.push(v.getAttribute('data-name')); }
        else v.classList.add('dim');
        a.href = base + encodeURIComponent(' for about ' + n + ' guests (' + (style === 'seated' ? 'sit-down' : 'cocktail style') + ')');
      });
      if (!n || n < 1) out.textContent = 'Enter a guest count to see which rooms fit.';
      else if (fits.length) out.textContent = fits.join(' and ') + (fits.length > 1 ? ' both fit ' : ' fits ') + n + ' guests ' + (style === 'seated' ? 'seated' : 'cocktail style') + '.';
      else out.textContent = 'That is more than our published ' + (style === 'seated' ? 'sit-down' : 'cocktail') + ' capacity. Ask Maddie what is possible.';
    };
    finder.addEventListener('input', run);
    finder.addEventListener('submit', function (e) { e.preventDefault(); });
    run();
  }

  /* ---------- amenity chips: mark the section in view ---------- */
  var chips = document.querySelectorAll('.chips a');
  if (chips.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        Array.prototype.forEach.call(chips, function (c) {
          var on = c.getAttribute('href') === '#' + en.target.id;
          c.classList.toggle('on', on);
          if (on && c.parentNode.scrollTo) c.parentNode.scrollTo({ left: c.offsetLeft - 20, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.amen'), function (s) { io.observe(s); });
  }
})();
