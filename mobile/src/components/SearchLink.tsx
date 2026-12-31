// Looks like the search field and opens the search page.
import React from 'react';
import { router } from 'expo-router';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';
import { Icon } from './Icon';
import { Txt } from './Txt';
import { Press } from './UI';

export function SearchLink() {
  const T = useTheme(), { t } = useApp();
  return (
    <Press onPress={() => router.push('/search')} accessibilityLabel={`${t('search')}: ${t('searchPh')}`} style={[round(T.big ? R.group : R.full), { minHeight: 44, paddingVertical: S.s, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: S.s, backgroundColor: T.C.cell }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      <Icon name="search" size={19} c="label2" />
      <Txt c="label2" lines={1} style={{ flex: 1 }}>{t('searchPh')}</Txt>
    </Press>
  );
}
