/* Hand-picked from the Bella Rose catalogue on 2026-12-27 by looking at the
 * photographs. Handles only: prices, sizes and stock always come from their data.
 * tools/build.js fails the build if any handle is missing from the snapshot. */
(function (root) {
  root.BR_CURATION = {
    campaigns: {
      nye: {
        until: '2027-01-01T23:59:59-06:00',
        title: 'The last night of the year',
        dek: 'Shimmer, satin and sequins for New Year’s Eve, picked from the racks on Washington Avenue.',
        cta: { label: 'Shop the New Year’s edit', href: 'find-your-dress.html?occasion=nye' },
        frames: [
          [['all-that-glitter-mini-halter-dress', 0], ['inspiring-allure-satin-midi-dress', 4], ['on-the-guest-list-shimmer-mini-dress', 0]],
          [['rum-raisin-satin-dress', 3], ['built-to-shine-mini-sequin-dress', 0], ['victory-lace-satin-mini-dress', 0]]
        ]
      },
      mardi: {
        from: '2027-01-02T00:00:00-06:00', until: '2027-02-09T23:59:59-06:00',
        title: 'Carnival season on the coast',
        dek: 'Purple, green and gold for parade days, from our shop in Downtown Ocean Springs.',
        cta: { label: 'Shop Mardi Gras', href: 'shop.html?edit=mardi-gras' },
        frames: [
          [['pardi-all-day-fleur-de-lis-top', 0], ['mardi-gras-two-piece-set', 0], ['mardi-gras-embroidered-knitted-top', 1]],
          [['pardi-all-day-fleur-de-lis-top', 3], ['faux-leather-mardi-gras-sparkle-front-rectangle-crossbody-ba', 0], ['mardi-gras-embroidered-knitted-top', 3]]
        ]
      }
    },
    featuredDresses: [
      'garden-glow-floral-mini-dress',
      'garden-whispers-lace-midi-dress',
      'grand-entrance-midi-dress',
      'smooth-landings-midi-dress',
      'pretty-as-a-petal-mini-dress'
    ],
    look: {
      title: 'Midnight in silver and pearl',
      note: 'A shimmer halter, rhinestone hoops, a champagne satin clutch and pearl-trimmed heels.',
      hero: ['all-that-glitter-mini-halter-dress', 3],
      pieces: [
        'all-that-glitter-mini-halter-dress',
        'classic-rhinestone-hoops',
        'pleated-satin-structured-clutch',
        'the-ledona-pearl-heels'
      ]
    },
    accCats: [
      ['earrings', 'chunky-ribbed-dome-stud-earrings'],
      ['necklaces', 'collar-pendant-necklace'],
      ['bracelets', 'gold-textured-oval-pearl-stretch-bracelet'],
      ['bags', 'the-luxe-metallic-clutch'],
      ['hats', 'cant-tone-it-tan-it-trucker-hat']
    ],
    gallery: [
      ['rebel-scallop-mini-dress', 0],
      ['garden-glow-floral-mini-dress', 0],
      ['game-day-glow-strapless-mini-dress', 0],
      ['pardi-all-day-fleur-de-lis-top', 0],
      ['pretty-as-a-petal-mini-dress', 0],
      ['smooth-landings-midi-dress', 0],
      ['fall-festival-florals-midi-dress', 0],
      ['joy-in-journey-stripe-dress', 0],
      ['double-down-striped-mini-dress', 0],
      ['mardi-gras-two-piece-set', 0],
      ['fall-in-the-tropics-midi-dress', 0],
      ['keep-me-linked-in-midi-dress', 0]
    ]
  };
})(typeof self !== 'undefined' ? self : this);
