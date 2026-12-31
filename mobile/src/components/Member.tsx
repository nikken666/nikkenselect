// Membership card: tier stamp, points, progress to the next tier. Brand artwork, the same in light and dark.
import React from 'react';
import { Text, View } from 'react-native';
import type { Membership } from '../lib/api';
import { JP } from '../lib/jp';
import { useApp } from '../lib/store';
import { F, R, round, S, useTheme } from '../lib/theme';
import { RED, Stripes } from './Brand';
import { Txt } from './Txt';

export function TierStamp({ mark, size = 54, color }: { mark: string; size?: number; color: string }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden style={{ width: size, height: size, borderRadius: size * 0.12, borderWidth: Math.max(1.5, size / 26), borderColor: color, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
      <Text allowFontScaling={false} style={{ fontFamily: F.mincho, fontSize: size * (mark.length > 1 ? 0.34 : 0.5), color, includeFontPadding: false }}>{mark || JP.member}</Text>
    </View>
  );
}

export function MemberCard({ m }: { m: Membership }) {
  const T = useTheme(), { t } = useApp();
  const from = m.tier?.min_points ?? 0, to = m.next?.min_points ?? from;
  const progress = m.next ? Math.min(1, Math.max(0, (m.points - from) / Math.max(1, to - from))) : 1;
  return (
    <View style={[round(R.group), { backgroundColor: T.C.card, padding: S.xl, overflow: 'hidden' }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      <Stripes style={{ right: -46, top: -40 }} height={420} scale={0.8} ink="#FFFFFF" />
      {/* the stripes lean: beside the stamp they only touch the edge, further down they need more room */}
      <View style={T.big ? { gap: S.m, paddingRight: 56 } : { flexDirection: 'row', alignItems: 'center', gap: S.l, paddingRight: S.l }}>
        <View style={[round(R.inner), { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', padding: 6 }]}><TierStamp mark={m.tier?.mark || JP.member} size={52} color={RED} /></View>
        <View style={T.big ? undefined : { flex: 1 }}>
          <Txt s="title1" color="#FFFFFF" lines={2}>{m.tier?.name || t('membership')}</Txt>
          {m.pct ? <Txt s="subhead" color="#FFFFFF">{t('tierOff', { pct: m.pct })}</Txt> : null}
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: S.s, marginTop: S.l }}>
        <Text style={{ fontFamily: F.head, fontSize: 36, color: '#FFFFFF' }} maxFontSizeMultiplier={1.6}>{m.points.toLocaleString('en-MY')}</Text>
        <Txt s="subhead" color="#FFFFFF">{t('points')}</Txt>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.24)', marginTop: S.s, marginRight: 84, overflow: 'hidden' }}><View style={{ height: 6, borderRadius: 3, backgroundColor: '#FFFFFF', width: `${Math.round(progress * 100)}%` }} /></View>
      <Txt s="footnote" color="#FFFFFF" style={{ marginTop: 10, marginRight: 84 }}>
        {m.next ? t('toNext', { pts: (m.next.min_points - m.points).toLocaleString('en-MY'), tier: m.next.name, pct: m.next.discount_pct }) : t('topTier')}
      </Txt>
    </View>
  );
}
