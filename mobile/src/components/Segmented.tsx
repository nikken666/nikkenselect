// Two to five choices of equal weight. iPhone uses the system control (Segmented.ios.tsx); this one is for Android and the web.
import React from 'react';
import { Pressable, View } from 'react-native';
import { tap } from '../lib/feel';
import { R, round, useTheme } from '../lib/theme';
import { Txt } from './Txt';

export type SegmentedProps<T extends string> = { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; /** what is being chosen, for screen readers */ label: string };

export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  const T = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[round(T.big ? 22 : R.full), { flexDirection: T.big ? 'column' : 'row', backgroundColor: T.C.fill, padding: 3 }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => { if (!on) { tap(); onChange(o.value); } }} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={o.label} hitSlop={{ top: 4, bottom: 4 }}
            style={[round(R.full), { flex: T.big ? undefined : 1, minHeight: 36, paddingHorizontal: 8, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' }, on && { backgroundColor: T.C.seg, boxShadow: T.dark ? undefined : '0 1px 4px rgba(0,0,0,0.12)' }]}>
            <Txt s="subhead" w={on ? '600' : '500'} c={on ? 'onSeg' : 'label'} center>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
