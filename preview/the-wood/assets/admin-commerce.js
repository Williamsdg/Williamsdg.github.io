/* THE WOOD concept — Commerce dashboard, the "Store" group.
   Sections: Store overview, Products, Orders, Drops, Promotions, Shopify.

   DEMO: everything here reads and writes the demo state in this browser (assets/store.js).
   PRODUCTION: Shopify is the source of truth for products, inventory, orders, payments,
   discounts and customers. These screens become shortcuts that read from and write to
   Shopify through a small server function; they are not a second commerce backend. */
(function () {
  'use strict';
  var W = window.Wood, A = window.WoodAdmin;
  if (!W || !A) return;
  var ui = A.ui, esc = W.esc, h = ui.h;
  var GROUP = 'Store', ONLY = ['commerce'];

  var NOTE_PRODUCTS = 'On the live site this list comes from Shopify. Changes you make here are sent to Shopify, and anything you change in Shopify shows up here. In this demo it is all kept in this browser.';
  var NOTE_ORDERS = 'On the live site orders come from Shopify. Marking an order packed, shipped or picked up here updates it in Shopify, and anything you do in Shopify shows up here. In this demo nothing is sent anywhere.';
  var NOTE_PROMOS = 'On the live site discount codes live in Shopify. A code you create here is sent to Shopify, and codes made in Shopify show up here. In this demo they are kept in this browser.';

  /* ------------------------------------------------------------------ */
  /* Styles for this file only (everything is prefixed ac-)              */
  /* ------------------------------------------------------------------ */
  (function () {
    if (document.getElementById('ac-style')) return;
    var s = document.createElement('style');
    s.id = 'ac-style';
    /* the same stacked-row layout admin.css uses at 860px, for a table that needs it sooner */
    function stack(sel, max) {
      return '@media (max-width:' + max + 'px){' + [
        ' thead{display:none}',
        ' tr{display:block;border-bottom:2px solid var(--ink);padding:10px 12px}',
        ' tr:last-child{border-bottom:0}',
        ' td{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:5px 0;border:0;text-align:right}',
        ' td[data-l]::before{content:attr(data-l);font-family:var(--sans);font-stretch:75%;font-weight:800;font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;text-align:left;flex:none}',
        ' td.cell-main{display:block;text-align:left;padding-left:0}',
        ' .rowbtns{justify-content:flex-start;flex-wrap:wrap;margin-top:6px}',
        ' td.cell-actions{display:block}',
        ' .ac-szs{justify-content:flex-end}'
      ].map(function (r) { return sel + r; }).join('') + '}';
    }
    s.textContent = [
      '.ac{min-width:0}',
      '.ac .ib{min-width:44px;min-height:44px}',
      '.ac .chip{min-height:44px}',
      '.ac-blockh{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap;margin:0 0 10px}',
      '.ac-blockh h2,.ac-h3{font-family:var(--sans);font-stretch:75%;font-weight:900;font-size:1.15rem;text-transform:uppercase;letter-spacing:.02em;line-height:1.1}',
      '.ac-h3{font-size:1rem;margin-bottom:8px}',
      '.ac-h3--tag{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}',
      '.ac .field{align-content:start}',
      '.ac-help{color:var(--smoke);font-size:.92rem}',
      '.ac-stats{margin-bottom:26px}',
      '.ac-statlink{display:block;text-decoration:none;box-shadow:4px 4px 0 var(--ink);transition:transform .15s var(--ease),box-shadow .15s var(--ease)}',
      '.ac-statlink:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}',
      '.ac-statlink.stat--ink{box-shadow:4px 4px 0 var(--red)}.ac-statlink.stat--ink:hover{box-shadow:2px 2px 0 var(--red)}',
      '.ac-statlink.stat--ink:focus-visible{outline-color:var(--yellow)}',
      '.ac-gap{margin-bottom:26px}',
      /* compact lists used on the overview */
      '.ac-li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;border-bottom:1px solid #0002;text-decoration:none;min-height:60px}',
      '.ac-li:last-child{border-bottom:0}',
      'a.ac-li:hover{background:#FFF7C2}',
      '.ac-li__m{min-width:0;display:flex;align-items:center;gap:12px}',
      '.ac-li__m b{display:block;line-height:1.25;overflow-wrap:anywhere}',
      '.ac-li__m small{display:block;color:var(--smoke);font-size:.85rem;line-height:1.35}',
      '.ac-li__r{display:flex;align-items:center;gap:10px;flex:none;font-weight:800;font-variant-numeric:tabular-nums}',
      '.ac-li .thumb{width:44px;height:44px}',
      '.ac-subh{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 16px;background:var(--concrete);border-bottom:1px solid #0002;font-family:var(--sans);font-stretch:75%;font-weight:800;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase}',
      '.ac-subh+.ac-none{border-bottom:1px solid #0002}',
      '.ac-li+.ac-subh{border-top:1px solid #0002}',
      '.ac-none{padding:14px 16px;color:var(--smoke)}',
      '.ac-more{display:flex;align-items:center;min-height:48px;padding:8px 16px;border-top:2px solid var(--ink);font-weight:800}',
      '.ac-more:hover{background:var(--ink);color:var(--paper)}',
      '.ac-bars{display:grid;gap:14px}',
      '.ac-barh{display:flex;justify-content:space-between;gap:10px;font-weight:700;margin-bottom:4px}',
      '.ac-barh span:last-child{font-variant-numeric:tabular-nums;color:var(--smoke);font-weight:600}',
      '.ac-noimg{display:inline-block;background:var(--concrete) repeating-linear-gradient(45deg,#0001 0 6px,transparent 6px 12px)}',
      /* products toolbar */
      '.ac-tools{display:grid;grid-template-columns:minmax(0,1.6fr) repeat(3,minmax(0,1fr));gap:12px;margin:16px 0 12px}',
      '.ac-count{font-weight:700;margin-bottom:10px}',
      '.ac-star{min-width:44px;min-height:44px;border:2px solid var(--ink);background:var(--paper);display:inline-grid;place-items:center;padding:0}',
      '.ac-star svg{width:20px;height:20px;fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round}',
      '.ac-star[aria-pressed=true]{background:var(--yellow)}',
      '.ac-star[aria-pressed=true] svg{fill:var(--ink)}',
      '.ac-star:hover{box-shadow:3px 3px 0 var(--ink)}',
      '.ac-szs{display:inline-flex;flex-wrap:wrap;gap:4px}',
      '.ac-sz{display:inline-flex;gap:.35em;border:1.5px solid var(--ink);padding:0 .4em;font-size:.78rem;font-weight:600;white-space:nowrap;line-height:1.55}',
      '.ac-sz b{font-weight:900}',
      '.ac-sz--out{color:var(--smoke);border-color:#0005;text-decoration:line-through}',
      '.ac-was{color:var(--smoke);font-size:.85em;margin-left:.35em}',
      '.ac-ptbl th,.ac-ptbl td{padding-left:9px;padding-right:9px}',
      '.ac-ptbl th:first-child,.ac-ptbl td:first-child{padding-left:14px}',
      '.ac-ptbl .cellmain{min-width:190px}',
      '.ac-ptbl .ib{font-size:.8rem;padding:0 8px}',
      '.ac-showmore{padding:14px 16px;border-top:2px solid var(--ink);display:flex;justify-content:center}',
      '.ac-order-n{font-family:var(--slab);font-size:1.1rem;line-height:1}',
      '.ac-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800;letter-spacing:.04em;font-size:1rem;overflow-wrap:anywhere}',
      /* forms inside modals */
      '.ac-form{display:grid;gap:18px;min-width:0}',
      '.ac-form input[type=datetime-local]{min-width:0;max-width:100%}',
      '.ac-fs{border:0;padding:0;margin:0;min-width:0}',
      '.ac-fs>legend{padding:0 0 6px}',
      '.ac-checks{display:flex;flex-wrap:wrap;gap:8px}',
      '.ac-check{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:2px solid var(--ink);background:var(--paper);font-weight:700;cursor:pointer}',
      '.ac-check input{width:20px;height:20px;accent-color:#000;flex:none;margin:0}',
      '.ac-check:has(input:checked){background:var(--yellow)}',
      '.ac-sect{border-top:2px solid var(--ink);padding-top:14px;display:grid;gap:12px;min-width:0}',
      '.ac-seg{display:grid;grid-template-columns:1fr 1fr;border:2px solid var(--ink)}',
      '.ac-seg label{position:relative;display:flex;min-width:0}',
      '.ac-seg input{position:absolute;opacity:0;width:1px;height:1px}',
      '.ac-seg span{flex:1;display:grid;place-items:center;min-height:48px;padding:6px 10px;font-family:var(--sans);font-stretch:75%;font-weight:800;font-size:.92rem;letter-spacing:.04em;text-transform:uppercase;text-align:center;cursor:pointer;background:var(--paper)}',
      '.ac-seg label+label span{border-left:2px solid var(--ink)}',
      '.ac-seg input:checked+span{background:var(--ink);color:var(--paper)}',
      '.ac-seg input:focus-visible+span{outline:3px solid var(--red);outline-offset:-6px}',
      '.ac-rows{display:grid;gap:8px}',
      '.ac-row{display:grid;grid-template-columns:minmax(0,1fr) 104px auto;gap:8px;align-items:center}',
      '.ac-row--kv{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}',
      '.ac-row .input{min-height:48px}',
      '.ac-rowh{font-family:var(--sans);font-stretch:75%;font-weight:700;font-size:.8rem;letter-spacing:.04em;text-transform:uppercase}',
      '.ac-rowh span:last-child{visibility:hidden}',
      '.ac-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:10px}',
      '.ac-ph{position:relative;border:2px solid var(--ink);background:var(--paper);display:grid;min-width:0;cursor:grab}',
      '.ac-ph img{aspect-ratio:1;object-fit:cover;width:100%;background:var(--concrete)}',
      '.ac-ph__tag{position:absolute;left:0;top:0;background:var(--red);color:#fff;font-family:var(--sans);font-stretch:75%;font-weight:800;font-size:.72rem;letter-spacing:.05em;text-transform:uppercase;padding:.2em .55em}',
      '.ac-ph__btns{display:grid;grid-template-columns:1fr 1fr}',
      '.ac-ph__btns button{min-height:44px;border:0;border-top:2px solid var(--ink);background:var(--paper);font-weight:800;font-size:.78rem;padding:0 4px}',
      '.ac-ph__btns button+button{border-left:2px solid var(--ink)}',
      '.ac-ph__btns button:last-child{grid-column:1/-1;border-left:0}',
      '.ac-ph__btns button:hover{background:var(--ink);color:var(--paper)}',
      '.ac-ph__btns button[disabled]{opacity:.35;pointer-events:none}',
      '.ac-ph.dragging{opacity:.4}.ac-ph.over{outline:4px solid var(--red);outline-offset:2px}',
      '.ac-addph .pick{grid-template-columns:minmax(0,1fr)}.ac-addph .pick__img{display:none}',
      '.ac-err{display:block;font-size:.9rem;color:var(--red-press);font-weight:700}',
      '.ac-togs{display:flex;flex-wrap:wrap;gap:4px 28px}',
      /* order details */
      '.ac-ometa{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}',
      '.ac-track{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}',
      '.ac-track li{border:2px solid var(--ink);padding:8px 10px;background:var(--paper);color:var(--smoke);min-width:0}',
      '.ac-track li small{display:block;font-family:var(--sans);font-stretch:75%;font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}',
      '.ac-track li b{display:block;line-height:1.2}',
      '.ac-track li.is-done{background:var(--turf);border-color:var(--turf);color:#fff}',
      '.ac-track li.is-now{background:var(--yellow);color:var(--ink);box-shadow:3px 3px 0 var(--ink)}',
      '.ac-act{border:2px solid var(--ink);background:var(--concrete);padding:14px;display:grid;gap:12px;margin-top:12px}',
      '.ac-btnrow{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center}',
      '.ac-items{border:2px solid var(--ink)}',
      '.ac-item{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #0002}',
      '.ac-item:last-child{border-bottom:0}',
      '.ac-totals{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 16px;padding:10px 12px;border:2px solid var(--ink);border-top:0;font-variant-numeric:tabular-nums}',
      '.ac-totals dd{margin:0;text-align:right}',
      '.ac-totals .ac-tot{font-weight:900;font-size:1.1rem;border-top:2px solid var(--ink);padding-top:6px;margin-top:4px}',
      /* drops */
      '.ac-drops{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr));gap:18px;margin-bottom:28px}',
      '.ac-drop .card__img,.ac-drop__ph{aspect-ratio:16/10}',
      '.ac-drop__ph{display:grid;place-items:center;border-bottom:2px solid var(--ink);color:var(--smoke);font-weight:700;background:var(--concrete) repeating-linear-gradient(45deg,#0001 0 8px,transparent 8px 16px)}',
      '.ac-drop .card__b{gap:8px;align-content:start}',
      '.ac-drop__t{font-family:var(--slab);font-weight:400;text-transform:uppercase;font-size:1.25rem;line-height:1.05;overflow-wrap:anywhere}',
      '.ac-drop__when{font-weight:800}',
      '.ac-drop__facts{font-size:.92rem;display:grid;gap:2px}',
      '.ac-minis{display:flex;gap:4px;flex-wrap:wrap}',
      '.ac-minis img,.ac-minis span{width:40px;height:40px;object-fit:cover;border:1.5px solid var(--ink);display:grid;place-items:center;font-size:.78rem;font-weight:800;background:var(--concrete)}',
      '.ac-drop .card__f{padding-top:4px}',
      '.ac-pp{border:2px solid var(--ink);max-height:310px;overflow:auto;background:var(--paper)}',
      '.ac-pp label{display:flex;align-items:center;gap:10px;padding:6px 10px;min-height:58px;border-bottom:1px solid #0002;cursor:pointer}',
      '.ac-pp label:last-of-type{border-bottom:0}',
      '.ac-pp input{width:22px;height:22px;accent-color:#000;flex:none;margin:0}',
      '.ac-pp label:has(input:checked){background:#FFF7C2}',
      '.ac-pp .thumb{width:44px;height:44px}',
      '.ac-pp b{display:block;line-height:1.2}.ac-pp small{display:block;color:var(--smoke);font-size:.84rem}',
      '.ac-pphead{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}',
      /* promotions */
      '.ac-tape{background:var(--yellow);color:var(--ink);border-block:2px solid var(--ink);font-family:var(--slab);text-transform:uppercase;font-size:clamp(.92rem,1.6vw,1.15rem);line-height:1.15;padding:.65em 1em;text-align:center;overflow-wrap:anywhere}',
      '.ac-tape--off{background:var(--concrete);color:var(--smoke);font-family:var(--sans);text-transform:none;font-weight:700;font-size:.95rem}',
      /* shopify */
      '.ac-ticks{display:grid;gap:10px}',
      '.ac-ticks li{display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start}',
      '.ac-ticks li::before{content:"";width:20px;height:20px;margin-top:2px;border:2px solid var(--ink);background:var(--turf) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M2 6.4l2.6 2.6L10 3.4\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'2\'/%3E%3C/svg%3E") center/12px no-repeat}',
      '.ac-ticks--sq li::before{background:var(--ink)}',
      '.ac-ticks--wait li::before{background-color:var(--yellow);background-image:none}',
      '.ac-ticks b{display:block;line-height:1.3}.ac-ticks small{display:block;color:var(--smoke);font-size:.9rem;line-height:1.4}',
      '.ac-connect{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end}',
      '.ac-big{font-family:var(--slab);font-size:clamp(1.15rem,3vw,1.6rem);line-height:1.1;overflow-wrap:anywhere}',
      '.ac-stack2{display:grid;gap:14px}',
      /* tables stack a little earlier than the shared breakpoint, because the sidebar is still showing */
      stack('.ac-stack', 1100),
      stack('.ac-ptbl', 1199),
      stack('.ac-otbl', 1199),
      '@media (max-width:1199px){.ac-ptbl .ib{font-size:.84rem;padding:0 10px}}',
      '@media (max-width:1100px){.ac-tools{grid-template-columns:repeat(3,minmax(0,1fr))}.ac-tools>:first-child{grid-column:1/-1}}',
      '@media (min-width:380px) and (max-width:1199px){',
      '.ac-ptbl tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(16px,4vw,32px)}',
      '.ac-ptbl td.cell-main,.ac-ptbl td.cell-actions{grid-column:1/-1}',
      '}',
      '@media (min-width:600px) and (max-width:1199px){',
      '.ac-otbl tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px}',
      '.ac-otbl td.cell-main,.ac-otbl td.cell-actions,.ac-otbl td.ac-wide{grid-column:1/-1}',
      '}',
      /* orders on a phone: number and status on one line, total next to the method, one wide Open button */
      '@media (max-width:599px){',
      '.ac-otbl tbody tr{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px}',
      '.ac-otbl td.cell-main{grid-area:1/1}',
      '.ac-otbl td.ac-o-status{grid-area:1/2;align-self:start}',
      '.ac-otbl td.ac-nw{grid-area:2/1/auto/-1}',
      '.ac-otbl td.ac-wide{grid-area:3/1/auto/-1}',
      '.ac-otbl td.ac-o-method{grid-area:4/1;justify-content:flex-start}',
      '.ac-otbl td.ac-o-total{grid-area:4/2;font-size:1.15rem;justify-content:flex-end}',
      '.ac-otbl td.cell-actions{grid-area:5/1/auto/-1}',
      '.ac-otbl td.ac-o-status::before,.ac-otbl td.ac-o-method::before,.ac-otbl td.ac-o-total::before{content:none}',
      '.ac-otbl .rowbtns .ib{flex:1}',
      '}',
      '@media (min-width:360px) and (max-width:520px){.ac-stats3{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ac-stats3 .stat{padding:12px}.ac-stats3 .stat:last-child{grid-column:1/-1}}',
      '@media (min-width:360px) and (max-width:520px){.ac-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ac-stats .stat{padding:12px}.ac-stats .stat b{font-size:1.9rem;overflow-wrap:anywhere}}',
      /* products table: between a phone layout and a wide screen, fold two columns into their neighbours */
      '.ac-c-only{display:none}',
      '@media (min-width:1200px) and (max-width:1439px){.ac-ptbl .ac-c-hide{display:none}.ac-ptbl .ac-c-only{display:inline}.ac-ptbl small.ac-c-only{display:block;color:var(--smoke);font-size:.82rem;margin-top:3px;white-space:nowrap}}',
      '@media (min-width:1200px){.ac-otbl td.cell-main,.ac-otbl td.ac-nw{white-space:nowrap}}',
      '@media (max-width:560px){',
      '.ac-tools{grid-template-columns:repeat(2,minmax(0,1fr))}.ac-tools>:first-child,.ac-tools>:last-child{grid-column:1/-1}',
      '.ac-li{padding-left:12px;padding-right:12px}',
      '.ac-connect{grid-template-columns:minmax(0,1fr)}',
      '.ac-head-btn{width:100%}',
      '}',
      '@media (max-width:420px){',
      '.ac-li__r{flex-direction:column;align-items:flex-end;gap:4px}',
      '.ac-row{grid-template-columns:minmax(0,1fr) 84px auto}',
      '.ac-row--kv{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}',
      '.ac-row .ib{padding:0 8px}',
      '}'
    ].join('\n');
    document.head.appendChild(s);
  })();

  /* When the photo library is open on top of a form, Escape should close the library only.
     The shared modal closes every open modal on Escape, which would throw away a half-filled
     product or drop. This steps in only when two or more modals are stacked. */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelectorAll('.modal');
    if (open.length < 2) return;
    e.stopPropagation(); e.preventDefault();
    var x = open[open.length - 1].querySelector('.xbtn');
    if (x) x.click();
  }, true);

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */
  function arr(x) { return Array.isArray(x) ? x : []; }
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function byId(list) { var o = {}; arr(list).forEach(function (x) { if (x && x.id != null) o[x.id] = x; }); return o; }
  function find(list, id) { return arr(list).filter(function (x) { return x && x.id === id; })[0] || null; }
  function uniq(list) { var seen = {}, out = []; list.forEach(function (x) { x = String(x == null ? '' : x).trim(); if (x && !seen[x]) { seen[x] = 1; out.push(x); } }); return out.sort(); }
  function coarse() { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }
  function lower(s) { s = String(s); return s.charAt(0).toLowerCase() + s.slice(1); }
  function opt(value, label, selected) { return '<option value="' + esc(value) + '"' + (selected ? ' selected' : '') + '>' + esc(label) + '</option>'; }

  /* #/products?edit=abc lets one section open something in another. */
  function hashQuery() {
    var s = (location.hash || '').split('?')[1] || '', o = {};
    s.split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? '1' : kv.slice(i + 1);
      try { o[decodeURIComponent(k)] = decodeURIComponent(v); } catch (e) {}
    });
    return o;
  }
  function clearQuery(id) {
    if ((location.hash || '').indexOf('?') < 0) return;
    try { history.replaceState(null, '', location.pathname + location.search + '#/' + id); } catch (e) {}
  }

  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function okDate(iso) { var d = new Date(iso); return isNaN(d) ? null : d; }
  function timeStr(d) { var hh = d.getHours(), m = d.getMinutes(), ap = hh >= 12 ? 'pm' : 'am'; hh = hh % 12 || 12; return hh + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ap; }
  function dayStr(d) { return DOW[d.getDay()] + ' ' + MON[d.getMonth()] + ' ' + d.getDate(); }
  function dayDiff(d) { var a = new Date(d.getFullYear(), d.getMonth(), d.getDate()), n = new Date(), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()); return Math.round((a - b) / 864e5); }
  function when(iso) {
    var d = okDate(iso); if (!d) return 'Date not recorded';
    var dd = dayDiff(d);
    return (dd === 0 ? 'Today' : dd === -1 ? 'Yesterday' : MON[d.getMonth()] + ' ' + d.getDate()) + ', ' + timeStr(d);
  }
  function placed(iso) { var w = when(iso); return /^(Today|Yesterday)/.test(w) ? 'Placed ' + lower(w) : okDate(iso) ? 'Placed ' + w : w; }
  function releaseLine(iso) {
    var d = okDate(iso); if (!d) return 'No release time set';
    var dd = dayDiff(d), at = ' at ' + timeStr(d);
    if (dd <= 0) { var hrs = Math.ceil((d.getTime() - Date.now()) / 36e5); return 'Releases in ' + (hrs <= 1 ? 'under an hour' : hrs + ' hours') + ', today' + at; }
    if (dd === 1) return 'Releases tomorrow, ' + dayStr(d) + at;
    return 'Releases in ' + dd + ' days, ' + dayStr(d) + at;
  }
  function daysToGo(iso) { var d = okDate(iso); if (!d) return ''; var dd = dayDiff(d); return dd <= 0 ? 'Today' : plural(dd, 'day') + ' to go'; }

  function thumb(ref, alt, lazy) {
    if (!ref) return '<span class="thumb ac-noimg" aria-hidden="true"></span>';
    return '<img class="thumb"' + (lazy ? ' loading="lazy"' : '') + ' alt="' + esc(alt || '') + '" src="' + esc(W.src(ref, true)) + '">';
  }
  function chip(label, kind) { return '<span class="st st--' + kind + '">' + esc(label) + '</span>'; }
  function fld(id, label, control, hint, cls, key) {
    return '<div class="field' + (cls ? ' ' + cls : '') + '"' + (key ? ' data-f="' + key + '"' : '') + '><label for="' + id + '">' + esc(label) + '</label>' + control + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</div>';
  }
  function clearErrs(root) {
    [].forEach.call(root.querySelectorAll('.ac-err'), function (e) { e.remove(); });
    [].forEach.call(root.querySelectorAll('.bad'), function (e) { e.classList.remove('bad'); });
  }
  /* Show a plain-words problem next to the field it belongs to. Always returns false so a modal stays open. */
  function fail(root, key, msg) {
    var box = root.querySelector('[data-f="' + key + '"]') || root;
    box.classList.add('bad');
    box.appendChild(h('<span class="err ac-err" role="alert">' + esc(msg) + '</span>'));
    if (box.scrollIntoView) box.scrollIntoView({ block: 'center' });
    var inp = box.querySelector('input,select,textarea');
    if (inp && !coarse()) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
    return false;
  }

  /* ---------- products ---------- */
  var CNAME = {};
  W.COLLECTIONS.forEach(function (c) { CNAME[c.id] = c.name; });
  function catNames(p) { return arr(p.cats).map(function (c) { return CNAME[c] || c; }).join(', '); }
  function lowSizes(p) { return arr(p.variants).filter(function (v) { return num(v.qty) === 1; }); }
  function isLow(p) {
    var s = W.stock(p);
    if (s <= 0) return false;
    if (p.variants && lowSizes(p).length) return true;
    return !!p.restock && s <= 2;
  }
  function pStatus(st, p) {
    if (W.stock(p) <= 0) return 'sold';
    var d = W.dropOf(st, p);
    if (d && W.dropState(d) === 'upcoming') return 'scheduled';
    return isLow(p) ? 'low' : 'available';
  }
  var PSTAT = { available: ['Available', 'available'], low: ['Low', 'low'], sold: ['Sold out', 'sold'], scheduled: ['Scheduled', 'upcoming'] };
  function pChip(st, p) { var k = PSTAT[pStatus(st, p)]; return chip(k[0], k[1]); }
  function lowText(p) {
    var ls = lowSizes(p);
    if (ls.length) return ls.map(function (v) { return v.size + ': 1 left'; }).join(', ');
    return W.stock(p) + ' left in total';
  }

  /* ---------- orders ---------- */
  var FLOW = { ship: ['unfulfilled', 'packed', 'shipped', 'delivered'], pickup: ['unfulfilled', 'ready', 'picked up'] };
  var OLABEL = { unfulfilled: 'Unfulfilled', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered', ready: 'Ready for pickup', 'picked up': 'Picked up' };
  function oMethod(o) { return o.method === 'pickup' ? 'pickup' : 'ship'; }
  function oStatus(o) { return FLOW[oMethod(o)].indexOf(o.status) >= 0 ? o.status : 'unfulfilled'; }
  function needsAction(o) { var s = oStatus(o); return s === 'unfulfilled' || s === 'packed' || s === 'ready'; }
  function isDone(o) { var s = oStatus(o); return s === 'delivered' || s === 'picked up'; }
  function oChip(o) { var s = oStatus(o); return chip(OLABEL[s], s.split(' ')[0]); }
  function methodPill(o) { return oMethod(o) === 'pickup' ? '<span class="pill pill--yellow">Local pickup</span>' : '<span class="pill">Shipping</span>'; }
  function qtyOf(i) { return i.qty == null ? 1 : Math.max(0, num(i.qty)); }
  function itemsTotal(o) { return arr(o.items).reduce(function (a, i) { return a + num(i.price) * qtyOf(i); }, 0); }
  function discountOf(o) { return typeof o.discount === 'number' && o.discount > 0 ? o.discount : 0; }
  function orderTotal(o) { return Math.max(0, itemsTotal(o) + num(o.shipping) - discountOf(o)); }
  function unitsIn(o) { return arr(o.items).reduce(function (a, i) { return a + qtyOf(i); }, 0); }
  function oNumber(o) { return '#' + (o.number != null && o.number !== '' ? o.number : o.id); }
  function oName(o) { return (o.customer && o.customer.name) || 'Customer name not given'; }
  function sortedOrders(st) { return arr(st.orders).slice().sort(function (a, b) { return (new Date(b.at).getTime() || 0) - (new Date(a.at).getTime() || 0) || num(b.number) - num(a.number); }); }
  function itemsSummary(o) {
    var it = arr(o.items); if (!it.length) return 'No items listed';
    var t = String(it[0].title || 'Item') + (it[0].size ? ' (' + it[0].size + ')' : '');
    return it.length > 1 ? t + ' and ' + (it.length - 1) + ' more' : t;
  }

  /* ---------- drops ---------- */
  var DSTAT = { live: ['Live', 'live'], upcoming: ['Upcoming', 'upcoming'], archive: ['Archive', 'archive'] };
  function dropProducts(st, d) { var m = byId(st.products); return arr(d.productIds).map(function (id) { return m[id]; }).filter(Boolean); }
  function notifyCount(st, d) { return arr(st.notify).filter(function (n) { return n && n.dropId === d.id; }).length; }

  /* ================================================================== */
  /* 1. Store overview                                                   */
  /* ================================================================== */
  function renderStore(el, st) {
    var products = arr(st.products), orders = sortedOrders(st), pmap = byId(products);
    var sales = 0; orders.forEach(function (o) { sales += orderTotal(o); });
    var action = orders.filter(needsAction);
    var units = 0, avail = 0;
    products.forEach(function (p) { var s = W.stock(p); units += s; if (s > 0) avail++; });
    var low = products.filter(isLow);
    var sold = products.filter(function (p) { return W.stock(p) <= 0; });

    var counts = {}, other = 0;
    orders.forEach(function (o) {
      arr(o.items).forEach(function (i) {
        var p = pmap[i.pid], n = qtyOf(i);
        if (!p || !arr(p.cats).length) { other += n; return; }
        p.cats.forEach(function (c) { counts[c] = (counts[c] || 0) + n; });
      });
    });
    var cats = W.COLLECTIONS.map(function (c) { return { name: c.name, n: counts[c.id] || 0 }; });
    if (other) cats.push({ name: 'No longer listed', n: other });
    cats.sort(function (a, b) { return b.n - a.n; });
    var max = cats.reduce(function (a, c) { return Math.max(a, c.n); }, 0) || 1;

    var upcoming = arr(st.drops).filter(function (d) { return W.dropState(d) === 'upcoming'; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    var inq = arr(st.inquiries).slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); }).slice(0, 3);
    var SAMPLE = '<span class="sample">Sample data</span>';

    var html = '<div class="ac">' +
      '<div class="adm-head"><div><h1 class="adm-h1">Store overview</h1><p class="adm-sub">How the online shop is doing at a glance. These are demonstration numbers, worked out from the sample orders and products in this demo, so they move when you try things.</p></div></div>' +

      '<div class="ac-blockh"><h2>At a glance</h2>' + SAMPLE + '</div>' +
      '<div class="grid4 ac-stats">' +
      '<a class="stat stat--ink ac-statlink" href="#/orders"><b>' + esc(W.money(sales)) + '</b><span>Total sales</span><small>From ' + plural(orders.length, 'order') + ', shipping included</small></a>' +
      '<a class="stat stat--red ac-statlink" href="#/orders?filter=action"><b>' + action.length + '</b><span>' + (action.length === 1 ? 'Order needs action' : 'Orders need action') + '</span><small>To pack, ship or hand over</small></a>' +
      '<a class="stat ac-statlink" href="#/products"><b>' + avail + '</b><span>' + (avail === 1 ? 'Piece available' : 'Pieces available') + '</span><small>' + plural(units, 'unit') + ' on hand</small></a>' +
      '<a class="stat stat--yellow ac-statlink" href="#/products?status=low"><b>' + low.length + '</b><span>Low on stock</span><small>' + sold.length + ' sold out</small></a>' +
      '</div>' +

      '<div class="ac-blockh"><h2>Quick links</h2></div>' +
      '<div class="quick ac-gap">' +
      '<a href="#/products?add=1">Add a product<small>List a new piece in the store</small></a>' +
      '<a href="#/drops?add=1">Schedule a drop<small>Pick the pieces and the release time</small></a>' +
      '<a href="#/promotions?add=1">Create a discount code<small>Percent or dollars off</small></a>' +
      '<a href="#/homepage">Edit the homepage<small>Headline, photo and buttons</small></a>' +
      '</div>' +

      '<div class="grid2">' +
      '<section class="panel"><div class="panel__h"><h2>Recent orders</h2>' + SAMPLE + '</div><div class="panel__b panel__b--flush">' +
      (orders.length ? orders.slice(0, 5).map(function (o) {
        return '<a class="ac-li" href="#/orders?open=' + encodeURIComponent(o.id) + '"><span class="ac-li__m"><span><b>' + esc(oNumber(o)) + ' ' + esc(oName(o)) + '</b><small>' + esc(when(o.at)) + ', ' + plural(unitsIn(o), 'piece') + '</small></span></span>' +
          '<span class="ac-li__r"><span>' + esc(W.money(orderTotal(o))) + '</span>' + oChip(o) + '</span></a>';
      }).join('') : '<p class="ac-none">No orders yet. They show up here the moment someone checks out.</p>') +
      '<a class="ac-more" href="#/orders">See all orders</a></div></section>' +

      '<section class="panel"><div class="panel__h"><h2>Stock to watch</h2>' + SAMPLE + '</div><div class="panel__b panel__b--flush">' +
      '<div class="ac-subh"><span>Low on stock</span><span>' + low.length + '</span></div>' +
      (low.length ? low.slice(0, 5).map(function (p) {
        return '<a class="ac-li" href="#/products?edit=' + encodeURIComponent(p.id) + '"><span class="ac-li__m">' + thumb(arr(p.imgs)[0]) + '<span><b>' + esc(p.title) + '</b><small>' + esc(lowText(p)) + '</small></span></span><span class="ac-li__r">' + chip('Low', 'low') + '</span></a>';
      }).join('') : '<p class="ac-none">Nothing is running low.</p>') +
      '<div class="ac-subh"><span>Sold out</span><span>' + sold.length + '</span></div>' +
      (sold.length ? sold.slice(0, 5).map(function (p) {
        return '<a class="ac-li" href="#/products?restock=' + encodeURIComponent(p.id) + '"><span class="ac-li__m">' + thumb(arr(p.imgs)[0]) + '<span><b>' + esc(p.title) + '</b><small>' + (p.restock ? 'Can be restocked' : 'One of a kind') + '</small></span></span><span class="ac-li__r">' + chip('Sold out', 'sold') + '</span></a>';
      }).join('') : '<p class="ac-none">Nothing is sold out.</p>') +
      '<a class="ac-more" href="#/products?status=sold">' + (sold.length > 5 ? 'See all ' + sold.length + ' sold out pieces' : 'See sold out pieces') + '</a></div></section>' +
      '</div>' +

      '<div class="grid2">' +
      '<section class="panel"><div class="panel__h"><h2>Best-selling categories</h2>' + SAMPLE + '</div><div class="panel__b"><div class="ac-bars">' +
      cats.map(function (c) {
        return '<div><div class="ac-barh"><span>' + esc(c.name) + '</span><span>' + plural(c.n, 'piece') + ' sold</span></div><div class="bar" role="img" aria-label="' + esc(c.name) + ', ' + plural(c.n, 'piece') + ' sold"><i style="width:' + Math.round(c.n / max * 100) + '%"></i></div></div>';
      }).join('') +
      '</div><p class="ac-help" style="margin-top:14px">Counted from the pieces in the sample orders. A piece in two collections counts for both.</p></div></section>' +

      '<section class="panel"><div class="panel__h"><h2>Upcoming drops</h2>' + SAMPLE + '</div><div class="panel__b panel__b--flush">' +
      (upcoming.length ? upcoming.map(function (d) {
        var dt = okDate(d.date);
        return '<a class="ac-li" href="#/drops"><span class="ac-li__m">' + thumb(d.img) + '<span><b>' + esc(d.title) + '</b><small>' + (dt ? esc(dayStr(dt) + ' at ' + timeStr(dt)) : 'No release time set') + ', ' + plural(dropProducts(st, d).length, 'product') + '</small></span></span><span class="ac-li__r">' + chip(daysToGo(d.date), 'upcoming') + '</span></a>';
      }).join('') : '<p class="ac-none">No drops are scheduled.</p>') +
      '<a class="ac-more" href="#/drops">See all drops</a></div></section>' +
      '</div>' +

      '<section class="panel"><div class="panel__h"><h2>Recent customer inquiries</h2>' + SAMPLE + '</div><div class="panel__b panel__b--flush">' +
      (inq.length ? inq.map(function (q) {
        var msg = String(q.message || ''); if (msg.length > 110) msg = msg.slice(0, 107).replace(/\s+\S*$/, '') + '...';
        return '<a class="ac-li" href="#/inquiries"><span class="ac-li__m"><span><b>' + esc(q.name || 'No name given') + '</b><small>' + esc(q.type || 'Question') + ', ' + esc(ui.ago(q.at)) + '</small><small>' + esc(msg) + '</small></span></span><span class="ac-li__r">' + ui.statusChip(q.status || 'new') + '</span></a>';
      }).join('') : '<p class="ac-none">No inquiries yet.</p>') +
      '<a class="ac-more" href="#/inquiries">Open inquiries</a></div></section>' +
      '</div>';
    el.innerHTML = html;
  }

  /* ================================================================== */
  /* 2. Products                                                         */
  /* ================================================================== */
  function pageSize() { try { return matchMedia('(max-width:599px)').matches ? 10 : 20; } catch (e) { return 20; } }
  var pv = { q: '', cat: '', status: '', sort: 'new', limit: pageSize() };
  var SORTS = [['new', 'Newest'], ['plh', 'Price low to high'], ['phl', 'Price high to low'], ['title', 'Title']];
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.85 5.9 6.45.9-4.7 4.55 1.15 6.45L12 17.55 6.25 20.6l1.15-6.45L2.7 9.6l6.45-.9z"/></svg>';

  function sizeSummary(p) {
    if (p.variants) {
      if (!p.variants.length) return 'No sizes yet';
      return '<span class="ac-szs">' + p.variants.map(function (v) { var n = num(v.qty); return '<span class="ac-sz' + (n <= 0 ? ' ac-sz--out' : '') + '">' + esc(v.size) + ' <b>' + n + '</b></span>'; }).join('') + '</span>';
    }
    return esc(p.size || 'One size');
  }
  function productRow(st, p) {
    var s = W.stock(p), on = !!p.featured;
    var cn = catNames(p), type = String(p.type || '');
    var sub = [cn, cn.toLowerCase().split(', ').indexOf(type.toLowerCase()) < 0 ? type : ''].filter(Boolean).join(' · ');
    return '<tr data-id="' + esc(p.id) + '">' +
      '<td class="cell-main"><div class="cellmain">' + thumb(arr(p.imgs)[0]) + '<div><b>' + esc(p.title) + '</b><small>' + esc(sub) + (p.cond ? '<span class="ac-c-only"> · ' + esc(p.cond) + '</span>' : '') + '</small></div></div></td>' +
      '<td data-l="Size"><span>' + sizeSummary(p) + '</span></td>' +
      '<td data-l="Condition" class="ac-c-hide"><span>' + esc(p.cond || 'Not set') + '</span></td>' +
      '<td data-l="Price" class="num"><span>' + esc(W.money(p.price)) + (p.compareAt ? '<s class="ac-was">' + esc(W.money(p.compareAt)) + '</s>' : '') + '</span></td>' +
      '<td data-l="Stock" class="num ac-c-hide"><span>' + s + '</span></td>' +
      '<td data-l="Status"><span>' + pChip(st, p) + '<small class="ac-c-only">' + s + ' on hand</small></span></td>' +
      '<td data-l="On homepage"><button type="button" class="ac-star" data-star aria-pressed="' + on + '" aria-label="Show ' + esc(p.title) + ' on the homepage" title="' + (on ? 'On the homepage' : 'Not on the homepage') + '">' + STAR + '</button></td>' +
      '<td class="cell-actions"><div class="rowbtns"><button type="button" class="ib" data-edit>Edit</button>' +
      (s > 0 ? '<button type="button" class="ib" data-sold>Mark sold out</button>' : '<button type="button" class="ib" data-restock>Restock</button>') +
      '<button type="button" class="ib ib--danger" data-del>Delete</button></div></td></tr>';
  }

  function renderProducts(el, st, ctx) {
    var q = hashQuery();
    if (q.status != null && (PSTAT[q.status] || q.status === '')) { pv.status = q.status; pv.q = ''; pv.cat = ''; pv.limit = pageSize(); }
    var root = h('<div class="ac">' +
      '<div class="adm-head"><div><h1 class="adm-h1">Products</h1><p class="adm-sub">Everything for sale in the online store. One of a kind pieces sell out the moment one is bought, so the quantity is what keeps two people from buying the same jacket.</p></div>' +
      '<button type="button" class="btn btn--sm btn--red ac-head-btn" data-add>Add a product</button></div>' +
      '<p class="note note--shop">' + esc(NOTE_PRODUCTS) + '</p>' +
      '<div class="ac-tools">' +
      fld('acp-q', 'Search', '<input id="acp-q" type="search" placeholder="Title, type, size or era" value="' + esc(pv.q) + '" autocomplete="off">') +
      fld('acp-cat', 'Collection', '<select id="acp-cat">' + opt('', 'All collections', !pv.cat) + W.COLLECTIONS.map(function (c) { return opt(c.id, c.name, pv.cat === c.id); }).join('') + '</select>') +
      fld('acp-status', 'Status', '<select id="acp-status">' + opt('', 'Any status', !pv.status) + Object.keys(PSTAT).map(function (k) { return opt(k, PSTAT[k][0], pv.status === k); }).join('') + '</select>') +
      fld('acp-sort', 'Sort by', '<select id="acp-sort">' + SORTS.map(function (s) { return opt(s[0], s[1], pv.sort === s[0]); }).join('') + '</select>') +
      '</div>' +
      '<div data-list></div></div>');
    el.appendChild(root);
    var listEl = root.querySelector('[data-list]');

    function paint() {
      var s = ctx.state(), all = arr(s.products), needle = pv.q.trim().toLowerCase();
      var rows = all.filter(function (p) {
        if (pv.cat && arr(p.cats).indexOf(pv.cat) < 0) return false;
        /* "Low" follows the stock count, the same way the overview counts it, even for a piece waiting on a drop */
        if (pv.status && (pv.status === 'low' ? !isLow(p) : pStatus(s, p) !== pv.status)) return false;
        if (needle && [p.title, p.type, p.era, p.size, p.cond, catNames(p)].join(' ').toLowerCase().indexOf(needle) < 0) return false;
        return true;
      });
      rows.sort(function (a, b) {
        if (pv.sort === 'plh') return num(a.price) - num(b.price);
        if (pv.sort === 'phl') return num(b.price) - num(a.price);
        if (pv.sort === 'title') return String(a.title).localeCompare(String(b.title));
        return (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0);
      });
      var shown = rows.slice(0, pv.limit);
      var filtered = !!(pv.cat || pv.status || needle);
      if (!all.length) {
        listEl.innerHTML = '<div class="empty"><b>No products yet</b>Add the first piece and it shows up in the store right away.</div>';
        return;
      }
      if (!rows.length) {
        listEl.innerHTML = '<div class="empty"><b>Nothing matches</b>No products fit that search and those filters.<div style="margin-top:12px"><button type="button" class="btn btn--sm btn--paper" data-clear>Clear the filters</button></div></div>';
        return;
      }
      listEl.innerHTML = '<p class="ac-count" aria-live="polite">Showing ' + shown.length + ' of ' + plural(rows.length, 'product') + (filtered ? ' that match' : '') + '</p>' +
        '<section class="panel"><div class="panel__b panel__b--flush"><div class="tbl-wrap"><table class="tbl tbl--stack ac-stack ac-ptbl"><thead><tr><th>Product</th><th>Size</th><th class="ac-c-hide">Condition</th><th class="num">Price</th><th class="num ac-c-hide">Stock</th><th>Status</th><th>Homepage</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' +
        shown.map(function (p) { return productRow(s, p); }).join('') + '</tbody></table></div>' +
        (rows.length > shown.length ? '<div class="ac-showmore"><button type="button" class="btn btn--sm btn--paper" data-more>Show ' + Math.min(pageSize(), rows.length - shown.length) + ' more</button></div>' : '') +
        '</div></section>';
    }
    paint();

    root.querySelector('#acp-q').addEventListener('input', function (e) { pv.q = e.target.value; pv.limit = pageSize(); paint(); });
    root.querySelector('#acp-cat').addEventListener('change', function (e) { pv.cat = e.target.value; pv.limit = pageSize(); paint(); });
    root.querySelector('#acp-status').addEventListener('change', function (e) { pv.status = e.target.value; pv.limit = pageSize(); paint(); });
    root.querySelector('#acp-sort').addEventListener('change', function (e) { pv.sort = e.target.value; paint(); });
    root.querySelector('[data-add]').addEventListener('click', function () { openProduct(ctx, null); });

    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-more')) { pv.limit += pageSize(); paint(); return; }
      if (b.hasAttribute('data-clear')) {
        pv.q = ''; pv.cat = ''; pv.status = ''; pv.limit = pageSize();
        root.querySelector('#acp-q').value = ''; root.querySelector('#acp-cat').value = ''; root.querySelector('#acp-status').value = '';
        paint(); return;
      }
      var tr = b.closest('tr'); if (!tr) return;
      var id = tr.dataset.id, p = find(ctx.state().products, id); if (!p) return;
      if (b.hasAttribute('data-edit')) openProduct(ctx, id);
      else if (b.hasAttribute('data-restock')) openRestock(ctx, id, paint);
      else if (b.hasAttribute('data-star')) {
        var on = !p.featured;
        ctx.save(function (s) { var x = find(s.products, id); if (x) x.featured = on; }, on ? 'Showing on the homepage.' : 'Taken off the homepage.');
        paint();
      } else if (b.hasAttribute('data-sold')) {
        var units = W.stock(p);
        var go = function () {
          ctx.save(function (s) { var x = find(s.products, id); if (!x) return; x.qty = 0; if (x.variants) x.variants.forEach(function (v) { v.qty = 0; }); }, 'Marked sold out.');
          paint();
        };
        if (units > 1) ui.confirm('Mark "' + p.title + '" sold out? That sets all ' + units + ' on hand to 0. You can restock it afterwards.', 'Mark sold out').then(function (ok) { if (ok) go(); });
        else go();
      } else if (b.hasAttribute('data-del')) {
        ui.confirm('Delete "' + p.title + '"? It comes off the website right away. Past orders keep their record of it.', 'Delete').then(function (ok) {
          if (!ok) return;
          ctx.save(function (s) {
            s.products = arr(s.products).filter(function (x) { return x.id !== id; });
            arr(s.drops).forEach(function (d) { d.productIds = arr(d.productIds).filter(function (x) { return x !== id; }); });
          }, 'Deleted.');
          paint();
        });
      }
    });

    if (q.add) openProduct(ctx, null);
    else if (q.edit) openProduct(ctx, q.edit);
    else if (q.restock) openRestock(ctx, q.restock, paint);
    clearQuery('products');
  }

  function openRestock(ctx, id, after) {
    var p = find(ctx.state().products, id);
    if (!p) { W.toast('That product is no longer in the list.'); return; }
    var form = h('<form class="ac ac-form" novalidate><p>How many of <b>' + esc(p.title) + '</b> are back on the rack?</p>' +
      (p.variants && p.variants.length ?
        '<div class="formgrid" data-f="qty">' + p.variants.map(function (v, i) { return fld('acr-' + i, v.size, '<input id="acr-' + i + '" data-i="' + i + '" type="number" min="0" step="1" inputmode="numeric" value="' + num(v.qty) + '">'); }).join('') + '</div>' :
        fld('acr-q', 'Quantity', '<input id="acr-q" type="number" min="0" step="1" inputmode="numeric" value="' + Math.max(1, num(p.qty)) + '">', p.restock ? '' : 'Vintage is usually 1. Only raise it if you really have more of the same piece.', '', 'qty')) +
      '</form>');
    function go() {
      clearErrs(form);
      var total = 0, vals = [];
      [].forEach.call(form.querySelectorAll('input'), function (inp) { var n = Math.max(0, Math.floor(num(inp.value))); vals.push(n); total += n; });
      if (total < 1) return fail(form, 'qty', 'Enter at least 1, or close this to leave it sold out.');
      ctx.save(function (s) {
        var x = find(s.products, id); if (!x) return;
        if (x.variants && x.variants.length) { x.variants.forEach(function (v, i) { v.qty = vals[i] || 0; }); x.qty = total; }
        else x.qty = total;
      }, 'Restocked.');
      if (after) after();
    }
    var m = ui.modal({ title: 'Restock', body: form, actions: [{ label: 'Cancel' }, { label: 'Restock', kind: 'primary', onClick: go }] });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (go() !== false) m.close(); });
  }

  function openProduct(ctx, id) {
    var st = ctx.state(), orig = id ? find(st.products, id) : null;
    if (id && !orig) { W.toast('That product is no longer in the list.'); return; }
    var p = orig || {};
    var seq = 0;
    var photos = arr(p.imgs).map(function (r) { return { id: 'ph' + (++seq), ref: r }; });
    var mode = p.variants ? 'sizes' : 'one';
    var one = { size: p.size || '', qty: p.variants ? 1 : (p.qty == null ? 1 : num(p.qty)) };
    var variants = p.variants ? p.variants.map(function (v) { return { size: v.size, qty: num(v.qty) }; }) : null;
    var meas = p.meas ? Object.keys(p.meas).map(function (k) { return { k: k, v: p.meas[k] }; }) : [];
    var types = uniq(arr(st.products).map(function (x) { return x.type; }));
    var eras = uniq(arr(st.products).map(function (x) { return x.era; }));
    var cats = arr(p.cats);

    var form = h('<form class="ac ac-form" novalidate>' +
      '<div class="formgrid">' +
      fld('acf-title', 'Title', '<input id="acf-title" name="title" maxlength="90" autocomplete="off" value="' + esc(p.title || '') + '">', 'What it is, in a few words. For example: Alabama colorblock puffer.', 'full', 'title') +
      fld('acf-price', 'Price', '<input id="acf-price" name="price" type="number" min="0" step="0.01" inputmode="decimal" value="' + (p.price == null ? '' : esc(p.price)) + '">', 'In dollars.', '', 'price') +
      fld('acf-was', 'Compare-at price (optional)', '<input id="acf-was" name="compareAt" type="number" min="0" step="0.01" inputmode="decimal" value="' + (p.compareAt == null ? '' : esc(p.compareAt)) + '">', 'The old price, shown crossed out next to the new one. Leave it empty if the piece is not marked down.', '', 'compareAt') +
      '<fieldset class="field ac-fs full" data-f="cats"><legend class="lbl">Collections</legend><div class="ac-checks">' +
      W.COLLECTIONS.map(function (c) { return '<label class="ac-check"><input type="checkbox" data-cat value="' + esc(c.id) + '"' + (cats.indexOf(c.id) >= 0 ? ' checked' : '') + '><span>' + esc(c.name) + '</span></label>'; }).join('') +
      '</div><span class="hint">Pick at least one. A piece can sit in more than one.</span></fieldset>' +
      fld('acf-type', 'Type', '<input id="acf-type" name="type" list="acf-types" autocomplete="off" value="' + esc(p.type || '') + '"><datalist id="acf-types">' + types.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>', 'For example Jacket, Tee or Snapback.') +
      fld('acf-cond', 'Condition', '<select id="acf-cond" name="cond">' + W.CONDITIONS.map(function (c) { return opt(c, c, (p.cond || 'Good') === c); }).join('') + '</select>') +
      fld('acf-era', 'Era (optional)', '<input id="acf-era" name="era" list="acf-eras" autocomplete="off" value="' + esc(p.era || '') + '"><datalist id="acf-eras">' + eras.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>', 'For example 1990s, or Made in house.', 'full') +
      fld('acf-desc', 'Description', '<textarea id="acf-desc" name="desc" rows="4">' + esc(p.desc || '') + '</textarea>', 'Fabric, fit, flaws and anything a buyer would ask about.', 'full') +
      '</div>' +

      '<section class="ac-sect" data-f="photos"><h3 class="ac-h3">Photos</h3><p class="ac-help">The first photo is the main one shoppers see. Drag a photo to move it, or use Earlier and Later.</p><div class="ac-photos" data-photos></div><div class="ac-addph" data-addph></div></section>' +

      '<section class="ac-sect" data-f="sizing"><h3 class="ac-h3">Sizes and quantity</h3>' +
      '<div class="ac-seg" role="radiogroup" aria-label="How this product is sold">' +
      '<label><input type="radio" name="mode" value="one"' + (mode === 'one' ? ' checked' : '') + '><span>One of a kind</span></label>' +
      '<label><input type="radio" name="mode" value="sizes"' + (mode === 'sizes' ? ' checked' : '') + '><span>Comes in sizes</span></label></div>' +
      '<div data-sizing></div></section>' +

      '<section class="ac-sect"><h3 class="ac-h3">Measurements (optional)</h3><p class="ac-help">Vintage sizing runs all over the place. A couple of measurements cuts down on questions and returns.</p><div data-meas></div><div><button type="button" class="btn btn--sm btn--paper" data-addmeas>Add a measurement</button></div></section>' +

      '<section class="ac-sect"><h3 class="ac-h3">Where it shows</h3><div class="ac-togs">' +
      ui.toggle('featured', !!p.featured, 'Show on homepage') + ui.toggle('pickup', orig ? !!p.pickup : true, 'Available for local pickup') + '</div>' +
      fld('acf-drop', 'Part of a drop (optional)', '<select id="acf-drop" name="dropId">' + opt('', 'Not part of a drop', !p.dropId) +
        arr(st.drops).map(function (d) { var ds = W.dropState(d); return opt(d.id, d.title + ' (' + lower(DSTAT[ds][0]) + ')', p.dropId === d.id); }).join('') + '</select>',
        'A product in an upcoming drop stays hidden from purchase until the release time.') +
      '</section>' +
      '</form>');

    var photosEl = form.querySelector('[data-photos]'), sizingEl = form.querySelector('[data-sizing]'), measEl = form.querySelector('[data-meas]');

    function paintPhotos() {
      if (!photos.length) { photosEl.innerHTML = '<p class="ac-none" style="grid-column:1/-1;border:2px dashed var(--ink)">No photos yet. Add at least one below.</p>'; return; }
      photosEl.innerHTML = photos.map(function (ph, i) {
        return '<div class="ac-ph" data-id="' + ph.id + '"><img alt="Photo ' + (i + 1) + (i === 0 ? ', the main photo' : '') + '" src="' + esc(W.src(ph.ref, true)) + '">' + (i === 0 ? '<span class="ac-ph__tag">Main photo</span>' : '') +
          '<div class="ac-ph__btns"><button type="button" data-move="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Move photo ' + (i + 1) + ' earlier">Earlier</button><button type="button" data-move="1"' + (i === photos.length - 1 ? ' disabled' : '') + ' aria-label="Move photo ' + (i + 1) + ' later">Later</button><button type="button" data-rm aria-label="Remove photo ' + (i + 1) + '">Remove</button></div></div>';
      }).join('');
      ui.sortable(photosEl, function (ids) { photos = ui.reorder(photos, ids); paintPhotos(); });
    }
    photosEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return;
      var pid = b.closest('.ac-ph').dataset.id;
      photos = photos.filter(function (x) { return x.id !== pid; }); paintPhotos();
    });
    form.querySelector('[data-addph]').appendChild(ui.imagePicker({
      value: '', max: 900, hint: 'Add as many as you need, one at a time. Photos from your phone are resized automatically.',
      onChange: function (ref) {
        if (!ref) return;
        if (photos.some(function (x) { return x.ref === ref; })) { W.toast('That photo is already on this product.'); return; }
        if (photos.length >= 8) { W.toast('A product can have up to 8 photos in this demo.'); return; }
        photos.push({ id: 'ph' + (++seq), ref: ref }); clearErrs(form); paintPhotos();
      }
    }));

    function paintSizing() {
      if (mode === 'one') {
        sizingEl.innerHTML = '<div class="ac-stack2"><div class="formgrid">' +
          fld('acf-size', 'Size', '<input id="acf-size" data-one="size" autocomplete="off" value="' + esc(one.size) + '">', 'For example L, 10.5, 34 x 32 or One size.') +
          fld('acf-qty', 'Quantity', '<input id="acf-qty" data-one="qty" type="number" min="0" step="1" inputmode="numeric" value="' + esc(one.qty) + '">', 'Most vintage is 1. Set it to 0 to show the piece as sold out.', '', 'qty') +
          '</div><p class="note">One of a kind pieces sell out the moment one is bought. The store marks it sold out by itself, so two people can never buy the same piece.</p></div>';
      } else {
        sizingEl.innerHTML = '<div class="ac-stack2"><div class="ac-rows">' +
          '<div class="ac-row ac-rowh" aria-hidden="true"><span>Size or option</span><span>Quantity</span><span class="ib">Remove</span></div>' +
          variants.map(function (v, i) {
            return '<div class="ac-row"><input class="input" data-v="size" data-i="' + i + '" aria-label="Size or option ' + (i + 1) + '" placeholder="For example M, or Navy" autocomplete="off" value="' + esc(v.size) + '">' +
              '<input class="input" data-v="qty" data-i="' + i + '" aria-label="Quantity for size ' + (i + 1) + '" type="number" min="0" step="1" inputmode="numeric" placeholder="0" value="' + esc(v.qty === '' ? '' : v.qty) + '">' +
              '<button type="button" class="ib ib--danger" data-rmv="' + i + '" aria-label="Remove size ' + (i + 1) + '">Remove</button></div>';
          }).join('') +
          '</div><div><button type="button" class="btn btn--sm btn--paper" data-addv>Add a size</button></div>' +
          '<p class="note">Use this for things you make or reorder, like shop tees and lids. Each size keeps its own count, and a size at 0 shows as sold out until you restock it.</p></div>';
      }
    }
    sizingEl.addEventListener('input', function (e) {
      var t = e.target;
      if (t.dataset.one) one[t.dataset.one] = t.value;
      else if (t.dataset.v) variants[+t.dataset.i][t.dataset.v] = t.value;
    });
    sizingEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-addv')) {
        variants.push({ size: '', qty: '' }); paintSizing();
        var ins = sizingEl.querySelectorAll('[data-v="size"]'); if (ins.length && !coarse()) ins[ins.length - 1].focus();
      } else if (b.hasAttribute('data-rmv')) { variants.splice(+b.getAttribute('data-rmv'), 1); paintSizing(); }
    });
    [].forEach.call(form.querySelectorAll('input[name=mode]'), function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        mode = r.value;
        if (mode === 'sizes' && !variants) {
          variants = String(one.size).trim() ? [{ size: String(one.size).trim(), qty: num(one.qty) }] : [{ size: 'S', qty: '' }, { size: 'M', qty: '' }, { size: 'L', qty: '' }, { size: 'XL', qty: '' }];
        }
        clearErrs(form); paintSizing();
      });
    });

    function paintMeas() {
      measEl.innerHTML = meas.length ? '<div class="ac-rows">' +
        '<div class="ac-row ac-row--kv ac-rowh" aria-hidden="true"><span>What is measured</span><span>Measurement</span><span class="ib">Remove</span></div>' +
        meas.map(function (m, i) {
          return '<div class="ac-row ac-row--kv"><input class="input" data-m="k" data-i="' + i + '" aria-label="What is measured, row ' + (i + 1) + '" placeholder="Pit to pit" autocomplete="off" value="' + esc(m.k) + '">' +
            '<input class="input" data-m="v" data-i="' + i + '" aria-label="Measurement, row ' + (i + 1) + '" placeholder="24 in" autocomplete="off" value="' + esc(m.v) + '">' +
            '<button type="button" class="ib ib--danger" data-rmm="' + i + '" aria-label="Remove measurement ' + (i + 1) + '">Remove</button></div>';
        }).join('') + '</div>' : '';
    }
    measEl.addEventListener('input', function (e) { var t = e.target; if (t.dataset.m) meas[+t.dataset.i][t.dataset.m] = t.value; });
    measEl.addEventListener('click', function (e) { var b = e.target.closest('[data-rmm]'); if (!b) return; meas.splice(+b.getAttribute('data-rmm'), 1); paintMeas(); });
    form.querySelector('[data-addmeas]').addEventListener('click', function () {
      meas.push({ k: '', v: '' }); paintMeas();
      var ins = measEl.querySelectorAll('[data-m="k"]'); if (ins.length && !coarse()) ins[ins.length - 1].focus();
    });

    paintPhotos(); paintSizing(); paintMeas();

    function save() {
      clearErrs(form);
      var f = ui.formData(form);
      var title = String(f.title || '').trim();
      if (!title) return fail(form, 'title', 'Give the product a title.');
      var price = parseFloat(f.price);
      if (!(price > 0)) return fail(form, 'price', 'Enter a price above $0.');
      var was = String(f.compareAt).trim() === '' ? null : parseFloat(f.compareAt);
      if (was != null && !(was > price)) return fail(form, 'compareAt', 'The compare-at price has to be higher than the price. Leave it empty if the piece is not marked down.');
      var chosen = [].filter.call(form.querySelectorAll('[data-cat]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (!chosen.length) return fail(form, 'cats', 'Pick at least one collection so shoppers can find it.');
      if (!photos.length) return fail(form, 'photos', 'Add at least one photo. Shoppers will not buy a piece they cannot see.');
      var vs = null, qty = 0, size = '';
      if (mode === 'sizes') {
        vs = variants.map(function (v) { return { size: String(v.size).trim(), qty: Math.max(0, Math.floor(num(v.qty))) }; }).filter(function (v) { return v.size; });
        if (!vs.length) return fail(form, 'sizing', 'Add at least one size or option, with a name.');
        var names = vs.map(function (v) { return v.size.toLowerCase(); });
        if (names.some(function (n, i) { return names.indexOf(n) !== i; })) return fail(form, 'sizing', 'Two sizes have the same name. Give each one its own name.');
        qty = vs.reduce(function (a, v) { return a + v.qty; }, 0);
      } else {
        size = String(one.size).trim();
        if (String(one.qty).trim() === '' || !(num(one.qty) >= 0)) return fail(form, 'qty', 'Enter how many you have. Use 0 if it is already sold.');
        qty = Math.floor(num(one.qty));
      }
      var mm = null;
      meas.forEach(function (m) { var k = String(m.k).trim(), v = String(m.v).trim(); if (k && v) { mm = mm || {}; mm[k] = v; } });
      var imgs = photos.map(function (x) { return x.ref; });
      var pid = orig ? orig.id : ((title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'product') + '-' + W.uid().slice(0, 4));

      ctx.save(function (s) {
        s.products = arr(s.products);
        var x = orig ? find(s.products, pid) : null;
        if (!x) { x = { id: pid, createdAt: new Date().toISOString() }; s.products.unshift(x); }
        x.title = title; x.price = price; x.compareAt = was;
        x.cats = chosen; x.type = String(f.type || '').trim(); x.cond = f.cond; x.era = String(f.era || '').trim();
        x.desc = String(f.desc || '').trim(); x.imgs = imgs;
        x.variants = vs; x.restock = !!vs; x.size = size; x.qty = qty;
        x.meas = mm; x.featured = !!f.featured; x.pickup = !!f.pickup; x.dropId = f.dropId || '';
        arr(s.drops).forEach(function (d) {
          d.productIds = arr(d.productIds);
          var i = d.productIds.indexOf(pid);
          if (d.id === x.dropId) { if (i < 0) d.productIds.push(pid); }
          else if (i >= 0) d.productIds.splice(i, 1);
        });
      }, orig ? 'Changes saved.' : 'Product added.');
      ctx.rerender();
    }
    var m = ui.modal({ title: orig ? 'Edit product' : 'Add a product', wide: true, body: form,
      actions: [{ label: 'Cancel' }, { label: orig ? 'Save changes' : 'Add product', kind: 'primary', onClick: save }] });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (save() !== false) m.close(); });
  }

  /* ================================================================== */
  /* 3. Orders                                                           */
  /* ================================================================== */
  var ov = { filter: 'all' };
  var OFILTERS = [
    ['all', 'All', function () { return true; }],
    ['action', 'Needs action', needsAction],
    ['ship', 'Shipping', function (o) { return oMethod(o) === 'ship'; }],
    ['pickup', 'Local pickup', function (o) { return oMethod(o) === 'pickup'; }],
    ['done', 'Completed', isDone]
  ];

  function renderOrders(el, st, ctx) {
    var q = hashQuery();
    if (q.filter && OFILTERS.some(function (f) { return f[0] === q.filter; })) ov.filter = q.filter;
    var orders = sortedOrders(st);
    var fdef = OFILTERS.filter(function (f) { return f[0] === ov.filter; })[0] || OFILTERS[0];
    var rows = orders.filter(fdef[2]);

    var root = h('<div class="ac">' +
      '<div class="adm-head"><div><h1 class="adm-h1">Orders</h1><p class="adm-sub">Every order from the online store, newest first. Open one to pack it, ship it or hand it over.</p></div><span class="sample">Sample data</span></div>' +
      '<p class="note note--shop">' + esc(NOTE_ORDERS) + '</p>' +
      '<div class="filters" role="group" aria-label="Show orders" style="margin:16px 0 14px">' +
      OFILTERS.map(function (f) { return '<button type="button" class="chip" data-filter="' + f[0] + '" aria-pressed="' + (f[0] === fdef[0]) + '">' + f[1] + ' (' + orders.filter(f[2]).length + ')</button>'; }).join('') +
      '</div>' +
      (rows.length ?
        '<section class="panel"><div class="panel__b panel__b--flush"><div class="tbl-wrap"><table class="tbl tbl--stack ac-stack ac-otbl"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th class="num">Total</th><th>Method</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' +
        rows.map(function (o) {
          return '<tr data-id="' + esc(o.id) + '">' +
            '<td class="cell-main"><b class="ac-order-n">' + esc(oNumber(o)) + '</b><br><small class="ac-help">' + esc(when(o.at)) + '</small></td>' +
            '<td data-l="Customer" class="ac-nw"><span>' + esc(oName(o)) + '</span></td>' +
            '<td data-l="Items" class="ac-wide"><span>' + esc(itemsSummary(o)) + '<br><small class="ac-help">' + plural(unitsIn(o), 'piece') + '</small></span></td>' +
            '<td data-l="Total" class="num ac-o-total"><span><b>' + esc(W.money(orderTotal(o))) + '</b></span></td>' +
            '<td data-l="Method" class="ac-o-method">' + methodPill(o) + '</td>' +
            '<td data-l="Status" class="ac-o-status">' + oChip(o) + '</td>' +
            '<td class="cell-actions"><div class="rowbtns"><button type="button" class="ib" data-open aria-label="Open order ' + esc(oNumber(o)) + '">Open</button></div></td></tr>';
        }).join('') + '</tbody></table></div></div></section>' :
        '<div class="empty"><b>' + (orders.length ? 'Nothing here right now' : 'No orders yet') + '</b>' + (orders.length ? 'No orders fit this filter.' : 'Orders show up here the moment someone checks out on the store.') + '</div>') +
      '</div>');
    el.appendChild(root);

    root.querySelector('.filters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      ov.filter = b.dataset.filter; ctx.rerender();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (!b) return;
      openOrder(ctx, b.closest('tr').dataset.id);
    });
    if (q.open) openOrder(ctx, q.open);
    clearQuery('orders');
  }

  var OGUIDE = {
    ship: { unfulfilled: 'Paid and waiting. Pack it, then mark it packed.', packed: 'Packed. Buy the label, enter the tracking number and mark it shipped.', shipped: 'On its way. Mark it delivered once it arrives.', delivered: 'Delivered. Nothing left to do on this one.' },
    pickup: { unfulfilled: 'Paid and waiting. Set the pieces aside, then mark it ready so the customer knows to come by.', ready: 'Waiting at the shop. Mark it picked up when you hand it over.', 'picked up': 'Picked up. Nothing left to do on this one.' }
  };

  function openOrder(ctx, id) {
    var first = find(ctx.state().orders, id);
    if (!first) { W.toast('That order is no longer in the list.'); return; }
    var body = h('<div class="ac ac-form"></div>');
    ui.modal({ title: 'Order ' + oNumber(first), wide: true, body: body, actions: [{ label: 'Close' }] });

    function paint(focusSel) {
      var s = ctx.state(), o = find(s.orders, id); if (!o) return;
      var method = oMethod(o), flow = FLOW[method], cur = oStatus(o), at = flow.indexOf(cur), last = flow.length - 1;
      var next = flow[at + 1], prev = flow[at - 1], pmap = byId(s.products), c = o.customer || {};
      var sub = itemsTotal(o), disc = discountOf(o);

      body.innerHTML =
        '<div class="ac-ometa"><span>' + esc(placed(o.at)) + '</span>' + methodPill(o) + oChip(o) + '<span class="sample">Sample data</span></div>' +

        '<section><h3 class="ac-h3">Fulfillment</h3><ol class="ac-track">' +
        flow.map(function (k, i) {
          var done = i < at || (i === at && at === last), now = i === at && !done;
          return '<li class="' + (done ? 'is-done' : now ? 'is-now' : '') + '"' + (i === at ? ' aria-current="step"' : '') + '><small>' + (done ? 'Done' : now ? 'Now' : i === at + 1 ? 'Next' : 'Later') + '</small><b>' + OLABEL[k] + '</b></li>';
        }).join('') + '</ol>' +
        '<div class="ac-act"><p><b>' + esc(OGUIDE[method][cur]) + '</b></p>' +
        (method === 'ship' && at >= 1 ? fld('aco-trk', 'Tracking number', '<input id="aco-trk" autocomplete="off" placeholder="From the shipping label" value="' + esc(o.tracking || '') + '">', cur === 'packed' ? 'Needed before the order can be marked shipped. The customer gets it in their shipping email.' : 'Typed it wrong? Fix it here and save.', '', 'tracking') : '') +
        '<div class="ac-btnrow">' +
        (next ? '<button type="button" class="btn btn--sm btn--red" data-next>Mark ' + lower(OLABEL[next]) + '</button>' : '') +
        (method === 'ship' && at >= 2 ? '<button type="button" class="btn btn--sm btn--paper" data-savetrk>Save tracking number</button>' : '') +
        (prev ? '<button type="button" class="btn btn--sm btn--paper" data-prev>Step back to ' + lower(OLABEL[prev]) + '</button>' : '') +
        '</div>' +
        '<p class="ac-help">On the live site Shopify emails the customer at each step. No emails are sent in this demo.</p></div></section>' +

        '<section><h3 class="ac-h3">Items</h3><div class="ac-items">' +
        (arr(o.items).length ? arr(o.items).map(function (i) {
          var p = pmap[i.pid], n = qtyOf(i);
          return '<div class="ac-item"><span class="ac-li__m">' + thumb(p ? arr(p.imgs)[0] : '', '') + '<span><b>' + esc(i.title || (p && p.title) || 'Item') + '</b><small>' + [i.size ? 'Size: ' + esc(i.size) : '', n + ' at ' + esc(W.money(num(i.price)))].filter(Boolean).join(', ') + '</small></span></span><b>' + esc(W.money(num(i.price) * n)) + '</b></div>';
        }).join('') : '<p class="ac-none">No items are listed on this order.</p>') +
        '</div><dl class="ac-totals"><dt>Subtotal</dt><dd>' + esc(W.money(sub)) + '</dd>' +
        (disc ? '<dt>Discount' + (o.code ? ' (' + esc(o.code) + ')' : '') + '</dt><dd>-' + esc(W.money(disc)) + '</dd>' : '') +
        '<dt>' + (method === 'pickup' ? 'Local pickup' : 'Shipping') + '</dt><dd>' + (num(o.shipping) ? esc(W.money(num(o.shipping))) : 'Free') + '</dd>' +
        '<dt class="ac-tot">Total paid</dt><dd class="ac-tot">' + esc(W.money(orderTotal(o))) + '</dd></dl></section>' +

        '<div class="grid2">' +
        '<section><h3 class="ac-h3 ac-h3--tag"><span>Customer</span><span class="sample">Sample data</span></h3><dl class="kv"><dt>Name</dt><dd>' + esc(c.name || 'Not given') + '</dd><dt>Email</dt><dd>' + esc(c.email || 'Not given') + '</dd><dt>Phone</dt><dd>' + esc(c.phone || 'Not given') + '</dd></dl></section>' +
        '<section><h3 class="ac-h3">' + (method === 'pickup' ? 'Local pickup' : 'Ship to') + '</h3>' +
        (method === 'pickup' ? '<p>The customer collects this order at the shop. Check the name on the order before you hand it over.</p>' : '<p>' + esc(o.shipTo || 'No shipping address was recorded for this order.') + '</p>' + (o.tracking ? '<p class="ac-help" style="margin-top:6px">Tracking: ' + esc(o.tracking) + '</p>' : '')) +
        '</section></div>' +

        '<p class="note note--shop">Payment is handled by Shopify. No card details are ever stored on the website or in this dashboard.</p>';

      if (focusSel && !coarse()) { var fe = body.querySelector(focusSel); if (fe) fe.focus(); }
    }

    function trackingValue() { var i = body.querySelector('#aco-trk'); return i ? i.value.trim().replace(/\s+/g, ' ') : null; }
    body.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var o = find(ctx.state().orders, id); if (!o) return;
      var flow = FLOW[oMethod(o)], at = flow.indexOf(oStatus(o)), trk = trackingValue();
      if (b.hasAttribute('data-next')) {
        var to = flow[at + 1]; if (!to) return;
        clearErrs(body);
        if (to === 'shipped' && !trk) { fail(body, 'tracking', 'Enter the tracking number first, so the customer can follow the package.'); return; }
        ctx.save(function (s) { var x = find(s.orders, id); if (!x) return; x.status = to; if (trk != null) x.tracking = trk; }, 'Marked ' + lower(OLABEL[to]) + '.');
        paint('[data-next],[data-prev]'); ctx.rerender();
      } else if (b.hasAttribute('data-prev')) {
        var back = flow[at - 1]; if (!back) return;
        ctx.save(function (s) { var x = find(s.orders, id); if (x) x.status = back; }, 'Stepped back to ' + lower(OLABEL[back]) + '.');
        paint('[data-next]'); ctx.rerender();
      } else if (b.hasAttribute('data-savetrk')) {
        clearErrs(body);
        if (!trk) { fail(body, 'tracking', 'A shipped order needs a tracking number.'); return; }
        ctx.save(function (s) { var x = find(s.orders, id); if (x) x.tracking = trk; }, 'Tracking number saved.');
        paint('[data-savetrk]'); ctx.rerender();
      }
    });
    paint();
  }

  /* ================================================================== */
  /* 4. Drops                                                            */
  /* ================================================================== */
  function dropCard(st, d) {
    var state = W.dropState(d), ps = dropProducts(st, d), left = ps.filter(function (p) { return W.stock(p) > 0; }).length, n = notifyCount(st, d), dt = okDate(d.date);
    var whenLine = state === 'upcoming' ? releaseLine(d.date) : state === 'live' ? (dt ? 'Released ' + dayStr(dt) : 'Released') : (dt ? 'Ran ' + dayStr(dt) : 'In the archive');
    return '<article class="card ac-drop" data-id="' + esc(d.id) + '">' +
      (d.img ? '<img class="card__img" alt="Promotional image for ' + esc(d.title) + '" src="' + esc(W.src(d.img, true)) + '">' : '<div class="ac-drop__ph">No image yet</div>') +
      '<div class="card__b"><div>' + chip(DSTAT[state][0], DSTAT[state][1]) + '</div>' +
      '<h3 class="ac-drop__t">' + esc(d.title) + '</h3>' +
      (d.blurb ? '<p>' + esc(d.blurb) + '</p>' : '') +
      '<p class="ac-drop__when">' + esc(whenLine) + '</p>' +
      '<ul class="ac-drop__facts"><li>' + plural(ps.length, 'product') + ', ' + left + ' still available</li><li>' + (n === 1 ? '1 person' : n + ' people') + ' on the notify list</li></ul>' +
      (ps.length ? '<div class="ac-minis" aria-hidden="true">' + ps.slice(0, 6).map(function (p) { return arr(p.imgs)[0] ? '<img alt="" src="' + esc(W.src(p.imgs[0], true)) + '">' : '<span></span>'; }).join('') + (ps.length > 6 ? '<span>+' + (ps.length - 6) + '</span>' : '') + '</div>' : '') +
      '</div><div class="card__f"><button type="button" class="ib" data-edit>Edit</button>' +
      (state === 'upcoming' ? '<button type="button" class="ib" data-release>Release now</button>' : state === 'live' ? '<button type="button" class="ib" data-archive>Move to archive</button>' : '<button type="button" class="ib" data-back>Bring back</button>') +
      '<button type="button" class="ib ib--danger" data-del>Delete</button></div></article>';
  }

  function renderDrops(el, st, ctx) {
    var q = hashQuery(), drops = arr(st.drops);
    var groups = { live: [], upcoming: [], archive: [] };
    drops.forEach(function (d) { groups[W.dropState(d)].push(d); });
    groups.upcoming.sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    groups.live.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    groups.archive.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    var subs = arr(st.subscribers).length, waiting = arr(st.notify).length;
    var EMPTY = { live: 'Nothing is live right now. Release an upcoming drop, or schedule a new one.', upcoming: 'No drops are scheduled. Schedule one to start a countdown on the website.', archive: 'Past drops land here, so the website can show what came before.' };

    var root = h('<div class="ac">' +
      '<div class="adm-head"><div><h1 class="adm-h1">Drops</h1><p class="adm-sub">A drop is a set of pieces that goes on sale together at a set time. Scheduled products stay hidden from purchase until the release time.</p></div>' +
      '<button type="button" class="btn btn--sm btn--red ac-head-btn" data-add>Schedule a drop</button></div>' +
      '<div class="grid3 ac-gap ac-stats3">' +
      '<div class="stat"><b>' + subs + '</b><span>Newsletter signups</span><small>From the signup box on the website</small></div>' +
      '<div class="stat"><b>' + waiting + '</b><span>Notify list signups</span><small>People waiting to hear about a drop</small></div>' +
      '<div class="stat stat--yellow"><b>' + groups.upcoming.length + '</b><span>' + (groups.upcoming.length === 1 ? 'Drop scheduled' : 'Drops scheduled') + '</span><small>' + (groups.upcoming.length ? esc(releaseLine(groups.upcoming[0].date).replace(/^Releases /, 'Next one ')) : 'Nothing on the calendar') + '</small></div>' +
      '</div>' +
      ['live', 'upcoming', 'archive'].map(function (k) {
        return '<div class="ac-blockh"><h2>' + DSTAT[k][0] + ' (' + groups[k].length + ')</h2></div>' +
          (groups[k].length ? '<div class="ac-drops">' + groups[k].map(function (d) { return dropCard(st, d); }).join('') + '</div>' : '<div class="empty ac-gap">' + EMPTY[k] + '</div>');
      }).join('') +
      '<p class="ac-help">Signups and reminders come from the demo website. On the live site the release email goes out through the store’s email tool. No emails are sent in this demo.</p>' +
      '</div>');
    el.appendChild(root);

    root.querySelector('[data-add]').addEventListener('click', function () { openDrop(ctx, null); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('.ac-drop button'); if (!b) return;
      var id = b.closest('.ac-drop').dataset.id, d = find(ctx.state().drops, id); if (!d) return;
      if (b.hasAttribute('data-edit')) openDrop(ctx, id);
      else if (b.hasAttribute('data-release')) {
        var n = dropProducts(ctx.state(), d).length;
        ui.confirm('Release "' + d.title + '" now? ' + (n ? (n === 1 ? 'Its product goes' : 'Its ' + n + ' products go') + ' on sale right away.' : 'It has no products yet, so there will be nothing to buy.'), 'Release now').then(function (ok) {
          if (!ok) return;
          ctx.save(function (s) { var x = find(s.drops, id); if (!x) return; x.date = new Date().toISOString(); x.status = 'live'; }, 'Released.');
          ctx.rerender();
        });
      } else if (b.hasAttribute('data-archive')) {
        ctx.save(function (s) { var x = find(s.drops, id); if (x) x.status = 'archive'; }, 'Moved to archive.');
        ctx.rerender();
      } else if (b.hasAttribute('data-back')) {
        ctx.save(function (s) { var x = find(s.drops, id); if (!x) return; x.status = 'live'; if (!(new Date(x.date).getTime() <= Date.now())) x.date = new Date().toISOString(); }, 'Brought back.');
        ctx.rerender();
      } else if (b.hasAttribute('data-del')) {
        ui.confirm('Delete "' + d.title + '"? Its products stay in the store as regular listings. Only the drop goes away.', 'Delete').then(function (ok) {
          if (!ok) return;
          ctx.save(function (s) {
            s.drops = arr(s.drops).filter(function (x) { return x.id !== id; });
            arr(s.products).forEach(function (p) { if (p.dropId === id) p.dropId = ''; });
            if (Array.isArray(s.notify)) s.notify = s.notify.filter(function (n) { return !n || n.dropId !== id; });
          }, 'Drop deleted.');
          ctx.rerender();
        });
      }
    });
    if (q.add) openDrop(ctx, null);
    clearQuery('drops');
  }

  function openDrop(ctx, id) {
    var st = ctx.state(), orig = id ? find(st.drops, id) : null;
    if (id && !orig) { W.toast('That drop is no longer in the list.'); return; }
    var state = orig ? W.dropState(orig) : 'new';
    var d = orig || {};
    var img = d.img || '';
    var startDate = d.date || W.inDays(7, 11, 0);
    var picked = {};
    arr(d.productIds).forEach(function (x) { picked[x] = true; });
    if (orig) arr(st.products).forEach(function (p) { if (p.dropId === orig.id) picked[p.id] = true; });
    var dmap = byId(st.drops);
    var list = arr(st.products).slice().sort(function (a, b) {
      return (picked[b.id] ? 1 : 0) - (picked[a.id] ? 1 : 0) || (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0);
    });

    var form = h('<form class="ac ac-form" novalidate>' +
      '<div class="formgrid">' +
      fld('acd-title', 'Title', '<input id="acd-title" name="title" maxlength="70" autocomplete="off" value="' + esc(d.title || '') + '">', 'The name shoppers see. For example: Sole session.', 'full', 'title') +
      fld('acd-blurb', 'Announcement blurb', '<textarea id="acd-blurb" name="blurb" rows="3" style="min-height:96px">' + esc(d.blurb || '') + '</textarea>', 'One or two lines that sell it.', 'full') +
      fld('acd-date', 'Release date and time', '<input id="acd-date" name="date" type="datetime-local" value="' + esc(ui.dateTimeInput(startDate)) + '">',
        state === 'live' ? 'This drop is live. Setting a time in the future hides its products again until then.' : state === 'archive' ? 'When this drop ran.' : 'Its products stay hidden from purchase until this moment, then go on sale by themselves.', 'full', 'date') +
      '</div>' +
      '<section class="ac-sect"><h3 class="ac-h3">Promotional image</h3><div data-img></div></section>' +
      '<section class="ac-sect" data-f="products"><div class="ac-pphead"><h3 class="ac-h3" style="margin:0">Products in this drop</h3><b data-count aria-live="polite"></b></div>' +
      '<div class="field"><label for="acd-find">Find a product</label><input id="acd-find" type="search" placeholder="Search by title or type" autocomplete="off"></div>' +
      '<div class="ac-pp" data-pp>' +
      (list.length ? list.map(function (p) {
        var other = p.dropId && (!orig || p.dropId !== orig.id) ? dmap[p.dropId] : null;
        var bits = [W.money(p.price), W.stock(p) > 0 ? W.stock(p) + ' on hand' : 'Sold out'];
        if (other) bits.push('Now in ' + other.title + ', moves here if ticked');
        return '<label data-hay="' + esc((p.title + ' ' + (p.type || '') + ' ' + catNames(p)).toLowerCase()) + '"><input type="checkbox" value="' + esc(p.id) + '"' + (picked[p.id] ? ' checked' : '') + '>' + thumb(arr(p.imgs)[0], '', true) + '<span><b>' + esc(p.title) + '</b><small>' + esc(bits.join(', ')) + '</small></span></label>';
      }).join('') + '<p class="ac-none" data-nomatch hidden>No products match that search.</p>' : '<p class="ac-none">There are no products yet. Add some in Products first.</p>') +
      '</div><span class="ac-help">A product can only be in one drop at a time.</span></section>' +
      '</form>');

    form.querySelector('[data-img]').appendChild(ui.imagePicker({ value: img, allowNone: true, hint: 'Shown on the drop page and the homepage countdown. A wide photo works best.', onChange: function (ref) { img = ref; } }));
    var pp = form.querySelector('[data-pp]'), countEl = form.querySelector('[data-count]');
    function ids() { return [].filter.call(pp.querySelectorAll('input[type=checkbox]'), function (c) { return c.checked; }).map(function (c) { return c.value; }); }
    function count() { countEl.textContent = ids().length + ' chosen'; }
    pp.addEventListener('change', count); count();
    form.querySelector('#acd-find').addEventListener('input', function (e) {
      var needle = e.target.value.trim().toLowerCase(), any = false;
      [].forEach.call(pp.querySelectorAll('label'), function (l) { var hit = !needle || l.dataset.hay.indexOf(needle) >= 0; l.hidden = !hit; if (hit) any = true; });
      var nm = pp.querySelector('[data-nomatch]'); if (nm) nm.hidden = any;
    });

    function apply(how) {
      clearErrs(form);
      var f = ui.formData(form), title = String(f.title || '').trim();
      if (!title) return fail(form, 'title', 'Give the drop a title.');
      var dt = f.date ? new Date(f.date) : null, valid = !!dt && !isNaN(dt), now = Date.now();
      if (how !== 'release' && !valid) return fail(form, 'date', 'Pick the release date and time.');
      if (how === 'schedule' && dt.getTime() <= now) return fail(form, 'date', 'Pick a time in the future, or use Release now.');
      var chosen = ids();
      var kept = arr(d.productIds).filter(function (x) { return chosen.indexOf(x) >= 0; });
      chosen.forEach(function (x) { if (kept.indexOf(x) < 0) kept.push(x); });
      var msg = { schedule: 'Scheduled.', release: 'Released.', save: 'Changes saved.', archive: 'Moved to archive.', back: 'Brought back.' }[how];
      ctx.save(function (s) {
        s.drops = arr(s.drops);
        var x = orig ? find(s.drops, orig.id) : null;
        if (!x) { x = { id: 'd' + W.uid(), status: 'upcoming', productIds: [] }; s.drops.push(x); }
        x.title = title; x.blurb = String(f.blurb || '').trim(); x.img = img;
        var iso = valid ? dt.toISOString() : new Date().toISOString();
        if (how === 'schedule') { x.date = iso; x.status = 'upcoming'; }
        else if (how === 'release') { x.date = new Date().toISOString(); x.status = 'live'; }
        else if (how === 'archive') { x.date = iso; x.status = 'archive'; }
        else if (how === 'back') { x.date = dt.getTime() > now ? new Date().toISOString() : iso; x.status = 'live'; }
        else { x.date = iso; if (x.status !== 'archive') x.status = dt.getTime() > now ? 'upcoming' : 'live'; }
        x.productIds = kept;
        arr(s.products).forEach(function (p) { if (kept.indexOf(p.id) >= 0) p.dropId = x.id; else if (p.dropId === x.id) p.dropId = ''; });
        s.drops.forEach(function (o) { if (o !== x) o.productIds = arr(o.productIds).filter(function (pid) { return kept.indexOf(pid) < 0; }); });
      }, msg);
      ctx.rerender();
    }
    function act(label, how, primary) { return { label: label, kind: primary ? 'primary' : '', onClick: function () { return apply(how); } }; }
    var actions = [{ label: 'Cancel' }];
    if (state === 'new' || state === 'upcoming') actions.push(act('Release now', 'release'), act('Schedule', 'schedule', true));
    else if (state === 'live') actions.push(act('Move to archive', 'archive'), act('Save changes', 'save', true));
    else actions.push(act('Bring back', 'back'), act('Save changes', 'save', true));
    var m = ui.modal({ title: orig ? 'Edit drop' : 'Schedule a drop', wide: true, body: form, actions: actions });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (apply(state === 'new' || state === 'upcoming' ? 'schedule' : 'save') !== false) m.close(); });
  }

  /* ================================================================== */
  /* 5. Promotions                                                       */
  /* ================================================================== */
  function promosOf(s) {
    var p = s.promos = s.promos || {};
    p.banner = p.banner || { on: false, text: '' };
    p.codes = arr(p.codes);
    return p;
  }
  function codeDoes(c) { return c.type === 'amount' ? W.money(num(c.value)) + ' off' : num(c.value) + '% off'; }

  function renderPromos(el, st, ctx) {
    var q = hashQuery();
    var pr = st.promos || {}, banner = pr.banner || { on: false, text: '' }, codes = arr(pr.codes);
    var fc = pr.featuredCollection || '';

    var root = h('<div class="ac">' +
      '<div class="adm-head"><div><h1 class="adm-h1">Promotions</h1><p class="adm-sub">The banner across the store, your discount codes and the collection the homepage puts up front.</p></div></div>' +
      '<p class="note note--shop" style="margin-bottom:22px">' + esc(NOTE_PROMOS) + '</p>' +

      '<section class="panel"><div class="panel__h"><h2>Promotional banner</h2><span data-bchip>' + chip(banner.on ? 'On' : 'Off', banner.on ? 'on' : 'off') + '</span></div><div class="panel__b">' +
      '<form class="ac-form" data-banner novalidate>' +
      '<div>' + ui.toggle('on', !!banner.on, 'Show the banner on the store') + '</div>' +
      fld('acb-text', 'Banner text', '<input id="acb-text" name="text" maxlength="120" autocomplete="off" value="' + esc(banner.text || '') + '">', 'One short line works best. For example free pickup, a sale or a shipping deadline.', '', 'text') +
      '<div><p class="tag" style="margin-bottom:6px">Preview</p><div class="ac-tape" data-tape></div></div>' +
      '<div><button type="submit" class="btn btn--sm btn--red">Save the banner</button></div>' +
      '</form></div></section>' +

      '<section class="panel"><div class="panel__h"><h2>Discount codes</h2><button type="button" class="btn btn--sm btn--red" data-addcode>Create a discount code</button></div><div class="panel__b panel__b--flush">' +
      (codes.length ? '<div class="tbl-wrap"><table class="tbl tbl--stack ac-stack"><thead><tr><th>Code</th><th>What it does</th><th>Note</th><th>Active</th><th><span class="sr">Actions</span></th></tr></thead><tbody>' +
        codes.map(function (c) {
          return '<tr data-id="' + esc(c.id) + '"><td class="cell-main"><b class="ac-code">' + esc(c.code) + '</b></td>' +
            '<td data-l="What it does"><span>' + esc(codeDoes(c)) + '</span></td>' +
            '<td data-l="Note"><span>' + (c.note ? esc(c.note) : '<span class="ac-help">No note</span>') + '</span></td>' +
            '<td data-l="Active"><label class="tog"><input type="checkbox" data-active' + (c.active ? ' checked' : '') + ' aria-label="' + esc(c.code) + ' is active"><i></i><span>' + (c.active ? 'Active' : 'Off') + '</span></label></td>' +
            '<td class="cell-actions"><div class="rowbtns"><button type="button" class="ib" data-editcode>Edit</button><button type="button" class="ib ib--danger" data-delcode>Delete</button></div></td></tr>';
        }).join('') + '</tbody></table></div>' :
        '<p class="ac-none">No discount codes yet. Create one and shoppers can type it in at checkout.</p>') +
      '</div></section>' +

      '<div class="grid2">' +
      '<section class="panel"><div class="panel__h"><h2>Featured collection</h2></div><div class="panel__b"><div class="ac-stack2">' +
      fld('acm-fc', 'Collection the homepage puts up front', '<select id="acm-fc">' + opt('', 'None', !fc) + W.COLLECTIONS.map(function (c) { return opt(c.id, c.name, fc === c.id); }).join('') + '</select>', 'Saved as soon as you pick one.') +
      '<p class="ac-help" data-fcinfo></p></div></div></section>' +
      '<section class="panel"><div class="panel__h"><h2>Promote a sale or event</h2></div><div class="panel__b"><div class="ac-stack2"><p>Sales, pop-ups and announcements are posted from Events in the Website menu, so they show on the homepage with a date and a photo.</p><div><a class="btn btn--sm btn--paper" href="#/events">Open events and announcements</a></div></div></div></section>' +
      '</div>' +
      '</div>');
    el.appendChild(root);

    /* banner */
    var bform = root.querySelector('[data-banner]'), tape = root.querySelector('[data-tape]');
    function paintTape() {
      var f = ui.formData(bform), text = String(f.text || '').trim();
      if (!f.on) { tape.className = 'ac-tape ac-tape--off'; tape.textContent = 'The banner is off, so the store shows nothing here.'; }
      else if (!text) { tape.className = 'ac-tape ac-tape--off'; tape.textContent = 'Write the banner text above to see it here.'; }
      else { tape.className = 'ac-tape'; tape.textContent = text; }
    }
    function saveBanner(msg) {
      clearErrs(bform);
      var f = ui.formData(bform), text = String(f.text || '').trim();
      if (f.on && !text) { bform.elements.on.checked = false; paintTape(); return fail(bform, 'text', 'Write the banner text first, then turn the banner on.'); }
      ctx.save(function (s) { var p = promosOf(s); p.banner.on = !!f.on; p.banner.text = text; }, msg);
      root.querySelector('[data-bchip]').innerHTML = chip(f.on ? 'On' : 'Off', f.on ? 'on' : 'off');
      paintTape();
    }
    bform.addEventListener('input', paintTape);
    bform.elements.on.addEventListener('change', function (e) { saveBanner(e.target.checked ? 'Banner turned on.' : 'Banner turned off.'); });
    bform.addEventListener('submit', function (e) { e.preventDefault(); saveBanner('Banner saved.'); });
    paintTape();

    /* codes */
    root.querySelector('[data-addcode]').addEventListener('click', function () { openCode(ctx, null); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-editcode],[data-delcode]'); if (!b) return;
      var id = b.closest('tr').dataset.id, c = find(promosOf(ctx.state()).codes, id); if (!c) return;
      if (b.hasAttribute('data-editcode')) { openCode(ctx, id); return; }
      ui.confirm('Delete the code ' + c.code + '? Shoppers who try it at checkout will be told it does not work.', 'Delete').then(function (ok) {
        if (!ok) return;
        ctx.save(function (s) { var p = promosOf(s); p.codes = p.codes.filter(function (x) { return x.id !== id; }); }, 'Code deleted.');
        ctx.rerender();
      });
    });
    root.addEventListener('change', function (e) {
      var t = e.target; if (!t.hasAttribute || !t.hasAttribute('data-active')) return;
      var id = t.closest('tr').dataset.id, on = t.checked, name = '';
      ctx.save(function (s) { var c = find(promosOf(s).codes, id); if (c) { c.active = on; name = c.code; } }, false);
      W.toast(name + (on ? ' is active.' : ' is turned off.'), true);
      t.parentNode.querySelector('span').textContent = on ? 'Active' : 'Off';
    });

    /* featured collection */
    var fcSel = root.querySelector('#acm-fc'), fcInfo = root.querySelector('[data-fcinfo]');
    function paintFc() {
      var v = fcSel.value, s = ctx.state();
      if (!v) { fcInfo.textContent = 'The homepage will not single out a collection.'; return; }
      var n = arr(s.products).filter(function (p) { return arr(p.cats).indexOf(v) >= 0 && W.buyable(s, p); }).length;
      fcInfo.textContent = CNAME[v] + ' has ' + plural(n, 'piece') + ' ready to buy right now.';
    }
    fcSel.addEventListener('change', function () {
      var v = fcSel.value;
      ctx.save(function (s) { promosOf(s).featuredCollection = v; }, v ? 'Featured collection saved.' : 'Featured collection cleared.');
      paintFc();
    });
    paintFc();

    if (q.add) openCode(ctx, null);
    clearQuery('promotions');
  }

  function openCode(ctx, id) {
    var codes = promosOf(ctx.state()).codes, orig = id ? find(codes, id) : null;
    if (id && !orig) { W.toast('That code is no longer in the list.'); return; }
    var c = orig || { code: '', type: 'percent', value: '', note: '', active: true };
    var form = h('<form class="ac ac-form" novalidate><div class="formgrid">' +
      fld('acc-code', 'Code', '<input id="acc-code" name="code" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase" value="' + esc(c.code) + '">', 'What shoppers type at checkout. Letters and numbers only, for example WOODLAWN10.', 'full', 'code') +
      fld('acc-type', 'Kind of discount', '<select id="acc-type" name="type">' + opt('percent', 'Percent off the order', c.type !== 'amount') + opt('amount', 'Dollars off the order', c.type === 'amount') + '</select>') +
      fld('acc-value', 'How much', '<input id="acc-value" name="value" type="number" min="0" step="1" inputmode="decimal" value="' + esc(c.value) + '">', '', '', 'value') +
      fld('acc-note', 'Note for yourself (optional)', '<input id="acc-note" name="note" maxlength="80" autocomplete="off" value="' + esc(c.note || '') + '">', 'Shoppers never see this. For example: event weekend only.', 'full') +
      '<div class="full">' + ui.toggle('active', !!c.active, 'Active, shoppers can use it now') + '</div>' +
      '</div><p class="note" data-sum aria-live="polite"></p></form>');
    var codeIn = form.querySelector('#acc-code'), sum = form.querySelector('[data-sum]');
    function clean(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
    function paintSum() {
      var f = ui.formData(form), v = parseFloat(f.value), code = clean(f.code);
      form.querySelector('[data-f="value"] label').textContent = f.type === 'amount' ? 'How many dollars off' : 'What percent off';
      sum.textContent = code && v > 0 ? 'Typing ' + code + ' at checkout takes ' + (f.type === 'amount' ? W.money(v) : v + '%') + ' off the order' + (f.active ? '.' : ', once you turn it on.') : 'Fill in the code and the amount to see what it will do.';
    }
    codeIn.addEventListener('input', function () { var v = clean(codeIn.value); if (v !== codeIn.value) codeIn.value = v; });
    form.addEventListener('input', paintSum); form.addEventListener('change', paintSum); paintSum();

    function save() {
      clearErrs(form);
      var f = ui.formData(form), code = clean(f.code), v = parseFloat(f.value);
      if (!code) return fail(form, 'code', 'Enter a code using letters and numbers.');
      if (codes.some(function (x) { return x.id !== (orig && orig.id) && String(x.code).toUpperCase() === code; })) return fail(form, 'code', 'You already have a code called ' + code + '. Pick a different one.');
      if (!(v > 0)) return fail(form, 'value', 'Enter an amount above 0.');
      if (f.type !== 'amount' && v > 100) return fail(form, 'value', 'A percent discount cannot be more than 100.');
      ctx.save(function (s) {
        var p = promosOf(s), x = orig ? find(p.codes, orig.id) : null;
        if (!x) { x = { id: 'c' + W.uid() }; p.codes.push(x); }
        x.code = code; x.type = f.type === 'amount' ? 'amount' : 'percent'; x.value = v; x.note = String(f.note || '').trim(); x.active = !!f.active;
      }, orig ? 'Changes saved.' : 'Discount code created.');
      ctx.rerender();
    }
    var m = ui.modal({ title: orig ? 'Edit discount code' : 'Create a discount code', body: form,
      actions: [{ label: 'Cancel' }, { label: orig ? 'Save changes' : 'Create the code', kind: 'primary', onClick: save }] });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (save() !== false) m.close(); });
  }

  /* ================================================================== */
  /* 6. Shopify                                                          */
  /* ================================================================== */
  var sv = { path: 'have' };
  var SHOPIFY_DOES = [
    ['Product catalog', 'Every piece with its photos, price and sizes.'],
    ['Inventory', 'Counts go down by themselves the moment something sells.'],
    ['Collections', 'Vintage clothing, streetwear, hats, sneakers and skate.'],
    ['Secure checkout and payments', 'Shoppers pay on Shopify’s own checkout pages.'],
    ['Orders', 'Every order, where it stands and its history.'],
    ['Customer accounts', 'Sign-in, saved addresses and past orders.'],
    ['Shipping rates', 'What you charge to ship, set once.'],
    ['Local pickup', 'Shoppers choose pickup and you mark it ready.'],
    ['Discount codes', 'Checked and applied at checkout.'],
    ['Gift cards', 'Sold and redeemed through the store.'],
    ['Tax settings', 'Sales tax worked out at checkout.'],
    ['Order confirmation emails', 'Sent to the customer by themselves.']
  ];
  var DASH_DOES = [
    ['Website content', 'The words and photos on every page.'],
    ['Homepage', 'The headline, featured pieces and featured collection.'],
    ['Drops presentation', 'Countdowns, the notify list and the archive.'],
    ['Events', 'Pop-ups, shows and announcements.'],
    ['Gallery', 'Photos of the shop and the community.'],
    ['Inquiries', 'Messages from the contact form.'],
    ['Shortcuts into Shopify', 'Add a product, mark an order shipped or create a code without leaving this dashboard.']
  ];
  var WOULD_SYNC = [
    ['Products and photos', 'Titles, prices, descriptions and every photo.'],
    ['Inventory counts', 'Including each size of the pieces that come in sizes.'],
    ['Collections', 'So the website and Shopify sort things the same way.'],
    ['Orders and their status', 'Packed, shipped, ready and picked up.'],
    ['Discount codes', 'Created here or in Shopify, valid at checkout either way.'],
    ['Customers', 'Names and contact details stay in Shopify and are shown here when you open an order.'],
    ['Shipping and local pickup settings', 'Read from Shopify so the website quotes the same rates.']
  ];
  var NEW_STORE = [
    ['A Shopify account opened in the shop’s name', 'You own it. The login and the payouts are yours.'],
    ['Your products loaded in', 'Photos, prices, sizes and quantities.'],
    ['Collections that match the website', 'Vintage clothing, streetwear, hats, sneakers and skate.'],
    ['Payments turned on', 'So money from sales lands in your bank account.'],
    ['Shipping rates and local pickup', 'Set up the way you want to charge.'],
    ['Sales tax settings', 'So sales tax is worked out at checkout.'],
    ['Order confirmation emails', 'With the shop’s name and logo.'],
    ['The store connected to this website and dashboard', 'The same connection this page demonstrates.']
  ];
  function ticks(list, cls) { return '<ul class="ac-ticks' + (cls ? ' ' + cls : '') + '">' + list.map(function (x) { return '<li><span><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></span></li>'; }).join('') + '</ul>'; }
  function cleanDomain(v) {
    v = String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[\/?#].*$/, '');
    if (v && v.indexOf('.') < 0) v += '.myshopify.com';
    return v;
  }

  function renderShopify(el, st, ctx) {
    var sh = st.shopify || { connected: false, domain: '' };
    var who =
      '<div class="grid2">' +
      '<section class="panel"><div class="panel__h"><h2>What Shopify handles</h2></div><div class="panel__b">' + ticks(SHOPIFY_DOES) + '</div></section>' +
      '<section class="panel"><div class="panel__h"><h2>What this dashboard handles</h2></div><div class="panel__b">' + ticks(DASH_DOES, 'ac-ticks--sq') +
      '<p class="note note--shop" style="margin-top:16px">Shopify is the one record of what you sell and what has sold. This dashboard is a set of shortcuts on top of it, plus the tools for the website itself. It is not a second store to keep in step.</p></div></section>' +
      '</div>';
    var safe = '<p class="note">The store’s private key stays on the server and is never in the browser. This dashboard never shows keys, passwords or card details.</p>';
    var head = '<div class="adm-head"><div><h1 class="adm-h1">Shopify</h1><p class="adm-sub">Shopify is the engine behind the online store. This page shows how the website connects to it, using a pretend connection you can switch on and off.</p></div>' +
      (sh.connected ? chip('Simulated connection', 'upcoming') : chip('Not connected', 'off')) + '</div>';
    var root;

    if (sh.connected) {
      root = h('<div class="ac">' + head +
        '<section class="panel"><div class="panel__h"><h2>Connected in demo mode</h2>' + chip('Simulated', 'upcoming') + '</div><div class="panel__b"><div class="ac-stack2">' +
        '<p class="note">This connection is simulated. No real Shopify store is connected, nothing was sent to Shopify, and no account was created or changed.</p>' +
        '<div><p class="tag">Store address</p><p class="ac-big">' + (sh.domain ? esc(sh.domain) : 'A new store, set up during the build') + '</p></div>' +
        '<h3 class="ac-h3" style="margin:6px 0 0">What would sync once the real store is connected</h3>' +
        ticks(WOULD_SYNC) +
        '<dl class="kv"><dt>Checkout</dt><dd>Stays on Shopify’s secure pages</dd><dt>Private key</dt><dd>Kept on the server, never in the browser</dd><dt>If a store exists</dt><dd>It is connected and improved, not replaced</dd></dl>' +
        '<div><button type="button" class="btn btn--sm btn--paper" data-disc>Disconnect (demo)</button></div>' +
        '</div></div></section>' + who + safe + '</div>');
      el.appendChild(root);
      root.querySelector('[data-disc]').addEventListener('click', function () {
        ctx.save(function (s) { s.shopify = { connected: false, domain: '' }; }, 'Disconnected.');
        ctx.rerender();
      });
      return;
    }

    root = h('<div class="ac">' + head +
      '<p class="note" style="margin-bottom:22px">Nothing on this page talks to Shopify. It is here so you can see how connecting works before anything real is set up.</p>' +
      who +
      '<section class="panel"><div class="panel__h"><h2>Two ways to start</h2></div><div class="panel__b"><div class="ac-stack2">' +
      '<div class="ac-seg" role="radiogroup" aria-label="Which describes the shop">' +
      '<label><input type="radio" name="acs-path" value="have"' + (sv.path === 'have' ? ' checked' : '') + '><span>I already have a Shopify store</span></label>' +
      '<label><input type="radio" name="acs-path" value="new"' + (sv.path === 'new' ? ' checked' : '') + '><span>I need a new store</span></label></div>' +
      '<div data-path></div>' +
      '</div></div></section>' + safe + '</div>');
    el.appendChild(root);
    var pathEl = root.querySelector('[data-path]');

    function connect(domain) {
      ctx.save(function (s) { s.shopify = { connected: true, domain: domain }; }, 'Connected in demo mode.');
      ctx.rerender();
    }
    function paintPath() {
      if (sv.path === 'have') {
        pathEl.innerHTML = '<form class="ac-form" data-have novalidate>' +
          '<p>Good. The store you already have gets connected and improved. It is not replaced, and you do not end up with a second Shopify account. Your products, orders and customers stay exactly where they are.</p>' +
          '<div class="ac-connect">' + fld('acs-domain', 'Your store address', '<input id="acs-domain" name="domain" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="your-store.myshopify.com" value="' + esc(sh.domain || '') + '">', '', '', 'domain') +
          '<button type="submit" class="btn btn--sm btn--red" style="min-height:50px">Connect in demo mode</button></div>' +
          '<p class="ac-help">It ends in .myshopify.com. You can find it in Shopify under Settings, then Domains. Demo mode only remembers the address in this browser, it does not contact the store.</p>' +
          '</form>';
        var form = pathEl.querySelector('[data-have]');
        form.addEventListener('submit', function (e) {
          e.preventDefault(); clearErrs(form);
          var raw = form.elements.domain.value, dom = cleanDomain(raw);
          if (!dom) return fail(form, 'domain', 'Enter your store address, for example your-store.myshopify.com.');
          if (!/^[a-z0-9][a-z0-9-]{0,60}\.myshopify\.com$/.test(dom)) return fail(form, 'domain', 'That does not look like a Shopify store address. It should look like your-store.myshopify.com.');
          connect(dom);
        });
      } else {
        pathEl.innerHTML = '<div class="ac-stack2"><p>No problem. Setting up the store is part of the build, so there is nothing for you to figure out on this page. Here is what setup includes:</p>' +
          ticks(NEW_STORE) +
          '<div><button type="button" class="btn btn--sm btn--red" data-trynew>See the connected view in demo mode</button></div></div>';
        pathEl.querySelector('[data-trynew]').addEventListener('click', function () { connect(''); });
      }
    }
    [].forEach.call(root.querySelectorAll('input[name="acs-path"]'), function (r) {
      r.addEventListener('change', function () { if (r.checked) { sv.path = r.value; paintPath(); } });
    });
    paintPath();
  }

  /* ================================================================== */
  /* Register                                                            */
  /* ================================================================== */
  A.section({ id: 'store', label: 'Store overview', group: GROUP, order: 1, concepts: ONLY, render: renderStore });
  A.section({ id: 'products', label: 'Products', group: GROUP, order: 2, concepts: ONLY, render: renderProducts });
  A.section({ id: 'orders', label: 'Orders', group: GROUP, order: 3, concepts: ONLY, render: renderOrders,
    badge: function (state) { return arr(state.orders).filter(needsAction).length; } });
  A.section({ id: 'drops', label: 'Drops', group: GROUP, order: 4, concepts: ONLY, render: renderDrops });
  A.section({ id: 'promotions', label: 'Promotions', group: GROUP, order: 5, concepts: ONLY, render: renderPromos });
  A.section({ id: 'shopify', label: 'Shopify', group: GROUP, order: 6, concepts: ONLY, render: renderShopify });
})();
