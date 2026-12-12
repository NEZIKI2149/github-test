const paths = {
  cloud:'<path d="M6 17a4.5 4.5 0 0 1-.8-8.9A6.5 6.5 0 0 1 17.6 7a5 5 0 0 1 1.4 9.7"/><path d="m8.3 15.2 2.6 2.6 5.3-5.5"/>',
  folder:'<path d="M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z"/><path d="M3 9h17"/>',
  down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 0 1 4.9.45c0 2-2.5 2.1-2.5 4.1M12 16.6h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
  pencil:'<path d="m4 20 4.2-1 11-11a1.9 1.9 0 0 0-3.2-3.2l-11 11L4 20zM14.5 6.5l3 3"/>',
  dimensions:'<path d="M3 5v14m18-14v14M3 12h18m-14-3-4 3 4 3m10-6 4 3-4 3"/>',area:'<rect x="4" y="4" width="16" height="16" rx="1" stroke-dasharray="4 2"/><path d="m8 16 8-8m-4 0h4v4"/>',
  plan:'<path d="M3.5 4h17v16h-17zM10 4v6m0 4v6m0-9h6m3 0h1"/>',room:'<path d="M3 4h18v16h-7m-4 0H3zM10 20v-6a6 6 0 0 1 6 6"/>',
  cursor:'<path d="m4 3 6.2 17 2.5-7.3L20 10z"/>',ruler:'<path d="m3 16 13-13 5 5L8 21zM13.5 6.5l2 2m-5 1 2 2m-5 1 2 2"/>',
  undo:'<path d="m8 4-5 5 5 5M4 9h10a6 6 0 0 1 0 12"/>',redo:'<path d="m16 4 5 5-5 5m4-5H10a6 6 0 0 0 0 12"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
  checklist:'<path d="M8 5H6a2 2 0 0 0-2 2v13h14v-3M15 5h2a1 1 0 0 1 1 1"/><rect x="8" y="3" width="6" height="4" rx="1"/><path d="m9 12 3 3 7-7"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  rotate:'<path d="M5 12a7 7 0 1 0 8-7m-3 0h4v4"/><path d="M8.5 11h5v5h-5z"/>',unplace:'<path d="M15 8V5H4v15h11v-3m-5-5h11m-4-4 4 4-4 4"/>',place:'<path d="M12 21s7-7 7-12A7 7 0 1 0 5 9c0 5 7 12 7 12z"/><circle cx="12" cy="9" r="2"/>',
  sofa:'<path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M3 10a2 2 0 0 1 3 2v2h12v-2a2 2 0 0 1 3-2v7H3zm2 7v2m14-2v2"/>',
  bed:'<path d="M3 6v14m18-7v7M3 17h18v-5a2 2 0 0 0-2-2H9v4H3"/><path d="M4 9h3v3H4"/>',
  desk:'<path d="M2.5 10.5h19v2.5h-19zm2 2.5v7m15-7v7M6 8h7V3.5H6zm3.5 0v2M15 15h4"/>',
  shelf:'<path d="M4 3h16v18H4zm0 9h16M7 6v4m3-5v5m3-4 2 4m-8 5v4m3-3v3m4-4v4m3-5v5"/>',
  table:'<path d="m3 9 2-3h14l2 3v3H3zm2 3v7m14-7v7M3 9h18"/>',chair:'<path d="M7 12V4h10v8M5 12h14v3H5zm2 3v5m10-5v5"/>',
  other:'<path d="m12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-9 5v10"/>',door:'<path d="M4 20V4h13v16M7 19V7l7-2v16zm4-5h.01M2 20h19"/>',pillar:'<path d="M5 3h14v3H5zm2 3h10v12H7zm-2 12h14v3H5z"/>'
};

// All markup here is made only from the icon constants above.
export function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
}

export function fillIcons(root = document) {
  for (const slot of root.querySelectorAll('i[data-icon]')) slot.innerHTML = icon(slot.dataset.icon);
}
