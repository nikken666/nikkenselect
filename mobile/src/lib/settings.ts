// What the person set on the phone: Increase Contrast, Reduce Transparency, Reduce Motion (iPhone and Android).
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export type Settings = { contrast: boolean; opaque: boolean; still: boolean };

export function useSettings(): Settings {
  const [s, setS] = useState<Settings>({ contrast: false, opaque: false, still: false });
  useEffect(() => {
    const set = (k: keyof Settings) => (v: boolean) => setS(o => (o[k] === v ? o : { ...o, [k]: v }));
    const ios = Platform.OS === 'ios';
    (ios ? AccessibilityInfo.isDarkerSystemColorsEnabled() : AccessibilityInfo.isHighTextContrastEnabled()).then(set('contrast')).catch(() => {});
    AccessibilityInfo.isReduceMotionEnabled().then(set('still')).catch(() => {});
    if (ios) AccessibilityInfo.isReduceTransparencyEnabled().then(set('opaque')).catch(() => {});
    const subs = [
      ios ? AccessibilityInfo.addEventListener('darkerSystemColorsChanged', set('contrast')) : AccessibilityInfo.addEventListener('highTextContrastChanged', set('contrast')),
      AccessibilityInfo.addEventListener('reduceMotionChanged', set('still')),
      ...(ios ? [AccessibilityInfo.addEventListener('reduceTransparencyChanged', set('opaque'))] : []),
    ];
    return () => subs.forEach(x => x.remove());
  }, []);
  return s;
}
