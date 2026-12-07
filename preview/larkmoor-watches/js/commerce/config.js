/* LARKMOOR storefront configuration.
 *
 * source: 'mock'    -> demo data in js/data/products.mock.js, bag kept in this browser
 * source: 'shopify' -> live products, bag and checkout through the Shopify Storefront API
 *
 * To go live: create a Headless / Storefront API channel in the Shopify admin,
 * copy its PUBLIC storefront access token here, and switch `source`.
 * The public token is designed to be shipped to browsers. Never put an Admin API
 * token, a private storefront token or anyone's login in this file.
 */
window.LARKMOOR_CONFIG = {
  source: 'mock',
  shopify: {
    domain: '',                 // e.g. 'your-store.myshopify.com'
    storefrontToken: '',        // PUBLIC Storefront API access token only
    apiVersion: '2026-10',      // review every quarter; Shopify retires versions after about a year
    collections: { men: 'mens-watches', women: 'womens-watches' },
    announcementMetaobject: ''  // optional: handle of a metaobject holding the announcement text
  },
  announcement: 'Larkmoor is a made-up watch brand. This is a demonstration website by Williams Digital.',
  currency: 'USD'
};
