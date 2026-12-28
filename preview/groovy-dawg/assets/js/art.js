// All original illustration for the Groovy Dawg concept, as SVG strings.
// Works in Node (build.js) and the browser (window.GDArt).
(function (root) {
  const INK = '#2B1250';
  const C = {
    tang: '#FF7A21', turq: '#14BDB8', sun: '#FFC62E', pink: '#FF6BA8', 'cream-2': '#FFE6BD',
    purple: '#7B3FBF', cream: '#FFF3DE', ink: INK, white: '#FFFDF8', brown: '#B4692F', brownD: '#8A4A1E'
  };

  // Shapes drawn twice: a thick ink pass, then the fill pass, so overlapping
  // parts merge into one sticker-like silhouette with a single outline.
  function merged(shapes, w) {
    const outline = shapes.map(s => s.replace(/fill="[^"]*"/, `fill="${INK}"`).replace('/>', ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`)).join('');
    return `<g>${outline}</g><g>${shapes.join('')}</g>`;
  }

  // The dog: a long-eared pup with 70s shades and a four-colour cap, facing left.
  function dog(opts = {}) {
    const id = opts.id || 'gd';
    const tongue = opts.tongue !== false;
    const head = merged([
      // back ear peeking behind the head
      `<path fill="${C.brownD}" d="M150 84 C178 92 196 128 192 170 C190 188 174 192 166 178 C156 160 150 128 140 104 Z"/>`,
      // skull
      `<ellipse fill="${C.white}" cx="128" cy="114" rx="50" ry="48"/>`,
      // snout
      `<ellipse fill="${C.white}" cx="80" cy="142" rx="44" ry="27" transform="rotate(-14 80 142)"/>`,
      // cheek / jaw
      `<ellipse fill="${C.white}" cx="116" cy="152" rx="36" ry="26"/>`
    ], 11);
    const patch = `<path fill="${C.brown}" d="M132 70 C160 70 178 92 176 120 C164 112 150 112 140 100 C134 92 128 82 132 70 Z" opacity=".95"/>`;
    const frontEar = merged([
      `<path fill="${C.brown}" d="M160 82 C186 96 196 140 186 182 C182 200 162 204 156 186 C150 166 156 132 146 104 Z"/>`
    ], 10);
    const earShade = `<path d="M170 110 C178 132 178 160 172 182" fill="none" stroke="${C.brownD}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    const mouth = `
      <path d="M58 158 C78 172 108 176 138 160" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      ${tongue ? `<path d="M96 168 C94 186 100 200 112 200 C124 200 128 186 124 168 Z" fill="${C.pink}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M110 174 L111 190" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".55"/>` : ''}
      <path d="M134 154 C140 156 144 162 142 168" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    const nose = `<ellipse cx="42" cy="128" rx="16" ry="12" fill="${INK}" transform="rotate(-14 42 128)"/>
      <ellipse cx="36" cy="123" rx="5" ry="3" fill="#fff" opacity=".8" transform="rotate(-14 36 123)"/>`;
    const glasses = `
      <defs><linearGradient id="${id}-lens" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${C.turq}"/><stop offset=".55" stop-color="${C.purple}"/><stop offset="1" stop-color="${C.pink}"/></linearGradient></defs>
      <path d="M100 100 L120 96" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M156 92 L178 90" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <rect x="66" y="92" width="40" height="30" rx="13" fill="url(#${id}-lens)" stroke="${INK}" stroke-width="7" transform="rotate(-8 86 107)"/>
      <rect x="116" y="84" width="44" height="32" rx="14" fill="url(#${id}-lens)" stroke="${INK}" stroke-width="7" transform="rotate(-8 138 100)"/>
      <path d="M74 100 L84 96" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>
      <path d="M125 92 L136 88" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
    // cap: dome in four panels + brim pointing forward-left
    const cap = `
      <g stroke="${INK}" stroke-width="8" stroke-linejoin="round">
        <path d="M84 80 C84 40 116 22 144 26 C170 30 186 52 182 80 Z" fill="${INK}"/>
      </g>
      <clipPath id="${id}-cap"><path d="M84 80 C84 40 116 22 144 26 C170 30 186 52 182 80 Z"/></clipPath>
      <g clip-path="url(#${id}-cap)">
        <rect x="70" y="10" width="40" height="80" fill="${C.tang}"/>
        <rect x="110" y="10" width="26" height="80" fill="${C.sun}"/>
        <rect x="136" y="10" width="24" height="80" fill="${C.turq}"/>
        <rect x="160" y="10" width="40" height="80" fill="${C.pink}"/>
      </g>
      <path d="M84 80 C84 40 116 22 144 26 C170 30 186 52 182 80 Z" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M110 30 C108 46 108 64 110 80 M136 25 C138 44 138 62 136 80 M160 32 C164 48 164 64 160 80" fill="none" stroke="${INK}" stroke-width="3.5" opacity=".6"/>
      <path d="M92 80 C70 78 40 82 26 92 C40 98 72 98 100 92 Z" fill="${C.purple}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="140" cy="24" r="6" fill="${C.sun}" stroke="${INK}" stroke-width="4"/>`;
    const collar = `<path d="M96 176 C112 186 140 186 158 172" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
      <path d="M96 176 C112 186 140 186 158 172" fill="none" stroke="${C.turq}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="128" cy="192" r="10" fill="${C.sun}" stroke="${INK}" stroke-width="5"/>`;
    return `${collar}${head}${patch}${frontEar}${earShade}${nose}${mouth}${glasses}${cap}`;
  }

  function dogSvg(opts = {}) {
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    const label = opts.label ? `role="img" aria-label="${opts.label}"` : 'aria-hidden="true" focusable="false"';
    return `<svg${cls} viewBox="10 10 200 205" ${label}>${dog(opts)}</svg>`;
  }

  // A balloon with a curly string; colour is a palette key or hex.
  function balloon(color, opts = {}) {
    const col = C[color] || color;
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    return `<svg${cls} viewBox="0 0 60 150" aria-hidden="true" focusable="false">
      <path d="M30 76 C26 90 36 98 30 110 C24 122 34 130 30 148" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
      <path d="M30 4 C48 4 58 20 58 36 C58 56 42 72 30 74 C18 72 2 56 2 36 C2 20 12 4 30 4 Z" fill="${col}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M25 72 L35 72 L32 79 L28 79 Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M16 24 C18 16 24 12 30 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    </svg>`;
  }

  // 70s sunburst rays (alternating colours), centred.
  function sunburst(n = 24, colors = ['tang', 'sun', 'pink', 'turq'], opts = {}) {
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    let rays = '';
    for (let i = 0; i < n; i++) {
      const off = 0.07, a0 = (i / n) * Math.PI * 2 + off, a1 = ((i + 0.5) / n) * Math.PI * 2 + off;
      const r = 1000;
      rays += `<path d="M0 0 L${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)} L${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)} Z" fill="${C[colors[i % colors.length]] || colors[i % colors.length]}"/>`;
    }
    return `<svg${cls} viewBox="-1000 -1000 2000 2000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${rays}</svg>`;
  }

  // Groovy rainbow stripes that flow in a wave. Used as a band across sections.
  function waveBand(opts = {}) {
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    const cols = opts.colors || ['purple', 'pink', 'tang', 'sun', 'turq'];
    const sw = opts.stripe || 22;
    let paths = '';
    cols.forEach((c, i) => {
      const y = 40 + i * sw;
      paths += `<path d="M-20 ${y} C 180 ${y - 60}, 300 ${y + 60}, 500 ${y} S 820 ${y - 60}, 1020 ${y} S 1340 ${y + 60}, 1460 ${y}" fill="none" stroke="${C[c] || c}" stroke-width="${sw + 0.5}"/>`;
    });
    const h = 80 + cols.length * sw;
    return `<svg${cls} viewBox="0 0 1440 ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${paths}</svg>`;
  }

  // A soft wavy edge for the top or bottom of a section.
  function waveEdge(color, opts = {}) {
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    const flip = opts.flip ? ' style="transform:scaleY(-1)"' : '';
    return `<svg${cls}${flip} viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 30 C 120 0, 240 0, 360 30 S 600 60, 720 30 S 960 0, 1080 30 S 1320 60, 1440 30 L1440 60 L0 60 Z" fill="${C[color] || color}"/></svg>`;
  }

  // Five-petal 70s daisy.
  function daisy(petal = 'white', center = 'sun', opts = {}) {
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    let p = '';
    for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="-26" rx="15" ry="22" transform="rotate(${i * 72})" fill="${C[petal] || petal}" stroke="${INK}" stroke-width="4"/>`;
    return `<svg${cls} viewBox="-55 -55 110 110" aria-hidden="true" focusable="false">${p}<circle r="15" fill="${C[center] || center}" stroke="${INK}" stroke-width="4"/></svg>`;
  }

  // Small line icons (24px grid, currentColor).
  const ICON = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .7 3.2 2.5 3.5 5.4"/>',
    drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    party: '<path d="M4 20l5-14 9 9z"/><path d="M14 4c1 1.5.5 3-1 4M20 10c-1.5-1-3-.5-4 1M17 3l.5 2M21 7l-2 .5"/>',
    cake: '<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 15c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 7v4M12 3.5c.8.8.8 1.8 0 2.5-.8-.7-.8-1.7 0-2.5z"/>',
    school: '<path d="M3 10l9-5 9 5-9 5zM7 12.5V17c3 2 7 2 10 0v-4.5"/>',
    church: '<path d="M12 2v4M10 4h4M6 21V11l6-4 6 4v10M3 21h18M10 21v-4a2 2 0 0 1 4 0v4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    home: '<path d="M3 11l9-7 9 7M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    grass: '<path d="M3 20h18M6 20c0-4-2-7-2-7M9 20c0-5 1-9 1-9M13 20c0-4 2-8 2-8M17 20c0-3-1-6-1-6"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>'
  };
  function icon(name, cls = '') {
    return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[name] || ''}</svg>`;
  }

  // Turntable illustration for DJ services (they have no DJ photo).
  function turntable(opts = {}) {
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    return `<svg${cls} viewBox="0 0 320 220" role="img" aria-label="Illustrated DJ turntables">
      <rect x="10" y="70" width="300" height="130" rx="22" fill="${C.purple}" stroke="${INK}" stroke-width="7"/>
      <rect x="10" y="176" width="300" height="24" rx="12" fill="${C.tang}" stroke="${INK}" stroke-width="7"/>
      <g><circle cx="90" cy="130" r="48" fill="${INK}"/><circle cx="90" cy="130" r="36" fill="none" stroke="#5a3d86" stroke-width="3"/><circle cx="90" cy="130" r="26" fill="none" stroke="#5a3d86" stroke-width="3"/><circle cx="90" cy="130" r="14" fill="${C.pink}" stroke="${INK}" stroke-width="4"/></g>
      <g><circle cx="230" cy="130" r="48" fill="${INK}"/><circle cx="230" cy="130" r="36" fill="none" stroke="#5a3d86" stroke-width="3"/><circle cx="230" cy="130" r="26" fill="none" stroke="#5a3d86" stroke-width="3"/><circle cx="230" cy="130" r="14" fill="${C.turq}" stroke="${INK}" stroke-width="4"/></g>
      <path d="M134 86 L150 98 L150 150" fill="none" stroke="${C.cream}" stroke-width="6" stroke-linecap="round"/>
      <path d="M274 86 L290 98 L290 150" fill="none" stroke="${C.cream}" stroke-width="6" stroke-linecap="round"/>
      <rect x="146" y="92" width="28" height="70" rx="8" fill="${C.sun}" stroke="${INK}" stroke-width="5"/>
      <rect x="152" y="104" width="16" height="10" rx="3" fill="${INK}"/>
      <g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"><path d="M70 50 l0 -26 l22 -6 l0 26"/><path d="M236 46 l0 -28 l22 -6 l0 28"/></g>
      <circle cx="64" cy="52" r="8" fill="${C.pink}" stroke="${INK}" stroke-width="5"/><circle cx="86" cy="46" r="8" fill="${C.pink}" stroke="${INK}" stroke-width="5"/>
      <circle cx="230" cy="48" r="8" fill="${C.turq}" stroke="${INK}" stroke-width="5"/><circle cx="252" cy="42" r="8" fill="${C.turq}" stroke="${INK}" stroke-width="5"/>
    </svg>`;
  }

  const api = { C, INK, dog, dogSvg, balloon, sunburst, waveBand, waveEdge, daisy, icon, turntable };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GDArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
