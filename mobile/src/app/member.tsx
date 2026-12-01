// Membership tiers: what each tier needs and gives, and where the customer stands.
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { C, head, jp } from '../lib/theme';
import { JP } from '../lib/jp';
import { Icon } from '../components/Icon';
import { MemberCard, TierStamp } from '../components/Member';
import { Card, Press, SkewButton } from '../components/UI';
import { NeedsCatalog } from '../components/Screen';

export default function MemberScreen() {
  return <NeedsCatalog><Inner /></NeedsCatalog>;
}

function Inner() {
  const { catalog, t } = useApp();
  const insets = useSafeAreaInsets();
  const m = catalog!.membership;
  const window = m.months ? t('lastMonths', { m: m.months }) : '';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: insets.bottom + 30 }}>
      <View style={s.nav}>
        <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/me'))} style={s.cb} accessibilityLabel="Back"><Icon name="back" size={20} stroke={2} /></Press>
      </View>
      <View style={s.title}><Text style={head(38)}>{t('membership')}</Text><Text style={jp(12)}>{JP.rank}</Text></View>
      {m.member ? <MemberCard m={m} /> : (
        <Card style={{ marginHorizontal: 16, marginTop: 14, padding: 16, gap: 12 }}>
          <Text style={{ fontSize: 14, lineHeight: 20, color: C.ink }}>{t('memberOnly')}</Text>
          {!catalog!.account ? <SkewButton label={t('signUpOrLogin')} color={C.ink} height={42} width={210} onPress={() => router.push({ pathname: '/account', params: { mode: 'apply', kind: 'workshop' } })} style={{ marginLeft: -4 }} /> : null}
        </Card>
      )}
      <Text style={{ marginHorizontal: 18, marginTop: 14, color: C.sub, fontSize: 13.5, lineHeight: 19 }}>{t('howPoints', { n: m.perRm, window })}</Text>

      <View style={s.sec}><View style={s.bar} /><Text style={head(17, C.ink, 1)}>{t('tiers')}</Text></View>
      <Card style={{ marginHorizontal: 16, marginTop: 10 }}>
        {m.tiers.map((tier, i) => {
          const on = m.member && m.tier?.id === tier.id;
          return (
            <View key={tier.id} style={[s.row, i > 0 && s.rowLine, on && { backgroundColor: C.blush }]}>
              <TierStamp mark={tier.mark || JP.member} size={44} color={on ? C.red : C.ink} />
              <View style={{ flex: 1 }}>
                <Text style={head(20)}>{tier.name}</Text>
                <Text style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>{t('from', { pts: tier.min_points.toLocaleString('en-MY') })}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={head(22, tier.discount_pct ? C.red : C.sub)}>{tier.discount_pct ? `−${tier.discount_pct}%` : '—'}</Text>
                {on ? <Text style={head(11.5, C.red, 1)}>{t('current')}</Text> : null}
              </View>
            </View>
          );
        })}
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  nav: { paddingHorizontal: 16, paddingBottom: 4 },
  cb: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 9, paddingHorizontal: 18 },
  sec: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, marginTop: 22 },
  bar: { width: 4, height: 15, backgroundColor: C.red, transform: [{ skewX: '-20deg' }] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
});
