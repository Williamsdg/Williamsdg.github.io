/* THE WOOD concept — demo data layer.
   Each concept keeps its own copy of the site content in this browser (localStorage),
   so the Essential dashboard only changes the Essential site and the Commerce dashboard
   only changes the Commerce site. Nothing here is sent anywhere.

   Production mapping (see assets/auth.js for sign-in):
     site / business / gallery / events / inquiries  -> hosted database table per section
     products / inventory / orders / discounts       -> Shopify (source of truth), read through its APIs
*/
(function () {
  'use strict';
  var KEYS = { essential: 'wood.essential.v2', commerce: 'wood.commerce.v2' };
  var SHOPPER = 'wood.commerce.shopper.v2';
  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src || '';
    return s.replace(/store\.js.*$/, '');
  })();

  function inDays(n, h, m) { var d = new Date(); d.setDate(d.getDate() + n); d.setHours(h == null ? 12 : h, m || 0, 0, 0); return d.toISOString(); }
  function nextDow(dow, h, m, weeksAhead) { var d = new Date(); var diff = (dow - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + diff + 7 * (weeksAhead || 0)); d.setHours(h || 12, m || 0, 0, 0); return d.toISOString(); }
  function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3); }

  /* ------------------------------------------------------------------ */
  /* Content both concepts share at first load                           */
  /* ------------------------------------------------------------------ */
  function baseSeed() {
    return {
      site: {
        announce: { on: true, text: 'Fresh wood served daily. Buy, sell and trade at the shop.' },
        hero: {
          headline: 'Good finds. Better stories.',
          sub: 'The Wood is Birmingham’s vintage and streetwear shop. Real vintage, clean kicks, lids and pieces made in house.',
          img: 'l-interior-wide',
          cta1: 'Visit the shop',
          cta2: 'Explore the collection'
        },
        about: {
          title: 'Vintage for the people.',
          body: [
            'The Wood started the way a lot of good things in Birmingham start: at pop-ups, out of bins and on Instagram. In 2021 it got a front door on 1st Avenue North in Woodlawn and turned into a place people hang around in.',
            'The racks are true vintage: tees, jackets, sweatshirts, snapbacks and sneakers picked one piece at a time. Next to them are the things made in house, like hand-dyed hoodies, embroidered lids and jackets cut from whatever fabric had a second life in it.',
            'It has always been more than a store. Knock on Wood sets, cyphers, night markets, skate days and the hide and seek drops around the city all come out of the same idea. Pull up, dig, stay a while.'
          ],
          quote: 'At The Wood is an atmosphere that goes beyond clothing. We are building relationships that will last a lifetime, like the threads on our backs.',
          img: 'l-banner',
          img2: 'l-window-logo'
        }
      },
      business: {
        name: 'The Wood',
        tagline: 'Vintage for the people. Buy, sell and trade.',
        address1: 'Street address goes here',
        city: 'Birmingham', state: 'AL', zip: '',
        mapQuery: 'Birmingham, AL',
        phone: '', email: '',
        sampleInfo: true,
        hours: [
          { d: 'Monday', closed: true, open: '11:00', close: '19:00' },
          { d: 'Tuesday', closed: false, open: '11:00', close: '19:00' },
          { d: 'Wednesday', closed: false, open: '11:00', close: '19:00' },
          { d: 'Thursday', closed: false, open: '11:00', close: '19:00' },
          { d: 'Friday', closed: false, open: '11:00', close: '19:00' },
          { d: 'Saturday', closed: false, open: '11:00', close: '19:00' },
          { d: 'Sunday', closed: true, open: '11:00', close: '19:00' }
        ],
        holiday: [
          { id: 'h1', date: '2026-12-24', label: 'Christmas Eve', hours: '11 to 3' },
          { id: 'h2', date: '2026-12-25', label: 'Christmas Day', hours: 'Closed' },
          { id: 'h3', date: '2027-01-01', label: 'New Year’s Day', hours: 'Closed' }
        ],
        social: { instagram: 'https://www.instagram.com/thewood_al/', youtube: '', tiktok: '', facebook: '' },
        inquiryEmail: ''
      },
      categories: [
        { id: 'vintage', name: 'Vintage clothing', img: 'l-racks-window', blurb: 'Starter jackets, crewnecks, denim and workwear. Picked one piece at a time.' },
        { id: 'tees', name: 'Graphic tees', img: 'p-beavis-tee', blurb: 'Cartoon, band, racing and Birmingham tees with the wear to prove it.' },
        { id: 'hats', name: 'Hats', img: 'l-hats-lot', blurb: 'Deadstock snapbacks, reshaped classics and The Wood lids stitched in house.' },
        { id: 'sneakers', name: 'Sneakers', img: 'p-j7', blurb: 'Clean pairs, restored pairs and the cleaner we mix ourselves.' },
        { id: 'streetwear', name: 'Streetwear', img: 'p-wood-hoodie', blurb: 'Hand-dyed hoodies, tees and one-off pieces made at the shop.' },
        { id: 'skate', name: 'Skate', img: 'l-mini-ramp', blurb: 'Decks on the wall and a ramp on the floor when there’s room for one.' }
      ],
      featured: [
        { id: 'f1', name: 'Alabama hooded pullover', desc: 'Half-zip hooded puffer in crimson and white with the script across the pouch.', size: 'XL', price: 95, status: 'available', img: 'p-bama-pullover' },
        { id: 'f2', name: 'Beavis and Butt-Head tee', desc: 'Navy MTV tee, big front print, soft from years of washing.', size: 'L', price: 60, status: 'available', img: 'p-beavis-tee' },
        { id: 'f3', name: 'Letterman jacket', desc: 'Burnt orange wool body, cream leather sleeves, chenille H on the chest.', size: 'M', price: 110, status: 'available', img: 'p-varsity-h' },
        { id: 'f4', name: 'The Wood corduroy snapback', desc: 'Navy corduroy, embroidered at the shop. Two colorways.', size: 'One size', price: 35, status: 'available', img: 'p-wood-cord-cap' },
        { id: 'f5', name: 'Jordan 7, black and tan', desc: 'Cleaned and iced in house. Ask about the box.', size: '10.5', price: null, status: 'available', img: 'p-j7' },
        { id: 'f6', name: 'Grateful Dead tie-dye tee', desc: 'Purple and teal dye with the ship graphic front and center.', size: 'XL', price: 85, status: 'sold', img: 'p-dead-tee' },
        { id: 'f7', name: 'Hand-dyed camo hoodie', desc: 'Dyed by hand, so no two come out the same.', size: 'L', price: 70, status: 'available', img: 'p-wood-hoodie' },
        { id: 'f8', name: 'Hot pink satin jacket', desc: 'Snap-front satin bomber with chain-stitch script on the back.', size: 'L', price: 75, status: 'available', img: 'p-pink-satin' }
      ],
      gallery: [
        { id: 'g1', img: 'l-banner', caption: 'The banner over the workbench', cat: 'Store' },
        { id: 'g2', img: 'l-shelves-turf', caption: 'Shelves and turf', cat: 'Store' },
        { id: 'g3', img: 'p-bama-pullover', caption: 'Alabama pullover on the turf', cat: 'Merchandise' },
        { id: 'g4', img: 'l-mural-paint', caption: 'The wall going up', cat: 'Community' },
        { id: 'g5', img: 'l-hats-lot', caption: 'Deadstock snapbacks', cat: 'New arrivals' },
        { id: 'g6', img: 'l-interior-wide-2', caption: 'The Woodlawn shop', cat: 'Store' },
        { id: 'g7', img: 'p-j1-navy', caption: 'Navy and white highs', cat: 'Merchandise' },
        { id: 'g8', img: 'l-crowd', caption: 'A full room on a show night', cat: 'Events' },
        { id: 'g9', img: 'l-embroidery', caption: 'Camo lids on the embroidery machine', cat: 'Lifestyle' },
        { id: 'g10', img: 'l-mini-ramp', caption: 'Ramp session inside the shop', cat: 'Lifestyle' },
        { id: 'g11', img: 'p-wood-chore', caption: 'Hide and seek jacket with The Wood patch', cat: 'New arrivals' },
        { id: 'g12', img: 'l-crates-vinyl', caption: 'Crates to dig through', cat: 'Store' },
        { id: 'g13', img: 'l-window-logo', caption: 'The front window', cat: 'Store' },
        { id: 'g14', img: 'l-bama-lot', caption: 'A full run of Bama gear', cat: 'Merchandise' },
        { id: 'g15', img: 'l-sewing', caption: 'Made in house', cat: 'Lifestyle' },
        { id: 'g16', img: 'l-rack-outside', caption: 'Rack on the sidewalk in Woodlawn', cat: 'Community' }
      ],
      events: [
        { id: 'e1', type: 'event', title: 'Knock on Wood', date: nextDow(6, 10, 0), time: '10am to noon', place: 'Woodlawn Marketplace', body: 'Our artist showcase. A local producer or artist plays a set while you dig through the racks.', img: '', published: true, sample: true },
        { id: 'e2', type: 'announcement', title: 'New pieces hit the floor Friday', date: nextDow(5, 11, 0), time: '', place: '', body: 'Jackets, snapbacks and a fresh stack of tees going out when the doors open.', img: 'p-bama-colorblock', published: true, sample: true },
        { id: 'e3', type: 'announcement', title: 'Shoe cleaning starts at $25 a pair', date: inDays(-3), time: '', place: '', body: 'Price depends on the condition. Bring them by or send a message and we’ll get them right.', img: 'l-cleaner-polaroid', published: true, sample: false },
        { id: 'e4', type: 'event', title: 'Hide and seek', date: nextDow(4, 9, 0, 1), time: 'Watch the story', place: 'Somewhere in Birmingham', body: 'We hide a piece in the city and post the spot. Find it and it’s yours.', img: 'p-wood-chore', published: true, sample: true },
        { id: 'e5', type: 'event', title: 'Holiday pop-up market', date: inDays(9, 12, 0), time: 'Noon to 6', place: 'Location announced on Instagram', body: 'Custom pieces, lids and a table of vintage for the stockings.', img: '', published: true, sample: true },
        { id: 'e6', type: 'announcement', title: 'Holiday hours', date: inDays(-1), time: '', place: '', body: 'Closing at 3 on Christmas Eve. Closed Christmas Day and New Year’s Day.', img: '', published: false, sample: true }
      ],
      socialGallery: [
        { id: 's1', img: 'l-leaf-logo', caption: 'New designs' },
        { id: 's2', img: 'p-wood-embroidered', caption: 'Camo lid and the woodpecker' },
        { id: 's3', img: 'l-steel-city-hat', caption: 'The Steel City' },
        { id: 's4', img: 'p-cleaner-j5', caption: 'The Wood cleaner at work' },
        { id: 's5', img: 'l-bucket-hat-make', caption: 'Bucket hat in the books' },
        { id: 's6', img: 'p-cartoon-chore', caption: 'Cut and sewn in house' }
      ],
      inquiries: [
        { id: 'q1', at: inDays(-0, 9, 12), name: 'Marcus Tate', email: 'marcus.t@example.com', phone: '(205) 555-0143', type: 'Merchandise availability', item: 'Letterman jacket', message: 'Is the orange letterman still there? I can come by Saturday.', status: 'new' },
        { id: 'q2', at: inDays(-1, 16, 40), name: 'Renee Okafor', email: 'renee.o@example.com', phone: '', type: 'Selling or trading vintage clothing', item: '', message: 'I have two bins of 90s tees and a couple Starter jackets. Do you buy lots or piece by piece?', status: 'new' },
        { id: 'q3', at: inDays(-2, 11, 5), name: 'Devin Brooks', email: 'devin.b@example.com', phone: '(205) 555-0177', type: 'Event inquiry', item: '', message: 'Looking for a spot to host a listening party in January. Is the shop available on a Friday night?', status: 'contacted' },
        { id: 'q4', at: inDays(-4, 13, 22), name: 'Tasha Lin', email: 'tasha.l@example.com', phone: '', type: 'Collaboration opportunity', item: '', message: 'I run a small print shop and would love to talk about a shirt together.', status: 'contacted' },
        { id: 'q5', at: inDays(-6, 10, 2), name: 'Jordan Hale', email: 'jordan.h@example.com', phone: '(205) 555-0110', type: 'General question', item: '', message: 'Do you clean suede? I have a pair of dunks that need help.', status: 'resolved' }
      ]
    };
  }

  /* ------------------------------------------------------------------ */
  /* Commerce catalogue (sample listings built on the shop's own photos) */
  /* ------------------------------------------------------------------ */
  /* pieces that also have a close-up photo (p-<id>-2) */
  var DETAIL = ["bama-pullover","bama-colorblock","michigan-puffer","varsity-h","pink-satin","yellow-coach","usa-pullover","sugar-bowl-crew","bib-overalls","script-denim","baggy-shorts","beavis-tee","dead-tee","taz-tee","earnhardt-tee","magic-city-tee","cheese-tee","tweety-tee","ozzfest-tee","greatest-tee","sunday-drive-tee","letgo-tee","wood-longsleeve","wood-vintage-tee","cartoon-chore","barons-tee","wood-cord-cap","beavis-cap","olympiad-cap","j1-navy","j1-red","j1-black","j5-white","nb550","dunk-orange","j6-grey","dunk-patent","j5-black","dunk-red","lunchbox"];
  function P(id, title, price, cats, type, size, cond, era, desc, o) {
    o = o || {};
    var p = { id: id, title: title, price: price, cats: cats, type: type, size: size, cond: cond, era: era, desc: desc,
      imgs: o.imgs || (DETAIL.indexOf(id) >= 0 ? ['p-' + id, 'p-' + id + '-2'] : ['p-' + id]), qty: o.qty == null ? 1 : o.qty, meas: o.meas || null, featured: !!o.featured,
      createdAt: inDays(-(o.age == null ? 40 : o.age)), dropId: o.drop || '', compareAt: o.was || null,
      variants: o.variants || null, restock: !!o.variants, pickup: true };
    return p;
  }
  var TOP = function (pit, len) { return { 'Pit to pit': pit + ' in', 'Length': len + ' in' }; };
  function products() {
    return [
      P('bama-pullover', 'Alabama hooded pullover puffer', 95, ['vintage'], 'Jacket', 'XL', 'Good', '1990s', 'Half-zip hooded puffer in crimson and white with ALABAMA across the pouch. Light wear at the cuffs.', { meas: TOP(26, 29), featured: true, age: 3, drop: 'd1' }),
      P('bama-colorblock', 'Alabama colorblock puffer', 110, ['vintage'], 'Jacket', 'L', 'Excellent', '1990s', 'Crimson, black and white colorblock puffer with the embroidered A. Clean lining.', { meas: TOP(25, 28), age: 3, drop: 'd1', featured: true }),
      P('sugar-bowl-crew', 'Sugar Bowl crewneck', 65, ['vintage'], 'Sweatshirt', 'L', 'Good', '1990s', 'Red crewneck with a big bowl-game graphic. Soft fleece, even fade.', { meas: TOP(23, 26), age: 3, drop: 'd1' }),
      P('magic-city-tee', 'Magic City Classic tee', 40, ['vintage'], 'Tee', 'L', 'Excellent', '2000s', 'Black tee from Birmingham’s own classic. Battle of the bands on the front.', { meas: TOP(22, 29), age: 3, drop: 'd1' }),
      P('michigan-puffer', 'Michigan pullover puffer', 100, ['vintage'], 'Jacket', 'XL', 'Good', '1990s', 'Navy and maize pullover with striped sleeves.', { meas: TOP(27, 29), age: 30 }),
      P('varsity-h', 'Letterman jacket, chenille H', 110, ['vintage'], 'Jacket', 'M', 'Good', '1980s', 'Burnt orange wool body, cream leather sleeves, striped rib and a chenille H on the chest.', { meas: TOP(22, 25), featured: true, age: 12 }),
      P('pink-satin', 'Hot pink satin jacket', 75, ['vintage'], 'Jacket', 'L', 'Excellent', '1980s', 'Snap-front satin bomber in hot pink with chain-stitch script on the back.', { meas: TOP(24, 26), age: 8 }),
      P('yellow-coach', 'Yellow coach jacket', 45, ['vintage'], 'Jacket', 'L', 'Good', '1990s', 'Bright yellow nylon coach jacket, snap front, small chest print.', { meas: TOP(24, 28), age: 50 }),
      P('usa-pullover', 'USA colorblock pullover', 90, ['vintage'], 'Jacket', 'L', 'Good', '1990s', 'Yellow, white and blue pullover with the rings across the front.', { meas: TOP(25, 28), age: 18 }),
      P('motorcraft', 'Racing jacket, checkerboard', 85, ['vintage'], 'Jacket', 'XL', 'Good', '1990s', 'Navy racing jacket with teal and yellow panels and a checkerboard lining.', { meas: TOP(26, 28), age: 60, qty: 0 }),
      P('bib-overalls', 'Canvas work bibs', 60, ['vintage'], 'Workwear', '34 x 32', 'Worn in', '1990s', 'Duck canvas bib overalls. Four pairs on the floor in tan, indigo and brown.', { qty: 4, age: 22 }),
      P('script-denim', 'Embroidered script denim', 70, ['vintage'], 'Denim', '36 x 34', 'Worn in', '2000s', 'Light wash denim with gold script embroidery across the seat.', { age: 70 }),
      P('baggy-shorts', 'Baggy denim shorts', 45, ['vintage'], 'Denim', '36', 'Good', '2000s', 'Dark wash wide-leg shorts with cargo pockets.', { age: 35 }),
      P('purple-windbreaker', 'Purple pullover windbreaker', 50, ['vintage'], 'Jacket', 'L', 'Good', '1990s', 'Purple nylon pullover with teal trim and a front pouch.', { meas: TOP(25, 27), age: 44 }),
      P('beavis-tee', 'Beavis and Butt-Head tee', 60, ['vintage'], 'Tee', 'L', 'Good', '1990s', 'Navy MTV tee with a huge front print. Some cracking, the good kind.', { meas: TOP(22, 28), featured: true, age: 5 }),
      P('dead-tee', 'Grateful Dead tie-dye tee', 85, ['vintage'], 'Tee', 'XL', 'Good', '1990s', 'Purple and teal dye with the ship graphic.', { meas: TOP(24, 30), age: 26, qty: 0 }),
      P('taz-tee', 'Taz all-over print tee', 65, ['vintage'], 'Tee', 'XL', 'Good', '1990s', 'Black tee with a blue all-over print.', { meas: TOP(24, 29), age: 15, drop: 'd4', qty: 0 }),
      P('earnhardt-tee', 'Racing all-over print tee', 70, ['vintage'], 'Tee', 'L', 'Good', '2000s', 'Front to back race car print. Loud in the right way.', { meas: TOP(22, 28), age: 20 }),
      P('cheese-tee', 'Cartoon rap tee', 45, ['vintage'], 'Tee', 'XL', 'Good', '1990s', 'White tee with a full cartoon front print.', { meas: TOP(24, 30), age: 9 }),
      P('tweety-tee', 'Tweety tee', 40, ['vintage'], 'Tee', 'L', 'Worn in', '1990s', 'Heather grey with a big Tweety print.', { meas: TOP(22, 27), age: 15, drop: 'd4', qty: 0 }),
      P('ozzfest-tee', 'Ozzfest tour tee', 80, ['vintage'], 'Tee', 'XL', 'Good', '2000s', 'Black tour tee with flames across the chest.', { meas: TOP(24, 30), age: 33 }),
      P('greatest-tee', 'The Greatest acid-wash tee', 90, ['vintage'], 'Tee', 'L', 'Excellent', '1990s', 'Charcoal acid wash with a boxing tribute print.', { meas: TOP(22, 28), age: 6 }),
      P('sunday-drive-tee', 'Speedway tee, 2008', 40, ['vintage'], 'Tee', 'L', 'Good', '2000s', 'White race-day tee dated November 2, 2008.', { meas: TOP(22, 28), age: 48 }),
      P('letgo-tee', 'Let Go, Let God tee', 35, ['vintage'], 'Tee', 'L', 'Good', '1990s', 'Cream tee with oversized brush lettering.', { meas: TOP(22, 28), age: 52 }),
      P('cameras', 'Point-and-shoot film cameras', 40, ['vintage'], 'Collectible', 'One size', 'Good', '1990s', 'Tested 35mm point-and-shoots. Price is per camera.', { qty: 3, age: 14 }),
      P('lunchbox', 'Return of the Jedi lunchbox', 55, ['vintage'], 'Collectible', 'One size', 'Good', '1980s', 'Red plastic lunchbox with the original front art.', { age: 28 }),

      P('wood-hoodie', 'The Wood hand-dyed hoodie', 70, ['streetwear'], 'Hoodie', '', 'New', 'Made in house', 'Dyed by hand at the shop, so no two come out the same. Embroidered logo on the chest.', { variants: [{ size: 'S', qty: 2 }, { size: 'M', qty: 3 }, { size: 'L', qty: 1 }, { size: 'XL', qty: 0 }], featured: true, age: 2, drop: 'd3' }),
      P('wood-longsleeve', 'The Wood long sleeve', 40, ['streetwear'], 'Tee', '', 'New', 'Made in house', 'Black long sleeve with the small chest hit.', { variants: [{ size: 'M', qty: 4 }, { size: 'L', qty: 5 }, { size: 'XL', qty: 2 }], age: 25 }),
      P('wood-vintage-tee', 'The Wood Vintage logo tee', 30, ['streetwear'], 'Tee', '', 'New', 'Made in house', 'White tee with the yellow and red badge.', { variants: [{ size: 'S', qty: 3 }, { size: 'M', qty: 6 }, { size: 'L', qty: 2 }, { size: 'XL', qty: 1 }], age: 60 }),
      P('wood-embroidered', 'Woodpecker embroidered crew', 55, ['streetwear'], 'Sweatshirt', '', 'New', 'Made in house', 'Navy crew with the woodpecker stitched on the chest.', { variants: [{ size: 'M', qty: 2 }, { size: 'L', qty: 2 }, { size: 'XL', qty: 1 }], age: 10 }),
      P('barons-tee', 'Birmingham photo tee', 35, ['streetwear'], 'Tee', '', 'New', 'Made in house', 'White tee printed in Woodlawn with a black and white baseball portrait.', { variants: [{ size: 'M', qty: 1 }, { size: 'L', qty: 2 }, { size: 'XL', qty: 0 }], age: 80 }),
      P('wood-chore', 'The Wood chore jacket, wool lined', 120, ['streetwear'], 'Jacket', 'L', 'One of one', 'Made in house', 'Denim chore jacket with a corduroy collar, wool lining and The Wood patch on the chest.', { qty: 0, age: 30, drop: 'd5' }),
      P('cartoon-chore', 'Cartoon print chore jacket', 140, ['streetwear'], 'Jacket', 'L', 'One of one', 'Made in house', 'Cut and sewn at the shop from a vintage cartoon print. There is one.', { featured: true, age: 4 }),

      P('wood-cord-cap', 'The Wood corduroy snapback', 35, ['hats'], 'Snapback', '', 'New', 'Made in house', 'Navy corduroy, embroidered at the shop.', { variants: [{ size: 'Orange ball', qty: 4 }, { size: 'Green ball', qty: 2 }], featured: true, age: 7 }),
      P('stl-cap', 'St. Louis wool cap', 45, ['hats'], 'Snapback', 'One size', 'Good', '1990s', 'Red wool with white embroidered letters.', { age: 11 }),
      P('beavis-cap', 'Beavis and Butt-Head snapback', 55, ['hats'], 'Snapback', 'One size', 'Excellent', '1990s', 'Red crown, black brim, embroidered front.', { age: 15, drop: 'd4', qty: 0 }),
      P('olympiad-cap', 'Atlanta 1996 flags snapback', 60, ['hats'], 'Snapback', 'One size', 'Deadstock', '1990s', 'White crown, royal brim, flags stitched across the front.', { age: 5 }),
      P('indiana-cap', 'Indiana snapback', 40, ['hats'], 'Snapback', 'One size', 'Good', '1990s', 'Red twill with white embroidery.', { age: 38 }),

      P('j7', 'Jordan 7, black and tan', 180, ['sneakers'], 'Sneakers', '10.5', 'Excellent', '', 'Cleaned and iced in house.', { featured: true, age: 1, drop: 'd2' }),
      P('j1-navy', 'Jordan 1 High, navy and blue', 210, ['sneakers'], 'Sneakers', '11', 'Excellent', '', 'Light creasing, clean soles, box included.', { age: 1, drop: 'd2' }),
      P('j5-white', 'Jordan 5, white', 150, ['sneakers'], 'Sneakers', '10', 'Good', '', 'Deep cleaned. Soles iced.', { age: 1, drop: 'd2' }),
      P('dunk-orange', 'Dunk High, orange and green suede', 160, ['sneakers', 'skate'], 'Sneakers', '9.5', 'Excellent', '', 'Hairy suede, box included.', { age: 1, drop: 'd2' }),
      P('j1-red', 'Jordan 1 Mid, red and white', 120, ['sneakers'], 'Sneakers', '9', 'Good', '', 'Wearable pair with life left.', { age: 19 }),
      P('j1-black', 'Jordan 1 High, black leather', 140, ['sneakers'], 'Sneakers', '10.5', 'Excellent', '', 'All black leather with a white midsole.', { age: 27 }),
      P('nb550', 'New Balance 550, black and white', 85, ['sneakers'], 'Sneakers', '10', 'Good', '', 'Daily pair. Cleaned up nice.', { age: 31 }),
      P('j6-grey', 'Jordan 6, grey and pink', 170, ['sneakers'], 'Sneakers', '11', 'Good', '', 'Grey suede with pink hits. Cleaned.', { age: 42, qty: 0 }),
      P('dunk-patent', 'Dunk High, patent blue and red', 150, ['sneakers', 'skate'], 'Sneakers', '10', 'Good', '', 'Patent leather with a volt swoosh.', { age: 46 }),
      P('j5-black', 'Jordan 5, black and red', 165, ['sneakers'], 'Sneakers', '10.5', 'Good', '', 'Black nubuck, red midsole.', { age: 13 }),
      P('dunk-red', 'SB Dunk Low, red', 190, ['sneakers', 'skate'], 'Sneakers', '9', 'Deadstock', '', 'Unworn with the box.', { age: 16 }),
      P('cleaner', 'The Wood all purpose cleaner', 15, ['sneakers'], 'Care', 'Bottle', 'New', 'Made in house', 'Biodegradable and made from organic oils. Works on suede, leather, canvas and rubber.', { imgs: ['p-cleaner', 'p-cleaner-j5', 'l-cleaner-label'], variants: [{ size: 'One bottle', qty: 12 }], age: 90 }),

      P('decks', 'Shop deck, 8.25', 65, ['skate'], 'Deck', '', 'New', '', 'Seven-ply maple with the smiley graphic. Four colorways on the wall.', { imgs: ['p-decks', 'l-mini-ramp'], variants: [{ size: 'Red', qty: 2 }, { size: 'Yellow', qty: 1 }, { size: 'Navy', qty: 2 }, { size: 'White', qty: 0 }], age: 17 })
    ];
  }

  function commerceExtras() {
    return {
      products: products(),
      drops: [
        { id: 'd1', title: 'Steel City starter pack', blurb: 'A full run of Alabama and Birmingham pieces, pulled from one collection.', date: inDays(-3, 11, 0), status: 'live', img: 'l-bama-lot', productIds: ['bama-pullover', 'bama-colorblock', 'sugar-bowl-crew', 'magic-city-tee'] },
        { id: 'd2', title: 'Sole session', blurb: 'Four pairs, cleaned and iced in house. One of each.', date: nextDow(5, 11, 0), status: 'upcoming', img: 'p-j1-navy', productIds: ['j7', 'j1-navy', 'j5-white', 'dunk-orange'] },
        { id: 'd3', title: 'Hand-dyed hoodies', blurb: 'The next dye lot. Every one comes out different.', date: inDays(16, 11, 0), status: 'upcoming', img: 'p-wood-hoodie', productIds: ['wood-hoodie'] },
        { id: 'd4', title: 'Cartoon Saturday', blurb: 'Saturday morning on a rack. Gone in a day.', date: inDays(-15, 11, 0), status: 'archive', img: 'p-taz-tee', productIds: ['taz-tee', 'tweety-tee', 'beavis-cap'] },
        { id: 'd5', title: 'Hide and seek jacket', blurb: 'One wool-lined chore jacket, hidden somewhere in Birmingham.', date: inDays(-30, 9, 0), status: 'archive', img: 'p-wood-chore', productIds: ['wood-chore'] }
      ],
      orders: [
        { id: 'o1', number: 1048, at: inDays(0, 8, 41), customer: { name: 'Alana Pierce', email: 'alana.p@example.com', phone: '(205) 555-0126' }, items: [{ pid: 'greatest-tee', title: 'The Greatest acid-wash tee', price: 90, qty: 1, size: 'L' }], method: 'ship', shipTo: '2210 Sample St, Atlanta, GA 30312', shipping: 8, status: 'unfulfilled', tracking: '' },
        { id: 'o2', number: 1047, at: inDays(-1, 19, 3), customer: { name: 'Chris Mbeki', email: 'chris.m@example.com', phone: '' }, items: [{ pid: 'wood-cord-cap', title: 'The Wood corduroy snapback', price: 35, qty: 1, size: 'Orange ball' }, { pid: 'cleaner', title: 'The Wood all purpose cleaner', price: 15, qty: 2, size: 'One bottle' }], method: 'pickup', shipTo: '', shipping: 0, status: 'ready', tracking: '' },
        { id: 'o3', number: 1046, at: inDays(-1, 13, 27), customer: { name: 'Priya Raman', email: 'priya.r@example.com', phone: '(205) 555-0189' }, items: [{ pid: 'bama-colorblock', title: 'Alabama colorblock puffer', price: 110, qty: 1, size: 'L' }], method: 'ship', shipTo: '48 Example Ave, Tuscaloosa, AL 35401', shipping: 12, status: 'packed', tracking: '' },
        { id: 'o4', number: 1045, at: inDays(-2, 10, 55), customer: { name: 'Jordan Hale', email: 'jordan.h@example.com', phone: '(205) 555-0110' }, items: [{ pid: 'dead-tee', title: 'Grateful Dead tie-dye tee', price: 85, qty: 1, size: 'XL' }], method: 'ship', shipTo: '901 Demo Rd, Nashville, TN 37206', shipping: 8, status: 'shipped', tracking: '9400 1000 0000 0000 0000 00' },
        { id: 'o5', number: 1044, at: inDays(-3, 15, 18), customer: { name: 'Simone Ortega', email: 'simone.o@example.com', phone: '' }, items: [{ pid: 'wood-hoodie', title: 'The Wood hand-dyed hoodie', price: 70, qty: 1, size: 'M' }], method: 'pickup', shipTo: '', shipping: 0, status: 'picked up', tracking: '' },
        { id: 'o6', number: 1043, at: inDays(-4, 12, 9), customer: { name: 'Terrence Wu', email: 'terrence.w@example.com', phone: '(205) 555-0152' }, items: [{ pid: 'j6-grey', title: 'Jordan 6, grey and pink', price: 170, qty: 1, size: '11' }], method: 'ship', shipTo: '77 Placeholder Ln, Huntsville, AL 35801', shipping: 14, status: 'delivered', tracking: '9400 1000 0000 0000 0000 01' },
        { id: 'o7', number: 1042, at: inDays(-6, 17, 44), customer: { name: 'Bri Nakamura', email: 'bri.n@example.com', phone: '' }, items: [{ pid: 'motorcraft', title: 'Racing jacket, checkerboard', price: 85, qty: 1, size: 'XL' }, { pid: 'wood-vintage-tee', title: 'The Wood Vintage logo tee', price: 30, qty: 1, size: 'L' }], method: 'ship', shipTo: '15 Test Ct, New Orleans, LA 70117', shipping: 12, status: 'delivered', tracking: '9400 1000 0000 0000 0000 02' }
      ],
      promos: {
        banner: { on: true, text: 'Local pickup is free. Shipping is a flat $8 on tees and hats.' },
        codes: [
          { id: 'c1', code: 'WOODLAWN10', type: 'percent', value: 10, active: true, note: '10% off for the neighborhood' },
          { id: 'c2', code: 'FIRSTDIG', type: 'amount', value: 5, active: true, note: '$5 off a first order' },
          { id: 'c3', code: 'BLOCKPARTY', type: 'percent', value: 20, active: false, note: 'Event weekend only' }
        ],
        featuredCollection: 'hats'
      },
      subscribers: [],
      notify: [],
      shopify: { connected: false, domain: '' }
    };
  }

  function seed(concept) {
    var s = baseSeed();
    if (concept === 'commerce') {
      var x = commerceExtras();
      Object.keys(x).forEach(function (k) { s[k] = x[k]; });
      s.site.hero = { headline: 'Fresh wood served daily.', sub: 'True vintage, clean pairs and pieces made in house. Shipped from Birmingham or held at the shop for pickup.', img: 'l-banner', cta1: 'Shop new arrivals', cta2: 'See the drops' };
      s.site.announce.text = 'New pieces every week. Free local pickup in Birmingham.';
    }
    s._v = 2; s._seeded = new Date().toISOString();
    return s;
  }

  /* ------------------------------------------------------------------ */
  var cache = {};
  function get(concept) {
    if (cache[concept]) return cache[concept];
    var raw = null;
    try { raw = localStorage.getItem(KEYS[concept]); } catch (e) {}
    var st = null;
    if (raw) { try { st = JSON.parse(raw); } catch (e) { st = null; } }
    if (!st || st._v !== 2) { st = seed(concept); write(concept, st); }
    cache[concept] = st;
    return st;
  }
  function write(concept, st) {
    try { localStorage.setItem(KEYS[concept], JSON.stringify(st)); return true; }
    catch (e) { toast('This browser is out of demo storage. Remove a few uploaded photos and try again.'); return false; }
  }
  function set(concept, fn) {
    var st = get(concept), before = JSON.stringify(st);
    fn(st);
    var ok = write(concept, st);
    if (!ok) cache[concept] = JSON.parse(before);      /* storage full: do not keep a change that was not saved */
    emit(concept);
    return ok;
  }
  function reset(concept) { cache[concept] = seed(concept); write(concept, cache[concept]); emit(concept); }
  var subs = [];
  function emit(concept) { subs.forEach(function (s) { if (s.c === concept) { try { s.cb(get(concept)); } catch (e) { console.error(e); } } }); }
  function on(concept, cb) { subs.push({ c: concept, cb: cb }); }
  window.addEventListener('storage', function (e) {
    Object.keys(KEYS).forEach(function (c) { if (e.key === KEYS[c]) { cache[c] = null; emit(c); } });
    if (e.key === SHOPPER) { shopCache = null; shopSubs.forEach(function (cb) { cb(shopper.get()); }); }
  });

  /* shopper state for the Commerce storefront (cart, wishlist, recently viewed, demo account) */
  var shopCache = null, shopSubs = [];
  var shopper = {
    get: function () {
      if (shopCache) return shopCache;
      var s = null; try { s = JSON.parse(localStorage.getItem(SHOPPER) || 'null'); } catch (e) {}
      shopCache = s || { cart: [], wishlist: [], recent: [], account: null, orders: [], code: '' };
      return shopCache;
    },
    set: function (fn) { var s = shopper.get(); fn(s); try { localStorage.setItem(SHOPPER, JSON.stringify(s)); } catch (e) {} shopSubs.forEach(function (cb) { cb(s); }); },
    on: function (cb) { shopSubs.push(cb); },
    reset: function () { shopCache = null; try { localStorage.removeItem(SHOPPER); } catch (e) {} shopSubs.forEach(function (cb) { cb(shopper.get()); }); }
  };

  /* ------------------------------------------------------------------ */
  function src(ref, small) {
    if (!ref) return '';
    if (/^(data:|https?:|blob:|\/)/.test(ref)) return ref;
    return BASE + 'img/' + ref + (small ? '-s' : '') + '.webp';
  }
  function money(n) { if (n == null || n === '') return ''; n = Number(n); return '$' + (n % 1 ? n.toFixed(2) : String(n)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtDate(iso, o) { try { if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) iso += 'T12:00:00'; return new Date(iso).toLocaleDateString('en-US', o || { month: 'short', day: 'numeric' }); } catch (e) { return ''; } }
  function fmtTime(t) { if (!t) return ''; var p = t.split(':'), h = +p[0], m = p[1]; var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m === '00' ? '' : ':' + m) + ap; }
  function hoursLine(h) { return h.closed ? 'Closed' : fmtTime(h.open) + ' to ' + fmtTime(h.close); }
  function openNow(biz) {
    var now = new Date(), names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var h = (biz.hours || []).filter(function (x) { return x.d === names[now.getDay()]; })[0];
    if (!h || h.closed) return false;
    var cur = now.getHours() * 60 + now.getMinutes(), a = h.open.split(':'), b = h.close.split(':');
    return cur >= (+a[0] * 60 + +a[1]) && cur < (+b[0] * 60 + +b[1]);
  }
  function addressLine(b) { return [b.address1, [b.city, b.state].filter(Boolean).join(', ') + (b.zip ? ' ' + b.zip : '')].filter(Boolean).join(', '); }
  function mapEmbed(b) { var q = b.sampleInfo ? b.mapQuery : (addressLine(b) || b.mapQuery); return 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed'; }
  function mapLink(b) { var q = b.sampleInfo ? b.mapQuery : (addressLine(b) || b.mapQuery); return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q); }

  function toast(msg, ok) {
    var host = document.querySelector('.toasts');
    if (!host) { host = document.createElement('div'); host.className = 'toasts'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    while (host.children.length >= 2) host.removeChild(host.firstChild);
    var t = document.createElement('div'); t.className = 'toast' + (ok ? ' ok' : ''); t.textContent = msg; host.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, 3200);
  }

  /* Read an uploaded photo, shrink it, and hand back a data URL the demo can keep in this browser. */
  function readImage(file, max) {
    max = max || 1100;
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) { reject(new Error('Choose a photo (JPG, PNG or WebP).')); return; }
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error('That file could not be read.')); };
      fr.onload = function () {
        var im = new Image();
        im.onerror = function () { reject(new Error('That file is not a photo this browser can open.')); };
        im.onload = function () {
          var k = Math.min(1, max / Math.max(im.width, im.height));
          var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.8));
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* product helpers (Commerce) */
  function stock(p) { return p.variants ? p.variants.reduce(function (a, v) { return a + (+v.qty || 0); }, 0) : (+p.qty || 0); }
  function isNew(p) { return (Date.now() - new Date(p.createdAt).getTime()) < 14 * 864e5; }
  function dropOf(st, p) { return p.dropId ? (st.drops || []).filter(function (d) { return d.id === p.dropId; })[0] : null; }
  function dropState(d) { if (!d) return ''; if (d.status === 'archive') return 'archive'; return new Date(d.date).getTime() > Date.now() ? 'upcoming' : 'live'; }
  function buyable(st, p) { var d = dropOf(st, p); return stock(p) > 0 && (!d || dropState(d) !== 'upcoming'); }

  window.Wood = {
    get: get, set: set, reset: reset, on: on, seed: seed, uid: uid, shopper: shopper,
    src: src, money: money, esc: esc, fmtDate: fmtDate, fmtTime: fmtTime, hoursLine: hoursLine, openNow: openNow,
    addressLine: addressLine, mapEmbed: mapEmbed, mapLink: mapLink, toast: toast, readImage: readImage,
    stock: stock, isNew: isNew, dropOf: dropOf, dropState: dropState, buyable: buyable, inDays: inDays, BASE: BASE,
    INQUIRY_TYPES: ['General question', 'Merchandise availability', 'Selling or trading vintage clothing', 'Collaboration opportunity', 'Event inquiry', 'Other'],
    GALLERY_CATS: ['Store', 'Merchandise', 'Lifestyle', 'Events', 'Community', 'New arrivals'],
    CONDITIONS: ['Deadstock', 'New', 'Excellent', 'Good', 'Worn in', 'One of one'],
    COLLECTIONS: [{ id: 'vintage', name: 'Vintage clothing' }, { id: 'streetwear', name: 'Streetwear' }, { id: 'hats', name: 'Hats' }, { id: 'sneakers', name: 'Sneakers' }, { id: 'skate', name: 'Skate' }]
  };
})();
