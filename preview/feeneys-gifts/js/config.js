/* Store facts + shopping structure. Facts come from feeneysfinegifts.com (fetched 2026-12-27). */
(function (g) {
  var C = {
    store: {
      name: "Feeney's Fine Gifts & Decor",
      street: '738 E Pass Road', city: 'Gulfport', state: 'MS', zip: '39507',
      phone: '(228) 206-1912', tel: '+12282061912', email: 'rueridgegifts@gmail.com',
      live: 'https://feeneysfinegifts.com',
      maps: 'https://www.google.com/maps/search/?api=1&query=738+E+Pass+Rd+Gulfport+MS+39507',
      facebook: 'https://www.facebook.com/RueRidge', instagram: 'https://www.instagram.com/rueridgegifts',
      /* footer of their site says Sat 10–2, contact page says Sat 10–3: footer value used, flagged for the owner */
      hours: [['Monday – Friday', '10 am – 5 pm'], ['Saturday', '10 am – 2 pm'], ['Sunday', 'Closed']],
      open: { 1: [10, 17], 2: [10, 17], 3: [10, 17], 4: [10, 17], 5: [10, 17], 6: [10, 14] }
    },
    /* their navigation, grouped. h = their Shopify collection handle */
    groups: [
      { n: 'For the home', items: ['home', 'fragrance', 'outdoor'] },
      { n: 'Kitchen & entertaining', items: ['kitchen', 'entertain', 'paper', 'pantry'] },
      { n: 'To wear & carry', items: ['apparel', 'jewelry', 'travel', 'gentlemen'] },
      { n: 'Little luxuries', items: ['mahjong', 'books', 'children'] }
    ],
    cats: {
      home: { n: 'Home décor', h: 'for-the-home', img: 'store-a', blurb: 'Vases, cachepots, frames and the pieces that finish a room.' },
      fragrance: { n: 'Home fragrance', h: 'home-fragrance', img: 'fragrance', blurb: 'Candles, diffusers and room sprays from NEST, Glasshouse and Bridgewater.' },
      outdoor: { n: 'Porch & patio', h: 'outdoor', img: 'outdoor', blurb: 'Pottery, planters and easy entertaining for outside.' },
      kitchen: { n: 'Kitchen & bar', h: 'kitchen-and-dining', img: 'hosting', blurb: 'Dinnerware, glassware and barware for everyday and the good dishes.' },
      entertain: { n: 'Entertain', h: 'hosting', img: 'hosting', blurb: 'Serveware, platters and the small touches a host remembers.' },
      paper: { n: 'Tabletop paper', h: 'tabletop-paper', img: 'hosting', blurb: 'Napkins, placemats and paper goods for every gathering.' },
      pantry: { n: 'Gourmet pantry', h: 'food-1', img: 'pantry', blurb: 'Southern sweets, mixes, jams and cocktail makings.' },
      apparel: { n: 'Apparel', h: 'womens-clothes', img: 'apparel', blurb: 'Dresses, tops and loungewear.' },
      jewelry: { n: 'Jewelry & accessories', h: 'jewelry-and-accessories', img: 'jewelry', blurb: 'Earrings, necklaces, scarves and little indulgences.' },
      gentlemen: { n: 'Gentlemen', h: 'mens-gifts', img: 'gentlemen', blurb: 'Barware, travel kits and gifts for the men on your list.' },
      children: { n: "Children's collection", h: 'baby-and-kids', img: 'store-a', blurb: 'Bibs, books, quilts and gifts for new arrivals.' },
      books: { n: 'Books & stationery', h: 'books-and-stationary', img: 'store-c', blurb: 'Cookbooks, notepads, planners and enclosure cards.' },
      travel: { n: 'Travel & totes', h: 'bags-and-travel', img: 'gentlemen', blurb: 'Jon Hart, TRVL and Scout bags for weekends away.' },
      mahjong: { n: 'Mahjong', h: 'mahjong', img: 'mahjong', blurb: 'Tiles, mats, racks and everything for game night.' }
    },
    seasons: {
      'mardi-gras': { n: 'Mardi Gras', h: 'mardi-gras', img: 'mardi', blurb: 'Purple, green and gold for king cake parties and parade days.' },
      christmas: { n: 'Christmas', h: 'christmas', img: 'store-b', blurb: 'Nutcrackers, candles and holiday tabletop.' },
      spring: { n: 'Spring', h: 'spring', img: 'spring', blurb: 'Easter baskets, florals and fresh scents.' },
      fall: { n: 'Fall', h: 'fall', img: 'store-c', blurb: 'Harvest tables, chargers and cheese-ball mixes.' }
    },
    /* gift finder vocabulary */
    rec: [
      { k: 'her', n: 'Her', tag: 'her' },
      { k: 'him', n: 'Him', tag: 'him' },
      { k: 'host', n: 'Our host', tag: 'our host' },
      { k: 'couple', n: 'The newlyweds', tag: 'the newlyweds' },
      { k: 'little', n: 'A little one', tag: 'a little one' },
      { k: 'mahj', n: 'The mahjong group', tag: 'the mahjong group' },
      { k: 'home', n: 'Me, for the house', tag: 'me, with love' }
    ],
    occ: [
      { k: 'birthday', n: 'Birthday', tag: 'a birthday' },
      { k: 'hostess', n: 'Hostess & housewarming', tag: 'a hostess gift' },
      { k: 'wedding', n: 'Wedding & showers', tag: 'the wedding' },
      { k: 'baby', n: 'New baby', tag: 'a new baby' },
      { k: 'mardigras', n: 'Mardi Gras', tag: 'Mardi Gras' },
      { k: 'christmas', n: 'Christmas', tag: 'Christmas' },
      { k: 'thanks', n: 'Thank you & just because', tag: 'just because' }
    ],
    budget: [
      { k: 'u25', n: 'Under $25', min: 0, max: 2500 },
      { k: '25-50', n: '$25 – $50', min: 2500, max: 5000 },
      { k: '50-100', n: '$50 – $100', min: 5000, max: 10000 },
      { k: '100', n: '$100 and up', min: 10000, max: 1e9 }
    ],
    mardiGrasDay: '2027-02-09'
  };
  g.FEENEYS_CONFIG = C;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
