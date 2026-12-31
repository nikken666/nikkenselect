// iPhone: the system's own segmented control.
import React from 'react';
import NativeSegmented from '@react-native-segmented-control/segmented-control';
import { type, useTheme } from '../lib/theme';
import type { SegmentedProps } from './Segmented';

// the package still has class component types that React Native 0.88 no longer accepts
const Native = NativeSegmented as unknown as React.ComponentType<{
  values: string[]; selectedIndex: number; accessibilityLabel?: string; fontStyle?: object; activeFontStyle?: object; style?: object; onChange: (e: { nativeEvent: { selectedSegmentIndex: number } }) => void;
}>;

export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  const T = useTheme(), k = Math.min(T.scale, 1.35), size = (type('subhead').fontSize || 15) * k;
  return (
    <Native values={options.map(o => o.label)} selectedIndex={Math.max(0, options.findIndex(o => o.value === value))} accessibilityLabel={label}
      onChange={e => { const o = options[e.nativeEvent.selectedSegmentIndex]; if (o) onChange(o.value); }}
      fontStyle={{ fontSize: size, fontWeight: '500' }} activeFontStyle={{ fontSize: size, fontWeight: '600' }} style={{ height: 40 * k }} />
  );
}
