// Icons. iPhone draws SF Symbols; Android and the web draw our own icons in the same style (SF Symbols may only be used
// on Apple platforms). A few symbols came with later iOS versions: older iPhones get our drawing instead.
import React from 'react';
import { Platform, type ColorValue } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';
import { useTheme, type ColorName } from '../lib/theme';

// stroked shapes on a 24 × 24 grid
const P = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  share: '<path d="M12 3.5v11M8 7.3L12 3.5l4 3.8M8.5 10H7a1.8 1.8 0 0 0-1.8 1.8v6.7A1.8 1.8 0 0 0 7 20.3h10a1.8 1.8 0 0 0 1.8-1.8v-6.7A1.8 1.8 0 0 0 17 10h-1.5"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6l4.6 4.6"/>',
  chevR: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  chevD: '<path d="M5.5 9.3L12 15.8l6.5-6.5"/>',
  updown: '<path d="M7.5 9.5L12 5l4.5 4.5M7.5 14.5L12 19l4.5-4.5"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  minus: '<path d="M5.5 12h13"/>',
  check: '<path d="M5 12.8l4.4 4.4L19 6.8"/>',
  home: '<path d="M4.5 10.4L12 4l7.5 6.4V18.4a1.6 1.6 0 0 1-1.6 1.6h-3.6v-5a.9.9 0 0 0-.9-.9h-2.8a.9.9 0 0 0-.9.9v5H6.1a1.6 1.6 0 0 1-1.6-1.6z"/>',
  grid: '<rect x="4" y="4" width="6.8" height="6.8" rx="1.8"/><rect x="13.2" y="4" width="6.8" height="6.8" rx="1.8"/><rect x="4" y="13.2" width="6.8" height="6.8" rx="1.8"/><rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.8"/>',
  car: '<path d="M5.8 17.5v1.2a.9.9 0 0 1-.9.9H4.4a.9.9 0 0 1-.9-.9v-6l2-5.4A2.2 2.2 0 0 1 7.6 5.8h8.8a2.2 2.2 0 0 1 2.1 1.5l2 5.4v6a.9.9 0 0 1-.9.9h-.5a.9.9 0 0 1-.9-.9v-1.2M3.5 12.7h17M4 17.5h16"/><path d="M7 15.1h.6M16.4 15.1h.6" stroke-width="2.2"/>',
  bag: '<path d="M6 8.2h12a1 1 0 0 1 1 .9l.8 9.4a1.6 1.6 0 0 1-1.6 1.7H5.8a1.6 1.6 0 0 1-1.6-1.7L5 9.1a1 1 0 0 1 1-.9z"/><path d="M8.7 10.6V7.1a3.3 3.3 0 0 1 6.6 0v3.5"/>',
  user: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="9.7" r="2.9"/><path d="M6.4 18.4c1.2-2.3 3.2-3.5 5.6-3.5s4.4 1.2 5.6 3.5"/>',
  pin: '<path d="M12 20.8s-6.3-5.6-6.3-10.7a6.3 6.3 0 0 1 12.6 0c0 5.1-6.3 10.7-6.3 10.7z"/><circle cx="12" cy="10" r="2.3"/>',
  truck: '<path d="M3 7.4A1.4 1.4 0 0 1 4.4 6h8.1a1.4 1.4 0 0 1 1.4 1.4v9H9.2M13.9 9.3h3l3.6 3.4v2.3a1.4 1.4 0 0 1-1.4 1.4M5.3 16.4h-.9A1.4 1.4 0 0 1 3 15v-7.6"/><circle cx="7.2" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/><path d="M14 16.4h1.2"/>',
  shield: '<path d="M12 3.5l6.5 2.4v5.6c0 4.3-2.7 7.3-6.5 9-3.8-1.7-6.5-4.7-6.5-9V5.9z"/><path d="M9.2 12.1l2 2 3.7-3.9"/>',
  store: '<path d="M4 9.6l1.3-4a1.2 1.2 0 0 1 1.1-.8h11.2a1.2 1.2 0 0 1 1.1.8l1.3 4a2.67 2.67 0 0 1-5.33 0 2.67 2.67 0 0 1-5.34 0A2.67 2.67 0 0 1 4 9.6zM5.4 12v6.3a1.2 1.2 0 0 0 1.2 1.2h10.8a1.2 1.2 0 0 0 1.2-1.2V12"/><path d="M10 19.5v-3.4a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8v3.4"/>',
  bank: '<path d="M4 9.3L12 4.6l8 4.7zM5.8 9.5v7.3M10 9.5v7.3M14 9.5v7.3M18.2 9.5v7.3M4 19.6h16"/>',
  card: '<rect x="3.3" y="5.8" width="17.4" height="12.4" rx="2.4"/><path d="M3.5 10h17M7 14.6h3"/>',
  cash: '<rect x="3" y="6.8" width="18" height="10.4" rx="1.8"/><circle cx="12" cy="12" r="2.4"/>',
  chat: '<path d="M12 4.4c4.8 0 8.6 3.1 8.6 7.1s-3.8 7.1-8.6 7.1c-1 0-2-.1-2.8-.4-1 .9-2.4 1.6-4.2 1.7.7-.9 1.1-1.9 1.2-2.9-1.8-1.3-2.8-3.2-2.8-5.5 0-4 3.8-7.1 8.6-7.1z"/>',
  copy: '<rect x="8.4" y="8.4" width="11" height="11.6" rx="2.2"/><path d="M5.6 15.8a1.6 1.6 0 0 1-1-1.5V6.2A2.2 2.2 0 0 1 6.8 4h6.9a1.7 1.7 0 0 1 1.6 1.1"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5S9.7 5.9 12 3.5z"/>',
  logout: '<path d="M13.6 7.4V5.9A1.9 1.9 0 0 0 11.7 4H6.4a1.9 1.9 0 0 0-1.9 1.9v12.2A1.9 1.9 0 0 0 6.4 20h5.3a1.9 1.9 0 0 0 1.9-1.9v-1.5M9.6 12h10M16.4 8.8l3.2 3.2-3.2 3.2"/>',
  lock: '<rect x="5.2" y="10.4" width="13.6" height="9.8" rx="2.2"/><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6"/>',
  suspension: '<path d="M12 2.6v2.6M9 5.2h6"/><path d="M8.6 7l6.8 1.35-6.8 1.35 6.8 1.35-6.8 1.35 6.8 1.35"/><rect x="10" y="14.3" width="4" height="4.9" rx=".8"/><circle cx="12" cy="20.6" r="1.3"/>',
  drivetrain: '<circle cx="4.7" cy="12" r="2.2"/><circle cx="19.3" cy="12" r="2.2"/><path d="M6.9 12h10.2"/><path d="M8.5 10.1v3.8M10.1 10.5v3M13.9 10.5v3M15.5 10.1v3.8"/>',
  steering: '<circle cx="12" cy="12" r="8.3"/><circle cx="12" cy="12" r="2.1"/><path d="M12 14.1v6.2M10 11.4l-6.1-1.3M14 11.4l6.1-1.3"/>',
  brakes: '<circle cx="10.5" cy="12" r="7.6"/><circle cx="10.5" cy="12" r="2.3"/><path d="M16.9 6.6c1.8 1.3 3 3.2 3 5.4s-1.2 4.1-3 5.4" stroke-width="2.8"/>',
  engine: '<path d="M3.5 10.5h2V8.2h3.8V6.5h5.4v1.7h2.4l1.8 2h1.6v5.6h-1.6l-1.8 2.2H9l-1.7-2H5.5v-2H3.5z"/><path d="M11 10v4M8.5 12h5"/>',
  oils: '<path d="M12 3.8s-5.2 6-5.2 9.7a5.2 5.2 0 0 0 10.4 0c0-3.7-5.2-9.7-5.2-9.7z"/><path d="M9.6 14a2.4 2.4 0 0 0 2.4 2.4"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.6 6.5h.01M4.6 12h.01M4.6 17.5h.01" stroke-width="2.6"/>',
  nav: '<path d="M19.6 4.4L4.5 10.8l6.4 2.3 2.3 6.4z"/>',
  map: '<path d="M9 5.2L4.5 7a1 1 0 0 0-.6.9v9.9a.7.7 0 0 0 1 .6l4.1-1.6 6 2 4.5-1.8a1 1 0 0 0 .6-.9V6.2a.7.7 0 0 0-1-.6L15 7.2z"/><path d="M9 5.2v11.6M15 7.2v11.6"/>',
  image: '<rect x="3.6" y="5" width="16.8" height="14" rx="2.6"/><circle cx="8.6" cy="9.8" r="1.5"/><path d="M4.2 17.2l4.4-4.2a1.4 1.4 0 0 1 1.9 0l2.3 2.2 1.7-1.7a1.4 1.4 0 0 1 1.9 0l3.7 3.6"/>',
  camera: '<path d="M5.6 8h1.8a1.4 1.4 0 0 0 1.2-.7l.5-.8a1.4 1.4 0 0 1 1.2-.7h3.4a1.4 1.4 0 0 1 1.2.7l.5.8a1.4 1.4 0 0 0 1.2.7h1.8a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"/><circle cx="12" cy="13.3" r="3.4"/>',
  receipt: '<path d="M7.2 3.6h6.3l4.9 4.9v9.9a2 2 0 0 1-2 2H7.2a2 2 0 0 1-2-2V5.6a2 2 0 0 1 2-2z"/><path d="M13.4 3.8v3.3a1.4 1.4 0 0 0 1.4 1.4h3.4M8.8 12.4h6.4M8.8 15.8h4.4"/>',
  box: '<path d="M12 3.4l7.8 4v9.2l-7.8 4-7.8-4V7.4z"/><path d="M4.4 7.6L12 11.5l7.6-3.9M12 11.5v8.9M8 5.6l7.8 4"/>',
  trash: '<path d="M4.8 6.6h14.4M9.4 6.4V5.2a1.3 1.3 0 0 1 1.3-1.3h2.6a1.3 1.3 0 0 1 1.3 1.3v1.2M6.4 6.8l.8 11.6a1.9 1.9 0 0 0 1.9 1.8h5.8a1.9 1.9 0 0 0 1.9-1.8l.8-11.6M10.2 10.4l.2 6M13.8 10.4l-.2 6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.2v5"/><path d="M12 8h.01" stroke-width="2.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>',
  undo: '<path d="M6.3 7.2a8 8 0 1 1-1.8 7.2"/><path d="M6.6 3.4v4.2h4.2"/>',
  offline: '<path d="M4.4 9.6A12 12 0 0 1 9 7M12.6 6.4a12 12 0 0 1 7 3.2M7.4 13a7.6 7.6 0 0 1 3.6-2M15 12a7.6 7.6 0 0 1 1.6 1M4.5 4l15 16"/><path d="M12 17.6h.01" stroke-width="2.8"/>',
} as const;

// solid versions, for the selected tab and for marks inside a button
const SOLID: Partial<Record<keyof typeof P | 'okFill' | 'clearFill' | 'warnFill', string>> = {
  home: '<path d="M11.1 3.3a1.4 1.4 0 0 1 1.8 0l7.2 6.1a1.6 1.6 0 0 1 .5 1.2v8a2.1 2.1 0 0 1-2.1 2.1h-3.7v-5.4a1 1 0 0 0-1-1h-3.6a1 1 0 0 0-1 1v5.4H5.5a2.1 2.1 0 0 1-2.1-2.1v-8a1.6 1.6 0 0 1 .5-1.2z"/>',
  grid: '<rect x="3.4" y="3.4" width="8" height="8" rx="2.3"/><rect x="12.6" y="3.4" width="8" height="8" rx="2.3"/><rect x="3.4" y="12.6" width="8" height="8" rx="2.3"/><rect x="12.6" y="12.6" width="8" height="8" rx="2.3"/>',
  car: '<path fill-rule="evenodd" d="M7.6 5h8.8a3 3 0 0 1 2.8 2l2 5.3c.1.2.1.3.1.5v5.9a1.7 1.7 0 0 1-1.7 1.7h-.5a1.7 1.7 0 0 1-1.7-1.7v-.5H6.6v.5a1.7 1.7 0 0 1-1.7 1.7h-.5a1.7 1.7 0 0 1-1.7-1.7v-5.900c0-.2 0-.3.1-.5L4.800 7a3 3 0 0 1 2.800-2zm0 1.700a1.300 1.300 0 0 0-1.200.900L5 11.700h14l-1.400-4.100a1.300 1.300 0 0 0-1.200-.900zM7.300 13.900a1.250 1.250 0 1 0 0 2.500 1.250 1.250 0 0 0 0-2.500zm9.400 0a1.250 1.250 0 1 0 0 2.500 1.250 1.250 0 0 0 0-2.500z"/>',
  bag: '<path fill-rule="evenodd" d="M12 2.900a4.200 4.200 0 0 1 4.200 4.200v.3H18a1.900 1.900 0 0 1 1.900 1.700l.800 9.300a2.400 2.400 0 0 1-2.400 2.600H5.700a2.400 2.400 0 0 1-2.400-2.600l.800-9.300A1.900 1.900 0 0 1 6 7.400h1.800v-.3A4.200 4.200 0 0 1 12 2.900zm0 1.700a2.500 2.500 0 0 0-2.500 2.500v.3h5v-.3A2.500 2.500 0 0 0 12 4.600zM8.650 9.700a.850.850 0 0 0-.850.850v.200a.850.850 0 0 0 1.700 0v-.200a.850.850 0 0 0-.850-.850zm6.700 0a.850.850 0 0 0-.850.850v.200a.850.850 0 0 0 1.700 0v-.200a.850.850 0 0 0-.850-.850z"/>',
  user: '<path fill-rule="evenodd" d="M12 2.600a9.400 9.400 0 1 0 0 18.800 9.400 9.400 0 0 0 0-18.800zm0 4.100a3.300 3.300 0 1 1 0 6.600 3.300 3.300 0 0 1 0-6.600zm0 13a7.700 7.700 0 0 1-5.500-2.300c1.200-1.800 3.200-2.900 5.500-2.900s4.300 1.100 5.500 2.900a7.700 7.700 0 0 1-5.500 2.300z"/>',
  okFill: '<path fill-rule="evenodd" d="M12 2.600a9.400 9.400 0 1 0 0 18.800 9.400 9.400 0 0 0 0-18.800zm4.800 6.700a.950.950 0 0 0-1.500-1.200l-4.500 5.900-2.300-2.300a.950.950 0 0 0-1.350 1.350l3.100 3.100a.950.950 0 0 0 1.430-.1z"/>',
  clearFill: '<path fill-rule="evenodd" d="M12 2.600a9.400 9.400 0 1 0 0 18.800 9.400 9.400 0 0 0 0-18.800zM9.200 7.900a.920.920 0 1 0-1.300 1.300L10.700 12l-2.800 2.800a.920.920 0 1 0 1.300 1.300l2.800-2.800 2.800 2.800a.920.920 0 1 0 1.300-1.300L13.300 12l2.800-2.800a.920.920 0 1 0-1.300-1.300L12 10.700z"/>',
  warnFill: '<path fill-rule="evenodd" d="M10.300 3.700a2 2 0 0 1 3.400 0l7.800 13.200a2 2 0 0 1-1.700 3H4.200a2 2 0 0 1-1.700-3zM12 8.200a1 1 0 0 0-1 1.050l.25 4.300a.750.750 0 0 0 1.500 0l.25-4.300a1 1 0 0 0-1-1.050zm0 7.300a1.050 1.050 0 1 0 0 2.100 1.050 1.050 0 0 0 0-2.100z"/>',
};

export type IconName = keyof typeof P | 'okFill' | 'clearFill' | 'warnFill';

// SF Symbol for each icon; a number means the first iOS version that has it
const SF: Partial<Record<IconName, SFSymbol | [SFSymbol, number]>> = {
  back: 'chevron.left', close: 'xmark', share: 'square.and.arrow.up', search: 'magnifyingglass', chevR: 'chevron.right', chevD: 'chevron.down', updown: 'chevron.up.chevron.down',
  plus: 'plus', minus: 'minus', check: 'checkmark', home: 'house', grid: 'square.grid.2x2', car: 'car', bag: 'bag', user: 'person.crop.circle', pin: 'mappin.and.ellipse',
  truck: ['truck.box', 17], shield: 'checkmark.shield', store: ['storefront', 17], bank: 'building.columns', card: 'creditcard', cash: 'banknote', chat: 'message', copy: 'doc.on.doc',
  globe: 'globe', logout: 'rectangle.portrait.and.arrow.right', lock: 'hand.raised', suspension: ['suspension.shock', 18], drivetrain: 'axle.2', steering: 'steeringwheel',
  engine: 'engine.combustion', oils: 'oilcan', list: 'list.bullet', nav: 'location', map: 'map', image: 'photo', camera: 'camera', receipt: 'doc.text', box: 'shippingbox',
  trash: 'trash', info: 'info.circle', clock: 'clock', undo: 'arrow.counterclockwise', offline: 'wifi.slash', okFill: 'checkmark.circle.fill', clearFill: 'xmark.circle.fill', warnFill: 'exclamationmark.triangle.fill',
};
const FILLED: Partial<Record<IconName, SFSymbol>> = { home: 'house.fill', grid: 'square.grid.2x2.fill', car: 'car.fill', bag: 'bag.fill', user: 'person.crop.circle.fill' };
const IOS = Platform.OS === 'ios' ? parseFloat(String(Platform.Version)) : 0;

/** The SF Symbol to use in native bars on this iPhone, if it exists there. */
export const sfName = (name: IconName): SFSymbol | undefined => {
  const x = SF[name];
  return !x ? undefined : typeof x === 'string' ? x : IOS >= x[1] ? x[0] : undefined;
};

type Weight = 'regular' | 'medium' | 'semibold' | 'bold';
const STROKE: Record<Weight, number> = { regular: 1.6, medium: 1.8, semibold: 2.1, bold: 2.6 };

/** `c` is a colour role; `color` is a fixed colour, only for artwork that looks the same in light and dark. Icons grow with the text size. */
export function Icon({ name, size = 22, c = 'label', color, w = 'medium', fill, fixed }: { name: IconName | (string & {}); size?: number; c?: ColorName; color?: string; w?: Weight; fill?: boolean; fixed?: boolean }) {
  const T = useTheme();
  const n = (name in P || name in SOLID ? name : 'grid') as IconName;
  const px = Math.round(fixed ? size : size * Math.min(T.scale, 1.8));
  const sf = IOS ? (fill && FILLED[n]) || sfName(n) : undefined;
  if (sf) return <SymbolView name={sf} size={px} weight={w} tintColor={color || (T.C[c] as ColorValue)} resizeMode="scaleAspectFit" />;
  const col = color || T.hex[c];
  const solid = fill || !(n in P) ? SOLID[n] : undefined;
  const xml = solid
    ? `<svg viewBox="0 0 24 24" fill="${col}">${solid}</svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${STROKE[w]}" stroke-linecap="round" stroke-linejoin="round">${P[n as keyof typeof P]}</svg>`;
  return <SvgXml xml={xml} width={px} height={px} />;
}
