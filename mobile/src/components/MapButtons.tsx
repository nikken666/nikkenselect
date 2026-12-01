import React from 'react';
import { Linking, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useApp } from '../lib/store';
import type { MapLinks } from '../lib/api';
import { C, head } from '../lib/theme';
import { Icon } from './Icon';
import { Press, tap } from './UI';

/** Waze and Google Maps buttons for a pickup point (open the app when it is installed, the website otherwise). */
export function MapButtons({ links, style }: { links?: Partial<MapLinks> | null; style?: ViewStyle }) {
  const { t } = useApp();
  if (!links?.waze || !links.google) return null;
  const open = (u: string) => { tap(); Linking.openURL(u).catch(() => {}); };
  return (
    <View style={[s.row, style]}>
      <Press onPress={() => open(links.waze!)} style={s.pill} accessibilityRole="link" accessibilityLabel={`${t('directions')}: ${t('waze')}`}>
        <Icon name="nav" size={13} stroke={2.1} /><Text style={head(13, C.ink, 0.6)}>{t('waze')}</Text>
      </Press>
      <Press onPress={() => open(links.google!)} style={s.pill} accessibilityRole="link" accessibilityLabel={`${t('directions')}: ${t('gmaps')}`}>
        <Icon name="map" size={14} stroke={1.9} /><Text style={head(13, C.ink, 0.6)}>{t('gmaps')}</Text>
      </Press>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 9 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 30, paddingHorizontal: 11, borderRadius: 15, borderWidth: 1, borderColor: C.outline, backgroundColor: C.card },
});
