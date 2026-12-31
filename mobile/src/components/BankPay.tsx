import React, { useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { ApiError, uploadReceipt, type OrderDetail } from '../lib/api';
import { success, tap, warn } from '../lib/feel';
import { rm } from '../lib/format';
import { pickReceipt } from '../lib/receipt';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';
import { Icon } from './Icon';
import { Txt } from './Txt';
import { Button, Group, Press } from './UI';

const isPdf = (u: string) => /\.pdf($|\?)/i.test(u);

function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children?: React.ReactNode; inset?: number }) {
  const T = useTheme();
  return (
    <View style={{ flexDirection: T.big ? 'column' : 'row', gap: S.m, padding: S.l }}>
      <View style={{ minWidth: 28, height: 28, borderRadius: 14, alignSelf: 'flex-start', backgroundColor: T.C.fill, alignItems: 'center', justifyContent: 'center' }}><Txt s="subhead" w="700" num maxFontSizeMultiplier={1.2}>{n}</Txt></View>
      <View style={{ flex: T.big ? undefined : 1, gap: S.xs }}>
        <Txt s="headline" style={{ minHeight: 26, paddingTop: 2 }}>{title}</Txt>
        {sub ? <Txt s="subhead" c="label2">{sub}</Txt> : null}
        {children}
      </View>
    </View>
  );
}

/** Bank transfer for an order: 1 transfer (bank details + DuitNow QR), 2 upload the receipt. Staff then mark it paid. */
export function BankPay({ o, no, tok, onUploaded }: { o: OrderDetail; no: string; tok: string; onUploaded: () => Promise<void> | void }) {
  const T = useTheme(), { t } = useApp();
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [copied, setCopied] = useState(false), [local, setLocal] = useState('');
  const amt = rm(o.total), receipt = o.receipt_url || local;

  const upload = async (from: 'library' | 'camera') => {
    tap(); setErr('');
    try {
      const p = await pickReceipt(from);
      if (p === 'denied') { setErr(t('cameraDenied')); return; }
      if (!p) return;
      setBusy(true);
      await uploadReceipt(no, tok, p.base64);
      setLocal(p.uri); success();
      await onUploaded();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : '';
      warn(); setErr(t(code === 'too_big' ? 'tooBig' : code === 'bad_type' ? 'badType' : 'uploadFailed'));
    } finally { setBusy(false); }
  };
  const copy = async () => { await Clipboard.setStringAsync(`${o.bankDetails}\n${t('reference')}: ${no}\n${amt.replace('\u00a0', ' ')}`).catch(() => {}); tap(); setCopied(true); };

  return (
    <Group title={t('payTitle')}>
      <Step n={1} title={t('transferAmt', { amt })} sub={t('refHint', { no })}>
        {o.bankDetails ? <>
          <Txt selectable num style={{ marginTop: S.s }}>{o.bankDetails}</Txt>
          <Button small kind="gray" icon={copied ? 'check' : 'copy'} label={t(copied ? 'copied' : 'copyBank')} onPress={copy} style={{ alignSelf: 'flex-start', marginTop: S.s }} />
        </> : null}
        {o.duitnow ? (
          <View style={{ marginTop: S.m, gap: S.s }}>
            {/* a QR code must stay dark on white to be read, also in dark mode */}
            <View style={[round(R.inner), { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', padding: S.m }]}><Image source={{ uri: o.duitnow.qr }} style={{ width: 200, height: 200 }} contentFit="contain" accessibilityLabel={t('duitnow')} /></View>
            <Txt s="headline">{[t('duitnow'), o.duitnow.name].filter(Boolean).join(' · ')}</Txt>
            <Txt s="subhead" c="label2">{t('qrHint', { amt })}</Txt>
          </View>
        ) : null}
      </Step>
      <Step n={2} title={t('uploadReceipt')} sub={receipt ? undefined : t('uploadSub')}>
        {receipt ? (
          <View style={{ flexDirection: 'row', gap: S.m, marginTop: S.xs }}>
            <Press onPress={() => { if (o.receipt_url) Linking.openURL(o.receipt_url).catch(() => {}); }} accessibilityRole="imagebutton" accessibilityLabel={t('receiptReceived')} style={[round(R.small), { width: 58, height: 76, backgroundColor: T.C.photoIn, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}>
              {isPdf(receipt) ? <Icon name="receipt" size={26} fixed /> : <Image source={{ uri: receipt }} style={{ width: 58, height: 76 }} contentFit="cover" />}
            </Press>
            <View style={{ flex: 1, gap: S.xs }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="okFill" size={18} c="ok" /><Txt s="subhead" w="600" c="ok" style={{ flex: 1 }}>{t('receiptReceived')}</Txt></View>
              <Txt s="subhead" c="label2">{t('receiptSub')}</Txt>
              <Button small kind="gray" busy={busy} label={t(busy ? 'uploading' : 'replaceReceipt')} onPress={() => upload('library')} style={{ alignSelf: 'flex-start', marginTop: S.xs }} />
            </View>
          </View>
        ) : (
          <View style={{ gap: S.s, marginTop: S.s }}>
            <Button icon="image" busy={busy} label={t(busy ? 'uploading' : 'chooseShot')} onPress={() => upload('library')} />
            {Platform.OS !== 'web' ? <Button kind="gray" icon="camera" disabled={busy} label={t('takePhoto')} onPress={() => upload('camera')} /> : null}
          </View>
        )}
        {err ? <View accessibilityLiveRegion="assertive" style={{ flexDirection: 'row', gap: 6, marginTop: S.xs }}><Icon name="warnFill" size={18} c="accent" /><Txt s="subhead" c="accent" style={{ flex: 1 }}>{err}</Txt></View> : null}
      </Step>
    </Group>
  );
}
