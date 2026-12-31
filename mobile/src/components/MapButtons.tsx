import React from 'react';
import { Linking, View, type ViewStyle } from 'react-native';
import type { MapLinks } from '../lib/api';
import { tap } from '../lib/feel';
import { useApp } from '../lib/store';
import { S } from '../lib/theme';
import { Button } from './UI';

/** Waze and Google Maps buttons for a pickup point (open the app when it is installed, the website otherwise). */
export function MapButtons({ links, style }: { links?: Partial<MapLinks> | null; style?: ViewStyle; inset?: number }) {
  const { t } = useApp();
  if (!links?.waze || !links.google) return null;
  const open = (u: string) => { tap(); Linking.openURL(u).catch(() => {}); };
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: S.s }, style]}>
      <Button small kind="gray" icon="nav" label={t('waze')} a11y={`${t('directions')}: ${t('waze')}`} onPress={() => open(links.waze!)} />
      <Button small kind="gray" icon="map" label={t('gmaps')} a11y={`${t('directions')}: ${t('gmaps')}`} onPress={() => open(links.google!)} />
    </View>
  );
}
