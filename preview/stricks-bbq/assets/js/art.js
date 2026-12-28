/* Original line illustrations for the Strick's concept. Hand-built SVG, stroke = currentColor.
   Runs in Node (build) and the browser (window.ART). */
(function (root) {
  const s = (vb, body, cls = '', label = '', sw = 2.2) => `<svg class="art ${cls}" viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

  const icons = {
    tray: '<path d="M6 30h36l-3 7H9z"/><path d="M11 30c0-6 4-10 9-10 2-4 9-4 11 0 5 0 8 4 8 10"/><path d="M18 26c2-2 5-2 7 0M27 24c2-1 4-1 6 1"/>',
    pig: '<path d="M9 25c0-7 7-12 16-12 7 0 12 3 14 8l4-1-1 5c1 2 1 4 0 6l-3 1-2 6h-4l-1-4c-4 1-9 1-13 0l-1 4h-4l-1-6c-3-2-4-4-4-7z"/><path d="M14 17l-2-5 6 3"/><circle cx="33" cy="22" r="1" fill="currentColor"/><path d="M9 25c-3 0-4 2-3 4"/>',
    wing: '<path d="M27 21c-3-9-15-11-20-4-5 8 0 19 10 20 5 1 9-1 11-4z"/><path d="M28 33l7 6"/><path d="M27 21l8 8"/><circle cx="38" cy="40" r="3"/><circle cx="41" cy="36" r="3"/><path d="M13 22c2-2 5-3 8-2"/>',
    bun: '<path d="M8 22c0-8 7-12 16-12s16 4 16 12z"/><path d="M7 26h34"/><path d="M8 30c4 2 8-2 12 0s8-2 12 0 6-2 9 0"/><path d="M9 35h30l-2 4H11z"/><path d="M16 15l1 1M24 13v1M31 15l-1 1"/>',
    taco: '<path d="M6 34c0-12 8-20 18-20s18 8 18 20z"/><path d="M10 30c3-4 5-4 7-1 2-4 5-4 7 0 2-4 5-4 7 0 2-3 5-3 7 1"/><path d="M6 34h36"/>',
    leaf: '<path d="M10 38c0-16 10-26 28-28 0 18-10 28-26 28"/><path d="M10 38c8-8 14-14 22-22"/><path d="M18 30l-1-7M24 24l6 1"/>',
    piglet: '<circle cx="24" cy="26" r="12"/><path d="M15 17l-4-6 8 3M33 17l4-6-8 3"/><ellipse cx="24" cy="30" rx="5" ry="3.5"/><circle cx="22.5" cy="30" r=".8" fill="currentColor"/><circle cx="25.5" cy="30" r=".8" fill="currentColor"/><circle cx="19" cy="23" r="1" fill="currentColor"/><circle cx="29" cy="23" r="1" fill="currentColor"/>',
    pot: '<path d="M8 20h32v12c0 4-3 7-7 7H15c-4 0-7-3-7-7z"/><path d="M4 22h4M40 22h4"/><path d="M12 20c0-3 5-5 12-5s12 2 12 5"/><path d="M18 11c-2-2 0-4-1-6M24 11c-2-2 0-4-1-6M30 11c-2-2 0-4-1-6"/>',
    bottle: '<path d="M20 4h8v6l4 6v24c0 2-2 4-4 4h-8c-2 0-4-2-4-4V16l4-6z"/><path d="M16 22h16v12H16z"/><path d="M20 4h8"/><path d="M21 28h6"/>',
    cake: '<path d="M8 40h32"/><path d="M11 40V27h26v13"/><path d="M11 27c3 3 6-2 9 1s6-2 9 1 5-2 8-1"/><path d="M14 27v-7h20v7"/><path d="M24 20v-6M24 10c-2-2 0-3 0-4 1 1 2 2 0 4"/>',
    cup: '<path d="M12 14h24l-3 28H15z"/><path d="M10 14h28"/><path d="M26 14l4-10 5 1"/><path d="M14 24h20"/>'
  };
  const icon = (name, cls = '') => s('0 0 48 48', icons[name] || icons.tray, 'icon ' + cls);

  /* offset smoker on a trailer, the kind parked out front of the restaurant */
  const smoker = (cls = '') => s('0 0 320 210', `
    <g class="smk-puffs" stroke-width="2">
      <path class="p1" d="M233 40c-10-4-8-18 4-16 2-10 18-10 20 0 10-2 14 10 6 15"/>
      <path class="p2" d="M246 12c-6-3-4-11 3-10 2-6 11-6 12 0 6 0 7 7 3 9"/>
    </g>
    <path d="M238 104V54h14v50"/><path d="M234 54h22"/>
    <rect x="70" y="100" width="190" height="66" rx="33"/>
    <path d="M86 133h158"/>
    <path d="M120 116h64"/><path d="M128 110v12M176 110v12"/>
    <rect x="20" y="118" width="54" height="48" rx="6"/><path d="M30 142h34"/><circle cx="47" cy="131" r="4"/>
    <path d="M14 168h270"/><path d="M284 168l26 10"/><circle cx="310" cy="180" r="4"/>
    <circle cx="112" cy="186" r="16"/><circle cx="112" cy="186" r="5"/>
    <circle cx="218" cy="186" r="16"/><circle cx="218" cy="186" r="5"/>
    <path d="M60 182h30M134 182h62M240 182h24"/>
    <path d="M96 100v-6M220 100v-6"/>
  `, 'smoker ' + cls, '', 3.2);

  /* hickory log stack */
  const logs = (cls = '') => s('0 0 200 90', `
    <ellipse cx="40" cy="68" rx="16" ry="16"/><ellipse cx="40" cy="68" rx="8" ry="8"/><path d="M40 52h120M40 84h120"/><ellipse cx="160" cy="68" rx="16" ry="16"/>
    <ellipse cx="70" cy="38" rx="16" ry="16"/><ellipse cx="70" cy="38" rx="8" ry="8"/><path d="M70 22h100M70 54h20"/><ellipse cx="170" cy="38" rx="16" ry="16"/>
    <path d="M60 60l14 4M100 62l18 3M96 30l16 3M126 74l18-2"/>
  `, 'logs ' + cls, '', 3);

  /* rosette ribbon for the awards */
  const rosette = (line1, line2, cls = '') => `<svg class="art rosette ${cls}" viewBox="0 0 240 320" role="img" aria-label="${line1} ${line2}">
    <path d="M86 196l-40 110 36-18 22 30 26-112z" fill="var(--brick)" stroke="var(--char)" stroke-width="3"/>
    <path d="M154 196l40 110-36-18-22 30-26-112z" fill="var(--brick-deep)" stroke="var(--char)" stroke-width="3"/>
    <g fill="var(--mustard)" stroke="var(--char)" stroke-width="3">${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, a2 = (i + .5) / 24 * Math.PI * 2; return `<path d="M120 120 L${(120 + Math.cos(a) * 104).toFixed(1)} ${(120 + Math.sin(a) * 104).toFixed(1)} L${(120 + Math.cos(a2) * 92).toFixed(1)} ${(120 + Math.sin(a2) * 92).toFixed(1)} Z"/>`; }).join('')}</g>
    <circle cx="120" cy="120" r="84" fill="var(--paper)" stroke="var(--char)" stroke-width="3"/>
    <circle cx="120" cy="120" r="74" fill="none" stroke="var(--brick)" stroke-width="2" stroke-dasharray="2 5"/>
    <path d="M120 58l5 10 11 1-8 7 3 11-11-6-11 6 3-11-8-7 11-1z" fill="var(--brick)"/>
    <text x="120" y="128" text-anchor="middle" class="ros-1">${line1}</text>
    <text x="120" y="160" text-anchor="middle" class="ros-2">${line2}</text>
  </svg>`;

  /* cast iron skillet of cornbread */
  const skillet = (cls = '') => s('0 0 220 120', `
    <ellipse cx="96" cy="64" rx="80" ry="34"/><path d="M16 64v10c0 18 36 32 80 32s80-14 80-32V64"/>
    <path d="M176 62h34c6 0 8 8 2 10l-36 6"/>
    <path d="M40 60l30-14 32 10 28-12 34 14"/><path d="M70 46l4 26M102 56l-6 26M130 44l2 26"/>
    <path d="M44 74l26 8 30-8 30 8 26-6"/>
  `, 'skillet ' + cls, '', 3);

  /* smoked turkey on a platter */
  const turkey = (cls = '') => s('0 0 240 150', `
    <ellipse cx="120" cy="134" rx="112" ry="12"/>
    <path d="M30 126C20 96 44 60 98 54c52-6 96 14 108 50 4 12 2 20-2 22z"/>
    <path d="M58 80c10-10 24-15 38-16"/>
    <path d="M74 104c16-16 46-18 64-4-18 14-46 16-64 4z"/>
    <path d="M178 66c18 4 30 16 28 30-2 12-18 16-30 8-10-8-14-22-12-32 2-6 8-8 14-6z" fill="var(--mustard, #D7A12A)"/>
    <path d="M196 72l14-20"/><circle cx="210" cy="45" r="6"/><circle cx="218" cy="53" r="6"/>
  `, 'turkey ' + cls, '', 3);

  /* a single star like the one under their logo */
  const star = (cls = '') => `<svg class="art star ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" fill="currentColor"/></svg>`;

  const ui = {
    phone: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="currentColor"/></svg>',
    pin: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z" fill="currentColor"/></svg>',
    bag: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V7a5 5 0 0110 0v1h3l-1 13H5L4 8zm2 0h6V7a3 3 0 00-6 0z" fill="currentColor"/></svg>',
    search: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21" stroke-linecap="round"/></svg>',
    close: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    menu: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    fb: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8V6.5c0-.8.2-1.3 1.4-1.3H17V2.2c-.3 0-1.3-.2-2.5-.2C12 2 10.5 3.5 10.5 6.2V8H8v3.2h2.5V22H14V11.2h2.7L17 8z" fill="currentColor"/></svg>',
    ig: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    mail: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    copy: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
    print: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/></svg>',
    clock: '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" stroke-linecap="round"/></svg>'
  };

  const ART = { icon, smoker, logs, rosette, skillet, turkey, star, ui, icons: Object.keys(icons) };
  if (typeof module !== 'undefined' && module.exports) module.exports = ART; else root.ART = ART;
})(typeof window !== 'undefined' ? window : this);
