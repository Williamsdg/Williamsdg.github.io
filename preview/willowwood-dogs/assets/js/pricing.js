/* Willowwood Dogs: published prices and the stay estimator.
 * Every number here comes from willowwooddogs.com (homepage "Pricing" and
 * "Daycare & Boarding Pickup/Drop off" blocks, read 27 Dec 2026).
 * Runs in the browser (window.WWPricing) and in Node (module.exports) so the
 * same rules are tested in tools/pricing-test.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.WWPricing = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var RATES = {
    daycare: {
      firstDog: 42, // per day; daycare and test visits
      extraDog: 30, // per day, each additional dog from the same household
      fee: 3 // convenience fee, every daycare transaction
    },
    boarding: {
      tiers: [
        { from: 1, to: 7, rate: 65 },
        { from: 8, to: 12, rate: 60 },
        { from: 13, to: Infinity, rate: 55 }
      ],
      sharedExtraDog: 40, // per night, each additional dog from the same home sharing a run or kennel
      cardFee: 5 // convenience fee, every credit card transaction
    },
    bath: 18, // per dog
    nails: 10 // nail clip
  };

  var WINDOWS = {
    weekday: { pickup: "8:00 – 9:30 am", home: "2:15 – 3:45 pm" },
    weekend: { pickup: "8:00 – 9:30 am", home: "12:00 – 2:00 pm" },
    holidayNote: "Holiday and game day drop-offs start at 11:00 am."
  };

  var CANCEL = {
    daycare: { notice: "5 pm the day before", late: 22, noShow: 27, perExtraDog: 10 },
    boarding: { notice: "24 hours ahead", late: 35, perExtraDog: 10 }
  };

  function clampInt(v, lo, hi) {
    v = Math.round(Number(v));
    if (!isFinite(v)) v = lo;
    return Math.min(hi, Math.max(lo, v));
  }

  function boardingTier(nights) {
    var t = RATES.boarding.tiers;
    for (var i = 0; i < t.length; i++) if (nights >= t[i].from && nights <= t[i].to) return t[i];
    return t[t.length - 1];
  }

  function plural(n, one, many) {
    return n + " " + (n === 1 ? one : many || one + "s");
  }

  /* opts: {service:'daycare'|'boarding', dogs, days (daycare) | nights (boarding),
   *        kennels (boarding: how many runs/kennels the dogs use), baths, nails,
   *        payEachDay (daycare: one transaction per day instead of one for the booking),
   *        card (boarding: paying by credit card), food (boarding: in-house food) }
   */
  function estimate(o) {
    o = o || {};
    var service = o.service === "boarding" ? "boarding" : "daycare";
    var dogs = clampInt(o.dogs == null ? 1 : o.dogs, 1, 6);
    var lines = [];
    var notes = [];
    var total = 0;
    var count, tier = null, kennels = null, transactions = 0;

    function add(label, detail, amount, kind) {
      lines.push({ label: label, detail: detail, amount: amount, kind: kind || "stay" });
      total += amount;
    }

    if (service === "daycare") {
      count = clampInt(o.days == null ? 1 : o.days, 1, 60);
      var d = RATES.daycare;
      add(
        dogs > 1 ? "Daycare, first dog" : "Daycare",
        plural(count, "day") + " × $" + d.firstDog,
        count * d.firstDog
      );
      if (dogs > 1) {
        add(
          "Daycare, " + plural(dogs - 1, "more dog", "more dogs"),
          (dogs - 1 > 1 ? dogs - 1 + " dogs × " : "") + plural(count, "day") + " × $" + d.extraDog,
          (dogs - 1) * count * d.extraDog
        );
      }
    } else {
      count = clampInt(o.nights == null ? 1 : o.nights, 1, 60);
      var b = RATES.boarding;
      tier = boardingTier(count);
      kennels = clampInt(o.kennels == null ? 1 : o.kennels, 1, dogs);
      var shared = dogs - kennels;
      add(
        kennels > 1 ? "Boarding, " + kennels + " kennels" : "Boarding",
        (kennels > 1 ? kennels + " dogs × " : "") + plural(count, "night") + " × $" + tier.rate,
        kennels * count * tier.rate
      );
      if (shared > 0) {
        add(
          plural(shared, "dog") + " sharing a kennel",
          (shared > 1 ? shared + " dogs × " : "") + plural(count, "night") + " × $" + b.sharedExtraDog,
          shared * count * b.sharedExtraDog
        );
      }
      if (o.food) notes.push("In-house food is an additional charge. Willowwood will quote it when you book.");
    }

    var baths = clampInt(o.baths || 0, 0, dogs);
    var nails = clampInt(o.nails || 0, 0, dogs);
    if (baths) add(baths > 1 ? "Baths" : "Bath", plural(baths, "dog") + " × $" + RATES.bath, baths * RATES.bath, "extra");
    if (nails) add(nails > 1 ? "Nail clips" : "Nail clip", plural(nails, "dog") + " × $" + RATES.nails, nails * RATES.nails, "extra");

    if (service === "daycare") {
      transactions = o.payEachDay ? count : 1;
      add(
        "Convenience fee",
        transactions > 1 ? plural(transactions, "transaction") + " × $" + RATES.daycare.fee : "$" + RATES.daycare.fee + " per daycare transaction",
        transactions * RATES.daycare.fee,
        "fee"
      );
    } else if (o.card) {
      transactions = 1;
      add("Card convenience fee", "$" + RATES.boarding.cardFee + " per credit card transaction", RATES.boarding.cardFee, "fee");
    }

    var subtotal = lines.filter(function (l) { return l.kind !== "fee"; }).reduce(function (s, l) { return s + l.amount; }, 0);

    return {
      service: service,
      dogs: dogs,
      count: count,
      unit: service === "daycare" ? "day" : "night",
      tier: tier,
      kennels: kennels,
      baths: baths,
      nails: nails,
      transactions: transactions,
      lines: lines,
      notes: notes,
      subtotal: subtotal,
      total: total
    };
  }

  /* ---- dates and pickup windows (local calendar dates, no UTC drift) ---- */
  function parseDate(s) {
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var p = s.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
    return isNaN(d) ? null : d;
  }
  function addDays(d, n) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0);
    return x;
  }
  function isWeekend(d) {
    var w = d.getDay();
    return w === 0 || w === 6;
  }
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(d) {
    return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate();
  }
  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function windowFor(d, which) {
    var k = isWeekend(d) ? "weekend" : "weekday";
    return { kind: k, time: WINDOWS[k][which] };
  }

  /* Returns the van windows for a booking starting on `start` (YYYY-MM-DD). */
  function schedule(service, start, count) {
    var d = parseDate(start);
    if (!d) return null;
    var out = { start: iso(d), pickup: null, home: null, homeDate: null, weekendHome: false };
    var pw = windowFor(d, "pickup");
    out.pickup = { date: fmtDate(d), time: pw.time, kind: pw.kind };
    var homeDay = service === "boarding" ? addDays(d, clampInt(count, 1, 60)) : d;
    var hw = windowFor(homeDay, "home");
    out.home = { date: fmtDate(homeDay), time: hw.time, kind: hw.kind };
    out.homeDate = iso(homeDay);
    out.weekendHome = hw.kind === "weekend";
    return out;
  }

  function nextWeekday(from) {
    var d = from ? new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1, 12) : new Date();
    if (!from) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12);
    while (isWeekend(d)) d = addDays(d, 1);
    return iso(d);
  }

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US");
  }

  return {
    RATES: RATES,
    WINDOWS: WINDOWS,
    CANCEL: CANCEL,
    boardingTier: boardingTier,
    estimate: estimate,
    schedule: schedule,
    nextWeekday: nextWeekday,
    parseDate: parseDate,
    iso: iso,
    money: money
  };
});
