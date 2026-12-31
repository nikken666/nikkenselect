// Form row for the Malaysian state: shows the choice and opens the list of states in place.
import React, { useState } from 'react';
import { View } from 'react-native';
import { useApp } from '../lib/store';
import { S } from '../lib/theme';
import { Chip, Row } from './UI';

export function StateRow({ value, states, onChange }: { value: string; states: string[]; onChange: (s: string) => void; inset?: number }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Row title={t('state')} value={value} open={open} onPress={() => setOpen(!open)} />
      {open ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s, paddingHorizontal: S.l, paddingBottom: S.l, paddingTop: S.xs }}>{states.map(x => <Chip key={x} label={x} on={x === value} onPress={() => { onChange(x); setOpen(false); }} />)}</View> : null}
    </View>
  );
}
