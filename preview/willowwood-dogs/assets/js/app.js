/* Willowwood Dogs concept: page behaviour. No network calls, no storage:
 * the estimator runs entirely in the browser from pricing.js. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* ---------- header ---------- */
  var head = $("#head");
  var drawerOpen = false;
  function onScroll() {
    if (head && !drawerOpen) head.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- menu drawer ---------- */
  var mbtn = $(".menu-btn"), drawer = $("#drawer");
  function setDrawer(open) {
    if (!mbtn || !drawer) return;
    drawerOpen = open;
    mbtn.setAttribute("aria-expanded", open ? "true" : "false");
    mbtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
    drawer.hidden = !open;
    drawer.classList.toggle("open", open);
    document.body.classList.toggle("locked", open);
    if (open) {
      head.classList.add("scrolled");
      var first = drawer.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else onScroll();
    updateBars();
  }
  if (mbtn) mbtn.addEventListener("click", function () { setDrawer(mbtn.getAttribute("aria-expanded") !== "true"); });
  if (drawer) drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setDrawer(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawerOpen) { setDrawer(false); mbtn.focus(); }
  });
  window.addEventListener("resize", function () { if (drawerOpen && window.innerWidth > 1180) setDrawer(false); });

  /* ---------- ink draw-in, paw trails, the van ---------- */
  function prepDraw(svg) {
    $$(".d", svg).forEach(function (p, i) {
      var len = 0;
      try { len = p.getTotalLength(); } catch (e) { len = 0; }
      if (!len) return;
      len = Math.ceil(len) + 2;
      p.style.strokeDasharray = len + " " + len;
      p.style.strokeDashoffset = len;
      p.style.transitionDelay = Math.min(i * 12, 650) + "ms";
    });
    svg.classList.add("prep");
  }
  function runDraw(svg) {
    svg.classList.add("in");
    $$(".d", svg).forEach(function (p) { p.style.strokeDashoffset = "0"; });
    setTimeout(function () {
      $$(".d", svg).forEach(function (p) { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; p.style.transitionDelay = ""; });
    }, 2600);
  }
  var revealables = $$(".draw, .trail");
  if (!reduce && hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        io.unobserve(t);
        if (t.classList.contains("draw")) requestAnimationFrame(function () { runDraw(t); });
        else t.classList.add("in");
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealables.forEach(function (el) {
      if (el.classList.contains("draw")) prepDraw(el);
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- estimator ---------- */
  var P = window.WWPricing;
  var form = $("#est-form");
  var lastTotal = 0;
  if (form && P) {
    var el = function (id) { return document.getElementById(id); };
    var CHIPS = { daycare: [1, 3, 5, 10], boarding: [3, 7, 10, 14] };
    var now = new Date();
    el("start").min = P.iso(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12));
    el("start").value = P.nextWeekday();

    var clamp = function (v, lo, hi) { v = parseInt(v, 10); if (!isFinite(v)) v = lo; return Math.max(lo, Math.min(hi, v)); };
    var service = function () { var c = form.querySelector('input[name="service"]:checked'); return c ? c.value : "daycare"; };

    var read = function () {
      var s = service();
      var dogs = clamp(el("dogs").value, 1, 6);
      return {
        service: s,
        dogs: dogs,
        count: clamp(el("count").value, 1, 60),
        kennels: clamp(el("kennels").value, 1, dogs),
        baths: clamp(el("baths").value, 0, dogs),
        nails: clamp(el("nails").value, 0, dogs),
        payEachDay: (form.querySelector('input[name="pay"]:checked') || {}).value === "each",
        card: form.querySelector('input[name="card"]').checked,
        food: form.querySelector('input[name="food"]').checked,
        name: (el("dogname").value || "").replace(/\s+/g, " ").trim(),
        start: el("start").value
      };
    };

    var normalise = function () {
      var o = read();
      el("dogs").value = o.dogs;
      el("count").value = o.count;
      ["kennels", "baths", "nails"].forEach(function (id) { el(id).max = o.dogs; });
      el("kennels").value = o.kennels;
      el("baths").value = o.baths;
      el("nails").value = o.nails;
    };

    var buildChips = function (s, count) {
      var box = el("chips");
      var unit = s === "daycare" ? "day" : "night";
      box.innerHTML = CHIPS[s].map(function (n) {
        return '<button type="button" class="chip" data-n="' + n + '" aria-pressed="' + (n === count) + '">' + n + " " + unit + (n > 1 ? "s" : "") + "</button>";
      }).join("");
    };

    var syncSteppers = function () {
      $$(".field-step", form).forEach(function (f) {
        var input = $("input", f);
        var v = parseInt(input.value, 10), lo = +input.min, hi = +input.max;
        $$(".step-btn", f).forEach(function (b) {
          b.disabled = +b.dataset.step < 0 ? v <= lo : v >= hi;
        });
      });
    };

    var countUp = function (node, from, to) {
      if (reduce || from === to) { node.textContent = P.money(to); return; }
      var t0 = performance.now(), dur = 380;
      (function frame(t) {
        var k = Math.min(1, (t - t0) / dur);
        k = 1 - Math.pow(1 - k, 3);
        node.textContent = P.money(Math.round(from + (to - from) * k));
        if (k < 1) requestAnimationFrame(frame);
      })(t0);
    };

    var render = function (bump) {
      var o = read();
      var s = o.service, isDay = s === "daycare";
      var e = P.estimate({ service: s, dogs: o.dogs, days: o.count, nights: o.count, kennels: o.kennels, baths: o.baths, nails: o.nails, payEachDay: o.payEachDay, card: o.card, food: o.food });

      // form state
      $('label[for="count"]').textContent = isDay ? "Days" : "Nights";
      $$('.field-step[data-field="count"] .step-btn').forEach(function (b) { b.setAttribute("aria-label", (+b.dataset.step < 0 ? "Fewer " : "More ") + (isDay ? "days" : "nights")); });
      el("start-label").textContent = isDay ? "First daycare day" : "Pickup day";
      var kf = el("kennel-field");
      kf.hidden = isDay || o.dogs < 2;
      var help = el("kennels").closest(".field-step");
      var hp = help.querySelector(".f-help");
      if (!hp) { hp = document.createElement("p"); hp.className = "f-help"; help.appendChild(hp); }
      hp.textContent = (e.kennels === 1 ? (o.dogs === 2 ? "Both dogs share one kennel. " : "All " + o.dogs + " dogs share one kennel. ") : e.kennels === o.dogs ? "Each dog has their own kennel. " : o.dogs + " dogs in " + e.kennels + " kennels. ") + "Dogs sharing pay $40 a night after the first.";
      el("pay-daycare").hidden = !isDay || o.count < 2;
      el("board-opts").hidden = isDay;
      if (!el("chips").dataset.s || el("chips").dataset.s !== s) { buildChips(s, o.count); el("chips").dataset.s = s; }
      $$(".chip", el("chips")).forEach(function (c) { c.setAttribute("aria-pressed", +c.dataset.n === o.count ? "true" : "false"); });
      syncSteppers();

      // ticket
      var unit = isDay ? (o.count > 1 ? "days" : "day") : "stay";
      var who = o.name ? o.name + "’s" : o.dogs > 1 ? "Your dogs’" : "Your dog’s";
      el("tk-title").textContent = who + " farm " + unit;
      el("tk-service").textContent = isDay ? "Daycare" : "Overnight boarding";
      el("tk-dogs").textContent = o.dogs;
      el("tk-count-k").textContent = isDay ? "Days" : "Nights";
      el("tk-count").textContent = o.count;

      var sch = P.schedule(s, o.start, o.count);
      el("tk-pick-d").textContent = sch ? sch.pickup.date : "Choose a day";
      el("tk-pick-t").textContent = sch ? sch.pickup.time : P.WINDOWS.weekday.pickup;
      el("tk-home-k").textContent = isDay ? (o.count > 1 ? "Home each afternoon" : "Home that afternoon") : "Home again";
      el("tk-home-d").textContent = sch ? sch.home.date : "";
      el("tk-home-t").textContent = sch ? sch.home.time : P.WINDOWS.weekday.home;

      var flags = [];
      if (!isDay && e.tier) flags.push((e.tier.to === Infinity ? e.tier.from + "+ night" : e.tier.from + "–" + e.tier.to + " night") + " rate: $" + e.tier.rate + " a night");
      if (isDay && o.count > 1) flags.push("Same van windows every daycare day. Weekend drop-offs run 12:00 – 2:00 pm.");
      if (sch && sch.weekendHome) flags.push(P.WINDOWS.holidayNote);
      var fl = el("tk-flag");
      fl.hidden = !flags.length;
      fl.innerHTML = flags.map(function (t) { return "<span>" + t + "</span>"; }).join("<br>");

      el("tk-lines").innerHTML = e.lines.map(function (l) {
        return '<li class="' + l.kind + '"><span class="tk-l">' + l.label + '</span><span class="tk-d">' + l.detail + '</span><span class="tk-a">' + P.money(l.amount) + "</span></li>";
      }).join("");
      var notes = el("tk-notes");
      notes.hidden = !e.notes.length;
      notes.textContent = e.notes.join(" ");

      countUp(el("tk-total"), lastTotal, e.total);
      el("est-bar-v").textContent = P.money(e.total);
      lastTotal = e.total;

      if (bump && !reduce) {
        var tk = el("ticket");
        tk.classList.remove("bump");
        void tk.offsetWidth;
        tk.classList.add("bump");
      }
    };

    form.addEventListener("input", function (e) {
      if (e.target.type === "number" && e.target.value === "") return; // let people clear and retype
      render(true);
    });
    form.addEventListener("change", function () { normalise(); render(true); });
    form.addEventListener("click", function (e) {
      var b = e.target.closest(".step-btn");
      if (b) {
        var input = b.parentNode.querySelector("input");
        var v = clamp(input.value, +input.min, +input.max) + +b.dataset.step;
        input.value = Math.max(+input.min, Math.min(+input.max, v));
        normalise();
        render(true);
        return;
      }
      var c = e.target.closest(".chip");
      if (c) { el("count").value = c.dataset.n; render(true); }
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    $$("[data-preset]").forEach(function (a) {
      a.addEventListener("click", function () {
        var r = form.querySelector('input[name="service"][value="' + a.dataset.preset + '"]');
        if (r && !r.checked) {
          r.checked = true;
          el("count").value = a.dataset.preset === "daycare" ? 3 : 7;
          render(true);
        }
      });
    });
    normalise();
    render(false);
  }

  /* ---------- bottom bars on phones ---------- */
  var mbar = $("#mbar"), estBar = $("#est-bar");
  var seen = { doors: false, est: false, ticket: false, book: false, foot: false };
  function updateBars() {
    if (mbar) mbar.classList.toggle("hide", drawerOpen || seen.doors || seen.est || seen.book || seen.foot);
    if (estBar) {
      var show = seen.est && !seen.ticket && !drawerOpen;
      estBar.classList.toggle("show", show);
      estBar.setAttribute("aria-hidden", show ? "false" : "true");
      var a = estBar.querySelector("a");
      if (a) a.tabIndex = show ? 0 : -1;
    }
  }
  if (hasIO) {
    var watch = function (node, key, margin) {
      if (!node) return;
      new IntersectionObserver(function (en) { seen[key] = en[0].isIntersecting; updateBars(); }, { rootMargin: margin || "0px" }).observe(node);
    };
    watch($('[data-doors="hero"]'), "doors");
    watch($(".est-grid"), "est", "0px 0px -30% 0px");
    watch($("#ticket .tk-total"), "ticket");
    watch($("#book .book-grid"), "book");
    watch($(".foot-grid"), "foot");
  }

  /* ---------- gallery lightbox ---------- */
  var lb = $("#lightbox"), G = window.WW_GALLERY || [];
  if (lb && typeof lb.showModal === "function" && G.length) {
    var idx = 0, img = $("#lb-img"), cap = $("#lb-cap");
    var show = function (i) {
      idx = (i + G.length) % G.length;
      img.src = G[idx].src;
      img.alt = G[idx].alt;
      cap.textContent = G[idx].alt + " (" + (idx + 1) + " of " + G.length + ")";
    };
    $$(".tile-btn").forEach(function (b) {
      b.addEventListener("click", function () { show(+b.dataset.i); lb.showModal(); });
    });
    $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(idx + 1); });
    $(".lb-close", lb).addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  } else {
    $$(".tile-btn").forEach(function (b) { b.style.cursor = "default"; });
  }
})();
