// The same three settings in a browser (media queries).
import { useSyncExternalStore } from 'react';

export type Settings = { contrast: boolean; opaque: boolean; still: boolean };

const Q = { contrast: '(prefers-contrast: more)', opaque: '(prefers-reduced-transparency: reduce)', still: '(prefers-reduced-motion: reduce)' };
const lists = typeof window === 'undefined' || !window.matchMedia ? null : Object.values(Q).map(q => window.matchMedia(q));
const read = () => (lists ? lists.map(l => (l.matches ? '1' : '0')).join('') : '000');
const watch = (cb: () => void) => { lists?.forEach(l => l.addEventListener('change', cb)); return () => lists?.forEach(l => l.removeEventListener('change', cb)); };

export function useSettings(): Settings {
  const v = useSyncExternalStore(watch, read, () => '000');
  return { contrast: v[0] === '1', opaque: v[1] === '1', still: v[2] === '1' };
}
