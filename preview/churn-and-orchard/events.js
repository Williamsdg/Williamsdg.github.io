/* Scoop cart request + live estimate. Every price here is invented for the demo. */
(function () {
  'use strict';
  var form = document.querySelector('[data-events]');
  if (!form) return;
  var out = document.querySelector('[data-estimate]'), barTotal = document.querySelector('[data-est-bar-total]');
  var money = function (n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); };
  var TREATS = {
    single: { name: 'Single scoops', each: 4.5 },
    cone: { name: 'Single scoops in a waffle cone', each: 5.5 },
    double: { name: 'Double scoops', each: 6.5 },
    mini: { name: 'Pre-packed mini cups', each: 3.75, noCart: true },
    pint: { name: 'Pints', each: 11, noCart: true }
  };
  var CART = { weekday: { fee: 125, min: 350 }, weekend: { fee: 175, min: 550 } };
  var DELIVERY = { fee: 25, min: 120 };

  function val(name) { var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]:not([type=radio])'); return el ? el.value : ''; }
  function isWeekend(dateStr, timeStr) {
    if (!dateStr) return null;
    var p = dateStr.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
    if (d === 0 || d === 6) return true;
    if (d === 5) { if (!timeStr) return null; return +timeStr.split(':')[0] >= 17; }
    return false;
  }
  function daysAway(dateStr) {
    var p = dateStr.split('-'), t = new Date();
    return Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
  }

  function update() {
    var how = val('how'), treat = TREATS[val('treat')], n = parseInt(val('servings'), 10) || 0, date = val('event_date'), start = val('start_time');
    form.querySelectorAll('[data-for]').forEach(function (el) { el.hidden = el.getAttribute('data-for').split(' ').indexOf(how) < 0; });
    form.querySelectorAll('[data-no-cart]').forEach(function (i) { i.disabled = how === 'cart'; if (i.disabled && i.checked) { i.checked = false; treat = null; } });
    form.querySelectorAll('[data-for] input').forEach(function (i) { i.required = !i.closest('[data-for]').hidden && i.hasAttribute('data-req'); });

    var warn = '';
    if (date) {
      var away = daysAway(date);
      if (away < 0) warn = 'That date has already passed.';
      else if (away < 10) warn = 'We usually need 10 days to plan an event. Send it anyway and we’ll tell you if we can make it work.';
    }
    form.querySelector('[data-date-warn]').textContent = warn;

    var lines = [], total = 0, note = '';
    barTotal.textContent = 'Fill in the form';
    if (!how || !treat || !n) { out.innerHTML = '<p class="est-empty">Choose how you want it, what to serve and how many, and the estimate fills in here.</p>'; return; }
    var food = n * treat.each;
    lines.push([n + ' × ' + treat.name.toLowerCase() + ' at ' + money(treat.each), money(food)]);
    if (how === 'cart') {
      var wk = isWeekend(date, start);
      if (wk === null) { out.innerHTML = '<p class="est-empty">Add the event date' + (date ? ' and start time' : '') + ' so we know whether weekday or weekend cart pricing applies.</p>'; return; }
      var c = wk ? CART.weekend : CART.weekday, label = wk ? 'Weekend' : 'Weekday';
      if (food < c.min) lines.push([label + ' minimum order is ' + money(c.min), '+' + money(c.min - food)]);
      lines.push([label + ' cart fee, two hours of scooping', money(c.fee)]);
      total = Math.max(food, c.min) + c.fee;
      note = 'The cart travels up to 25 miles from the Mill Street shop.';
    } else if (how === 'delivery') {
      if (food < DELIVERY.min) lines.push(['Delivery minimum order is ' + money(DELIVERY.min), '+' + money(DELIVERY.min - food)]);
      lines.push(['Delivery within 15 miles', money(DELIVERY.fee)]);
      total = Math.max(food, DELIVERY.min) + DELIVERY.fee;
      note = 'Packed on dry ice. Keeps for about three hours unopened.';
    } else { total = food; note = 'Pick up at ' + (val('pickup_shop') || 'Mill Street or Depot Row') + '.'; }
    barTotal.textContent = money(total);
    out.innerHTML = '<div class="est-total"><span>Estimate</span><b>' + money(total) + '</b></div>' +
      '<ul class="est-lines">' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><span>' + l[1] + '</span></li>'; }).join('') + '</ul>' +
      '<p class="small muted">' + note + '</p>';
  }

  var d = form.querySelector('[name=event_date]'), t = new Date();
  d.min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    window.coDemo('Request sent', 'On a live site this request lands in the shop’s inbox (or their booking calendar) with the estimate attached, and the customer gets a copy.');
  });
  update();
})();
