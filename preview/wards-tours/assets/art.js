/* Ward's Tours concept: hand-drawn SVG illustrations. No images, no dependencies.
   Works in the browser (window.WTA) and in Node (build.js). */
(function (root) {
  var A = {};
  var MID = '#082D49', BLUE = '#003F87', TURQ = '#00BFC5', GOLD = '#FFC72C', IVORY = '#FFF9EF', GREEN = '#147D69';

  /* The broken trident from the Barbados flag, drawn as a simple mark. */
  A.trident = function (s, c) {
    return '<svg class="trident" width="' + s + '" height="' + s + '" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M24 44V8"/><path d="M24 4l-4.5 7h9z" fill="' + (c || 'currentColor') + '"/><path d="M11 9c-1 10 3 17 13 18"/><path d="M37 9c1 10-3 17-13 18"/><path d="M11 5l-3.6 6.5h7.2z" fill="' + (c || 'currentColor') + '"/><path d="M37 5l-3.6 6.5h7.2z" fill="' + (c || 'currentColor') + '"/><path d="M17 35h14"/></g></svg>';
  };

  /* Round passport stamp. */
  A.stamp = function (top, bottom, o) {
    o = o || {}; var c = o.color || MID, id = 'st' + (o.id || Math.abs(hash(top + bottom)));
    return '<svg class="stamp' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 160 160" aria-hidden="true"><defs><path id="' + id + 'a" d="M80 80m-58 0a58 58 0 1 1 116 0"/><path id="' + id + 'b" d="M80 80m-58 0a58 58 0 0 0 116 0"/></defs>' +
      '<g fill="none" stroke="' + c + '"><circle cx="80" cy="80" r="76" stroke-width="2.5"/><circle cx="80" cy="80" r="70" stroke-width="1" stroke-dasharray="2 4"/><circle cx="80" cy="80" r="44" stroke-width="1.5"/></g>' +
      '<g fill="' + c + '" font-family="DM Sans, sans-serif" font-weight="700" font-size="13" letter-spacing="3.2"><text><textPath href="#' + id + 'a" startOffset="50%" text-anchor="middle">' + top + '</textPath></text><text><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">' + bottom + '</textPath></text></g>' +
      '<g transform="translate(56 54)" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M24 46V8"/><path d="M24 3l-4.5 7h9z" fill="' + c + '"/><path d="M11 9c-1 10 3 17 13 18"/><path d="M37 9c1 10-3 17-13 18"/><path d="M11 5l-3.6 6.5h7.2z" fill="' + c + '"/><path d="M37 5l-3.6 6.5h7.2z" fill="' + c + '"/><path d="M17 36h14"/></g></svg>';
  };
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  /* A leaning coconut palm silhouette. */
  A.palm = function (o) {
    o = o || {}; var c = o.color || MID;
    return '<svg class="palm' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 200 300" aria-hidden="true"><g fill="' + c + '"><path d="M96 300c2-70 6-128 22-196l8 2c-12 66-14 124-12 194z"/>' +
      '<g class="fronds"><path d="M122 106C96 70 60 62 22 76c34-2 62 8 82 34z"/><path d="M122 106c-8-44-36-72-76-82 30 18 48 44 58 86z"/><path d="M122 106c10-42 40-64 78-66-30 12-50 34-62 70z"/><path d="M122 106c30-26 58-28 78-12-26-4-46 2-66 20z"/><path d="M122 106c-30-8-60 6-80 40 22-20 46-28 76-28z"/><path d="M122 106c26 2 46 22 54 56-12-24-30-38-58-44z"/><circle cx="122" cy="110" r="6"/><circle cx="130" cy="114" r="5"/></g></g></svg>';
  };

  /* Repeating wave band. Two layers drift at different speeds. */
  A.waves = function (o) {
    o = o || {}; var c1 = o.c1 || TURQ, c2 = o.c2 || BLUE, bg = o.bg || 'none';
    var w = function (y, a) { var d = 'M0 ' + y; for (var x = 0; x < 2400; x += 120) d += ' q30 ' + (-a) + ' 60 0 t60 0'; return d + ' V120 H0Z'; };
    return '<svg class="waves' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">' + (bg !== 'none' ? '<rect width="1200" height="120" fill="' + bg + '"/>' : '') +
      '<path class="wv wv1" d="' + w(46, 16) + '" fill="' + c1 + '"/><path class="wv wv2" d="' + w(70, 12) + '" fill="' + c2 + '"/>' + (o.c3 ? '<path class="wv wv3" d="' + w(94, 9) + '" fill="' + o.c3 + '"/>' : '') + '</svg>';
  };

  /* The small tour van (a boxy people carrier with a sliding door), facing right. */
  A.vanShape = function (c, glass) {
    c = c || '#DCE3EA'; glass = glass || MID;
    return '<g class="van-art"><ellipse cx="33" cy="33" rx="30" ry="2.5" fill="rgba(8,45,73,.22)"/><path d="M4 30V15q0-9 9-10h31q7 0 12 6l5 7q3 2 3 6v6z" fill="' + c + '" stroke="' + MID + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M10 9h13v9H9v-7q0-2 1-2zM26 9h14v9H26zM43 9h1q5 0 8 4l4 5H43z" fill="' + glass + '"/><path d="M25 5v25M41.5 5v25" stroke="' + MID + '" stroke-width="1"/><path d="M4 23h60" stroke="' + BLUE + '" stroke-width="2.4"/>' +
      '<circle cx="17" cy="30" r="6" fill="' + MID + '"/><circle cx="17" cy="30" r="2.4" fill="#fff"/><circle cx="50" cy="30" r="6" fill="' + MID + '"/><circle cx="50" cy="30" r="2.4" fill="#fff"/><rect x="60" y="20" width="4" height="3" rx="1" fill="' + GOLD + '"/></g>';
  };
  A.van = function (o) { o = o || {}; return '<svg class="van' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 68 38" width="' + (o.w || 68) + '" aria-hidden="true">' + A.vanShape(o.color) + '</svg>'; };

  /* A Barbadian sugar windmill: tapered stone tower, four sails. */
  A.windmillShape = function (c, sail) {
    c = c || '#C8B79B'; sail = sail || MID;
    return '<g class="mill"><path d="M-9 26L-6-6h12l3 32z" fill="' + c + '" stroke="' + MID + '" stroke-width="1.2" stroke-linejoin="round"/><path d="M-7-6q7-9 14 0z" fill="' + MID + '"/><rect x="-2" y="14" width="4" height="12" fill="' + MID + '"/>' +
      '<g class="sails" stroke="' + sail + '" stroke-width="1.6" stroke-linecap="round"><path d="M0-8L-20-24M0-8L20-24M0-8L-18 10M0-8L18 10"/><path d="M-20-24l5 9M20-24l-9 5M-18 10l9-5M18 10l-5-9" stroke-width="1"/></g><circle cx="0" cy="-8" r="2" fill="' + GOLD + '"/></g>';
  };

  /* Compass rose for the chart. */
  A.compassShape = function (c) {
    c = c || MID;
    return '<g class="compass" fill="none" stroke="' + c + '" stroke-width="1"><circle r="26"/><circle r="20" stroke-dasharray="1 3"/><path d="M0-34L5-5 0 0-5-5z" fill="' + c + '"/><path d="M0 34L5 5 0 0-5 5z"/><path d="M-34 0L-5-5 0 0-5 5z"/><path d="M34 0L5-5 0 0 5 5z"/><text y="-38" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10" font-weight="700" fill="' + c + '" stroke="none">N</text></g>';
  };

  /* Small line icons used on the site and the dashboard. 24px grid. */
  var I = {
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    check: '<path d="M4.500 12.500l5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a12 12 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A16 16 0 0 1 4.500 5.500a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3.500 7l8.500 6 8.500-6"/>',
    wa: '<path d="M4 20l1.300-4.200A8 8 0 1 1 8.300 18.800z"/><path d="M9 8.800c0 3 2.500 5.500 5.500 6l1.200-1.300-1.900-1-1 .7c-.9-.4-1.600-1.100-2-2l.7-1-1-1.900z" fill="currentColor" stroke="none"/>',
    plane: '<path d="M3 13.500l18-7-5.500 13-3-5.500z"/><path d="M12.500 14L21 6.500"/>',
    ship: '<path d="M4 15l1.500 4h13L20 15l-8-3z"/><path d="M7 13.500V8h10v5.500M10 8V5h4v3M12 12v7"/>',
    star: '<path d="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.900 6.800 19.600l1-5.800L3.500 9.700l5.900-.9z"/>',
    car: '<path d="M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2.500M20 16v2.500"/><circle cx="7.500" cy="13.500" r="1"/><circle cx="16.500" cy="13.500" r="1"/>',
    bag: '<rect x="6" y="7.500" width="12" height="13" rx="2"/><path d="M9.500 7.500V4.500h5v3M10 11v6M14 11v6"/>',
    photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.800"/><path d="M4 17l5-4.500 3.500 3 3-2.500L20 17"/>',
    edit: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M13.500 7l3.500 3.500"/>',
    text: '<path d="M5 6.500h14M12 6.500V19M9 19h6"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    home: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500V14h-5v6.500H5a1 1 0 0 1-1-1z"/>',
    map: '<path d="M3.500 6.500l5.500-2 6 2 5.500-2v13l-5.500 2-6-2-5.500 2z"/><path d="M9 4.500v13M15 6.500v13"/>',
    pages: '<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M8.500 8h7M8.500 12h7M8.500 16h4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700"/><circle cx="12" cy="16.800" r=".6" fill="currentColor"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>',
    chat: '<path d="M4 5.500h16v11H10l-4.500 3.500v-3.500H4z"/>',
    q: '<path d="M4 5.500h16v11H10l-4.500 3.500v-3.500H4z"/><path d="M10 9.300a2 2 0 1 1 2.800 1.800c-.600.300-.800.700-.800 1.200"/><circle cx="12" cy="14.200" r=".5" fill="currentColor"/>',
    undo: '<path d="M8 7L4 11l4 4"/><path d="M4 11h10a5 5 0 0 1 0 10h-3"/>',
    redo: '<path d="M16 7l4 4-4 4"/><path d="M20 11H10a5 5 0 0 0 0 10h3"/>',
    desktop: '<rect x="3" y="4.500" width="18" height="12" rx="1.500"/><path d="M9 20h6M12 16.500V20"/>',
    tablet: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="18" r=".6" fill="currentColor"/>',
    mobile: '<rect x="7" y="2.500" width="10" height="19" rx="2.200"/><path d="M10.500 5h3"/>',
    upload: '<path d="M12 16V4.500M7 9.500l5-5 5 5M4.500 15v3.500a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15"/>',
    download: '<path d="M12 4.500V16M7 11l5 5 5-5M4.500 15v3.500a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15"/>',
    copy: '<rect x="8" y="8" width="11.500" height="12" rx="2"/><path d="M5 15.500V5.500a1 1 0 0 1 1-1h9"/>',
    trash: '<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500"/><path d="M4 4.500v4h4M12 8v4.500l3 1.800"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    flag: '<path d="M6 21V4M6 5h11l-2 3.500 2 3.500H6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/>',
    users: '<circle cx="9" cy="8.500" r="3"/><path d="M3.500 19.500c0-3 2.500-5 5.500-5s5.500 2 5.500 5"/><circle cx="17" cy="9.500" r="2.300"/><path d="M16 14.600c2.600 0 4.500 1.700 4.500 4.400"/>',
    route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h6"/>',
    drag: '<circle cx="9" cy="7" r="1.200" fill="currentColor"/><circle cx="15" cy="7" r="1.200" fill="currentColor"/><circle cx="9" cy="12" r="1.200" fill="currentColor"/><circle cx="15" cy="12" r="1.200" fill="currentColor"/><circle cx="9" cy="17" r="1.200" fill="currentColor"/><circle cx="15" cy="17" r="1.200" fill="currentColor"/>',
    ext: '<path d="M13.500 5H19v5.500M19 5l-8 8M10 6.500H6a1 1 0 0 0-1 1V18a1 1 0 0 0 1 1h10.500a1 1 0 0 0 1-1v-4"/>',
    print: '<path d="M7 9V4.500h10V9M7 17.500H5a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6.500a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6" rx=".8"/>',
    share: '<circle cx="6.500" cy="12" r="2.300"/><circle cx="17" cy="6" r="2.300"/><circle cx="17" cy="18" r="2.300"/><path d="M8.500 11l6.500-3.800M8.500 13l6.500 3.800"/>',
    shield: '<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/><path d="M9 12l2.200 2.200L15.200 10"/>',
    heart: '<path d="M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 20 9.500C20 15 12 20 12 20z"/>',
    card: '<rect x="3" y="6" width="18" height="12.500" rx="2"/><path d="M3 10h18M6.500 15h4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
    play: '<path d="M8 5.500v13l10.500-6.500z"/>',
    crop: '<path d="M7 3v14h14M3 7h14v14"/>',
    box: '<path d="M4 8l8-4 8 4v8.500l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8.500"/>',
    book: '<path d="M5 4.500h10a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.500a3 3 0 0 1 3-3h10"/>',
    spark: '<path d="M12 3.500l1.800 5.200 5.200 1.800-5.200 1.800L12 17.500l-1.800-5.200L5 10.500l5.200-1.800z"/><path d="M18.500 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>'
  };
  A.icon = function (name, size, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || '') + '</svg>';
  };
  A.icons = I;

  /* Illustrated waterfront for the footer: sunset, sea, coast road, palms, windmill and the van.
     Flat bands of colour rather than gradients, like a printed travel poster. */
  A.waterfront = function () {
    var hills = 'M0 196 Q120 150 260 176 T520 160 T780 182 T1010 150 T1200 172 V260 H0Z';
    var road = 'M-20 262 Q200 232 420 248 T820 240 T1220 252';
    return '<svg class="waterfront" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration of a Barbados coast road at sunset, with palm trees, a windmill and the Ward’s Tours van">' +
      '<rect width="1200" height="320" fill="#0B3A5C"/><rect y="40" width="1200" height="50" fill="#134D74"/><rect y="78" width="1200" height="44" fill="#E9825A"/><rect y="108" width="1200" height="40" fill="#F5A856"/><rect y="134" width="1200" height="30" fill="' + GOLD + '"/>' +
      '<circle cx="810" cy="150" r="54" fill="#FFE08A"/><circle cx="810" cy="150" r="40" fill="#FFF3C4"/>' +
      '<rect y="150" width="1200" height="60" fill="#0F6E8C"/><g stroke="#FFE08A" stroke-width="2" stroke-linecap="round" opacity=".75"><path d="M770 160h80M786 170h48M760 182h100M792 194h36"/></g>' +
      '<g class="sea-lines" stroke="' + TURQ + '" stroke-width="1.6" stroke-linecap="round" opacity=".7" fill="none"><path d="M40 168q14-6 28 0t28 0M250 180q14-6 28 0t28 0M460 166q14-6 28 0t28 0M980 172q14-6 28 0t28 0M1090 188q14-6 28 0t28 0M620 190q14-6 28 0t28 0"/></g>' +
      '<path d="' + hills + '" fill="#0E5A4F"/><path d="M0 214 Q200 186 420 206 T860 198 T1200 210 V320 H0Z" fill="' + GREEN + '"/>' +
      '<g transform="translate(1010 168) scale(1.5)">' + A.windmillShape('#0B4038', '#0B4038') + '</g>' +
      '<path d="M0 250 Q300 226 620 240 T1200 240 V320 H0Z" fill="#0B4038"/>' +
      '<path d="' + road + '" fill="none" stroke="#1C2B36" stroke-width="22" stroke-linecap="round"/><path id="wf-road" d="' + road + '" fill="none" stroke="' + GOLD + '" stroke-width="1.6" stroke-dasharray="14 12" opacity=".9"/>' +
      '<g class="wf-van"><g transform="translate(-34 -34)">' + A.vanShape('#F4F7FA') + '</g></g>' +
      '<g class="wf-palms" fill="#062338"><g transform="translate(70 96) scale(.72)">' + palmInner() + '</g><g transform="translate(250 150) scale(.42)">' + palmInner() + '</g><g transform="translate(1130 104) scale(-.7 .7)">' + palmInner() + '</g><g transform="translate(600 168) scale(-.36 .36)">' + palmInner() + '</g></g>' +
      '<path d="M0 290 Q300 276 600 286 T1200 282 V320 H0Z" fill="#062338"/></svg>';
  };
  function palmInner() {
    return '<path d="M96 300c2-70 6-128 22-196l8 2c-12 66-14 124-12 194z"/><g class="fronds"><path d="M122 106C96 70 60 62 22 76c34-2 62 8 82 34z"/><path d="M122 106c-8-44-36-72-76-82 30 18 48 44 58 86z"/><path d="M122 106c10-42 40-64 78-66-30 12-50 34-62 70z"/><path d="M122 106c30-26 58-28 78-12-26-4-46 2-66 20z"/><path d="M122 106c-30-8-60 6-80 40 22-20 46-28 76-28z"/><path d="M122 106c26 2 46 22 54 56-12-24-30-38-58-44z"/></g>';
  }

  /* Tropical leaf cluster used to frame a section corner. */
  A.foliage = function (o) {
    o = o || {}; var c = o.color || GREEN, c2 = o.color2 || '#0E5A4F';
    var leaf = function (r, s, col) { return '<g transform="rotate(' + r + ') scale(' + s + ')"><path d="M0 0C-26-40-22-104 0-150 22-104 26-40 0 0z" fill="' + col + '"/><path d="M0 0V-140M0-30l-14-14M0-30l14-14M0-60l-17-16M0-60l17-16M0-92l-15-15M0-92l15-15" stroke="' + IVORY + '" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/></g>'; };
    return '<svg class="foliage' + (o.cls ? ' ' + o.cls : '') + '" viewBox="-170 -170 340 180" aria-hidden="true">' + leaf(-58, 1, c2) + leaf(-28, 1.1, c) + leaf(4, .95, c2) + leaf(34, 1.05, c) + leaf(62, .9, c2) + '</svg>';
  };

  A.colors = { MID: MID, BLUE: BLUE, TURQ: TURQ, GOLD: GOLD, IVORY: IVORY, GREEN: GREEN };
  root.WTA = A;
  if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
