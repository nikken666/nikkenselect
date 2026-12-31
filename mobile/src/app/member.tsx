// Membership tiers: what each tier needs and gives, and where the customer stands.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { MemberCard, TierStamp } from '../components/Member';
import { NeedsCatalog, Page } from '../components/Page';
import { Txt } from '../components/Txt';
import { Button, Group } from '../components/UI';
import { JP } from '../lib/jp';
import { useApp } from '../lib/store';
import { S, useTheme } from '../lib/theme';
import type { Tier } from '../lib/api';

export default function MemberScreen() {
  const { t } = useApp();
  return <NeedsCatalog title={t('membership')}><Inner /></NeedsCatalog>;
}

function TierRow({ tier, on }: { tier: Tier; on: boolean; inset?: number }) {
  const T = useTheme(), { t } = useApp();
  const off = tier.discount_pct ? `−${tier.discount_pct}%` : '—';
  return (
    <View accessible accessibilityLabel={[tier.name, t('from', { pts: tier.min_points.toLocaleString('en-MY') }), off, on ? t('current') : ''].filter(Boolean).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', gap: S.l, paddingHorizontal: S.l, paddingVertical: S.m }}>
      <TierStamp mark={tier.mark || JP.member} size={42} color={on ? T.hex.accent : T.hex.label2} />
      <View style={{ flex: 1 }}>
        <Txt s="headline">{tier.name}</Txt>
        <Txt s="subhead" c="label2">{t('from', { pts: tier.min_points.toLocaleString('en-MY') })}</Txt>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Txt s="headline" num c={tier.discount_pct ? 'label' : 'label2'}>{off}</Txt>
        {on ? <Txt s="footnote" w="600" c="accent">{t('current')}</Txt> : null}
      </View>
    </View>
  );
}

function Inner() {
  const { catalog, t } = useApp();
  const m = catalog!.membership;
  return (
    <Page title={t('membership')}>
      {m.member ? <MemberCard m={m} /> : (
        <View style={{ gap: S.l }}>
          <Txt c="label2">{t('memberOnly')}</Txt>
          {!catalog!.account ? <Button label={t('signUpOrLogin')} onPress={() => router.push({ pathname: '/account', params: { mode: 'apply', kind: 'workshop' } })} /> : null}
        </View>
      )}
      <Group title={t('tiers')} note={t('howPoints', { n: m.perRm, window: m.months ? t('lastMonths', { m: m.months }) : '' })}>
        {m.tiers.map(tier => <TierRow key={tier.id} tier={tier} on={m.member && m.tier?.id === tier.id} inset={S.l + 42 + S.l} />)}
      </Group>
    </Page>
  );
}
