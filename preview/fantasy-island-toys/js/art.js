/* Fantasy Island Toys concept: every illustration on the site, as SVG strings.
   Works in Node (build.js inlines it) and in the browser (window.FIT_ART). */
(function (root) {
  const C = {
    ink: '#1B2C6B', cherry: '#E0262F', cherryInk: '#C8102E', sun: '#FFC629', sun2: '#FFE07A',
    sky: '#4DB5EC', sky2: '#BFE6FB', mint: '#8EE3C0', mint2: '#D3F5E6', cream: '#FFF6E3', paper: '#FFFDF7',
    wood: '#E9B872', woodDark: '#B9803E', sand: '#F6D58E', sandDark: '#E3B865', pink: '#F49AC1', purple: '#9C6ADE',
  };
  const S = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const s2 = `stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;

  /* ---------- small icons, drawn in a 96 x 96 box ---------- */
  const I = {};
  I.rattle = `<circle cx="40" cy="36" r="22" fill="${C.sun}" ${S}/><circle cx="40" cy="36" r="10" fill="${C.cherry}" ${S}/><path d="M54 52 L74 72" ${S} stroke-width="9"/><path d="M54 52 L74 72" stroke="${C.sky}" stroke-width="4" stroke-linecap="round"/><circle cx="77" cy="75" r="7" fill="${C.mint}" ${S}/><circle cx="33" cy="28" r="3" fill="#fff"/>`;
  I.rings = `<rect x="44" y="10" width="8" height="70" rx="4" fill="${C.wood}" ${S}/><ellipse cx="48" cy="76" rx="32" ry="9" fill="${C.cherry}" ${S}/><ellipse cx="48" cy="63" rx="26" ry="8" fill="${C.sun}" ${S}/><ellipse cx="48" cy="51" rx="20" ry="7" fill="${C.mint}" ${S}/><ellipse cx="48" cy="40" rx="14" ry="6" fill="${C.sky}" ${S}/><circle cx="48" cy="22" r="8" fill="${C.cherry}" ${S}/>`;
  I.blocks = `<rect x="12" y="50" width="34" height="34" rx="4" fill="${C.cherry}" ${S}/><rect x="50" y="50" width="34" height="34" rx="4" fill="${C.sky}" ${S}/><rect x="31" y="14" width="34" height="34" rx="4" fill="${C.sun}" ${S} transform="rotate(-6 48 31)"/><text x="29" y="76" font-family="Bagel Fat One" font-size="22" fill="#fff" text-anchor="middle">A</text><text x="67" y="76" font-family="Bagel Fat One" font-size="22" fill="#fff" text-anchor="middle">B</text><text x="48" y="40" font-family="Bagel Fat One" font-size="22" fill="${C.ink}" text-anchor="middle" transform="rotate(-6 48 31)">C</text>`;
  I.scooter = `<path d="M22 70 H64 L70 22" fill="none" ${S} stroke-width="6"/><path d="M22 70 H64 L70 22" fill="none" stroke="${C.cherry}" stroke-width="2"/><path d="M60 22 H80" ${S} stroke-width="6"/><rect x="18" y="62" width="48" height="10" rx="5" fill="${C.sky}" ${S}/><circle cx="24" cy="78" r="9" fill="${C.sun}" ${S}/><circle cx="68" cy="78" r="9" fill="${C.sun}" ${S}/><circle cx="24" cy="78" r="3" fill="${C.ink}"/><circle cx="68" cy="78" r="3" fill="${C.ink}"/>`;
  I.robot = `<path d="M48 10 V20" ${S}/><circle cx="48" cy="9" r="4" fill="${C.cherry}" ${S}/><rect x="26" y="20" width="44" height="30" rx="8" fill="${C.sky}" ${S}/><circle cx="39" cy="35" r="5" fill="#fff" ${s2}/><circle cx="57" cy="35" r="5" fill="#fff" ${s2}/><path d="M41 44 H55" ${s2}/><rect x="30" y="54" width="36" height="28" rx="6" fill="${C.mint}" ${S}/><rect x="40" y="61" width="16" height="9" rx="2" fill="${C.sun}" ${s2}/><path d="M30 60 L18 70 M66 60 L78 70" ${S} stroke-width="5"/><rect x="34" y="82" width="10" height="8" fill="${C.ink}"/><rect x="52" y="82" width="10" height="8" fill="${C.ink}"/>`;
  I.cube = `<path d="M48 12 L80 28 L80 66 L48 84 L16 66 L16 28 Z" fill="${C.sun}" ${S}/><path d="M48 12 L80 28 L48 44 L16 28 Z" fill="${C.cherry}" ${S}/><path d="M48 44 V84 M16 28 L48 44 L80 28" ${S}/><path d="M27 22 L59 38 M37 17 L69 33 M27 34 L59 18 M37 39 L69 23" ${s2}/><path d="M16 41 L48 57 L80 41 M16 54 L48 70 L80 54 M27 34 V72 M37 39 V78 M59 38 V78 M69 33 V72" ${s2}/><path d="M48 44 L80 28 L80 66 L48 84 Z" fill="${C.sky}" fill-opacity=".85"/><path d="M59 38 V78 M69 33 V72 M48 57 L80 41 M48 70 L80 54" ${s2}/>`;
  I.skate = `<path d="M10 52 Q14 42 24 42 H72 Q82 42 86 52" fill="none" ${S}/><path d="M12 50 Q16 44 24 44 H72 Q80 44 84 50 L80 56 H16 Z" fill="${C.cherry}" ${S}/><path d="M30 50 H66" stroke="${C.sun}" stroke-width="4" stroke-linecap="round"/><path d="M28 56 V64 M68 56 V64" ${S}/><circle cx="24" cy="70" r="8" fill="${C.mint}" ${S}/><circle cx="34" cy="70" r="8" fill="${C.mint}" ${S}/><circle cx="62" cy="70" r="8" fill="${C.mint}" ${S}/><circle cx="72" cy="70" r="8" fill="${C.mint}" ${S}/>`;
  I.puzzle = `<path d="M16 28 H36 Q32 16 44 14 Q56 16 52 28 H72 V46 Q84 42 86 54 Q84 66 72 62 V80 H52 Q56 70 44 68 Q32 70 36 80 H16 V62 Q28 66 28 54 Q28 42 16 46 Z" fill="${C.mint}" ${S}/><circle cx="44" cy="48" r="5" fill="${C.cherry}"/><circle cx="58" cy="40" r="3" fill="#fff"/>`;
  I.bricks = `<rect x="14" y="52" width="68" height="26" rx="4" fill="${C.cherry}" ${S}/><rect x="20" y="44" width="12" height="8" rx="2" fill="${C.cherry}" ${S}/><rect x="42" y="44" width="12" height="8" rx="2" fill="${C.cherry}" ${S}/><rect x="64" y="44" width="12" height="8" rx="2" fill="${C.cherry}" ${S}/><rect x="28" y="22" width="40" height="22" rx="4" fill="${C.sun}" ${S}/><rect x="33" y="14" width="11" height="8" rx="2" fill="${C.sun}" ${S}/><rect x="52" y="14" width="11" height="8" rx="2" fill="${C.sun}" ${S}/>`;
  I.engine = `<rect x="16" y="40" width="44" height="28" rx="5" fill="${C.cherry}" ${S}/><rect x="54" y="24" width="26" height="44" rx="4" fill="${C.sky}" ${S}/><rect x="50" y="18" width="34" height="8" rx="3" fill="${C.sun}" ${S}/><rect x="60" y="32" width="14" height="12" rx="2" fill="#fff" ${s2}/><rect x="22" y="26" width="10" height="14" fill="${C.ink}"/><path d="M18 26 h18" ${S} stroke-width="5"/><path d="M8 68 L16 56 V68 Z" fill="${C.sun}" ${S}/><circle cx="28" cy="72" r="9" fill="${C.sun}" ${S}/><circle cx="66" cy="72" r="9" fill="${C.sun}" ${S}/><circle cx="28" cy="72" r="3" fill="${C.ink}"/><circle cx="66" cy="72" r="3" fill="${C.ink}"/>`;
  I.palette = `<path d="M48 14 C24 14 10 30 12 50 C14 70 32 82 50 80 C60 79 60 70 54 66 C48 62 52 54 60 56 C72 58 86 52 84 38 C82 22 66 14 48 14 Z" fill="${C.sun2}" ${S}/><circle cx="34" cy="36" r="7" fill="${C.cherry}" ${s2}/><circle cx="54" cy="28" r="7" fill="${C.sky}" ${s2}/><circle cx="70" cy="40" r="6" fill="${C.mint}" ${s2}/><circle cx="28" cy="56" r="6" fill="${C.purple}" ${s2}/><path d="M60 84 L86 56" ${S} stroke-width="7"/><path d="M60 84 L86 56" stroke="${C.wood}" stroke-width="3" stroke-linecap="round"/><path d="M84 58 L90 50" stroke="${C.cherry}" stroke-width="6" stroke-linecap="round"/>`;
  I.dice = `<rect x="12" y="34" width="40" height="40" rx="8" fill="${C.cherry}" ${S} transform="rotate(-10 32 54)"/><g fill="#fff" transform="rotate(-10 32 54)"><circle cx="23" cy="45" r="4"/><circle cx="32" cy="54" r="4"/><circle cx="41" cy="63" r="4"/></g><rect x="46" y="18" width="38" height="38" rx="8" fill="#fff" ${S} transform="rotate(12 65 37)"/><g fill="${C.ink}" transform="rotate(12 65 37)"><circle cx="56" cy="28" r="3.6"/><circle cx="74" cy="28" r="3.6"/><circle cx="56" cy="46" r="3.6"/><circle cx="74" cy="46" r="3.6"/><circle cx="65" cy="37" r="3.6"/></g>`;
  I.microscope = `<rect x="18" y="76" width="60" height="10" rx="4" fill="${C.wood}" ${S}/><path d="M60 76 C78 70 80 46 62 38" fill="none" ${S} stroke-width="7"/><path d="M60 76 C78 70 80 46 62 38" fill="none" stroke="${C.sky}" stroke-width="3"/><rect x="38" y="16" width="16" height="40" rx="4" fill="${C.cherry}" ${S} transform="rotate(-28 46 36)"/><rect x="28" y="8" width="18" height="10" rx="3" fill="${C.ink}" transform="rotate(-28 37 13)"/><rect x="30" y="60" width="34" height="6" rx="2" fill="${C.mint}" ${S}/><circle cx="58" cy="54" r="3" fill="${C.sun}"/>`;
  I.kite = `<path d="M48 8 L78 40 L48 80 L18 40 Z" fill="${C.sun}" ${S}/><path d="M48 8 L48 80" ${S}/><path d="M18 40 H78" ${S}/><path d="M48 8 L78 40 L48 40 Z" fill="${C.cherry}"/><path d="M48 40 L48 80 L18 40 Z" fill="${C.sky}"/><path d="M48 8 L78 40 L48 80 L18 40 Z" fill="none" ${S}/><path d="M48 80 Q40 86 48 90 Q56 94 50 98" fill="none" ${s2}/><path d="M44 86 l-6 -3 l1 7 Z M52 93 l6 -3 l-1 7 Z" fill="${C.mint}" ${s2}/>`;
  I.ball = `<circle cx="48" cy="50" r="34" fill="#fff" ${S}/><path d="M48 16 C30 30 30 70 48 84" fill="${C.cherry}"/><path d="M48 16 C66 30 66 70 48 84" fill="${C.sky}"/><path d="M48 16 C40 30 40 70 48 84 C56 70 56 30 48 16 Z" fill="${C.sun}"/><circle cx="48" cy="50" r="34" fill="none" ${S}/><path d="M48 16 C30 30 30 70 48 84 M48 16 C66 30 66 70 48 84 M48 16 C40 30 40 70 48 84 M48 16 C56 30 56 70 48 84" fill="none" ${s2}/><circle cx="48" cy="16" r="4" fill="${C.ink}"/>`;
  I.whale = `<path d="M12 56 C12 36 34 28 54 34 C66 38 74 48 80 42 C84 38 82 30 88 30 C90 40 86 52 78 58 C70 70 54 76 36 74 C20 72 12 66 12 56 Z" fill="${C.sky}" ${S}/><path d="M16 62 C30 70 52 70 70 62" fill="none" ${s2}/><path d="M16 62 C30 70 52 70 70 62 C60 72 44 74 30 72 C22 70 18 66 16 62 Z" fill="${C.sky2}"/><circle cx="30" cy="50" r="3.5" fill="${C.ink}"/><path d="M38 30 C36 20 30 18 28 12 M38 30 C40 20 46 16 48 10" fill="none" ${s2}/><circle cx="28" cy="11" r="3" fill="${C.sky}"/><circle cx="48" cy="9" r="3" fill="${C.sky}"/>`;
  I.dino = `<path d="M14 74 C14 60 24 52 36 52 C40 40 46 26 60 24 C72 22 82 28 82 36 C82 42 76 44 70 42 C64 40 62 46 62 52 C70 56 76 64 76 74 Z" fill="${C.mint}" ${S}/><path d="M26 74 V84 M62 74 V84" ${S} stroke-width="7"/><path d="M14 66 C8 64 4 58 6 52" fill="none" ${S}/><circle cx="70" cy="32" r="3.5" fill="${C.ink}"/><path d="M44 30 l4 -8 l4 7 M50 40 l6 -6 l2 8 M36 50 l2 -9 l6 6" fill="${C.sun}" ${s2}/><path d="M74 38 Q78 40 80 37" fill="none" ${s2}/>`;
  I.rocket = `<path d="M48 8 C64 20 68 44 62 66 H34 C28 44 32 20 48 8 Z" fill="#fff" ${S}/><path d="M48 8 C56 14 60 22 62 30 H34 C36 22 40 14 48 8 Z" fill="${C.cherry}" ${S}/><circle cx="48" cy="44" r="8" fill="${C.sky}" ${S}/><path d="M34 52 L20 70 L34 66 Z M62 52 L76 70 L62 66 Z" fill="${C.cherry}" ${S}/><path d="M38 66 L42 84 L48 74 L54 84 L58 66 Z" fill="${C.sun}" ${S}/><circle cx="20" cy="20" r="2.5" fill="${C.sun}"/><circle cx="80" cy="28" r="2" fill="${C.sun}"/><circle cx="76" cy="12" r="2.5" fill="${C.sun}"/>`;
  I.cupcake = `<path d="M24 50 H72 L64 84 H32 Z" fill="${C.sky}" ${S}/><path d="M36 50 L38 84 M48 50 V84 M60 50 L58 84" ${s2}/><path d="M18 50 C16 40 26 34 32 36 C32 26 44 20 50 26 C56 20 70 26 68 36 C76 34 82 44 78 50 Z" fill="${C.pink}" ${S}/><circle cx="50" cy="18" r="7" fill="${C.cherry}" ${S}/><path d="M50 11 Q54 4 60 6" fill="none" ${s2}/><g fill="${C.sun}"><rect x="34" y="38" width="6" height="3" rx="1.5" transform="rotate(30 37 39)"/><rect x="56" y="40" width="6" height="3" rx="1.5" transform="rotate(-20 59 41)"/><rect x="46" y="32" width="6" height="3" rx="1.5"/></g>`;
  I.crown = `<path d="M14 70 L18 30 L34 48 L48 20 L62 48 L78 30 L82 70 Z" fill="${C.sun}" ${S}/><rect x="14" y="68" width="68" height="14" rx="4" fill="${C.sun}" ${S}/><circle cx="18" cy="28" r="5" fill="${C.pink}" ${S}/><circle cx="48" cy="18" r="6" fill="${C.cherry}" ${S}/><circle cx="78" cy="28" r="5" fill="${C.pink}" ${S}/><circle cx="34" cy="75" r="4" fill="${C.sky}" ${s2}/><circle cx="48" cy="75" r="4" fill="${C.mint}" ${s2}/><circle cx="62" cy="75" r="4" fill="${C.sky}" ${s2}/>`;
  I.unicorn = `<path d="M30 84 C26 66 28 46 40 36 C46 30 56 28 64 32 C74 36 80 46 78 54 C76 60 70 60 66 58 C60 56 56 60 58 68 C60 74 62 80 62 84 Z" fill="#fff" ${S}/><path d="M56 30 L66 6 L64 32" fill="${C.sun}" ${S}/><path d="M59 22 L65 20 M58 27 L64 25" ${s2}/><path d="M40 36 C30 34 22 44 24 56 C18 60 20 72 28 74 C26 64 30 50 40 42 Z" fill="${C.purple}" ${S}/><path d="M44 34 C38 28 30 30 28 36" fill="${C.pink}" ${s2}/><circle cx="62" cy="44" r="3.5" fill="${C.ink}"/><circle cx="70" cy="54" r="2" fill="${C.pink}"/><path d="M50 30 L48 22 L54 28" fill="#fff" ${s2}/>`;
  I.suitcase = `<rect x="14" y="30" width="68" height="50" rx="8" fill="${C.cherry}" ${S}/><path d="M36 30 V22 Q36 16 42 16 H54 Q60 16 60 22 V30" fill="none" ${S}/><path d="M14 48 H82" ${S}/><rect x="42" y="44" width="12" height="8" rx="2" fill="${C.sun}" ${s2}/><circle cx="28" cy="64" r="7" fill="${C.sun2}" ${s2}/><rect x="56" y="58" width="16" height="12" rx="3" fill="${C.mint}" ${s2} transform="rotate(-10 64 64)"/><circle cx="24" cy="84" r="4" fill="${C.ink}"/><circle cx="72" cy="84" r="4" fill="${C.ink}"/>`;
  I.squish = `<path d="M16 54 C14 30 34 16 50 18 C68 20 82 34 80 54 C78 72 64 82 48 82 C30 82 18 72 16 54 Z" fill="${C.pink}" ${S}/><path d="M28 40 C32 32 40 28 46 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><circle cx="38" cy="52" r="4" fill="${C.ink}"/><circle cx="60" cy="52" r="4" fill="${C.ink}"/><path d="M42 62 Q49 68 56 62" fill="none" ${s2}/><path d="M8 40 L14 44 M6 56 H12 M88 40 L82 44 M90 56 H84" ${s2}/>`;
  I.bear = `<circle cx="26" cy="26" r="12" fill="${C.wood}" ${S}/><circle cx="70" cy="26" r="12" fill="${C.wood}" ${S}/><circle cx="26" cy="26" r="5" fill="${C.pink}"/><circle cx="70" cy="26" r="5" fill="${C.pink}"/><circle cx="48" cy="52" r="32" fill="${C.wood}" ${S}/><ellipse cx="48" cy="62" rx="14" ry="11" fill="${C.cream}" ${s2}/><path d="M43 58 Q48 54 53 58 Q48 63 43 58 Z" fill="${C.ink}"/><path d="M48 62 V67 M42 68 Q48 72 54 68" fill="none" ${s2}/><circle cx="36" cy="46" r="4" fill="${C.ink}"/><circle cx="60" cy="46" r="4" fill="${C.ink}"/><path d="M30 76 Q48 90 66 76" fill="none" stroke="${C.cherry}" stroke-width="6" stroke-linecap="round"/>`;
  I.house = `<path d="M14 44 L48 14 L82 44" fill="${C.cherry}" ${S}/><path d="M14 44 L48 14 L82 44 Z" fill="${C.cherry}" ${S}/><rect x="20" y="44" width="56" height="40" fill="${C.sun2}" ${S}/><rect x="28" y="52" width="14" height="12" fill="${C.sky}" ${s2}/><rect x="54" y="52" width="14" height="12" fill="${C.sky}" ${s2}/><path d="M42 84 V68 H54 V84" fill="${C.mint}" ${S}/><circle cx="48" cy="34" r="5" fill="#fff" ${s2}/><rect x="62" y="20" width="8" height="14" fill="${C.wood}" ${s2}/>`;
  I.wand = `<path d="M22 82 L56 40" ${S} stroke-width="8"/><path d="M22 82 L56 40" stroke="${C.purple}" stroke-width="4" stroke-linecap="round"/><path d="M62 12 L68 28 L86 28 L72 38 L78 56 L62 45 L46 56 L52 38 L38 28 L56 28 Z" fill="${C.sun}" ${S}/><circle cx="24" cy="30" r="3" fill="${C.pink}"/><circle cx="84" cy="70" r="3" fill="${C.sky}"/><path d="M30 18 v8 M26 22 h8" ${s2}/>`;
  I.book = `<path d="M48 26 C38 18 22 18 10 22 V78 C22 74 38 74 48 82 Z" fill="#fff" ${S}/><path d="M48 26 C58 18 74 18 86 22 V78 C74 74 58 74 48 82 Z" fill="${C.sun2}" ${S}/><path d="M18 34 C26 32 34 32 40 36 M18 46 C26 44 34 44 40 48 M18 58 C26 56 34 56 40 60" fill="none" stroke="${C.sky}" stroke-width="3" stroke-linecap="round"/><path d="M58 40 l6 -8 l6 8 l-6 8 Z" fill="${C.cherry}" ${s2}/><path d="M56 60 C64 56 72 56 78 60" fill="none" stroke="${C.mint}" stroke-width="3" stroke-linecap="round"/>`;
  I.drum = `<ellipse cx="48" cy="40" rx="32" ry="12" fill="${C.cream}" ${S}/><path d="M16 40 V68 C16 76 30 82 48 82 C66 82 80 76 80 68 V40" fill="${C.cherry}" ${S}/><path d="M16 40 C16 48 30 52 48 52 C66 52 80 48 80 40" fill="none" ${S}/><path d="M22 50 L34 78 L48 52 L62 78 L74 50" fill="none" stroke="${C.sun}" stroke-width="3.5" stroke-linejoin="round"/><path d="M34 14 L46 34 M68 12 L56 34" ${S} stroke-width="5"/><circle cx="33" cy="12" r="5" fill="${C.wood}" ${s2}/><circle cx="69" cy="10" r="5" fill="${C.wood}" ${s2}/>`;
  I.yoyo = `<circle cx="48" cy="58" r="26" fill="${C.cherry}" ${S}/><circle cx="48" cy="58" r="15" fill="${C.sun}" ${s2}/><circle cx="48" cy="58" r="5" fill="${C.ink}"/><path d="M48 58 C48 40 50 22 62 10" fill="none" ${s2}/><circle cx="64" cy="8" r="4" fill="${C.sky}" ${s2}/><path d="M28 42 A26 26 0 0 1 40 34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  I.sailboat = `<path d="M14 64 H82 L72 80 H24 Z" fill="${C.cherry}" ${S}/><path d="M48 64 V10" ${S}/><path d="M50 12 L78 58 H50 Z" fill="#fff" ${S}/><path d="M46 20 L22 58 H46 Z" fill="${C.sky}" ${S}/><path d="M48 10 L60 14 L48 18" fill="${C.sun}" ${s2}/><path d="M6 86 Q14 82 22 86 T38 86 T54 86 T70 86 T86 86" fill="none" stroke="${C.sky}" stroke-width="3" stroke-linecap="round"/>`;
  I.heart = `<path d="M48 82 C30 68 12 54 12 36 C12 24 22 16 32 16 C40 16 46 22 48 28 C50 22 56 16 64 16 C74 16 84 24 84 36 C84 54 66 68 48 82 Z" fill="${C.cherry}" ${S}/>`;
  I.gift = `<rect x="16" y="40" width="64" height="44" rx="4" fill="${C.sky}" ${S}/><rect x="12" y="30" width="72" height="14" rx="4" fill="${C.sky}" ${S}/><path d="M48 30 V84" stroke="${C.cherry}" stroke-width="10"/><path d="M48 30 V84" ${s2} fill="none"/><path d="M48 30 C38 14 22 20 30 28 C34 32 44 30 48 30 C52 30 62 32 66 28 C74 20 58 14 48 30 Z" fill="${C.cherry}" ${S}/>`;
  I.pail = `<path d="M18 34 H78 L70 84 H26 Z" fill="${C.cherry}" ${S}/><ellipse cx="48" cy="34" rx="30" ry="7" fill="${C.ink}"/><path d="M22 48 H74" stroke="${C.sun}" stroke-width="6"/><path d="M18 34 C18 8 78 8 78 34" fill="none" ${S}/><circle cx="40" cy="64" r="6" fill="#fff"/><path d="M52 58 l3 6 l6 1 l-4 4 l1 6 l-6 -3 l-6 3 l1 -6 l-4 -4 l6 -1 Z" fill="${C.sun}"/>`;

  const AGE_ICON = { baby: 'rattle', toddler: 'rings', preschool: 'blocks', little: 'scooter', big: 'robot', tween: 'cube', teen: 'skate', kidult: 'puzzle' };
  const INTEREST_ICON = {
    building: 'bricks', 'things-that-go': 'engine', art: 'palette', games: 'dice', learning: 'microscope', outdoors: 'kite',
    sports: 'ball', ocean: 'whale', dinosaurs: 'dino', space: 'rocket', cooking: 'cupcake', princess: 'crown', unicorn: 'unicorn',
    travel: 'suitcase', trends: 'squish', plush: 'bear', dolls: 'house', pretend: 'wand', books: 'book', music: 'drum',
    nostalgia: 'yoyo', local: 'sailboat',
  };

  function icon(name, cls, label) {
    const a = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
    return `<svg class="${cls || 'ic'}" viewBox="0 0 96 96" ${a}>${I[name] || ''}</svg>`;
  }

  /* an interest icon resting on its own little island */
  function island(name, seed) {
    const tilt = [-4, 3, -2, 5, -3, 2][seed % 6];
    const palm = seed % 4 === 1;
    return `<svg class="isle" viewBox="0 0 140 130" aria-hidden="true" focusable="false">
      <ellipse class="isle-water" cx="70" cy="110" rx="64" ry="14" fill="${C.sky2}"/>
      <path d="M18 110 Q30 104 42 110 T66 110" class="isle-wave" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <path d="M88 116 Q98 111 108 116 T128 116" class="isle-wave" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <path d="M26 104 C30 90 52 84 70 84 C90 84 110 90 114 104 C102 112 38 112 26 104 Z" fill="${C.sand}" ${S}/>
      <path d="M34 104 C50 109 90 109 106 104" fill="none" stroke="${C.sandDark}" stroke-width="3" stroke-linecap="round"/>
      ${palm ? `<path d="M112 96 C110 80 112 66 118 56" fill="none" stroke="${C.woodDark}" stroke-width="4" stroke-linecap="round"/><path d="M118 56 C108 50 100 54 98 60 M118 56 C126 48 134 52 136 58 M118 56 C116 46 120 40 126 40" fill="none" stroke="#3FAE7C" stroke-width="5" stroke-linecap="round"/>` : ''}
      <g class="isle-toy" transform="translate(30 6) rotate(${tilt} 40 80) scale(.84)">${I[name] || ''}</g>
    </svg>`;
  }

  /* ---------- hero pieces ---------- */
  function cloud(w) {
    return `<svg class="cloud" viewBox="0 0 220 90" width="${w}" aria-hidden="true" focusable="false"><path d="M30 78 C8 78 6 50 28 48 C26 26 54 16 70 30 C78 8 118 4 128 28 C142 14 172 20 172 44 C196 40 210 66 190 78 Z" fill="#fff" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M40 70 C70 74 140 74 180 70" fill="none" stroke="${C.sky2}" stroke-width="5" stroke-linecap="round"/></svg>`;
  }
  function sun() {
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<rect x="57" y="4" width="6" height="18" rx="3" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.4" transform="rotate(${i * 30} 60 60)"/>`;
    return `<svg class="sun" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g class="sun-rays">${rays}</g><circle cx="60" cy="60" r="30" fill="${C.sun}" ${S}/><circle cx="51" cy="56" r="3" fill="${C.ink}"/><circle cx="69" cy="56" r="3" fill="${C.ink}"/><path d="M50 68 Q60 76 70 68" fill="none" ${s2}/><circle cx="46" cy="66" r="4" fill="${C.pink}" opacity=".7"/><circle cx="74" cy="66" r="4" fill="${C.pink}" opacity=".7"/></svg>`;
  }
  function kite() {
    return `<svg class="kite" viewBox="0 0 160 260" aria-hidden="true" focusable="false">
      <g class="kite-body"><path d="M80 10 L130 70 L80 150 L30 70 Z" fill="${C.sun}"/><path d="M80 10 L130 70 L80 70 Z" fill="${C.cherry}"/><path d="M80 70 L80 150 L30 70 Z" fill="${C.sky}"/><path d="M30 70 L80 70 L80 10 Z" fill="${C.mint}"/>
      <path d="M80 10 L130 70 L80 150 L30 70 Z M80 10 V150 M30 70 H130" fill="none" ${S}/>
      <g class="kite-tail"><path d="M80 150 C70 170 92 185 80 205 C70 222 88 236 80 252" fill="none" ${s2}/>
      <path d="M72 172 l-10 -6 l2 12 Z M88 172 l10 -6 l-2 12 Z" fill="${C.cherry}" ${s2}/><path d="M72 212 l-10 -6 l2 12 Z M88 212 l10 -6 l-2 12 Z" fill="${C.sky}" ${s2}/><path d="M74 244 l-10 -6 l2 12 Z M86 244 l10 -6 l-2 12 Z" fill="${C.sun}" ${s2}/></g></g>
    </svg>`;
  }
  function plane() {
    return `<svg class="plane" viewBox="0 0 120 60" aria-hidden="true" focusable="false"><path d="M4 30 L116 6 L44 40 Z" fill="#fff" ${S}/><path d="M44 40 L116 6 L56 54 Z" fill="${C.sky2}" ${S}/><path d="M44 40 L52 36 L56 54" fill="${C.sky}" ${S}/></svg>`;
  }

  /* the storefront, drawn from the real one at 335 Fairhope Ave:
     striped columns in blue, mint, yellow and red, a white sign band with red TOYS,
     an oval hanging sign over the door, and display windows */
  function storefront(windowToys) {
    const stripes = (x, w) => {
      const cols = [C.sky, C.mint, C.sun, C.cherry];
      const sw = w / 4;
      return cols.map((c, i) => `<rect x="${x + i * sw}" y="214" width="${sw}" height="262" fill="${c}"/>`).join('') +
        `<rect x="${x}" y="214" width="${w}" height="262" fill="none" ${S}/><rect x="${x - 4}" y="470" width="${w + 8}" height="34" rx="3" fill="${C.cherry}" ${S}/>`;
    };
    const glass = (x, w) => `<rect x="${x}" y="226" width="${w}" height="244" fill="${C.sky2}" ${S}/>
      <path d="M${x + 18} 236 L${x + 70} 236 L${x + 24} 300 Z" fill="#fff" opacity=".55"/><path d="M${x + w - 46} 236 L${x + w - 26} 236 L${x + w - 70} 300 L${x + w - 90} 300 Z" fill="#fff" opacity=".4"/>
      <rect x="${x + 8}" y="332" width="${w - 16}" height="9" rx="2" fill="${C.wood}" ${s2}/><rect x="${x + 8}" y="442" width="${w - 16}" height="9" rx="2" fill="${C.wood}" ${s2}/>
      <text x="${x + w / 2}" y="465" text-anchor="middle" font-family="Atkinson Hyperlegible Next, sans-serif" font-weight="700" font-size="11" letter-spacing="1" fill="#fff">toys  games  books  art</text>`;
    const slots = [];
    [[74, 288], [434, 288]].forEach(([x0]) => {
      [[0, 266], [0, 376]].forEach(([, y]) => {
        for (let i = 0; i < 3; i++) slots.push([x0 + 14 + i * 72, y]);
      });
    });
    const toys = (windowToys || []).slice(0, slots.length).map((t, i) => {
      const [x, y] = slots[i];
      return `<a class="win-toy" href="${t.href}" data-name="${t.name.replace(/"/g, '&quot;')}" data-price="${t.price}" aria-label="${t.name.replace(/"/g, '&quot;')}, ${t.price}">
        <g class="win-toy-g" style="transform-origin:${x + 30}px ${y + 66}px"><rect x="${x}" y="${y}" width="60" height="64" rx="7" fill="#fff" ${s2}/>
        <image href="${t.img}" x="${x + 4}" y="${y + 4}" width="52" height="56" preserveAspectRatio="xMidYMid meet"/></g></a>`;
    }).join('');
    let checks = '';
    for (let i = 0; i < 30; i++) checks += `<rect x="${12 + i * 23.2}" y="40" width="11.6" height="12" fill="${i % 2 ? C.sky : '#fff'}"/>`;
    let scallops = '';
    for (let i = 0; i < 17; i++) {
      const x = 8 + i * 41.5;
      scallops += `<path d="M${x} 196 Q${x + 20.75} 226 ${x + 41.5} 196 Z" fill="${i % 2 ? C.cream : C.sky}" ${S}/>`;
    }
    let awn = '';
    for (let i = 0; i < 17; i++) awn += `<rect x="${8 + i * 41.5}" y="168" width="41.5" height="28" fill="${i % 2 ? C.cream : C.sky}"/>`;
    return `<svg class="storefront" viewBox="0 0 720 520" role="img" aria-labelledby="sf-t">
      <title id="sf-t">An illustration of the Fantasy Island Toys storefront on Fairhope Avenue, with toys in the windows</title>
      <rect x="12" y="20" width="696" height="40" fill="${C.cream}" ${S}/>${checks}<rect x="12" y="40" width="696" height="12" fill="none" ${s2}/>
      <rect x="20" y="60" width="680" height="110" rx="6" fill="#fff" ${S}/>
      <text x="360" y="102" text-anchor="middle" font-family="Bagel Fat One" font-size="34" fill="${C.sky}" stroke="${C.ink}" stroke-width="1.5" paint-order="stroke">Fantasy Island</text>
      <text x="360" y="160" text-anchor="middle" font-family="Bagel Fat One" font-size="64" letter-spacing="6" fill="${C.cherry}" stroke="${C.ink}" stroke-width="2.5" paint-order="stroke">TOYS</text>
      <g class="sign-stars"><path d="M150 112 l5 10 l11 2 l-8 7 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -7 l11 -2 Z" fill="${C.sun}" ${s2}/><path d="M570 112 l5 10 l11 2 l-8 7 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -7 l11 -2 Z" fill="${C.sun}" ${s2}/></g>
      <rect x="20" y="190" width="680" height="314" fill="${C.cream}"/>
      ${awn}<rect x="8" y="168" width="705.5" height="28" fill="none" ${S}/>
      ${glass(70, 220)}${glass(430, 220)}
      ${stripes(20, 50)}${stripes(290, 30)}${stripes(400, 30)}${stripes(650, 50)}
      <rect x="320" y="262" width="80" height="214" fill="${C.sky}" ${S}/><rect x="332" y="274" width="56" height="84" rx="4" fill="${C.sky2}" ${s2}/><path d="M338 282 L360 282 L340 310 Z" fill="#fff" opacity=".6"/>
      <circle cx="388" cy="410" r="5" fill="${C.sun}" ${s2}/><rect x="332" y="378" width="56" height="84" rx="4" fill="none" ${s2}/>
      <g class="door-sign"><path d="M346 274 L360 292 L374 274" fill="none" ${s2}/><rect x="334" y="292" width="52" height="24" rx="5" fill="#fff" ${s2}/><text class="door-sign-t" x="360" y="309" text-anchor="middle" font-family="Atkinson Hyperlegible Next, sans-serif" font-weight="800" font-size="13" fill="${C.cherryInk}">OPEN</text></g>
      <g class="oval-sign"><path d="M346 222 V230 M374 222 V230" ${s2}/><ellipse cx="360" cy="242" rx="36" ry="13" fill="#fff" ${s2}/><text x="360" y="246" text-anchor="middle" font-family="Bagel Fat One" font-size="9.5" fill="${C.cherryInk}">Fantasy Island Toys</text></g>
      <rect x="310" y="476" width="100" height="10" fill="${C.cherry}" ${s2}/>
      ${scallops}
      ${toys}
    </svg>`;
  }

  function flowers() {
    const cols = [C.purple, C.pink, '#C287F0', C.pink, C.purple, '#fff', C.pink, C.purple];
    let f = '';
    for (let i = 0; i < 16; i++) {
      const x = 14 + i * 13 + (i % 2) * 4, y = 28 + (i % 3) * 7;
      f += `<g transform="translate(${x} ${y})"><circle r="7" fill="${cols[i % cols.length]}" stroke="${C.ink}" stroke-width="2"/><circle r="2.2" fill="${C.sun}"/></g>`;
    }
    return `<svg class="flowers" viewBox="0 0 230 80" aria-hidden="true" focusable="false"><path d="M8 40 C20 20 60 18 80 30 C110 14 170 16 222 40 L216 54 H14 Z" fill="#4FAE74" ${S}/>${f}<rect x="6" y="50" width="218" height="26" rx="4" fill="${C.wood}" ${S}/><path d="M20 63 H210" stroke="${C.woodDark}" stroke-width="3" stroke-linecap="round"/></svg>`;
  }

  function train() {
    const wheel = (cx) => `<g class="wheel" style="transform-origin:${cx}px 74px"><circle cx="${cx}" cy="74" r="11" fill="${C.sun}" ${S}/><path d="M${cx - 11} 74 H${cx + 11} M${cx} 63 V85" ${s2}/><circle cx="${cx}" cy="74" r="3.5" fill="${C.ink}"/></g>`;
    const hook = (x) => `<rect x="${x}" y="62" width="14" height="5" rx="2" fill="${C.ink}"/>`;
    const block = (x, y, c, l, tc) => `<rect x="${x}" y="${y}" width="28" height="28" rx="4" fill="${c}" ${S}/><text x="${x + 14}" y="${y + 21}" text-anchor="middle" font-family="Bagel Fat One" font-size="18" fill="${tc || '#fff'}">${l}</text>`;
    return `<svg class="train" viewBox="0 0 560 92" aria-hidden="true" focusable="false">
      <g class="puffs"><circle class="puff p1" cx="492" cy="14" r="8" fill="#fff" ${s2}/><circle class="puff p2" cx="480" cy="8" r="6" fill="#fff" ${s2}/><circle class="puff p3" cx="468" cy="4" r="5" fill="#fff" ${s2}/></g>
      <!-- caboose -->
      <rect x="6" y="34" width="92" height="34" rx="6" fill="${C.mint}" ${S}/><rect x="22" y="16" width="60" height="20" rx="5" fill="${C.cherry}" ${S}/><rect x="34" y="22" width="14" height="10" rx="2" fill="${C.sky2}" ${s2}/><rect x="56" y="22" width="14" height="10" rx="2" fill="${C.sky2}" ${s2}/>${wheel(28)}${wheel(76)}${hook(96)}
      <!-- block car -->
      <rect x="110" y="52" width="124" height="16" rx="4" fill="${C.wood}" ${S}/>${block(114, 24, C.cherry, 'P')}${block(144, 24, C.sky, 'L', C.ink)}${block(174, 24, C.sun, 'A', C.ink)}${block(204, 24, C.mint, 'Y', C.ink)}${wheel(132)}${wheel(212)}${hook(232)}
      <!-- ball hopper -->
      <circle cx="268" cy="38" r="11" fill="${C.cherry}" ${s2}/><circle cx="290" cy="34" r="11" fill="${C.sun}" ${s2}/><circle cx="312" cy="38" r="11" fill="${C.sky}" ${s2}/><circle cx="280" cy="26" r="9" fill="${C.pink}" ${s2}/><circle cx="302" cy="24" r="9" fill="${C.mint}" ${s2}/>
      <path d="M246 40 H334 L326 68 H254 Z" fill="${C.sky}" ${S}/><path d="M258 52 H322" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${wheel(266)}${wheel(314)}${hook(336)}
      <!-- engine -->
      <rect x="350" y="38" width="100" height="30" rx="6" fill="${C.cherry}" ${S}/><rect x="440" y="10" width="64" height="58" rx="6" fill="${C.sky}" ${S}/><rect x="434" y="4" width="76" height="10" rx="4" fill="${C.sun}" ${S}/>
      <rect x="456" y="22" width="32" height="20" rx="3" fill="${C.sky2}" ${s2}/><rect x="370" y="18" width="16" height="20" fill="${C.ink}"/><rect x="364" y="12" width="28" height="8" rx="3" fill="${C.ink}"/>
      <path d="M350 52 H448" stroke="${C.sun}" stroke-width="4"/><path d="M504 68 L524 68 L504 48 Z" fill="${C.sun}" ${S}/><circle cx="398" cy="30" r="7" fill="${C.sun}" ${s2}/>
      ${wheel(376)}${wheel(424)}${wheel(478)}
    </svg>`;
  }

  /* the Birthday Bucket: a beach pail in two layers so toys can sit "inside" */
  function bucketBack() {
    return `<svg class="bk-back" viewBox="0 0 320 300" aria-hidden="true" focusable="false">
      <path d="M44 96 C44 10 276 10 276 96" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>
      <path d="M44 96 C44 10 276 10 276 96" fill="none" stroke="${C.sun}" stroke-width="6" stroke-linecap="round"/>
      <rect x="138" y="22" width="44" height="18" rx="9" fill="${C.cherry}" stroke="${C.ink}" stroke-width="3"/>
      <ellipse cx="160" cy="112" rx="124" ry="26" fill="${C.ink}"/>
      <ellipse cx="160" cy="116" rx="114" ry="20" fill="#14215A"/>
    </svg>`;
  }
  function bucketFront() {
    return `<svg class="bk-front" viewBox="0 0 320 300" aria-hidden="true" focusable="false">
      <path d="M36 112 C36 128 284 128 284 112 L256 278 C254 290 66 290 64 278 Z" fill="${C.cherry}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M44 150 C80 160 240 160 276 150 L272 172 C236 182 84 182 48 172 Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M40 112 C40 124 280 124 280 112" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
      <rect x="104" y="196" width="112" height="58" rx="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="3" transform="rotate(-3 160 225)"/>
      <text x="160" y="220" text-anchor="middle" font-family="Bagel Fat One" font-size="17" fill="${C.cherryInk}" transform="rotate(-3 160 225)">Birthday</text>
      <text x="160" y="243" text-anchor="middle" font-family="Bagel Fat One" font-size="17" fill="${C.ink}" transform="rotate(-3 160 225)">Bucket</text>
      <path d="M72 206 l4 8 l9 1 l-6 6 l2 9 l-9 -4 l-8 4 l1 -9 l-6 -6 l9 -1 Z" fill="${C.sun}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="246" cy="214" r="9" fill="${C.sky}" stroke="${C.ink}" stroke-width="2.4"/><circle cx="236" cy="246" r="6" fill="${C.mint}" stroke="${C.ink}" stroke-width="2.4"/>
      <path d="M36 112 C36 96 284 96 284 112 C284 128 36 128 36 112 Z" fill="none" stroke="${C.ink}" stroke-width="4"/>
    </svg>`;
  }

  /* wooden toy-train car used on the history timeline */
  function timelineCar(color, roof) {
    return `<svg class="tl-car" viewBox="0 0 220 60" aria-hidden="true" focusable="false" preserveAspectRatio="none"><rect x="6" y="6" width="208" height="30" rx="6" fill="${color}" stroke="${C.ink}" stroke-width="3"/><path d="M20 21 H200" stroke="${roof}" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="44" r="11" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/><circle cx="174" cy="44" r="11" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/><circle cx="46" cy="44" r="3.5" fill="${C.ink}"/><circle cx="174" cy="44" r="3.5" fill="${C.ink}"/></svg>`;
  }

  const api = { C, I, icon, island, cloud, sun, kite, plane, storefront, flowers, train, bucketBack, bucketFront, timelineCar, AGE_ICON, INTEREST_ICON };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FIT_ART = api;
})(typeof window !== 'undefined' ? window : globalThis);
