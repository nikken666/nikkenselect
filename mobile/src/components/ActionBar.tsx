// The floating bar of Parts, Cart and the product page: amount on the left, the one main action on the right.
// Its text stops growing at 1.5 times, like the text in the system's bars, so the bar never covers the page.
// Messages about that action appear in the bar itself, where the person is looking, and stay until something changes.
import React from 'react';
import { View } from 'react-native';
import { S, useTheme } from '../lib/theme';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Money, Txt } from './Txt';
import { Button } from './UI';

const MAX = 1.5;
type Props = {
  note: string; sen: number; label: string; icon?: IconName; onPress: () => void; busy?: boolean;
  /** what the last action did, with the next step */ state?: { text: string; label: string; onPress: () => void };
  /** what went wrong and how to fix it */ error?: string;
};
export function ActionBar({ note, sen, label, icon, onPress, busy, state, error }: Props) {
  const { big } = useTheme();
  return (
    <Glass radius={big ? 28 : 32} style={{ padding: 7 }}>
      {error || state ? (
        <View accessibilityLiveRegion={error ? 'assertive' : 'polite'} role={error ? 'alert' : undefined} style={{ flexDirection: big ? 'column' : 'row', alignItems: big ? 'stretch' : 'center', gap: S.s, paddingLeft: S.m, paddingRight: error ? S.m : 0, paddingTop: error ? S.s : 0, paddingBottom: S.s }}>
          <View style={{ flex: big ? undefined : 1, flexDirection: 'row', alignItems: 'center', gap: S.s }}>
            <Icon name={error ? 'warnFill' : 'okFill'} size={20} c={error ? 'accent' : 'ok'} />
            <Txt s="subhead" w="500" maxFontSizeMultiplier={MAX} style={{ flex: 1 }}>{error || state!.text}</Txt>
          </View>
          {!error && state ? <Button small kind="gray" max={MAX} label={state.label} onPress={state.onPress} /> : null}
        </View>
      ) : null}
      <View style={{ flexDirection: big ? 'column' : 'row', alignItems: big ? 'stretch' : 'center', gap: S.m, paddingLeft: big ? 0 : S.m }}>
        <View style={{ flex: big ? undefined : 1, paddingHorizontal: big ? S.m : 0 }}>
          <Txt s="footnote" lines={1} maxFontSizeMultiplier={MAX}>{note}</Txt>
          <Money sen={sen} s="title3" w="700" max={MAX} />
        </View>
        <Button label={label} icon={icon} onPress={onPress} busy={busy} max={MAX} style={{ maxWidth: big ? undefined : '64%' }} />
      </View>
    </Glass>
  );
}
