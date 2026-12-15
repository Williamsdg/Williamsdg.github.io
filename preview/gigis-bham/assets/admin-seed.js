/* GiGi's Bham dashboard — DEMONSTRATION figures only.
   Every number in this file is invented so the dashboard has something to show before
   Shopify access is authorized. Product names, prices and stock come from the real feed
   (data.js), never from here. Dates are stored as day offsets from "today". */
(function () {
  'use strict';
  // small deterministic generator so the demo looks the same on every load
  function series(seed, base, swing, days) {
    var out = [], s = seed;
    for (var i = 0; i < days; i++) {
      s = (s * 9301 + 49297) % 233280;
      var r = s / 233280;
      var dow = (i + 3) % 7;                       // weekend bump
      var lift = (dow === 5 || dow === 6) ? 1.35 : 1;
      var ramp = 1 + (i / days) * 0.45;            // December build-up
      out.push(Math.round((base + r * swing) * lift * ramp));
    }
    return out;
  }
  var gSales = series(7, 540, 520, 30), lSales = series(19, 610, 480, 30);
  var gOrders = gSales.map(function (v, i) { return Math.max(3, Math.round(v / (58 + (i % 5) * 3))); });
  var lOrders = lSales.map(function (v, i) { return Math.max(3, Math.round(v / (64 + (i % 4) * 3))); });

  window.GG_ADMIN_SEED = {
    staffRoles: {
      owner: { label: 'Owner', person: 'Susan', blurb: 'Everything, including staff access and both stores.' },
      manager: { label: 'Manager', person: 'Store manager (sample)', blurb: 'Runs the website, products and promotions. Cannot change staff access.' },
      associate: { label: 'Sales associate', person: 'Sales associate (sample)', blurb: 'Answers customers, builds outfit drafts, updates sizes. Cannot publish or see sales totals.' }
    },
    staff: [
      { name: 'Susan', role: 'owner', stores: ['gigis', 'lili'], last: 0 },
      { name: 'Katherine', role: 'owner', stores: ['gigis', 'lili'], last: 1 },
      { name: 'Store manager (sample)', role: 'manager', stores: ['gigis'], last: 0 },
      { name: 'Store manager (sample)', role: 'manager', stores: ['lili'], last: 2 },
      { name: 'Sales associate (sample)', role: 'associate', stores: ['gigis'], last: 1 },
      { name: 'Sales associate (sample)', role: 'associate', stores: ['gigis', 'lili'], last: 4 }
    ],
    permissions: [
      ['See sales and reports', 1, 1, 0],
      ['Edit the website and save drafts', 1, 1, 1],
      ['Publish or schedule website changes', 1, 1, 0],
      ['Edit products, photos and sizes', 1, 1, 1],
      ['Bulk product updates', 1, 1, 0],
      ['Build outfits and lookbooks', 1, 1, 1],
      ['Publish outfits and lookbooks', 1, 1, 0],
      ['Banners, sales and campaigns', 1, 1, 0],
      ['Answer customer requests', 1, 1, 1],
      ['Manage staff access', 1, 0, 0],
      ['Switch between stores', 1, 1, 1]
    ],
    stores: {
      gigis: {
        name: 'GiGi’s Bham', short: 'GiGi’s', domain: 'gigisbham.com', color: '#D6246E',
        sales: gSales, orders: gOrders, sessions: series(3, 310, 260, 30),
        conversion: 2.4, returning: 38,
        sources: [['Instagram', 41], ['Direct', 24], ['Search', 18], ['Email', 12], ['Facebook', 5]],
        pages: [['Home', 3120], ['New arrivals', 2260], ['Tween', 1940], ['Christmas', 1410], ['Game day', 980], ['Shop the look', 760]],
        devices: [['Phone', 78], ['Computer', 17], ['Tablet', 5]]
      },
      lili: {
        name: 'The Lili Pad', short: 'The Lili Pad', domain: 'lilipadbham.com', color: '#2A7FDB',
        sales: lSales, orders: lOrders, sessions: series(11, 350, 240, 30),
        conversion: 2.1, returning: 44,
        sources: [['Instagram', 36], ['Direct', 27], ['Search', 21], ['Email', 13], ['Facebook', 3]],
        pages: [['Home', 3480], ['New arrivals', 2010], ['Baby', 1630], ['Girls', 1570], ['Boys', 1220], ['Gifts', 640]],
        devices: [['Phone', 74], ['Computer', 21], ['Tablet', 5]]
      }
    },
    // demo orders: line items are filled from real best sellers at runtime
    orders: [
      { id: 'D0998', who: 'Anna C.', ago: 0.1, items: 2, ship: 'Pickup', status: 'Ready for pickup' },
      { id: 'D0997', who: 'Mary B.', ago: 0.3, items: 1, ship: 'UPS', status: 'Paid' },
      { id: 'D0996', who: 'Leigh H.', ago: 0.9, items: 3, ship: 'UPS', status: 'Shipped' },
      { id: 'D0995', who: 'Caroline W.', ago: 1.2, items: 1, ship: 'Pickup', status: 'Picked up' },
      { id: 'D0994', who: 'Jenny T.', ago: 1.8, items: 2, ship: 'UPS', status: 'Shipped' },
      { id: 'D0993', who: 'Beth R.', ago: 2.4, items: 4, ship: 'UPS', status: 'Shipped' }
    ],
    liliOrders: [
      { id: 'L2214', who: 'Katie M.', ago: 0.2, total: 128, ship: 'UPS', status: 'Paid' },
      { id: 'L2213', who: 'Sarah P.', ago: 0.6, total: 72, ship: 'Pickup', status: 'Ready for pickup' },
      { id: 'L2212', who: 'Emily D.', ago: 1.1, total: 196, ship: 'UPS', status: 'Shipped' },
      { id: 'L2211', who: 'Laura G.', ago: 1.9, total: 56, ship: 'UPS', status: 'Shipped' }
    ],
    inbox: {
      inquiries: [
        { name: 'Anna C.', email: 'anna@example.com', topic: 'Order question', message: 'Can I add a gift card to my pickup order from this morning?', ago: 0.2 },
        { name: 'Leigh H.', email: 'leigh@example.com', topic: 'Sizing', message: 'My daughter is between a 12 and a 14 in Tenly. Which would you pick for the fleece pants?', ago: 1.1 },
        { name: 'Beth R.', email: 'beth@example.com', topic: 'Returns', message: 'I need to swap a medium for a large. Can I do that in the store?', ago: 2.6, status: 'replied' }
      ],
      bis: [
        { rank: 2, sizeIndex: 0, email: 'mary@example.com', ago: 0.4 },
        { rank: 4, sizeIndex: 1, email: 'jenny@example.com', ago: 1.5 },
        { rank: 6, sizeIndex: 0, email: 'caroline@example.com', ago: 3.2, status: 'done' }
      ],
      shopping: [
        { name: 'Caroline W.', email: 'caroline@example.com', dept: 'tween', size: '12', occasion: 'special', budget: 'Under $150', notes: 'Christmas Eve church and family photos. She likes green and does not love ruffles.', ago: 0.7 },
        { name: 'Jenny T.', email: 'jenny@example.com', dept: 'junior', size: 'M (4–6)', occasion: 'gameday', budget: 'Under $100', notes: 'Bowl game trip, crimson, needs to layer.', ago: 2.2, status: 'replied' }
      ]
    },
    wishCounts: [64, 51, 47, 39, 33, 28, 24, 19],   // paired with real best sellers at runtime
    campaigns: [
      { id: 'c1', name: 'Christmas pajamas week', start: 0, end: 6, channel: 'Email', status: 'Live', notes: 'Feature the Pajamas collection and the holiday lookbook.' },
      { id: 'c2', name: 'Gift cards for last-minute shoppers', start: 5, end: 10, channel: 'Website banner', status: 'Scheduled', notes: 'Banner plus one Instagram story.' },
      { id: 'c3', name: 'New year, new arrivals', start: 18, end: 28, channel: 'Instagram', status: 'Planned', notes: 'First spring pieces as they land.' },
      { id: 'c4', name: 'Game day restock', start: 32, end: 40, channel: 'Email', status: 'Planned', notes: '' }
    ],
    liliCampaigns: [
      { id: 'lc1', name: 'Christmas outfits for little ones', start: 0, end: 8, channel: 'Email', status: 'Live' },
      { id: 'lc2', name: 'Baby gift guide', start: 6, end: 14, channel: 'Instagram', status: 'Scheduled' }
    ],
    social: [
      { id: 's1', day: 0, platform: 'Instagram', caption: 'Holly jolly on top, plaid twill underneath.', ref: { type: 'outfit', id: 'holly-jolly' }, status: 'Scheduled' },
      { id: 's2', day: 1, platform: 'TikTok', caption: 'Three ways to wear the MERRY sweater.', ref: { type: 'outfit', id: 'merry-and-plaid' }, status: 'Drafted' },
      { id: 's3', day: 3, platform: 'Instagram', caption: 'The pink tweed is back in every size.', ref: { type: 'outfit', id: 'pink-tweed' }, status: 'Idea' },
      { id: 's4', day: 5, platform: 'Facebook', caption: 'Gift cards from $10. We wrap them too.', ref: null, status: 'Idea' }
    ],
    performance: {
      email: [['Sent', '4'], ['Average open rate', '46%'], ['Average click rate', '5.1%'], ['Sales from email', '$3,480']],
      channels: [['Email', 3480], ['Instagram', 2910], ['Website banner', 1260], ['Facebook', 420]],
      signups: series(23, 4, 9, 30)
    },
    templates: [
      { id: 't-bis', name: 'Back in stock', subject: 'It’s back: {{product}} in {{size}}', body: 'Hi {{first_name}},\n\nGood news. {{product}} is back in {{size}}. You asked us to let you know, so here you go:\n{{product_link}}\n\nSizes go quickly, so grab it while it’s here.\n\nGiGi’s\n{{store_phone}}' },
      { id: 't-inq', name: 'Reply to a question', subject: 'Re: your question for GiGi’s', body: 'Hi {{first_name}},\n\nThanks for reaching out.\n\n[Your answer here]\n\nIf it’s easier, call us at {{store_phone}} or stop by {{store_address}}.\n\nGiGi’s' },
      { id: 't-pickup', name: 'Order ready for pickup', subject: 'Your GiGi’s order is ready', body: 'Hi {{first_name}},\n\nYour order {{order_number}} is ready for pickup at {{store_address}}.\n\nStore hours:\n{{store_hours}}\n\nSee you soon,\nGiGi’s' },
      { id: 't-shop', name: 'Outfit ideas reply', subject: 'A few ideas for {{first_name}}', body: 'Hi {{first_name}},\n\nThanks for telling us what you’re looking for. Here are a few pieces we pulled in {{size}}:\n\n[Paste product links here]\n\nWant us to hold anything at the store? Just reply to this email.\n\nGiGi’s\n{{store_phone}}' }
    ],
    lili: {
      site: { announce: 'Demo announcement for The Lili Pad', headline: 'Children’s clothing from The Lili Pad', sub: 'This panel edits The Lili Pad’s own website content. It does not touch GiGi’s.' },
      banner: { on: false, text: '', tone: 'ink' }
    },
    library: ['img/girls-two.webp', 'img/group-steps.webp', 'img/porch.webp', 'img/store.webp', 'img/photo-wall.webp', 'img/owners.webp']
  };
})();
