// Home for workshops and parts shops (the app's main customers): who is signed in, their price level, points and
// recent orders with "Order again". Guests get an invitation for businesses to log in or apply.
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { call, type OrderSummary } from '../lib/api';
import { dayOf, rm } from '../lib/format';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';
import { MemberCard } from './Member';
import { useOrderAgain } from './OrderAgain';
import { Txt } from './Txt';
import { Button, Group, Note, Press, Row, Section } from './UI';

export function BizCta() {
  const T = useTheme(), { t } = useApp();
  return (
    <View style={[round(R.group), { backgroundColor: T.C.cell, padding: S.xl, marginTop: S.xxl, gap: S.xs }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      <Txt s="title2" h>{t('bizCta')}</Txt>
      <Txt s="subhead" c="label2">{t('bizCtaSub')}</Txt>
      <Button label={t('bizCtaBtn')} style={{ marginTop: S.m }} onPress={() => router.push('/account')} />
    </View>
  );
}

export function BizHome() {
  const { t, lang, catalog, token } = useApp(), { again, note } = useOrderAgain();
  const c = catalog!, acc = c.account!;
  const [recent, setRecent] = useState<OrderSummary[]>([]);
  useFocusEffect(useCallback(() => {
    if (!token) return;
    call<{ orders: OrderSummary[] }>('/api/app/me/orders', { token }).then(r => setRecent(r.orders.slice(0, 3))).catch(() => {});
  }, [token]));
  const approved = acc.status === 'approved';
  return (
    <View style={{ marginTop: S.xxl }}>
      <Txt s="title1" h>{t('hello2', { name: acc.company || acc.name })}</Txt>
      <Txt s="subhead" c="label2" style={{ marginTop: 2 }}>{approved ? t(acc.kind === 'shop' ? 'priceShop' : 'priceWorkshop') : t('retail')}</Txt>
      {!approved ? <Note tone="warn" icon="clock" text={t('pendingNote')} /> : null}
      {c.membership.member ? <Press onPress={() => router.push('/member')} style={{ marginTop: S.l }} accessibilityLabel={t('membership')} dim={0.85}><MemberCard m={c.membership} /></Press> : null}
      {recent.length ? <>
        <Section title={t('recentOrders')} />
        <Group style={{ marginTop: 0 }}>
          {recent.map(o => (
            <Row key={o.no} title={(o.lines || []).map(l => l.name).filter(Boolean).join(', ') || o.no} sub={`${dayOf(o.created_at, lang)} · ${t(o.items === 1 ? 'item1' : 'items', { n: o.items })} · ${rm(o.total)}`} lines={2} chevron={false}
              onPress={() => o.token && router.push({ pathname: '/order/[no]', params: { no: o.no, t: o.token } })}
              action={<Button small kind="gray" label={t('orderAgain')} a11y={`${t('orderAgain')} ${o.no}`} onPress={() => again(o.lines || [])} />} />
          ))}
        </Group>
        {note}
      </> : null}
    </View>
  );
}
