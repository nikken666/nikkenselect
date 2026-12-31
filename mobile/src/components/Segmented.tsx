// Two to five choices of equal weight. iPhone uses the system control (Segmented.ios.tsx); this one is for Android and the web.
import React, { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { tap } from '../lib/feel';
import { R, round, TYPE, useTheme } from '../lib/theme';
import { Txt } from './Txt';

export type SegmentedProps<V extends string> = { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void; /** what is being chosen, for screen readers */ label: string };

// about how wide a label is, in ems: Chinese characters are square, letters about half as wide
const ems = (s: string) => [...s].reduce((n, ch) => n + (ch > '\u2E7F' ? 1 : 0.58), 0);

export function Segmented<V extends string>({ value, options, onChange, label }: SegmentedProps<V>) {
  const T = useTheme(), window = useWindowDimensions().width, [w, setW] = useState(0);
  // with very large text the choices stand below each other when they no longer fit side by side
  const each = Math.max(...options.map(o => ems(o.label))) * TYPE.subhead[0] * T.scale + 16, stack = T.big && each * options.length + 6 > (w || window - 64);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={e => setW(e.nativeEvent.layout.width)} style={[round(stack ? 22 : R.full), { flexDirection: stack ? 'column' : 'row', backgroundColor: T.C.fill, padding: 3 }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => { if (!on) { tap(); onChange(o.value); } }} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={o.label} hitSlop={{ top: 4, bottom: 4 }}
            style={[round(R.full), { flex: stack ? undefined : 1, minHeight: 36, paddingHorizontal: 8, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' }, on && { backgroundColor: T.C.seg, boxShadow: T.dark ? undefined : '0 1px 4px rgba(0,0,0,0.12)' }]}>
            <Txt s="subhead" w={on ? '600' : '500'} c={on ? 'onSeg' : 'label'} center>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
