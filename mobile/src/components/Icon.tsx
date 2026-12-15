import React from 'react';
import { SvgXml } from 'react-native-svg';
import { C } from '../lib/theme';

const P: Record<string, string> = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  share: '<path d="M12 3.5v11M7.5 8L12 3.5 16.5 8M5.5 12.5v6a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-6"/>',
  bell: '<path d="M6.5 16.5v-5.2a5.5 5.5 0 0 1 11 0v5.2l1.5 1.8H5z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/>',
  chevR: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  chevD: '<path d="M6 9.5l6 6 6-6"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  minus: '<path d="M5.5 12h13"/>',
  check: '<path d="M5 12.5l4.3 4.3L19 7.2"/>',
  home: '<path d="M4.5 10.5L12 4l7.5 6.5V19a1 1 0 0 1-1 1H15v-5.5H9V20H5.5a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="4" y="4" width="6.8" height="6.8" rx="1.6"/><rect x="13.2" y="4" width="6.8" height="6.8" rx="1.6"/><rect x="4" y="13.2" width="6.8" height="6.8" rx="1.6"/><rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.6"/>',
  car: '<path d="M4 15.5V12l2-4.3A2 2 0 0 1 7.8 6.5h8.4a2 2 0 0 1 1.8 1.2L20 12v3.5a1 1 0 0 1-1 1h-.6M5.6 16.5H5a1 1 0 0 1-1-1M4.2 12h15.6"/><circle cx="8" cy="16.5" r="1.9"/><circle cx="16" cy="16.5" r="1.9"/><path d="M9.9 16.5h4.2"/>',
  bag: '<path d="M5.5 8h13l-.9 11.2a1.5 1.5 0 0 1-1.5 1.3H7.9a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 8V6.8a3 3 0 0 1 6 0V8"/>',
  user: '<circle cx="12" cy="8.3" r="3.8"/><path d="M4.8 20.2c1.3-3.6 4.1-5.4 7.2-5.4s5.9 1.8 7.2 5.4"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  truck: '<path d="M3 6.5h10.5v9.5H3zM13.5 9.5h3.7l2.8 3v3.5h-6.5"/><circle cx="7" cy="17.3" r="1.7"/><circle cx="17" cy="17.3" r="1.7"/>',
  shield: '<path d="M12 3.5l6.5 2.6v5.6c0 4.2-2.7 7.2-6.5 8.8-3.8-1.6-6.5-4.6-6.5-8.8V6.1z"/><path d="M9.2 12l1.9 1.9 3.8-3.8"/>',
  store: '<path d="M4 9.5L5.5 5h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v7.5h13V12"/><path d="M10 19.5v-4h4v4"/>',
  bank: '<path d="M3.5 9.5L12 4.5l8.5 5M5 9.5v8M9 9.5v8M15 9.5v8M19 9.5v8M3.5 19.5h17"/>',
  card: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h3"/>',
  cash: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="12" cy="12" r="2.3"/>',
  chat: '<path d="M4.5 19.5l1.2-3.6A7.5 7.5 0 1 1 8.4 18.6z"/><path d="M9 10.5h6M9 13.5h4"/>',
  copy: '<rect x="8" y="8" width="11.5" height="11.5" rx="2"/><path d="M5 15.5V6.5A1.5 1.5 0 0 1 6.5 5h9"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5S9.7 5.9 12 3.5z"/>',
  logout: '<path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14M10.5 12H20M16.5 8.5L20 12l-3.5 3.5"/>',
  susp: '<path d="M12 2.6v2.6M9 5.2h6"/><path d="M8.6 7l6.8 1.35-6.8 1.35 6.8 1.35-6.8 1.35 6.8 1.35"/><rect x="10" y="14.3" width="4" height="4.9" rx=".8"/><circle cx="12" cy="20.6" r="1.3"/>',
  drivetrain: '<circle cx="4.7" cy="12" r="2.2"/><circle cx="19.3" cy="12" r="2.2"/><path d="M6.9 12h10.2"/><path d="M8.5 10.1v3.8M10.1 10.5v3M13.9 10.5v3M15.5 10.1v3.8"/>',
  steering: '<circle cx="12" cy="12" r="8.3"/><circle cx="12" cy="12" r="2.1"/><path d="M12 14.1v6.2M10 11.4l-6.1-1.3M14 11.4l6.1-1.3"/>',
  brakes: '<circle cx="10.5" cy="12" r="7.6"/><circle cx="10.5" cy="12" r="2.3"/><path d="M16.9 6.6c1.8 1.3 3 3.2 3 5.4s-1.2 4.1-3 5.4" stroke-width="2.8"/>',
  engine: '<path d="M3.5 10.5h2V8.2h3.8V6.5h5.4v1.7h2.4l1.8 2h1.6v5.6h-1.6l-1.8 2.2H9l-1.7-2H5.5v-2H3.5z"/><path d="M11 10v4M8.5 12h5"/>',
  oils: '<path d="M12 3.8s-5.2 6-5.2 9.7a5.2 5.2 0 0 0 10.4 0c0-3.7-5.2-9.7-5.2-9.7z"/><path d="M9.6 14a2.4 2.4 0 0 0 2.4 2.4"/>',
  list: '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.8" cy="6.5" r="1.1"/><circle cx="4.8" cy="12" r="1.1"/><circle cx="4.8" cy="17.5" r="1.1"/>',
  nav: '<path d="M19.5 4.5L4.5 10.8l6.3 2.4 2.4 6.3z"/>',
  map: '<path d="M9 5.2L3.8 7.2v11.6L9 16.8l6 2 5.2-2V5.2L15 7.2z"/><path d="M9 5.2v11.6M15 7.2v11.6"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4.6 17.2l4.6-4.4 3.4 3.2 2.4-2.3 4.4 4.1"/>',
  camera: '<path d="M4 8.5h3.1l1.6-2.5h6.6l1.6 2.5H20v10.5H4z"/><circle cx="12" cy="13.4" r="3.2"/>',
  receipt: '<path d="M6.5 3.5h11v17l-1.85-1.2-1.85 1.2-1.8-1.2-1.85 1.2-1.8-1.2-1.85 1.2z"/><path d="M9.3 8h5.4M9.3 11.4h5.4M9.3 14.8h3.2"/>',
  qr: '<rect x="4" y="4" width="6.2" height="6.2" rx="1"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1"/><path d="M13.8 13.8h2.6v2.6h-2.6zM17.4 17.4H20V20h-2.6zM13.8 20h.9M20 13.8v.9"/>',
};
P.suspension = P.susp;

export type IconName = keyof typeof P;
export function Icon({ name, size = 24, color = C.ink, stroke = 1.7 }: { name: string; size?: number; color?: string; stroke?: number }) {
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.grid}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} />;
}
