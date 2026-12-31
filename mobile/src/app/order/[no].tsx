import React, { useCallback, useState } from 'react';
import { Linking, useWindowDimensions, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { BankPay } from '../../components/BankPay';
import { Hanko } from '../../components/Brand';
import { Icon } from '../../components/Icon';
import { MapButtons } from '../../components/MapButtons';
import { useOrderAgain } from '../../components/OrderAgain';
import { Page } from '../../components/Page';
import { Txt } from '../../components/Txt';
import { Button, Empty, Group, Note, Row, Sums, Tag } from '../../components/UI';
import { API, call, type OrderDetail } from '../../lib/api';
import { tap } from '../../lib/feel';
import { rm } from '../../lib/format';
import type { Key } from '../../lib/i18n';
import { JP } from '../../lib/jp';
import { useApp } from '../../lib/store';
import { S, useTheme } from '../../lib/theme';

const STEPS_PICKUP = ['new', 'confirmed', 'ready', 'completed'];
const STEPS_DELIVER = ['new', 'confirmed', 'shipped', 'completed'];

/** Four steps side by side; below each other when the words would not fit (large text, narrow screen). */
function Progress({ steps, at }: { steps: string[]; at: number; inset?: number }) {
  const T = useTheme(), { t } = useApp(), { width } = useWindowDimensions();
  const tall = (Math.min(width, 680) - 4 * S.l) / steps.length < 70 * T.scale;
  const name = (x: string) => t(`status_${x}` as Key);
  const dot = (i: number) => (
    <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: i <= at ? T.C.accentFill : T.C.fill }}>
      {i <= at ? <Icon name="check" size={14} color="#FFFFFF" w="bold" fixed /> : null}
    </View>
  );
  const line = (on: boolean) => ({ flex: 1, height: 3, backgroundColor: on ? T.C.accentFill : T.C.fill });
  return (
    <View accessible accessibilityLabel={`${name(steps[at])}, ${t('stepOf', { n: at + 1, m: steps.length })}`} style={{ flexDirection: tall ? 'column' : 'row', padding: S.l, gap: tall ? S.m : 0 }}>
      {steps.map((x, i) => tall ? (
        <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: S.m }}>{dot(i)}<Txt w={i === at ? '600' : '400'} c={i <= at ? 'label' : 'label2'} style={{ flex: 1 }}>{name(x)}</Txt></View>
      ) : (
        <View key={x} style={{ flex: 1, alignItems: 'center', gap: S.s }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' }}>
            <View style={[line(i <= at), i === 0 && { opacity: 0 }]} />{dot(i)}<View style={[line(i < at), i === steps.length - 1 && { opacity: 0 }]} />
          </View>
          <Txt s="footnote" center w={i === at ? '600' : '400'} c={i <= at ? 'label' : 'label2'}>{name(x)}</Txt>
        </View>
      ))}
    </View>
  );
}

export default function OrderScreen() {
  const { no, t: tok, fresh } = useLocalSearchParams<{ no: string; t: string; fresh?: string }>();
  const { t } = useApp(), { again, note } = useOrderAgain();
  const [o, setO] = useState<OrderDetail | null>(null);
  const [err, setErr] = useState(false), [copied, setCopied] = useState(false), [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setO(await call<OrderDetail>(`/api/app/orders/${encodeURIComponent(no)}?t=${encodeURIComponent(tok)}`)); setErr(false); } catch { setErr(true); }
  }, [no, tok]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!o) return <Page title={no || ''}><Empty icon={err ? 'offline' : 'clock'} title={t(err ? 'offlineTitle' : 'loading')} text={err ? t('offlineText') : undefined} action={err ? t('retry') : undefined} busy={busy} onAction={async () => { setBusy(true); await load(); setBusy(false); }} /></Page>;

  const side = (x: string) => (x === 'L' ? t('left') : x === 'R' ? t('right') : x === 'LR' ? t('pairLR') : '');
  const steps = o.fulfilment === 'deliver' ? STEPS_DELIVER : STEPS_PICKUP, gone = o.status === 'cancelled', paid = o.pay_status === 'paid';
  const wa = (o.whatsapp || '').replace(/\D/g, '');
  const open = !paid && !gone, bankOpen = open && o.payment === 'whatsapp';
  // what the customer does next (bank transfer has its own steps)
  const next = !open || bankOpen ? null : o.payment === 'pickup' ? 'nextStepPickup' : o.payment === 'cod' ? 'nextStepCod' : o.payment === 'online' ? 'nextStepOnline' : 'nextStep';

  return (
    <Page title={no} onRefresh={load}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.l, paddingHorizontal: S.xs }}>
        <View style={{ flex: 1, gap: S.s }}>
          <Txt s="title1" h>{fresh ? t('orderPlaced') : t(`status_${o.status}` as Key)}</Txt>
          {gone ? null : <Tag tone={paid ? 'ok' : 'warn'} icon={paid ? 'check' : 'clock'} label={t(paid ? 'paid' : o.receipt_url ? 'checking' : 'unpaid')} />}
        </View>
        <Hanko size={68} text={JP.received} label="ORDER" />
      </View>
      {next ? <Note text={t(next)} /> : null}
      {gone ? null : <Group title={t('progress')}><Progress steps={steps} at={Math.max(0, steps.indexOf(o.status))} /></Group>}

      {bankOpen ? <BankPay o={o} no={no} tok={tok} onUploaded={load} /> : null}

      <Group title={t(o.items.length === 1 ? 'item1' : 'items', { n: o.items.reduce((a, i) => a + i.qty, 0) })}>
        {o.items.map((i, n) => <Row key={n} title={i.name} sub={[side(i.side), `${i.qty} × ${rm(i.unit_price)}`].filter(Boolean).join(' · ')} right={<Txt num>{rm(i.line_total)}</Txt>} />)}
        <Sums total={{ label: t('total'), sen: o.total }} rows={[
          { label: t('subtotal'), value: rm(o.subtotal) }, { label: t('deliveryFee'), value: o.shipping ? rm(o.shipping) : t('free') }, ...(o.fee ? [{ label: t('onlineFee'), value: rm(o.fee) }] : []),
          ...(o.discount ? [{ label: `${t('youSave')} · ${o.tier_name}`, value: rm(o.discount), good: true }] : []),
        ]} />
      </Group>

      <Group title={t(o.fulfilment === 'pickup' ? 'pickupAt' : 'deliverTo')}>
        <Row icon={o.fulfilment === 'pickup' ? 'store' : 'truck'} title={o.pickup ? o.pickup.name : [o.address, o.state].filter(Boolean).join(', ')} sub={o.pickup ? [o.pickup.address, o.pickup.hours].filter(Boolean).join('\n') : undefined} />
        {o.pickup?.waze && o.pickup.google && o.status !== 'completed' && !gone ? <MapButtons links={o.pickup} style={{ paddingHorizontal: S.l, paddingVertical: S.m }} /> : null}
      </Group>

      {wa ? <Button kind={bankOpen ? 'gray' : 'filled'} icon="chat" label={t('sendWa')} style={{ marginTop: S.xxl }} onPress={() => Linking.openURL(`https://wa.me/${wa}?text=${encodeURIComponent(o.message)}`).catch(() => {})} /> : null}
      <Group>
        <Row icon="bag" title={t('orderAgain')} onPress={() => again(o.items)} />
        <Row icon="receipt" title={t('invoice')} link onPress={() => WebBrowser.openBrowserAsync(`${API}/api/orders/${encodeURIComponent(no)}/invoice?t=${encodeURIComponent(tok)}`).catch(() => {})} />
        <Row icon={copied ? 'check' : 'copy'} title={t(copied ? 'copied' : 'copy')} chevron={false} onPress={async () => { await Clipboard.setStringAsync(o.message).catch(() => {}); tap(); setCopied(true); }} />
      </Group>
      {note}
      <Button kind="plain" label={t('backShop')} style={{ marginTop: S.l }} onPress={() => router.dismissTo('/')} />
    </Page>
  );
}
