/* Bella Rose concept — catalogue rules.
 * One module, used twice: by tools/build.js (Node) to write the snapshot,
 * and in the browser to normalise LIVE data fetched from the Bella Rose
 * Shopify store, so the snapshot and the live check always agree.
 * Every rule here reads THEIR data (tags, options, prices, availability).
 * Nothing is invented: if a product has no length tag/word, length is null.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BRCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STORE = 'https://www.bellaroseboutique.com';
  var CDN_PREFIX = 'https://cdn.shopify.com/s/files/1/1089/4490/';

  /* ---------- sizes ---------- */
  var SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'OS'];
  var SIZE_MAP = {
    'x-small': ['XS'], 'xs': ['XS'], 'extra small': ['XS'], 'xsmall': ['XS'],
    'small': ['S'], 's': ['S'],
    'medium': ['M'], 'm': ['M'],
    'large': ['L'], 'l': ['L'],
    'x-large': ['XL'], 'xl': ['XL'], 'extra large': ['XL'], 'xlarge': ['XL'],
    '2xl': ['2XL'], 'xxl': ['2XL'], '2x': ['2XL'], '1x': ['XL'],
    '3xl': ['3XL'], '3x': ['3XL'],
    's/m': ['S', 'M'], 'm/l': ['M', 'L'], 'l/xl': ['L', 'XL'], 'xs/s': ['XS', 'S'],
    'one size': ['OS'], 'os': ['OS'], 'default title': ['OS']
  };
  function normSize(raw) {
    if (raw == null) return [];
    var k = String(raw).trim().toLowerCase();
    if (SIZE_MAP[k]) return SIZE_MAP[k].slice();
    return [String(raw).trim()]; // shoe sizes, denim waists: kept exactly as they sell them
  }
  function sizeLabel(code) {
    return ({ XS: 'XS', S: 'S', M: 'M', L: 'L', XL: 'XL', '2XL': '2XL', '3XL': '3XL', OS: 'One size' })[code] || code;
  }

  /* ---------- colours ---------- */
  var FAMILIES = [
    { key: 'black',  label: 'Black',            sw: '#000000' },
    { key: 'white',  label: 'White & ivory',    sw: '#F6F1E7' },
    { key: 'neutral',label: 'Browns & neutrals', sw: '#8B6A52' },
    { key: 'blue',   label: 'Blue & denim',     sw: '#6E8DB3' },
    { key: 'red',    label: 'Red & wine',       sw: '#7E1D2C' },
    { key: 'pink',   label: 'Pink & purple',    sw: '#D79AAE' },
    { key: 'green',  label: 'Green',            sw: '#4C6848' },
    { key: 'yellow', label: 'Yellow & gold',    sw: '#D6B44B' },
    { key: 'metal',  label: 'Silver & shimmer', sw: 'linear-gradient(135deg,#d9d9d6,#f7f7f4 45%,#b9b8b2)' },
    { key: 'print',  label: 'Prints',           sw: 'print' }
  ];
  var COLOR_WORDS = [
    ['black', /\b(black|noir|onyx|jet)\b/],
    ['white', /\b(white|ivory|cream|off[ -]?white|ecru|pearl)\b/],
    ['neutral', /\b(brown|chocolate|mocha|espresso|taupe|tan|camel|oatmeal|khaki|beige|nude|latte|cocoa|coffee|sand|stone|grey|gray|heather|charcoal)\b/],
    ['blue', /\b(blue|denim|navy|chambray|light wash|dark wash|dark denim|light denim|powder|cobalt|teal|aqua|turquoise)\b/],
    ['red', /\b(red|burgundy|maroon|wine|scarlet|crimson|berry|merlot|cranberry|rum raisin|rust|brick)\b/],
    ['pink', /\b(pink|blush|rose|mauve|purple|lavender|lilac|plum|magenta|fuchsia|coral|peach|orchid)\b/],
    ['green', /\b(green|emerald|olive|sage|mint|hunter|forest|jade|kelly)\b/],
    ['yellow', /\b(yellow|lemon|gold|golden|mustard|butter|marigold|orange|sunset)\b/],
    ['metal', /\b(silver|metallic|sequin|shimmer|glitter|sparkle|disco|lurex|rhinestone)\b/]
  ];
  function colourFamilies(colorValues, tags, title) {
    var text = (colorValues.join(' ') + ' ' + tags.filter(function (t) { return /^color-/i.test(t); }).map(function (t) { return t.replace(/^color-/i, ''); }).join(' ')).toLowerCase();
    var out = [];
    COLOR_WORDS.forEach(function (cw) { if (cw[1].test(text) && out.indexOf(cw[0]) < 0) out.push(cw[0]); });
    // shimmer/sequin in the product NAME counts toward "Silver & shimmer"
    if (/\b(sequin|shimmer|glitter|sparkle|metallic|disco)\b/i.test(title) && out.indexOf('metal') < 0) out.push('metal');
    var lowTags = tags.map(function (t) { return t.toLowerCase(); });
    if (lowTags.indexOf('printed dresses') >= 0 || /\bmulti\b/.test(text) || /\b(floral|plaid|gingham|stripe|polka|leopard|zebra|paisley|print)\b/i.test(title)) out.push('print');
    return out;
  }

  /* ---------- dress length ---------- */
  // Returns EVERY length they tag (some dresses are tagged both midi and maxi).
  function dressLengths(tags, title) {
    var t = tags.join('|').toLowerCase(), out = [];
    if (/\bmini dress/.test(t)) out.push('mini');
    if (/\bmidi dress/.test(t)) out.push('midi');
    if (/\bmaxi dress/.test(t)) out.push('maxi');
    if (out.length) return out;
    var n = title.toLowerCase();
    ['mini', 'midi', 'maxi'].forEach(function (k) { if (new RegExp('\\b' + k + '\\b').test(n)) out.push(k); });
    return out;
  }
  var LENGTHS = [
    { key: 'mini', label: 'Mini', note: 'Above the knee' },
    { key: 'midi', label: 'Midi', note: 'Knee to calf' },
    { key: 'maxi', label: 'Maxi', note: 'Ankle to floor' }
  ];

  /* ---------- occasions (all from their own tags, plus one styling rule) ---------- */
  var OCCASIONS = [
    { key: 'nye',     label: "New Year's Eve",     note: 'Sequins, satin and shimmer' },
    { key: 'special', label: 'Special occasion',   note: 'Weddings, showers, dinners out' },
    { key: 'bridal',  label: 'Bridal & all-white', note: 'Showers, rehearsals, the big weekend' },
    { key: 'gameday', label: 'Game day',           note: 'Tailgates and stadium seats' },
    { key: 'holiday', label: 'Holiday',            note: 'Parties and family photos' },
    { key: 'everyday',label: 'Everyday',           note: 'Brunch, errands, downtown strolls' },
    { key: 'grad',    label: 'Graduation',         note: 'Caps, gowns and celebration dinners' }
  ];
  function occasions(tags, title, type) {
    var t = tags.map(function (x) { return x.toLowerCase(); });
    var has = function (re) { return t.some(function (x) { return re.test(x); }); };
    var o = [];
    var sparkleName = /\b(sequin|shimmer|glitter|sparkle|satin|velvet|metallic|disco)\b/i.test(title);
    if (has(/^nye/)) o.push('nye');
    else if (type === 'dress' && sparkleName && has(/^special occasion dresses$/)) o.push('nye'); // styling rule: dressy + sparkle/satin
    if (has(/^special occasion dresses$/)) o.push('special');
    if (has(/^(bridal|bride|white dresses)$/)) o.push('bridal');
    if (has(/^(gameday\d*|gameday|gdsale\d*)$/) || has(/^gameday/)) o.push('gameday');
    if (has(/^(christmas\d+|holiday\d+)$/)) o.push('holiday');
    if (has(/^(casual dresses|sundresses|casual)$/)) o.push('everyday');
    if (has(/^graduation\d*/)) o.push('grad');
    return o;
  }

  /* ---------- price bands (dress prices run $16–$82 in their catalogue) ---------- */
  var BUDGETS = [
    { key: 'u40', label: 'Under $40', min: 0, max: 39.99 },
    { key: '40-55', label: '$40 to $55', min: 40, max: 55 },
    { key: '55-70', label: '$55 to $70', min: 55.01, max: 70 },
    { key: '70p', label: '$70 and up', min: 70.01, max: 1e9 }
  ];
  function budgetOf(price) { for (var i = 0; i < BUDGETS.length; i++) if (price >= BUDGETS[i].min && price <= BUDGETS[i].max) return BUDGETS[i].key; return null; }

  /* ---------- categories ---------- */
  // Which theme a piece belongs to, so a Mardi Gras bag never lands in a bridal outfit.
  var THEMES = [
    ['holiday', /\b(christmas|santa|nutcracker|reindeer|snowman|snowflake|grinch|gingerbread|candy cane|stocking|mistletoe|holly|xmas)\b/i],
    ['mardi', /\b(mardi|fleur|king cake|pardi|parade)\b/i],
    ['gameday', /\b(gameday|game day|football|touchdown|tailgate|ole miss|hotty|bulldog|tiger|saints)\b/i],
    ['bridal', /\b(bride|bridal|bachelorette|wifey|mrs)\b/i],
    ['other', /\b(halloween|pumpkin|ghost|easter|bunny|valentine|cupid|shamrock|patrick|usa|america|fourth)\b/i]
  ];
  function themeOf(title) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i][1].test(title)) return THEMES[i][0]; return 0; }
  var ACC_RULES = [
    ['other', /cups?\b|napkin|blanket|watch ?band|koozie|candle|ornament|sticker|tumbler|mug|sleep mask|bag charm|\bpin\b|button|nipple|adhesive|\bbra\b|cooling can|anklet/],
    ['earrings', /earring|\bhoops?\b|\bstuds?\b|huggie/],
    ['necklaces', /necklace|choker|pendant|lariat/],
    ['bracelets', /bracelet|bangle|\bcuff\b|\bstack\b/],
    ['bags', /\bbags?\b|purse|crossbody|\btote\b|clutch|handbag|wallet|backpack|wristlet|\bsling\b/],
    ['hats', /\bhats?\b|\bcap\b|trucker|beanie|visor|fedora/],
    ['hair', /\bhair\b|claw|\bclips?\b|scrunchie|headband|\bbows?\b/],
    ['rings', /\brings?\b/],
    ['sunglasses', /sunglass/],
    ['scarves', /scarf|scarves/],
    ['belts', /\bbelts?\b/]
  ];
  function accSub(tags, title) {
    // the product NAME decides first; their tags are the fallback
    var sources = [title.toLowerCase(), tags.map(function (x) { return x.toLowerCase(); }).join('|')];
    for (var s = 0; s < sources.length; s++)
      for (var i = 0; i < ACC_RULES.length; i++) if (ACC_RULES[i][1].test(sources[s])) return ACC_RULES[i][0];
    return 'other';
  }
  var ACC_SUBS = [
    { key: 'earrings', label: 'Earrings' }, { key: 'necklaces', label: 'Necklaces' },
    { key: 'bracelets', label: 'Bracelets' }, { key: 'bags', label: 'Bags' },
    { key: 'hats', label: 'Hats' }, { key: 'hair', label: 'Hair' },
    { key: 'rings', label: 'Rings' }, { key: 'sunglasses', label: 'Sunglasses' },
    { key: 'scarves', label: 'Scarves' }, { key: 'belts', label: 'Belts' }
  ];
  function metalOf(tags, title, colorValues) {
    var t = (tags.join(' ') + ' ' + title + ' ' + colorValues.join(' ')).toLowerCase();
    if (/\bsilver\b|rhodium|\bclear\b|crystal/.test(t)) return 'silver';
    if (/\bpearl/.test(t)) return 'pearl';
    if (/\bgold\b/.test(t)) return 'gold';
    return null;
  }
  function typeOf(p, tags) {
    var pt = (p.product_type || p.type || '').toLowerCase();
    if (/dress/.test(pt)) return 'dress';
    if (/access/.test(pt)) return 'acc';
    if (/shoe/.test(pt)) return 'shoe';
    if (/bottom/.test(pt)) return 'bottom';
    if (/top/.test(pt)) return 'top';
    var t = tags.join('|').toLowerCase();
    if (/all dresses|dress/.test(t)) return 'dress';
    return 'other';
  }

  /* ---------- normalise one product: accepts products.json OR /products/x.js shapes ---------- */
  function shortImg(src) {
    if (!src) return null;
    var s = String(src).replace(/^\/\//, 'https://');
    if (s.indexOf(CDN_PREFIX) === 0) return s.slice(CDN_PREFIX.length);
    return s;
  }
  function money(v, isJs) { var n = Number(v); return isJs ? n / 100 : n; }
  function stripHtml(h) { return String(h || '').replace(/<\s*(br|\/p|\/div|\/li)\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, '\n').trim(); }

  function normalize(p) {
    var isJs = typeof p.price === 'number' || (p.variants && p.variants[0] && typeof p.variants[0].price === 'number');
    var tags = Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    var options = (p.options || []).map(function (o, i) { return { name: (o.name || o), pos: o.position || i + 1, values: o.values || [] }; });
    var colorOpt = options.filter(function (o) { return /colou?r/i.test(o.name); })[0];
    var sizeOpt = options.filter(function (o) { return /size/i.test(o.name); })[0];
    var colorValues = colorOpt ? colorOpt.values.slice() : [];
    var variants = (p.variants || []).map(function (v) {
      var color = colorOpt ? v['option' + colorOpt.pos] : null;
      var size = sizeOpt ? v['option' + sizeOpt.pos] : null;
      return {
        id: v.id, c: color, s: size, a: v.available ? 1 : 0,
        p: money(v.price, isJs), cp: v.compare_at_price ? money(v.compare_at_price, isJs) : 0
      };
    });
    var prices = variants.map(function (v) { return v.p; });
    var price = prices.length ? Math.min.apply(null, prices) : 0;
    var compare = Math.max.apply(null, [0].concat(variants.map(function (v) { return v.cp; })));
    var images = (p.images || []).map(function (im) { return shortImg(typeof im === 'string' ? im : im.src); }).filter(Boolean);
    var title = p.title || '';
    var type = typeOf(p, tags);
    var lowTags = tags.map(function (t) { return t.toLowerCase(); });
    var sizes = [];
    variants.forEach(function (v) { normSize(v.s).forEach(function (s) { if (sizes.indexOf(s) < 0) sizes.push(s); }); });
    sizes.sort(function (a, b) { var ia = SIZE_ORDER.indexOf(a), ib = SIZE_ORDER.indexOf(b); if (ia < 0 && ib < 0) return parseFloat(a) - parseFloat(b) || (a > b ? 1 : -1); if (ia < 0) return 1; if (ib < 0) return -1; return ia - ib; });
    var sale = compare > price + 0.001;
    var pct = sale ? Math.round((1 - price / compare) * 100) : 0;
    var rec = {
      id: p.id, h: p.handle, t: title, v: p.vendor || '', ty: type,
      p: price, c: sale ? compare : 0, pct: pct,
      // Their policy: anything marked down 40% or more is final sale.
      fs: sale && pct >= 40 ? 1 : 0,
      img: images.slice(0, 8),
      ar: (p.images && p.images[0] && p.images[0].width) ? +(p.images[0].height / p.images[0].width).toFixed(3) : 1.5,
      sizes: sizes,
      colors: colorValues,
      vars: variants.map(function (v) { return [v.id, v.c, v.s, v.a, v.p, v.cp]; }),
      fam: colourFamilies(colorValues, tags, title),
      occ: occasions(tags, title, type),
      len: type === 'dress' ? dressLengths(tags, title) : [],
      sub: type === 'acc' ? accSub(tags, title) : (type === 'shoe' ? shoeSub(tags, title) : null),
      metal: type === 'acc' ? metalOf(tags, title, colorValues) : null,
      theme: themeOf(title),
      pub: Date.parse(p.published_at || p.created_at || 0) || 0,
      sale: lowTags.indexOf('sale') >= 0 || sale ? 1 : 0,
      // readable tags only (their internal codes like C112026KC are dropped)
      tg: lowTags.filter(function (x) { return /^[a-z][a-z &'-]*$/.test(x) && x.length < 32; })
    };
    rec.av = variants.some(function (v) { return v.a; }) ? 1 : 0;
    if (p.body_html || p.description) rec.d = stripHtml(p.body_html || p.description).slice(0, 900);
    return rec;
  }
  var SHOE_RULES = [['slippers', /slipper/], ['boots', /boot/], ['sneakers', /sneaker|trainer/], ['flats', /\bflats?\b|ballet|loafer|mary jane/], ['heels', /heel|pump|stiletto/], ['mules', /mule|\bslides?\b|clog/], ['sandals', /sandal|wedge|platform|flip/]];
  function shoeSub(tags, title) {
    var sources = [title.toLowerCase(), tags.join('|').toLowerCase()];
    for (var s = 0; s < sources.length; s++)
      for (var i = 0; i < SHOE_RULES.length; i++) if (SHOE_RULES[i][1].test(sources[s])) return SHOE_RULES[i][0];
    return 'shoes';
  }

  /* ---------- helpers used by the UI ---------- */
  function img(src, w) {
    if (!src) return '';
    var full = /^https?:/.test(src) ? src : CDN_PREFIX + src;
    return full + (full.indexOf('?') >= 0 ? '&' : '?') + 'width=' + (w || 600);
  }
  function srcset(src, widths) { return (widths || [360, 540, 720, 960, 1280]).map(function (w) { return img(src, w) + ' ' + w + 'w'; }).join(', '); }
  function fmt(n) { n = Number(n); return '$' + (Math.round(n) === n ? n.toFixed(0) : n.toFixed(2)); }
  function variantFor(rec, size, color) {
    for (var i = 0; i < rec.vars.length; i++) {
      var v = rec.vars[i];
      if ((color == null || v[1] == null || v[1] === color) && (size == null || normSize(v[2]).indexOf(size) >= 0 || v[2] === size)) return v;
    }
    return null;
  }
  function sizeAvailable(rec, size, color) {
    return rec.vars.some(function (v) { return v[3] && (color == null || v[1] == null || v[1] === color) && (normSize(v[2]).indexOf(size) >= 0 || v[2] === size); });
  }
  function productUrl(h) { return STORE + '/products/' + h; }
  // Shopify cart permalink: lands on THEIR cart/checkout with these variants.
  function checkoutUrl(lines) { return STORE + '/cart/' + lines.map(function (l) { return l.id + ':' + l.q; }).join(','); }

  /* ---------- outfit rules: "Complete the outfit" ---------- */
  var WARM = ['neutral', 'red', 'yellow', 'green', 'print'];
  function preferredMetals(dress) {
    var f = dress.fam || [];
    var words = (dress.colors.join(' ') + ' ' + dress.t).toLowerCase();
    if (/\bgold/.test(words)) return ['gold', 'pearl', null];
    if (f.indexOf('metal') >= 0 || /silver/.test(words)) return ['silver', 'pearl', null]; // sequins and shimmer read silver
    if (f.indexOf('blue') >= 0 || f.indexOf('pink') >= 0) return ['silver', 'pearl', 'gold', null];
    if (f.indexOf('white') >= 0 && f.length === 1) return ['pearl', 'gold', 'silver', null];
    if (f.some(function (x) { return WARM.indexOf(x) >= 0; })) return ['gold', 'pearl', null];
    return ['gold', 'silver', 'pearl', null];
  }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function outfitFor(dress, pool, n) {
    n = n || 4;
    var metals = preferredMetals(dress);
    var okThemes = [dress.theme].concat(dress.occ.filter(function (o) { return ['holiday', 'gameday', 'bridal'].indexOf(o) >= 0; }));
    var avail = pool.filter(function (r) { return r.av && r.id !== dress.id && (r.ty === 'acc' || r.ty === 'shoe'); })
      .filter(function (r) { return r.sub !== 'other' && (!r.theme || okThemes.indexOf(r.theme) >= 0); });
    var slots = [['earrings'], ['necklaces', 'bracelets'], ['bags'], ['heels', 'mules', 'sandals', 'boots', 'flats', 'sneakers']];
    var picks = [];
    var seed = hash(dress.h);
    slots.forEach(function (slot, si) {
      var cands = avail.filter(function (r) { return slot.indexOf(r.sub) >= 0 && picks.indexOf(r) < 0; });
      if (!cands.length) return;
      cands = cands.map(function (r) {
        var s = 0;
        var mi = metals.indexOf(r.metal); s += mi < 0 ? 0 : (metals.length - mi) * 3;
        // bags and shoes: neutrals and black go with everything; a match to the dress colour is a bonus
        if (r.ty === 'shoe' || r.sub === 'bags') {
          if (r.fam.some(function (x) { return ['black', 'neutral', 'white', 'metal', 'yellow'].indexOf(x) >= 0; })) s += 4;
          if (r.fam.some(function (x) { return dress.fam.indexOf(x) >= 0; })) s += 2;
          if (r.fam.indexOf('print') >= 0 && dress.fam.indexOf('print') >= 0) s -= 6; // never print on print
        }
        if (r.ty === 'shoe' && dress.occ.some(function (o) { return ['nye', 'special', 'bridal'].indexOf(o) >= 0; }) && ['heels', 'mules', 'sandals'].indexOf(r.sub) >= 0) s += 3;
        if (r.ty === 'shoe' && dress.occ.indexOf('gameday') >= 0 && r.sub === 'boots') s += 3;
        if (r.sale) s -= 1;
        s += ((hash(r.h) ^ seed) % 97) / 97; // stable variety between dresses
        return { r: r, s: s };
      }).sort(function (a, b) { return b.s - a.s; });
      picks.push(cands[0].r);
    });
    return picks.slice(0, n);
  }

  return {
    STORE: STORE, CDN_PREFIX: CDN_PREFIX,
    SIZE_ORDER: SIZE_ORDER, FAMILIES: FAMILIES, LENGTHS: LENGTHS, OCCASIONS: OCCASIONS, BUDGETS: BUDGETS, ACC_SUBS: ACC_SUBS,
    normalize: normalize, normSize: normSize, sizeLabel: sizeLabel, budgetOf: budgetOf,
    img: img, srcset: srcset, fmt: fmt, variantFor: variantFor, sizeAvailable: sizeAvailable,
    productUrl: productUrl, checkoutUrl: checkoutUrl, outfitFor: outfitFor, hash: hash
  };
});
