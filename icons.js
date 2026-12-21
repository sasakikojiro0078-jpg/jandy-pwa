const glyphs = {
  card:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h6M8 11h8m-8 4h4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  mark:'<path d="M12 1.2c.7 7.2 2.6 9.1 10.8 10.8C14 13 13 15 12 22.8 10.5 15 9 13 1.2 12 9 10.6 10.8 9 12 1.2Z" fill="currentColor" stroke="none"/><path d="M17 4l3 3m0-3-3 3" stroke-width="1.3"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  cross:'<path d="M5 5l14 14M5 19 19 5"/>',
  moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
  sun:'<circle cx="12" cy="12" r="4.6"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2 6 6m12 12 1.8 1.8m0-15.6L18 6M6 18l-1.8 1.8"/>',
  menu:'<path d="M3 7h18M3 17h18"/><circle cx="8" cy="7" r="2.8" class="fill-bg"/><circle cx="16" cy="17" r="2.8" class="fill-bg"/>',
  detector:'<path d="M2 12c3.1-4.4 6.5-6.7 10-6.7s6.9 2.3 10 6.7c-3.1 4.4-6.5 6.7-10 6.7S5.1 16.4 2 12Z"/><circle cx="12" cy="12" r="3.1"/>',
  history:'<path d="M5 3h13a1 1 0 0 1 1 1v17H6a2.5 2.5 0 0 1-2.5-2.5v-14A1.5 1.5 0 0 1 5 3Zm-1.5 15.5A2.5 2.5 0 0 1 6 16h13M8 7h7m-7 4h5"/>',
  wall:'<path d="M2 10v4m4-8v12M10 3v18m4-14v10m4-12v14m4-9v4"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  edit:'<path d="m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1Zm10-10 4 4"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  flame:'<path d="M12 22C6 22 3 16 5 11c.7 2 2 3 3 3-2-6 5-7 3-12 5 2 7 7 6 10 1-1 2-2 2-3 3 6 0 13-7 13Z"/><path d="M12 21c-3-2-1-4 1-6l1 4"/>',
  redo:'<path d="M3 10a9 9 0 1 1 1.4 7M3 4v6h6"/>',
  handshake:'<path d="m2 8 5-3 5 1 4-1 6 3-1 7-3 1-4 4-5-2-5-3-2-1Zm10-2-4 5 2.5.8 3.3-2.4 5.1 5.7M10 15l4 4m-1-5 4 4"/>',
  battle:'<path d="M3 20v-2a5 5 0 0 1 10 0v2m2-6a5 5 0 0 1 6 4v2"/><circle cx="8" cy="7" r="3.4"/><path d="M15 4a3.4 3.4 0 1 1 0 6.5"/>',
  reveal:'<path d="m9 5 7 7-7 7"/>'
};
function icon(key,css=''){
  return `<svg aria-hidden="true" class="icon ${css}" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]||''}</svg>`;
}
export {icon};
