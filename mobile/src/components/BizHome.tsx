// Home for workshops and parts shops (the app's main customers): who is signed in, their price level, points and
// recent orders with "Order again". Guests get a card that invites businesses to log in or apply.
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useApp } from '../lib/store';
import { call, OrderSummary } from '../lib/api';
import { orderAgain } from '../lib/reorder';
import { C, head } from '../lib/theme';
import { rm } from '../lib/format';
import { Icon } from './Icon';
import { MemberCard } from './Member';
import { Card, Press, SkewButton, thud } from './UI';

export function BizCta() {
  const { t } = useApp();
  return (
    <Card style={{ marginHorizontal: 16, marginTop: 12, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={s.ic}><Icon name="store" size={22} color="#fff" stroke={1.9} /></View>
        <Text style={[head(20), { flex: 1 }]}>{t('bizCta')}</Text>
      </View>
      <Text style={s.sub}>{t('bizCtaSub')}</Text>
      <SkewButton label={t('bizCtaBtn')} height={46} style={{ marginTop: 12 }} onPress={() => router.push('/account')} />
    </Card>
  );
}

export function BizHome() {
  const { t, catalog, token, addLine } = useApp();
  const c = catalog!, acc = c.account!;
  const [recent, setRecent] = useState<OrderSummary[]>([]);
  useFocusEffect(useCallback(() => {
    if (!token) return;
    call<{ orders: OrderSummary[] }>('/api/app/me/orders', { token }).then(r => setRecent(r.orders.slice(0, 3))).catch(() => {});
  }, [token]));
  const again = (o: OrderSummary) => {
    const r = orderAgain(o.lines || [], c, addLine);
    if (r.added) { thud(); router.navigate('/cart'); }
  };
  const approved = acc.status === 'approved';
  return (
    <View>
      <Card style={{ marginHorizontal: 16, marginTop: 12, padding: 16 }}>
        <Text style={head(13, C.sub, 1)}>{approved ? (acc.kind === 'shop' ? t('priceShop') : t('priceWorkshop')) : t('retail')}</Text>
        <Text style={[head(24), { marginTop: 4 }]} numberOfLines={1}>{t('hello2', { name: acc.company || acc.name })}</Text>
        {!approved ? <View style={s.pending}><Icon name="bell" size={16} color="#9A6400" /><Text style={{ flex: 1, color: '#7A5000', fontSize: 13.5, lineHeight: 19 }}>{t('pendingNote')}</Text></View> : null}
      </Card>
      {c.membership.member ? <Press onPress={() => router.push('/member')} style={{ marginHorizontal: 16, marginTop: 12 }} accessibilityLabel={t('membership')}><MemberCard m={c.membership} /></Press> : null}
      {recent.length ? (
        <Card style={{ marginHorizontal: 16, marginTop: 12 }}>
          <Text style={[head(17), { paddingHorizontal: 14, paddingTop: 14 }]}>{t('recentOrders')}</Text>
          {recent.map((o, i) => (
            <View key={o.no} style={[s.row, i > 0 && s.line]}>
              <Press onPress={() => o.token && router.push({ pathname: '/order/[no]', params: { no: o.no, t: o.token } })} style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }} numberOfLines={1}>{(o.lines || []).map(l => l.name).filter(Boolean).join(', ') || o.no}</Text>
                <Text style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>{new Date(o.created_at).toLocaleDateString('en-MY')} · {t('items', { n: o.items })} · {rm(o.total)}</Text>
              </Press>
              <Press onPress={() => again(o)} style={s.again} accessibilityRole="button" accessibilityLabel={`${t('orderAgain')} ${o.no}`}>
                <Text style={{ color: C.red, fontSize: 14, fontWeight: '600' }}>{t('orderAgain')}</Text>
              </Press>
            </View>
          ))}
        </Card>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  ic: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center' },
  sub: { fontSize: 14, color: C.sub, marginTop: 8, lineHeight: 20 },
  pending: { flexDirection: 'row', gap: 8, marginTop: 10, backgroundColor: '#FFF4DC', borderRadius: 10, padding: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  again: { minHeight: 44, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.blush, alignItems: 'center', justifyContent: 'center' },
});
