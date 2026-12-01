// Membership card: tier stamp, points, progress to the next tier.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Membership } from '../lib/api';
import { useApp } from '../lib/store';
import { C, F, head, jp } from '../lib/theme';
import { JP } from '../lib/jp';
import { Stripes } from './Brand';

export function TierStamp({ mark, size = 54, color = C.red }: { mark: string; size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.12, borderWidth: Math.max(1.5, size / 26), borderColor: color, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
      <Text style={{ fontFamily: F.mincho, fontSize: size * (mark.length > 1 ? 0.34 : 0.5), color, includeFontPadding: false }}>{mark || '会員'}</Text>
    </View>
  );
}

export function MemberCard({ m }: { m: Membership }) {
  const { t } = useApp();
  const from = m.tier?.min_points ?? 0, to = m.next?.min_points ?? from;
  const progress = m.next ? Math.min(1, Math.max(0, (m.points - from) / Math.max(1, to - from))) : 1;
  return (
    <View style={s.card}>
      <Stripes style={{ right: -36, top: -40 }} height={240} scale={0.9} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={s.stampBg}><TierStamp mark={m.tier?.mark || JP.member} size={56} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[jp(10.5, '#C9CCD1'), { letterSpacing: 2 }]}>{JP.rank}</Text>
          <Text style={head(28, '#fff')}>{m.tier?.name || t('membership')}</Text>
          {m.pct ? <Text style={head(14, '#fff', 1)}>{t('tierOff', { pct: m.pct })}</Text> : null}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 16 }}>
        <Text style={{ fontFamily: F.head, fontSize: 34, color: '#fff' }}>{m.points.toLocaleString('en-MY')}</Text>
        <Text style={head(13, '#C9CCD1', 1)}>{t('points')}</Text>
        <Text style={[jp(10, '#9EA1A6'), { marginLeft: 4 }]}>{JP.points}</Text>
      </View>
      <View style={s.track}><View style={[s.fill, { width: `${Math.round(progress * 100)}%` }]} /></View>
      <Text style={{ color: '#D9DBDF', fontSize: 12.5, marginTop: 8 }}>
        {m.next ? t('toNext', { pts: (m.next.min_points - m.points).toLocaleString('en-MY'), tier: m.next.name, pct: m.next.discount_pct }) : t('topTier')}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { marginHorizontal: 16, marginTop: 14, borderRadius: 20, backgroundColor: C.ink, padding: 18, overflow: 'hidden' },
  stampBg: { backgroundColor: '#fff', borderRadius: 12, padding: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)', marginTop: 10, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.red },
});
