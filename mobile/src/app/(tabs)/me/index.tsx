import React, { useCallback, useState } from 'react';
import { Linking, View } from 'react-native';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { MemberCard } from '../../../components/Member';
import { Page } from '../../../components/Page';
import { Segmented } from '../../../components/Segmented';
import { Txt } from '../../../components/Txt';
import { Button, Group, Note, Press, Row, Tag } from '../../../components/UI';
import { API, ApiError, call, type OrderSummary } from '../../../lib/api';
import { confirm } from '../../../lib/feel';
import { dayOf, rm } from '../../../lib/format';
import type { Key, Lang } from '../../../lib/i18n';
import { useApp } from '../../../lib/store';
import { R, round, S, useTheme } from '../../../lib/theme';

export default function Me() {
  const T = useTheme(), { t, lang, setLang, catalog, token, setToken, orders, reload } = useApp();
  const [status, setStatus] = useState<Record<string, OrderSummary>>({});
  const [mine, setMine] = useState<(OrderSummary & { token: string })[]>([]);
  const [failed, setFailed] = useState(false);
  const account = token ? catalog?.account : null;

  const refresh = useCallback(async () => {
    try {
      if (token) setMine((await call<{ orders: (OrderSummary & { token: string })[] }>('/api/app/me/orders', { token })).orders);
      else setMine([]);
      if (orders.length) {
        const r = await call<{ orders: OrderSummary[] }>(`/api/app/orders?o=${encodeURIComponent(orders.map(o => `${o.no}.${o.t}`).join(','))}`);
        setStatus(Object.fromEntries(r.orders.map(o => [o.no, o])));
      }
    } catch { /* keep the last known status */ }
  }, [orders, token]);
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const deleteAccount = async () => {
    setFailed(false);
    if (!await confirm({ title: t('deleteAsk'), message: t('deleteText'), ok: t('deleteAccount'), cancel: t('cancel') })) return;
    try { await call('/api/app/trade/delete', { token, body: {} }); setToken(null); }
    catch (e) { if (e instanceof ApiError && e.status === 401) setToken(null); else setFailed(true); }
  };

  // orders on this phone plus orders placed while signed in on any phone
  const list = [...orders.map(o => ({ no: o.no, t: o.t, at: o.at, total: o.total })),
    ...mine.filter(m => !orders.some(o => o.no === m.no)).map(m => ({ no: m.no, t: m.token, at: m.created_at, total: m.total }))]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const statusOf = (no: string) => (status[no] || mine.find(m => m.no === no))?.status;
  const tone = (x: string) => (x === 'completed' ? 'ok' : x === 'ready' || x === 'shipped' ? 'red' : 'gray');
  const wa = (catalog?.whatsapp || '').replace(/\D/g, ''), m = catalog?.membership;

  return (
    <Page title={t('me')} large tab onRefresh={() => Promise.all([refresh(), reload()])}>
      {account ? (
        <Group style={{ marginTop: S.s }}>
          <Row bold icon={account.kind === 'retail' ? 'user' : 'store'} iconC="label" title={account.kind === 'retail' ? account.name : account.company} sub={[account.phone, account.email].filter(Boolean).join('\n')}>
            <View style={{ marginTop: S.xs }}>
              {account.kind === 'retail' ? <Tag label={t('kindRetail')} /> : account.status === 'approved' ? <Tag tone="ok" icon="check" label={t(account.kind === 'shop' ? 'kindShop' : 'kindWorkshop')} />
                : <Tag tone="warn" icon="clock" label={`${t(account.kind === 'shop' ? 'partsShop' : 'workshop')} · ${t('pending')}`} />}
            </View>
          </Row>
        </Group>
      ) : (
        <View style={[round(R.group), { backgroundColor: T.C.cell, padding: S.xl, marginTop: S.s, gap: S.xs }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
          <Txt s="title2" h>{t('accountTitle')}</Txt>
          <Txt s="subhead" c="label2">{t('accountSub')}</Txt>
          <Button label={t('signUpOrLogin')} style={{ marginTop: S.m }} onPress={() => router.push('/account')} />
          <Button kind="plain" label={t('applyTrade')} style={{ marginBottom: -S.s }} onPress={() => router.push({ pathname: '/account', params: { mode: 'apply', kind: 'trade' } })} />
        </View>
      )}

      {m?.member ? <Press onPress={() => router.push('/member')} accessibilityLabel={t('membership')} dim={0.85} style={{ marginTop: S.l }}><MemberCard m={m} /></Press>
        : m?.tiers?.length ? <Group><Row icon="shield" title={t('membership')} sub={t('memberOnly')} onPress={() => router.push('/member')} /></Group> : null}

      <Group title={t('myOrders')}>
        {list.length ? list.map(o => {
          const st = statusOf(o.no), label = st ? t(`status_${st}` as Key) : '';
          return <Row key={o.no} num title={o.no} sub={`${dayOf(o.at, lang)} · ${rm(o.total)}`} right={st ? <Tag tone={tone(st)} label={label} /> : undefined} chevron
            label={[t('orderNo'), o.no, rm(o.total), label].filter(Boolean).join(', ')} onPress={() => router.push({ pathname: '/order/[no]', params: { no: o.no, t: o.t } })} />;
        }) : <View style={{ padding: S.l }}><Txt c="label2">{t('noOrders')}</Txt></View>}
      </Group>

      <Txt s="headline" c="label2" h style={{ marginTop: S.xxl, marginHorizontal: S.l, marginBottom: S.s }}>{t('language')}</Txt>
      <Segmented<Lang> value={lang} onChange={setLang} label={t('language')} options={[{ value: 'en', label: 'English' }, { value: 'zh', label: '中文' }, { value: 'ms', label: 'BM' }]} />

      <Group>
        {wa ? <Row icon="chat" title={t('contactUs')} sub={`WhatsApp ${catalog?.whatsapp}`} link onPress={() => Linking.openURL(`https://wa.me/${wa}`).catch(() => {})} /> : null}
        <Row icon="lock" title={t('privacy')} link onPress={() => Linking.openURL(`${API}/privacy`).catch(() => {})} />
      </Group>

      {account ? <Group><Row icon="logout" title={t('logout')} chevron={false} onPress={() => setToken(null)} /><Row icon="trash" danger title={t('deleteAccount')} onPress={deleteAccount} /></Group> : null}
      {failed ? <Note tone="red" icon="warnFill" text={t('offline')} /> : null}

      <Txt s="footnote" c="label2" center style={{ marginTop: S.xxl, marginHorizontal: S.s }}>{t('operated')}</Txt>
      <Txt s="footnote" c="label2" center style={{ marginTop: S.xs }}>v{Constants.expoConfig?.version}</Txt>
    </Page>
  );
}
