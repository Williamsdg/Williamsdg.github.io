/* The Heavenly Donut Co. concept: shared demonstration data.
   One browser-local store that the public site and the dashboard both read.
   It is a demo: localStorage is not a database or a login, and nothing here
   is sent anywhere. Everything real about the business lives in seed(). */
(function () {
  'use strict';
  var KEY = 'hdc-demo-v1';
  var TZ = 'America/Chicago';
  var TOAST = 'https://www.toasttab.com/the-heavenly-donut-company-4911-cahaba-river-rd-105';

  /* ---------- small helpers ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function dayAdd(n, from) { var d = from ? parseYmd(from) : parseYmd(now().ymd); d.setDate(d.getDate() + n); return ymd(d); }
  function iso(minsAgo) { return new Date(Date.now() - (minsAgo || 0) * 60000).toISOString(); }
  function uid(p) { return (p || 'x') + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(s, opt) {
    if (!s) return '';
    var d = s instanceof Date ? s : (/^\d{4}-\d{2}-\d{2}$/.test(s) ? parseYmd(s) : new Date(s));
    if (isNaN(d)) return '';
    opt = opt || {};
    var out = (opt.dow === false ? '' : (opt.long ? DOW[d.getDay()] : DOW[d.getDay()].slice(0, 3)) + ', ') + (opt.long ? MON[d.getMonth()] : MON[d.getMonth()].slice(0, 3)) + ' ' + d.getDate();
    if (opt.year) out += ', ' + d.getFullYear();
    return out;
  }
  function fmtHM(hm) { // '21:30' -> '9:30 PM', '12:00' -> 'Noon'
    if (!hm) return '';
    var p = hm.split(':'), h = +p[0], m = +p[1];
    if (h === 12 && m === 0) return 'Noon';
    if (h === 0 && m === 0) return 'Midnight';
    return ((h % 12) || 12) + (m ? ':' + pad(m) : '') + (h < 12 ? ' AM' : ' PM');
  }
  function fmtClock(d) { d = d instanceof Date ? d : new Date(d); var h = d.getHours(), m = d.getMinutes(); return ((h % 12) || 12) + ':' + pad(m) + (h < 12 ? ' AM' : ' PM'); }
  function ago(isoStr) {
    var s = Math.max(0, (Date.now() - new Date(isoStr).getTime()) / 1000);
    if (s < 45) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' hr ago';
    var d = Math.round(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago';
  }
  function stamp(isoStr) { var d = new Date(isoStr); return (ymd(d) === ymd(new Date()) ? 'Today' : fmtDate(d)) + ' ' + fmtClock(d); }
  function money(n) { if (n == null || n === '') return ''; n = +n; return '$' + n.toFixed(2); }
  function toMins(hm) { var p = String(hm).split(':'); return +p[0] * 60 + (+p[1] || 0); }
  function telHref(p) { return 'tel:+1' + String(p).replace(/\D/g, ''); }

  /* ---------- the clock: every open / closed answer is in Central Time ---------- */
  var testNow = null; // HD.setNow('2026-12-19T08:30') for tests and the dashboard's "preview a day" control
  function now() {
    var o = {};
    if (testNow) {
      var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(testNow);
      o = { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5] };
    } else {
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (p) { if (p.type !== 'literal') o[p.type] = +p.value; });
      } catch (e) { var d = new Date(); o = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }; }
    }
    if (o.hour === 24) o.hour = 0;
    var date = o.year + '-' + pad(o.month) + '-' + pad(o.day);
    return { ymd: date, dow: parseYmd(date).getDay(), mins: o.hour * 60 + o.minute, md: pad(o.month) + '-' + pad(o.day) };
  }

  /* ---------- vocabulary ---------- */
  var STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['quoted', 'Quoted'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['declined', 'Declined']];
  var TYPES = [['truck', 'Donut truck'], ['catering', 'Catering'], ['contact', 'General'], ['job', 'Job application']];
  var EVENT_TYPES = ['Wedding', 'Corporate event', 'Birthday party', 'School event', 'Fundraiser', 'Church or community event', 'Something else'];
  var SERVICES = ['The donut truck at our event', 'Boxed donuts for pickup', 'Coffee', 'Themed or decorated donuts', 'Not sure yet'];
  var ANNOUNCE_KINDS = [['special', 'Daily special'], ['hours', 'Holiday hours'], ['truck', 'Truck appearance'], ['seasonal', 'Seasonal']];
  var CATS = [
    { id: 'classic', name: 'Classic Donuts', short: 'Classics', blurb: 'Glazed, iced and old fashioned. The ones that made the line.' },
    { id: 'specialty', name: 'Specialty Donuts', short: 'Specialty', blurb: 'Topped by hand: sprinkles, candy, cookies and crumble.' },
    { id: 'premium', name: 'Premium Donuts', short: 'Premium', blurb: 'Maple bacon, French toast, filled Bismarks and the donut of the day.' },
    { id: 'holes', name: 'Donut Holes', short: 'Holes', blurb: 'Glazed or cinnamon sugar.' },
    { id: 'beignets', name: 'Beignets', short: 'Beignets', blurb: 'A little taste of New Orleans right here in Birmingham. Saturdays only.' },
    { id: 'pastries', name: 'Kolaches & Pastries', short: 'Kolaches & Pastries', blurb: 'Morning kolaches, apple fritters, cinnamon twists and rolls.' },
    { id: 'coffee', name: 'Coffee & Espresso', short: 'Coffee', blurb: 'Drip, cold brew and a full espresso bar.' }
  ];

  /* ---------- seed: everything the public site shows on first load ---------- */
  function seed() {
    var n = 0;
    /* art = how the illustrated donut is drawn when an item has no photograph */
    function it(cat, name, price, o) {
      o = o || {};
      return {
        id: o.id || name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        cat: cat, group: o.group || '', name: name, desc: o.desc || '', price: price, priceNote: o.priceNote || '', onlinePrice: null,
        photo: o.photo || '', art: o.art || { kind: 'ring', top: '#F3DCA6' },
        locs: o.locs || { cahaba: true, homewood: true }, soldOut: { cahaba: false, homewood: false },
        days: o.days || null, hours: o.hours || '', season: o.season || null, tags: o.tags || [], hidden: false, order: n++
      };
    }
    var CAHABA_ONLY = { cahaba: true, homewood: false };
    var items = [
      it('classic', 'Regular Glazed', 1.5, { desc: 'Our light and fresh regular glazed donut.', art: { kind: 'ring', top: '#F6E6BC', glaze: true } }),
      it('classic', 'Chocolate Glazed', 1.6, { art: { kind: 'ring', top: '#5A3219' } }),
      it('classic', 'Caramel Glazed', 1.6, { art: { kind: 'ring', top: '#C9873A' } }),
      it('classic', 'Strawberry Iced', 1.6, { photo: 'c-strawberry', art: { kind: 'ring', top: '#F29BB1' } }),
      it('classic', 'Maple Iced', 1.6, { art: { kind: 'ring', top: '#D9A45F' } }),
      it('classic', 'Blueberry Cake', 1.6, { art: { kind: 'ring', top: '#F6E6BC', glaze: true, dough: '#8E6A92', specks: '#4B3A73' } }),
      it('classic', 'Sour Cream Old Fashioned', 1.6, { art: { kind: 'oldfashioned', top: '#F6E6BC', glaze: true } }),
      it('classic', 'Chocolate Covered Sour Cream', 1.6, { art: { kind: 'oldfashioned', top: '#5A3219' } }),

      it('specialty', 'Sprinkles', 1.8, { desc: 'Chocolate or vanilla iced.', photo: 'c-sprinkle', art: { kind: 'ring', top: '#FFF8EC', sprinkles: true } }),
      it('specialty', 'M&Ms', 1.8, { id: 'm-and-ms', photo: 'c-mm', art: { kind: 'ring', top: '#FFF8EC', candy: true } }),
      it('specialty', 'Reese’s Cup', 1.8, { id: 'reeses-cup', art: { kind: 'ring', top: '#5A3219', drizzle: '#D9A45F', crumbs: '#E2B36A' } }),
      it('specialty', 'Oreo', 1.8, { art: { kind: 'ring', top: '#FFF8EC', crumbs: '#2B1A12' } }),
      it('specialty', 'Coconut', 1.8, { art: { kind: 'ring', top: '#FFF8EC', flakes: '#FFFFFF' } }),
      it('specialty', 'Triple Chocolate', 1.8, { art: { kind: 'ring', top: '#4A2713', dough: '#6B3A1E', drizzle: '#2B1A12', crumbs: '#8A5632' } }),
      it('specialty', 'Red Velvet', 1.8, { photo: 'c-redvelvet', art: { kind: 'filled', top: '#FFF3D6', dough: '#9E2B35', swirl: true } }),
      it('specialty', 'Apple Crisp', 1.8, { art: { kind: 'ring', top: '#E9C98A', crumbs: '#B37A3A' } }),
      it('specialty', 'Pumpkin Spice', 1.8, { season: { from: '09-01', to: '11-30', label: 'Sept–Nov' }, tags: ['Seasonal'], art: { kind: 'ring', top: '#E08A3C', crumbs: '#8A4B1E' } }),

      it('premium', 'Maple Bacon', 2.35, { art: { kind: 'ring', top: '#D9A45F', bacon: true } }),
      it('premium', 'French Toast', 2.35, { art: { kind: 'ring', top: '#E9C98A', dust: '#FFFFFF', drizzle: '#B37A3A' } }),
      it('premium', 'White Cream Bismark', 2.35, { group: 'Bismarks', desc: 'Filled. Available with glaze or chocolate glaze.', photo: 'bismark', art: { kind: 'filled', top: '#F6E6BC', glaze: true, fill: '#FFF8EC' } }),
      it('premium', 'Custard Bismark', 2.35, { group: 'Bismarks', desc: 'Filled. Available with glaze or chocolate glaze.', art: { kind: 'filled', top: '#5A3219', fill: '#F2D478' } }),
      it('premium', 'Raspberry Bismark', 2.35, { group: 'Bismarks', desc: 'Filled. Available with glaze or chocolate glaze.', art: { kind: 'filled', top: '#F6E6BC', glaze: true, fill: '#C2305A' } }),
      it('premium', 'Banana Pudding', 2.35, { group: 'Donut of the Day', days: [2], tags: ['Tuesdays'], photo: 'c-banana', art: { kind: 'filled', top: '#F6E9B8', swirl: true } }),
      it('premium', 'Key Lime', 2.35, { group: 'Donut of the Day', days: [3], tags: ['Wednesdays'], art: { kind: 'filled', top: '#D5E8A0', swirl: true, crumbs: '#C9A36A' } }),
      it('premium', 'Cookie Butter', 2.35, { group: 'Donut of the Day', days: [4], tags: ['Thursdays'], art: { kind: 'ring', top: '#C99556', drizzle: '#8A5632', crumbs: '#A9733B' } }),
      it('premium', 'Nutella', 2.35, { group: 'Donut of the Day', days: [5], tags: ['Fridays'], desc: 'The one Food Network picked for Alabama: a Bismark filled with chocolate hazelnut cream.', art: { kind: 'filled', top: '#F6E6BC', glaze: true, fill: '#5A3219' } }),

      it('holes', 'Donut Holes', 3.5, { desc: 'Glazed or cinnamon sugar.', art: { kind: 'holes', top: '#F6E6BC' } }),

      it('beignets', 'Beignets', 5.99, { priceNote: '4 for $5.99 · $15.99 a dozen', desc: 'A little taste of New Orleans right here in Birmingham.', days: [6], hours: 'Saturdays, 7:00 AM to Noon', tags: ['Saturdays'], art: { kind: 'beignet' } }),

      it('pastries', 'Kolaches', 4.25, { desc: 'Andouille, or jalapeño and cheddar.', hours: 'Daily, 6:00 to 10:30 AM', photo: 'kolache', tags: ['Mornings'], art: { kind: 'kolache' } }),
      it('pastries', 'Apple Fritters', 4.5, { photo: 'fritters', art: { kind: 'fritter' } }),
      it('pastries', 'Cinnamon Twists', 3.5, { art: { kind: 'twist' } }),
      it('pastries', 'Cinnamon Rolls', 4, { art: { kind: 'roll' } }),

      it('coffee', 'Drip Coffee', 3.25, { group: 'Coffee', priceNote: '16 oz', locs: CAHABA_ONLY, art: { kind: 'cup' } }),
      it('coffee', 'Cold Brew', 5.5, { group: 'Coffee', priceNote: '20 oz', locs: CAHABA_ONLY, art: { kind: 'cold' } }),
      it('coffee', 'Double Espresso', 2.99, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'demi' } }),
      it('coffee', 'Americano', 3.5, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'cup' } }),
      it('coffee', 'Cafe Au Lait', 3.99, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'cup', milk: true } }),
      it('coffee', 'Latte', 5.59, { group: 'Espresso bar', locs: CAHABA_ONLY, photo: 'bn-latte', art: { kind: 'cup', milk: true } }),
      it('coffee', 'Cappuccino', 5.59, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'cup', milk: true } }),
      it('coffee', 'Chai Latte', 5.65, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'cup', milk: true } }),
      it('coffee', 'Frappes', 6.25, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'cold', whip: true } }),
      it('coffee', 'Hot Cocoa', 4.45, { group: 'Espresso bar', priceNote: 'Kids cocoa $3.50', locs: CAHABA_ONLY, art: { kind: 'cup', whip: true } }),
      it('coffee', 'Apple Cider', 3.75, { group: 'Espresso bar', locs: CAHABA_ONLY, art: { kind: 'cup' } }),
      it('coffee', 'Mocha', null, { group: 'Specialty espresso drinks', locs: CAHABA_ONLY, art: { kind: 'cup', whip: true } }),
      it('coffee', 'White Chocolate Mocha', null, { group: 'Specialty espresso drinks', locs: CAHABA_ONLY, art: { kind: 'cup', whip: true } }),
      it('coffee', 'Peppermint Mocha', null, { group: 'Specialty espresso drinks', locs: CAHABA_ONLY, art: { kind: 'cup', whip: true } }),
      it('coffee', 'Turtle Deluxe', null, { group: 'Specialty espresso drinks', locs: CAHABA_ONLY, art: { kind: 'cup', whip: true } }),
      it('coffee', 'Caramel Macchiato', null, { group: 'Specialty espresso drinks', locs: CAHABA_ONLY, art: { kind: 'cup', milk: true } }),
      it('coffee', 'Butterbeer Frappe', null, { group: 'Specialty espresso drinks', locs: CAHABA_ONLY, art: { kind: 'cold', whip: true } }),
      it('coffee', 'Fountain Drinks', 2.5, { group: 'From the cooler', locs: CAHABA_ONLY, art: { kind: 'cold' } }),
      it('coffee', 'Bottle Water', 1.5, { group: 'From the cooler', locs: CAHABA_ONLY, art: { kind: 'bottle' } }),
      it('coffee', 'Half Pint Milk', 1.75, { group: 'From the cooler', locs: CAHABA_ONLY, art: { kind: 'bottle', milk: true } }),
      it('coffee', 'Pint Milk', 3, { group: 'From the cooler', locs: CAHABA_ONLY, art: { kind: 'bottle', milk: true } }),
      it('coffee', 'Apple Juice', 3, { group: 'From the cooler', locs: CAHABA_ONLY, art: { kind: 'bottle' } })
    ];

    var locations = [
      {
        id: 'cahaba', name: 'Cahaba River Road', short: 'Cahaba', tagline: 'The original shop, with the overnight drive-thru.',
        address1: '4911 Cahaba River Road, Suite 105', city: 'Birmingham, AL 35243',
        phone: '(205) 536-7200', phoneNote: '',
        orderUrl: TOAST, orderNote: '',
        mapsQuery: 'The Heavenly Donut Company, 4911 Cahaba River Road, Suite 105, Birmingham, AL 35243',
        photo: 'bn-storefront', photoCredit: 'Jacob Blankenship / Bham Now',
        /* hours[dow] = [open, close] or null when closed. Index 0 is Sunday. */
        hours: [['07:00', '14:00'], null, ['06:00', '21:00'], ['06:00', '21:00'], ['06:00', '21:00'], ['06:00', '21:00'], ['07:00', '21:00']],
        dayNotes: ['', '', '', '', '', '', ''],
        /* the window opens once and stays open: 4:00 AM Tuesday straight through to 2:00 PM Sunday */
        driveThru: { on: true, openDow: 2, openAt: '04:00', closeDow: 0, closeAt: '14:00', note: 'Open around the clock from 4:00 AM Tuesday to 2:00 PM Sunday.' },
        exceptions: [], notice: '',
        features: ['Drive-thru', 'Kolaches until 10:30 AM', 'Saturday beignets', 'Online ordering']
      },
      {
        id: 'homewood', name: 'Homewood at The Edge', short: 'Homewood', tagline: 'Our second shop, in a shared café at The Edge on Green Springs Highway.',
        address1: '817 Green Springs Hwy', city: 'Homewood, AL 35209',
        phone: '', phoneNote: 'No separate number is published for Homewood. The main line is (205) 536-7200.',
        orderUrl: '', orderNote: 'Online ordering is set up for Cahaba River Road. Walk in at Homewood.',
        mapsQuery: 'The Heavenly Donut Company, 817 Green Springs Hwy, Homewood, AL 35209',
        photo: 'bn-homewood', photoCredit: 'Bham Now',
        hours: [['07:00', '18:00'], ['06:30', '18:00'], ['06:30', '18:00'], ['06:30', '18:00'], ['06:30', '18:00'], ['06:30', '18:00'], ['07:00', '18:00']],
        dayNotes: ['', 'Pastries only', '', '', '', '', ''],
        driveThru: null,
        exceptions: [], notice: '',
        features: ['Open Mondays (pastries only)', 'Shared café with Baba Java Coffee', 'Opened April 17, 2026']
      }
    ];

    /* ---- website content: goes through draft, preview, publish ---- */
    var content = {
      hero: {
        head: 'A Little Slice of Heaven. With a Hole in the Middle.',
        sub: 'Handcrafted donuts, fresh coffee and a whole lot of sweetness, made right here in Birmingham.'
      },
      announce: [
        { id: 'a1', kind: 'special', text: 'Now serving kolaches! Andouille or jalapeño and cheddar, every morning from 6:00 to 10:30.', link: 'menu.html#pastries', linkLabel: 'See the menu', start: '', end: '', on: true },
        { id: 'a2', kind: 'seasonal', text: 'Saturday is beignet day: hot from 7:00 AM to Noon.', link: 'index.html#beignets', linkLabel: 'Beignets', start: '', end: '', on: true }
      ],
      banners: [
        { id: 'b1', title: 'Bring a dozen.', text: 'Donuts are $2.00 off a dozen and $1.00 off a half dozen.', cta: 'See dozen prices', link: 'menu.html#box', on: true }
      ],
      featured: ['banana-pudding', 'm-and-ms', 'strawberry-iced', 'red-velvet', 'sprinkles'],
      gallery: [
        { id: 'g1', img: 'hands', alt: 'Five hands each holding a different donut over a teal table', on: true },
        { id: 'g2', img: 'pile', alt: 'A pile of sprinkled, candy-topped and maple bacon donuts', on: true },
        { id: 'g3', img: 'bn-box', alt: 'Hands reaching into a box of a dozen six-sided donuts', credit: 'Jacob Blankenship / Bham Now', on: true },
        { id: 'g4', img: 'stand', alt: 'A stack of three donuts on a white cake stand', on: true },
        { id: 'g5', img: 'plates', alt: 'Plates of donuts, cinnamon rolls and donut holes from above', on: true },
        { id: 'g6', img: 'mmstack', alt: 'A stack of donuts topped with candy pieces', on: true },
        { id: 'g7', img: 'spread', alt: 'Maple bacon and chocolate donuts on white plates', on: true },
        { id: 'g8', img: 'boxes', alt: 'Two open boxes holding dozens of assorted donuts', on: true },
        { id: 'g9', img: 'trio', alt: 'Sprinkle, chocolate and banana pudding donuts on a plate', on: true }
      ],
      testimonials: [
        { id: 't1', quote: 'The doughnuts were out-of-this-world. I’m always going to be partial to the old-fashioned kind, and well, it lived up to my expectations.', who: 'Alton Brown', where: 'Food Network', kind: 'press', on: true },
        { id: 't2', quote: 'The peach fritter they created maintains a nice crunch to the outside while keeping the aromatic peach inside creamy and light.', who: 'Zagat', where: '50 States, 50 Donuts', kind: 'press', on: true },
        { id: 't3', quote: 'The couple did time in the kitchen at the East Memphis legend, learning trade secrets, which explains why there’s a hell of a lot more years of experience in each bite of their fried treats.', who: 'Thrillist', where: '33 Best Donut Shops in America', kind: 'press', on: true },
        { id: 't4', quote: 'The service was excellent and I really liked the homey setting of the shop to relax and enjoy my treat.', who: 'SC', where: 'Customer', kind: 'customer', on: true },
        { id: 't5', quote: 'Best donuts I have ever had! Soft and chewy texture, melted in my mouth!', who: 'KC', where: 'Customer', kind: 'customer', on: true }
      ],
      /* check: 'ok' = the page loaded and names the shop when this concept was built (Dec 14, 2026),
         'dead' = the address no longer works, 'unchecked' = the publisher blocks automated checks. */
      press: [
        { id: 'p1', outlet: 'Food Network', title: '50 States of Doughnuts', year: '', line: 'Alabama’s pick: the Friday-only Nutella doughnut.', quote: 'a bismarck doughnut filled with light and fluffy chocolate hazelnut cream', url: 'https://www.foodnetwork.com/restaurants/photos/best-doughnuts-america', check: 'ok', national: true, on: true },
        { id: 'p2', outlet: 'Alton Brown', title: 'AB Road Eats: Birmingham', year: '2017', line: 'Alton Brown stopped in on his Birmingham road trip and went for the old fashioned.', quote: 'The doughnuts were out-of-this-world.', url: 'https://altonbrown.com/ab-road-eats-birmingham/', check: 'unchecked', national: true, on: true },
        { id: 'p3', outlet: 'Garden & Gun', title: 'All Rise: The New Generation of Southern Doughnut Shops', year: '2021', line: 'One of nine Southern bakeries on the list.', quote: 'Heavenly has become best known for their Bismarks, filled with your choice of white cream, custard, raspberry, or, on Fridays, Nutella.', url: 'https://gardenandgun.com/articles/all-rise-the-new-generation-of-southern-doughnut-shops/', check: 'ok', national: true, on: true },
        { id: 'p4', outlet: 'Zagat', title: '50 States, 50 Donuts', year: '', line: 'Named the best donut in Alabama, for the peach fritter.', quote: 'The peach fritter they created maintains a nice crunch to the outside while keeping the aromatic peach inside creamy and light.', url: 'https://www.zagat.com/b/50-states-50-donuts', check: 'dead', national: true, on: true },
        { id: 'p5', outlet: 'Thrillist', title: '33 Best Donut Shops in America', year: '', line: 'On the national list, with a nod to the Memphis kitchen where the couple learned the trade.', quote: 'there’s a hell of a lot more years of experience in each bite of their fried treats', url: 'https://www.thrillist.com/eat/nation/best-donut-shops-america', check: 'unchecked', national: true, on: true },
        { id: 'p6', outlet: 'Travel Magazine', title: 'The 10 Best Donut Shops to Visit in the USA', year: '2021', line: 'Ranked the #8 donut shop nationwide, as reported by Bham Now.', quote: '', url: 'https://travelmagazine.com/the-10-best-donut-shops-to-visit-in-the-usa/', check: 'dead', altUrl: 'https://bhamnow.com/2021/06/22/heavenly-donuts-ranked-as-top-10-donut-shop-in-u-s-by-travel-magazine/', altLabel: 'Bham Now’s report', national: true, on: true },
        { id: 'p7', outlet: 'Grub Street', title: 'Sweet: 101 Amazing American Doughnut Shops With Serious Street Cred', year: '2014', line: 'Included in the national 101.', quote: '', url: 'http://www.grubstreet.com/2014/02/101-amazing-doughnut-shops-around-america/slideshow/35/', check: 'unchecked', national: true, on: true },
        { id: 'p8', outlet: 'PopSugar', title: 'Best Donut Shop in Alabama', year: '', line: 'Alabama’s entry in the state-by-state gallery.', quote: '', url: 'https://www.popsugar.com/food/photo-gallery/37637292/image/37638138/Alabama-Heavenly-Donut-Co', check: 'unchecked', national: true, on: true },
        { id: 'p9', outlet: 'AL.com', title: 'Alton Brown visits The Heavenly Donut Co.', year: '2017', line: 'Local coverage of the Alton Brown visit.', quote: '', url: 'http://www.al.com/entertainment/index.ssf/2017/04/alton_brown_finds_lots_of_good.html', check: 'unchecked', national: false, on: true },
        { id: 'p10', outlet: 'Bham Now', title: 'Heavenly Donut Co. now open in Homewood', year: '2026', line: 'The second shop opened at The Edge on April 17, 2026.', quote: '', url: 'https://bhamnow.com/2026/04/17/heavenly-donut-co-now-open-in-homewood/', check: 'ok', national: false, on: true },
        { id: 'p11', outlet: 'Bham Now', title: 'The Heavenly Donut Company: all you need to know including our favorite flavors', year: '2023', line: 'A full feature on the shop, the drive-thru and the truck.', quote: '', url: 'https://bhamnow.com/2023/11/20/what-to-know-the-heavenly-donut-company/', check: 'ok', national: false, on: true },
        { id: 'p12', outlet: 'Bham Now', title: 'Food Network names Heavenly Donut Company’s “Nutella” doughnut one of the best in America', year: '2020', line: '', quote: '', url: 'https://bhamnow.com/2020/02/22/food-network-names-heavenly-donut-companys-nutella-doughnut-one-of-the-best-in-america/', check: 'ok', national: false, on: true }
      ],
      events: [],
      faqs: [
        { id: 'f1', group: 'Donuts & menu', q: 'What is the donut of the day?', a: 'Tuesday is Banana Pudding, Wednesday is Key Lime, Thursday is Cookie Butter and Friday is Nutella. Each one is $2.35.', on: true },
        { id: 'f2', group: 'Donuts & menu', q: 'When can I get beignets?', a: 'Saturdays from 7:00 AM to Noon. They are $5.99 for four or $15.99 for a dozen.', on: true },
        { id: 'f3', group: 'Donuts & menu', q: 'When are kolaches served?', a: 'Every day from 6:00 to 10:30 AM. Choose andouille, or jalapeño and cheddar. They are $4.25 each.', on: true },
        { id: 'f4', group: 'Donuts & menu', q: 'Is there a discount on a dozen?', a: 'Yes. Donuts are $2.00 off a dozen and $1.00 off a half dozen.', on: true },
        { id: 'f5', group: 'Donuts & menu', q: 'Where are the donuts made?', a: 'All of our donuts are made fresh each day at our Cahaba River Road location.', on: true },
        { id: 'f6', group: 'Donuts & menu', q: 'Are the menu prices the same online and on the truck?', a: 'The prices on our menu are store location cash prices. Call (205) 536-7200 for donut truck prices, and check the price shown at checkout when you order online.', on: true },
        { id: 'f7', group: 'Hours & locations', q: 'Is the drive-thru really open overnight?', a: 'Yes. The Cahaba River Road drive-thru opens at 4:00 AM on Tuesday and stays open around the clock until 2:00 PM on Sunday.', on: true },
        { id: 'f8', group: 'Hours & locations', q: 'Are you open on Mondays?', a: 'Cahaba River Road is closed on Mondays. Homewood at The Edge is open Monday from 6:30 AM to 6:00 PM with pastries only.', on: true },
        { id: 'f9', group: 'Hours & locations', q: 'Where are the two shops?', a: 'The original shop is at 4911 Cahaba River Road, Suite 105, Birmingham. The second is at The Edge, 817 Green Springs Hwy, Homewood.', on: true },
        { id: 'f10', group: 'Ordering & rewards', q: 'Can I order ahead?', a: 'Yes. Online ordering for Cahaba River Road runs through Toast. Use any Order Online button on this site.', on: true },
        { id: 'f11', group: 'Ordering & rewards', q: 'How does Heavenly Rewards work?', a: 'Sign up and get 25 points just for joining, plus $5 off in your birthday month.', on: true },
        { id: 'f12', group: 'Truck & events', q: 'How do I book the donut truck?', a: 'Send a request from the Donut Truck page and we will follow up. A request is not a booking until we confirm the date with you.', on: true },
        { id: 'f13', group: 'Truck & events', q: 'What kinds of events does Vincent Van Dough do?', a: 'Weddings, corporate events, fundraisers and parties.', on: true },
        { id: 'f15', group: 'Truck & events', q: 'How much does the donut truck cost?', a: 'Call (205) 536-7200 for donut truck prices, or send a request and we will follow up.', on: true },
        { id: 'f16', group: 'Truck & events', q: 'Where can I find the truck around town?', a: 'Like us on Facebook and follow us on Instagram to find out what we are up to.', on: true },
        { id: 'f14', group: 'Working here', q: 'Are you hiring?', a: 'The Heavenly Donut Company is always looking for talented people to join our team. See the Careers page.', on: true }
      ],
      careers: {
        intro: 'The Heavenly Donut Company is always looking for talented people to join our team. Apply to work with us today.',
        openings: [
          { id: 'j1', title: 'Team member', where: 'Either shop or the truck', note: 'Tell us which roles and hours fit you. We keep applications on file.', on: true }
        ]
      },
      links: {
        order: TOAST, rewards: TOAST + '/rewardsSignup', mailing: TOAST + '/marketing-signup',
        gift: '', giftNote: 'The gift card link on the current site (theheavenlydonutco.instagift.com) returned "page not found" on Dec 14, 2026.',
        facebook: 'https://www.facebook.com/heavenlydonutco', instagram: 'https://instagram.com/heavenlydonutco', twitter: 'https://twitter.com/heavenlydonutco'
      }
    };

    /* ---- sample inquiries: invented people, flagged sample, never sent anywhere ---- */
    var m = 0;
    function inq(type, status, daysAgo, o) {
      m++;
      var q = {
        id: 'q' + m, ref: 'HD-' + (2400 + m * 7), type: type, status: status, createdAt: iso(daysAgo * 1440 + (m * 37) % 600), sample: true,
        name: '', org: '', email: '', phone: '', eventDate: '', eventTime: '', eventLocation: '', guests: '', eventType: '', services: [], message: '', role: '', location: '',
        notes: [], quote: ''
      };
      for (var k in o) q[k] = o[k];
      return q;
    }
    var inquiries = [
      inq('truck', 'new', 0.2, { name: 'Marlowe Finch', org: 'Finch & Alder wedding', email: 'marlowe@example.com', phone: '(205) 555-0142', eventDate: dayAdd(96), eventTime: '8:30 PM', eventLocation: 'Barn venue, Leeds', guests: '140', eventType: 'Wedding', services: ['The donut truck at our event', 'Coffee'], message: 'We would love the truck for a late-night send-off instead of cake.' }),
      inq('truck', 'new', 1, { name: 'Tessa Okafor', org: 'Riverbend Elementary PTO', email: 'tessa@example.com', phone: '(205) 555-0177', eventDate: dayAdd(39), eventTime: '7:15 AM', eventLocation: 'School car line, Vestavia Hills', guests: '300', eventType: 'School event', services: ['The donut truck at our event'], message: 'Teacher appreciation morning. Could the truck park by the front office?' }),
      inq('truck', 'contacted', 3, { name: 'Reid Calloway', org: 'Calloway Fleet Services', email: 'reid@example.com', phone: '(205) 555-0119', eventDate: dayAdd(18), eventTime: '9:00 AM', eventLocation: 'Office park, Hoover', guests: '85', eventType: 'Corporate event', services: ['The donut truck at our event', 'Coffee'], message: 'Quarterly all-hands breakfast.', notes: [{ at: iso(2 * 1440), text: 'Called Reid. Lot has room by the loading dock. He is checking power.' }] }),
      inq('truck', 'quoted', 6, { name: 'Priya Raman', org: 'Lakeshore 5K for Literacy', email: 'priya@example.com', phone: '(205) 555-0163', eventDate: dayAdd(54), eventTime: '7:00 AM', eventLocation: 'Finish line, Homewood', guests: '450', eventType: 'Fundraiser', services: ['The donut truck at our event'], message: 'Finish-line treats for runners and families.', quote: 'Sample quote sent by email', notes: [{ at: iso(5 * 1440), text: 'Sent quote. Waiting on their board vote Thursday.' }] }),
      inq('truck', 'confirmed', 12, { name: 'Hank Dubois', org: 'Dubois 40th birthday', email: 'hank@example.com', phone: '(205) 555-0108', eventDate: dayAdd(5), eventTime: '6:00 PM', eventLocation: 'Backyard, Mountain Brook', guests: '60', eventType: 'Birthday party', services: ['The donut truck at our event'], message: 'Surprise party. Please arrive quietly!', notes: [{ at: iso(9 * 1440), text: 'Confirmed by phone. Driveway is steep, park on the street.' }] }),
      inq('truck', 'confirmed', 20, { name: 'Joy Whitaker', org: 'Shades Valley Community Church', email: 'joy@example.com', phone: '(205) 555-0135', eventDate: dayAdd(12), eventTime: '10:15 AM', eventLocation: 'Church lot, Birmingham', guests: '220', eventType: 'Church or community event', services: ['The donut truck at our event', 'Coffee'], message: 'Between services.' }),
      inq('truck', 'completed', 30, { name: 'Dana Mercer', org: 'Mercer Realty open house', email: 'dana@example.com', phone: '(205) 555-0191', eventDate: dayAdd(-8), eventTime: '11:00 AM', eventLocation: 'Model home, Liberty Park', guests: '75', eventType: 'Corporate event', services: ['The donut truck at our event'], message: '' }),
      inq('truck', 'declined', 16, { name: 'Cole Brannon', org: '', email: 'cole@example.com', phone: '(205) 555-0126', eventDate: dayAdd(2), eventTime: '5:00 AM', eventLocation: 'Tuscaloosa', guests: '25', eventType: 'Something else', services: ['The donut truck at our event'], message: 'Tailgate.', notes: [{ at: iso(15 * 1440), text: 'Outside where the truck travels. Suggested a pickup order.' }] }),
      inq('catering', 'new', 0.6, { name: 'Imani Brooks', org: 'Brooks & Hale Dental', email: 'imani@example.com', phone: '(205) 555-0154', eventDate: dayAdd(4), eventTime: '7:30 AM', eventLocation: 'Pickup at Cahaba River Road', guests: '40', eventType: 'Corporate event', services: ['Boxed donuts for pickup'], message: 'Four dozen assorted for a staff meeting. Half classics, half specialty.' }),
      inq('catering', 'quoted', 4, { name: 'Luis Ortega', org: 'Ortega quinceañera', email: 'luis@example.com', phone: '(205) 555-0182', eventDate: dayAdd(26), eventTime: '4:00 PM', eventLocation: 'Pickup at Homewood', guests: '120', eventType: 'Birthday party', services: ['Boxed donuts for pickup', 'Themed or decorated donuts'], message: 'Pink and gold donuts for a dessert table.' }),
      inq('contact', 'new', 0.4, { name: 'Sam Whitfield', email: 'sam@example.com', phone: '', message: 'Do you have any donuts without nuts? My son has an allergy and we want to visit Saturday.' }),
      inq('contact', 'contacted', 2, { name: 'Erin Castillo', email: 'erin@example.com', phone: '(205) 555-0170', message: 'I left a blue umbrella at the Cahaba shop on Friday morning.', notes: [{ at: iso(1440), text: 'Found it. Holding at the register under her name.' }] }),
      inq('job', 'new', 1.5, { name: 'Avery Lindqvist', email: 'avery@example.com', phone: '(205) 555-0113', role: 'Team member', location: 'Homewood at The Edge', message: 'Samford student, available mornings before 11 and all day Saturday. Two years at a coffee shop.' }),
      inq('job', 'contacted', 7, { name: 'Marcus Bell', email: 'marcus@example.com', phone: '(205) 555-0148', role: 'Team member', location: 'Cahaba River Road', message: 'Looking for overnight drive-thru shifts.', notes: [{ at: iso(5 * 1440), text: 'Phone screen done. Bring in for a working interview.' }] })
    ];

    return {
      v: 1,
      items: items, cats: clone(CATS), locations: locations,
      /* donut of the day: a weekly schedule plus dated overrides */
      dotd: { schedule: { 2: 'banana-pudding', 3: 'key-lime', 4: 'cookie-butter', 5: 'nutella' }, overrides: [] },
      content: content, draft: null, draftChanges: [], publishedAt: iso(3 * 1440),
      inquiries: inquiries,
      log: [
        { at: iso(3 * 1440), text: 'Website content published', kind: 'publish' },
        { at: iso(5 * 1440), text: 'Homewood hours updated', kind: 'hours' }
      ]
    };
  }

  /* ---------- state + sync ---------- */
  var state, memOnly = false, subs = [], chan = null, dirty = false;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.v === 1) { dirty = true; return s; } }
    } catch (e) { memOnly = true; }
    return seed();
  }
  function save() { dirty = true; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { memOnly = true; } }
  function notify(remote) { subs.slice().forEach(function (fn) { try { fn(state, !!remote); } catch (e) { console.error(e); } }); }
  function reload() { try { var raw = localStorage.getItem(KEY); if (raw) { state = JSON.parse(raw); dirty = true; } else { state = seed(); dirty = false; } notify(true); } catch (e) { /* ignore */ } }
  state = load();
  try { chan = new BroadcastChannel(KEY); chan.onmessage = reload; } catch (e) { chan = null; }
  window.addEventListener('storage', function (e) { if (e.key === KEY) reload(); });
  function tell() { if (chan) { try { chan.postMessage('changed'); } catch (e) { /* ignore */ } } }

  function log(text, kind) { state.log.unshift({ at: iso(0), text: text, kind: kind || 'edit' }); if (state.log.length > 80) state.log.length = 80; }
  /* The one way to change operational data: HD.update(function (s) { ... }, 'What happened', 'kind') */
  function update(fn, text, kind) { fn(state); if (text) log(text, kind); save(); notify(false); tell(); }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } state = seed(); dirty = false; notify(false); tell(); }

  /* ---------- website content: draft, preview, publish ---------- */
  var previewing = false;
  try { previewing = /[?&]preview=draft/.test(window.location.search); } catch (e) { previewing = false; }
  function content(forcePublished) { return (!forcePublished && previewing && state.draft) ? state.draft : state.content; }
  function working() { return state.draft || state.content; }           // what the dashboard edits and shows
  function editContent(fn, label) {
    if (!state.draft) { state.draft = clone(state.content); state.draftChanges = []; }
    fn(state.draft);
    if (label) state.draftChanges.push({ at: iso(0), text: label });
    save(); notify(false); tell();
  }
  function publish() {
    if (!state.draft) return false;
    var n = state.draftChanges.length;
    state.content = state.draft; state.draft = null; state.draftChanges = []; state.publishedAt = iso(0);
    log('Published ' + n + ' website change' + (n === 1 ? '' : 's'), 'publish'); save(); notify(false); tell(); return true;
  }
  function discardDraft() { if (!state.draft) return; state.draft = null; state.draftChanges = []; log('Discarded unpublished website changes', 'publish'); save(); notify(false); tell(); }

  /* ---------- lookups ---------- */
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function item(id) { return byId(state.items, id); }
  function loc(id) { return byId(state.locations, id); }
  function cat(id) { return byId(state.cats, id); }
  function itemsIn(catId, includeHidden) {
    return state.items.filter(function (i) { return (!catId || i.cat === catId) && (includeHidden || !i.hidden); }).sort(function (a, b) { return a.order - b.order; });
  }
  function label(list, id) { for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]; return id; }
  function img(name, small) { return /^data:|^https?:|\//.test(name) ? name : 'assets/img/' + name + (small ? '-sm' : '') + '.webp'; }

  /* ---------- seasons, days, availability ---------- */
  function inSeason(it, md) {
    if (!it.season) return true;
    md = md || now().md; var f = it.season.from, t = it.season.to;
    return f <= t ? (md >= f && md <= t) : (md >= f || md <= t);
  }
  /* 'ok' | 'soldout' | 'season' (out of season) | 'na' (not carried at that shop) */
  function availability(it, locId) {
    if (!inSeason(it)) return 'season';
    if (locId) { if (!it.locs[locId]) return 'na'; return it.soldOut[locId] ? 'soldout' : 'ok'; }
    var carried = state.locations.filter(function (l) { return it.locs[l.id]; });
    if (!carried.length) return 'na';
    return carried.every(function (l) { return it.soldOut[l.id]; }) ? 'soldout' : 'ok';
  }
  function soldOutCount() { var n = 0; state.items.forEach(function (i) { state.locations.forEach(function (l) { if (i.locs[l.id] && i.soldOut[l.id]) n++; }); }); return n; }
  /* their published rule: $2.00 off a dozen, $1.00 off a half dozen */
  function boxPrice(price, count) { return count === 12 ? price * 12 - 2 : (count === 6 ? price * 6 - 1 : price * count); }

  /* ---------- donut of the day ---------- */
  function dotdOn(date) {
    var d = parseYmd(date), dow = d.getDay();
    var ov = state.dotd.overrides.filter(function (o) { return o.date === date; })[0];
    if (ov) return { date: date, dow: dow, item: ov.itemId ? item(ov.itemId) : null, source: 'override', note: ov.note || '', override: ov };
    var id = state.dotd.schedule[dow];
    return { date: date, dow: dow, item: id ? item(id) : null, source: id ? 'schedule' : 'none', note: '' };
  }
  function dotd() {
    var t = now(), today = dotdOn(t.ymd), next = null;
    for (var i = 1; i <= 7 && !next; i++) { var n = dotdOn(dayAdd(i, t.ymd)); if (n.item) next = n; }
    today.next = next; return today;
  }
  /* this week, Sunday to Saturday, for the dial and the dashboard */
  function dotdWeek() {
    var t = now(), start = dayAdd(-t.dow, t.ymd), out = [];
    for (var i = 0; i < 7; i++) { var d = dotdOn(dayAdd(i, start)); d.today = d.date === t.ymd; out.push(d); }
    return out;
  }

  /* ---------- hours ---------- */
  function exceptionFor(l, date) { return l.exceptions.filter(function (x) { return x.date === date; })[0] || null; }
  function dayHours(l, date) {            // -> { open, close, closed, note, exception }
    var ex = exceptionFor(l, date), dow = parseYmd(date).getDay();
    var h = l.hours[dow];
    if (ex && (ex.closed || (ex.open && ex.close))) return { closed: !!ex.closed, open: ex.open || '', close: ex.close || '', note: ex.label || '', exception: ex };
    /* an exception with no times (a label, or only the drive-thru closed) keeps that day's regular hours */
    if (ex) return h ? { closed: false, open: h[0], close: h[1], note: ex.label || l.dayNotes[dow] || '', exception: ex } : { closed: true, open: '', close: '', note: ex.label || '', exception: ex };
    return h ? { closed: false, open: h[0], close: h[1], note: l.dayNotes[dow] || '' } : { closed: true, open: '', close: '', note: l.dayNotes[dow] || '' };
  }
  function inSpan(h, mins, isYesterday) { // supports hours that run past midnight
    if (h.closed) return false;
    var o = toMins(h.open), c = toMins(h.close);
    if (c > o) return !isYesterday && mins >= o && mins < c;
    return isYesterday ? mins < c : mins >= o;
  }
  function driveOpen(l, t) {
    var d = l.driveThru; if (!d || !d.on) return false;
    var ex = exceptionFor(l, t.ymd); if (ex && ex.driveClosed) return false;
    var w = t.dow * 1440 + t.mins, s = d.openDow * 1440 + toMins(d.openAt), e = d.closeDow * 1440 + toMins(d.closeAt);
    return s < e ? (w >= s && w < e) : (w >= s || w < e);
  }
  function status(locId) {
    var l = loc(locId), t = now(), today = dayHours(l, t.ymd), yest = dayHours(l, dayAdd(-1, t.ymd));
    var open = inSpan(today, t.mins, false) || inSpan(yest, t.mins, true);
    var out = { loc: l, open: open, today: today, drive: null, label: '', sub: '', dow: t.dow };
    if (open) {
      var h = inSpan(today, t.mins, false) ? today : yest;
      out.label = 'Open now'; out.sub = 'until ' + fmtHM(h.close);
    } else {
      out.label = 'Closed now';
      if (!today.closed && t.mins < toMins(today.open)) out.sub = 'opens ' + fmtHM(today.open) + ' today';
      else for (var i = 1; i <= 7; i++) { var dd = dayAdd(i, t.ymd), nh = dayHours(l, dd); if (!nh.closed) { out.sub = 'opens ' + (i === 1 ? 'tomorrow' : DOW[parseYmd(dd).getDay()]) + ' at ' + fmtHM(nh.open); break; } }
    }
    if (today.note) out.note = today.note;
    if (l.driveThru && l.driveThru.on) {
      var d = l.driveThru, dOpen = driveOpen(l, t);
      out.drive = { open: dOpen, label: dOpen ? 'Drive-thru open' : 'Drive-thru closed', sub: dOpen ? 'until ' + fmtHM(d.closeAt) + ' ' + DOW[d.closeDow] : 'reopens ' + fmtHM(d.openAt) + ' ' + DOW[d.openDow] };
    }
    return out;
  }
  /* rows the way a person would read them: 'Tuesday to Friday  6 AM to 9 PM' */
  function hoursRows(l) {
    var rows = [], order = [1, 2, 3, 4, 5, 6, 0];
    order.forEach(function (dow) {
      var h = l.hours[dow], key = (h ? h[0] + '-' + h[1] : 'closed') + '|' + (l.dayNotes[dow] || ''), last = rows[rows.length - 1];
      if (last && last.key === key) { last.to = dow; last.days.push(dow); }
      else rows.push({ key: key, from: dow, to: dow, days: [dow], closed: !h, open: h ? h[0] : '', close: h ? h[1] : '', note: l.dayNotes[dow] || '' });
    });
    rows.forEach(function (r) { r.label = r.from === r.to ? DOW[r.from] : DOW[r.from] + ' to ' + DOW[r.to]; r.text = r.closed ? 'Closed' : fmtHM(r.open) + ' to ' + fmtHM(r.close); });
    return rows;
  }
  function upcomingExceptions(days) {
    var t = now().ymd, end = dayAdd(days || 45, t), out = [];
    state.locations.forEach(function (l) { l.exceptions.forEach(function (x) { if (x.date >= t && x.date <= end) out.push({ loc: l, ex: x }); }); });
    return out.sort(function (a, b) { return a.ex.date < b.ex.date ? -1 : 1; });
  }

  /* ---------- announcements, events ---------- */
  function liveAnnouncements(c) {
    var t = now().ymd;
    return (c || content()).announce.filter(function (a) { return a.on && (!a.start || a.start <= t) && (!a.end || a.end >= t); });
  }
  function announceState(a) { var t = now().ymd; return !a.on ? 'off' : (a.end && a.end < t ? 'ended' : (a.start && a.start > t ? 'scheduled' : 'live')); }
  function upcomingEvents(c) {
    var t = now().ymd;
    return (c || content()).events.filter(function (e) { return e.on !== false && e.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }

  /* ---------- inquiries ---------- */
  function addInquiry(o) {
    var real = state.inquiries.filter(function (q) { return !q.sample; }).length;
    var q = {
      id: uid('q'), ref: 'HD-' + (2600 + real * 3 + 1), type: o.type || 'contact', status: 'new', createdAt: iso(0), sample: false,
      name: '', org: '', email: '', phone: '', eventDate: '', eventTime: '', eventLocation: '', guests: '', eventType: '', services: [], message: '', role: '', location: '', notes: [], quote: ''
    };
    for (var k in o) if (o[k] != null) q[k] = o[k];
    update(function (s) { s.inquiries.unshift(q); }, 'New ' + label(TYPES, q.type).toLowerCase() + ' request from ' + (q.name || 'a visitor'), 'inquiry');
    return q;
  }
  function inquiry(id) { return byId(state.inquiries, id); }
  function setStatus(id, st) { var q = inquiry(id); if (!q || q.status === st) return; update(function () { q.status = st; }, (q.name || q.ref) + ' marked ' + label(STATUSES, st), 'inquiry'); }
  function addNote(id, text) { var q = inquiry(id); if (!q || !String(text).trim()) return; update(function () { q.notes.unshift({ at: iso(0), text: String(text).trim() }); }, 'Note added to ' + (q.name || q.ref), 'inquiry'); }
  function counts() {
    var c = { new: 0, truckNew: 0, cateringNew: 0, contactNew: 0, jobNew: 0, open: 0 };
    state.inquiries.forEach(function (q) { if (q.status === 'new') { c.new++; c[q.type + 'New']++; } if (q.status !== 'completed' && q.status !== 'declined') c.open++; });
    return c;
  }
  function csv(rows) {
    var cols = ['ref', 'type', 'status', 'createdAt', 'name', 'org', 'email', 'phone', 'eventDate', 'eventTime', 'eventLocation', 'guests', 'eventType', 'services', 'role', 'location', 'message', 'quote', 'notes', 'sample'];
    function cell(v) { if (v === true) v = 'sample data'; if (v === false) v = ''; v = Array.isArray(v) ? v.map(function (x) { return typeof x === 'string' ? x : x.text; }).join(' | ') : (v == null ? '' : String(v)); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    return [cols.join(',')].concat(rows.map(function (q) { return cols.map(function (c) { return cell(q[c]); }).join(','); })).join('\r\n');
  }
  /* photos uploaded in the dashboard are shrunk in the browser and kept in this browser only */
  function shrinkImage(file, max, cb) {
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, (max || 640) / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.8));
      };
      im.onerror = function () { cb(null); };
      im.src = r.result;
    };
    r.onerror = function () { cb(null); };
    r.readAsDataURL(file);
  }

  window.HD = {
    KEY: KEY, TZ: TZ, TOAST: TOAST,
    STATUSES: STATUSES, TYPES: TYPES, EVENT_TYPES: EVENT_TYPES, SERVICES: SERVICES, ANNOUNCE_KINDS: ANNOUNCE_KINDS, DOW: DOW, MON: MON,
    get state() { return state; },
    update: update, subscribe: function (fn) { subs.push(fn); return function () { subs = subs.filter(function (x) { return x !== fn; }); }; },
    reset: reset, log: log, memOnly: function () { return memOnly; }, isDirty: function () { return dirty; },
    /* content */
    content: content, working: working, editContent: editContent, publish: publish, discardDraft: discardDraft,
    hasDraft: function () { return !!state.draft; }, previewing: function () { return previewing && !!state.draft; },
    /* lookups */
    item: item, loc: loc, cat: cat, itemsIn: itemsIn, label: label, img: img,
    inSeason: inSeason, availability: availability, soldOutCount: soldOutCount, boxPrice: boxPrice,
    dotd: dotd, dotdOn: dotdOn, dotdWeek: dotdWeek,
    now: now, setNow: function (s) { testNow = s || null; notify(false); },
    status: status, dayHours: dayHours, hoursRows: hoursRows, driveOpen: driveOpen, upcomingExceptions: upcomingExceptions,
    liveAnnouncements: liveAnnouncements, announceState: announceState, upcomingEvents: upcomingEvents,
    addInquiry: addInquiry, inquiry: inquiry, setStatus: setStatus, addNote: addNote, counts: counts, csv: csv, shrinkImage: shrinkImage,
    /* formatting */
    uid: uid, esc: esc, ymd: ymd, dayAdd: dayAdd, parseYmd: parseYmd, iso: iso, fmtDate: fmtDate, fmtHM: fmtHM, fmtClock: fmtClock,
    ago: ago, stamp: stamp, money: money, toMins: toMins, telHref: telHref, clone: clone
  };
})();
