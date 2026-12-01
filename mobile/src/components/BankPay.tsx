import React, { useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as Clipboard from 'expo-clipboard';
import { useApp } from '../lib/store';
import { ApiError, OrderDetail, uploadReceipt } from '../lib/api';
import { pickReceipt } from '../lib/receipt';
import { C, head, jp } from '../lib/theme';
import { JP } from '../lib/jp';
import { rm } from '../lib/format';
import { Icon } from './Icon';
import { Card, Press, SkewButton, tap, thud } from './UI';

const isPdf = (u: string) => /\.pdf($|\?)/i.test(u);

/** Bank transfer for an order: 01 transfer (bank details + DuitNow QR), 02 upload the receipt. Staff then mark it paid. */
export function BankPay({ o, no, tok, onUploaded }: { o: OrderDetail; no: string; tok: string; onUploaded: () => Promise<void> | void }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);
  const [local, setLocal] = useState('');
  const amt = rm(o.total);
  const receipt = o.receipt_url || local;

  const upload = async (from: 'library' | 'camera') => {
    tap(); setErr('');
    try {
      const p = await pickReceipt(from);
      if (p === 'denied') { setErr(t('cameraDenied')); return; }
      if (!p) return;
      setBusy(true);
      await uploadReceipt(no, tok, p.base64);
      setLocal(p.uri); thud();
      await onUploaded();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : '';
      setErr(code === 'too_big' ? t('tooBig') : code === 'bad_type' ? t('badType') : t('uploadFailed'));
    } finally { setBusy(false); }
  };

  const copy = async () => {
    await Clipboard.setStringAsync(`${o.bankDetails}\n${t('reference')}: ${no}\n${amt}`).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card style={{ marginHorizontal: 16, marginTop: 12, padding: 16 }}>
      <View style={s.headRow}>
        <Icon name="bank" size={19} /><Text style={head(16, C.ink, 1)}>{t('payTitle')}</Text><Text style={jp(10.5)}>{JP.transfer}</Text>
      </View>

      <View style={s.step}>
        <Text style={s.no}>01</Text>
        <View style={{ flex: 1 }}>
          <Text style={head(17, C.ink, 0.6)}>{t('transferAmt', { amt })}</Text>
          <Text style={s.sub}>{t('refHint', { no })}</Text>
          {o.bankDetails ? <>
            <Text selectable style={s.bank}>{o.bankDetails}</Text>
            <Press onPress={copy} style={s.link} accessibilityRole="button">
              <Icon name={copied ? 'check' : 'copy'} size={15} color={C.red} stroke={2} /><Text style={head(13.5, C.red, 0.8)}>{copied ? t('copied') : t('copyBank')}</Text>
            </Press>
          </> : null}
          {o.duitnow ? (
            <View style={s.qrBox}>
              <View style={s.qrTag}><Icon name="qr" size={14} color="#fff" stroke={1.9} /><Text style={head(12.5, '#fff', 1)}>{t('duitnow')}</Text></View>
              <Image source={{ uri: o.duitnow.qr }} style={s.qr} contentFit="contain" accessibilityLabel={t('duitnow')} />
              {o.duitnow.name ? <Text style={[head(13.5, C.ink, 0.8), { textAlign: 'center' }]}>{o.duitnow.name}</Text> : null}
              <Text style={[s.sub, { textAlign: 'center', marginTop: 6 }]}>{t('qrHint', { amt })}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={[s.step, s.stepLine]}>
        <Text style={s.no}>02</Text>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={head(17, C.ink, 0.6)}>{t('uploadReceipt')}</Text><Text style={jp(10)}>{JP.slip}</Text>
          </View>
          {receipt ? (
            <View style={s.done}>
              <Press onPress={() => o.receipt_url && Linking.openURL(o.receipt_url).catch(() => {})} style={s.thumb} accessibilityLabel={t('receiptReceived')}>
                {isPdf(receipt) ? <Icon name="receipt" size={26} /> : <Image source={{ uri: receipt }} style={StyleSheet.absoluteFill} contentFit="cover" />}
              </Press>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={s.ok}><Icon name="check" size={11} color="#fff" stroke={3} /></View>
                  <Text style={head(15, C.ok, 0.8)}>{t('receiptReceived')}</Text>
                </View>
                <Text style={[s.sub, { marginTop: 4 }]}>{t('receiptSub')}</Text>
                {busy ? <ActivityIndicator color={C.red} style={{ alignSelf: 'flex-start', marginTop: 8 }} /> :
                  <Press onPress={() => upload('library')} style={[s.link, { marginTop: 6 }]} accessibilityRole="button"><Text style={head(13, C.sub, 0.8)}>{t('replaceReceipt')}</Text></Press>}
              </View>
            </View>
          ) : (
            <>
              <Text style={s.sub}>{t('uploadSub')}</Text>
              {busy ? (
                <View style={s.busy}><ActivityIndicator color={C.red} /><Text style={head(14, C.sub, 1)}>{t('uploading')}</Text></View>
              ) : (
                <View style={{ flexDirection: 'row', gap: 4, marginTop: 12, marginLeft: -6 }}>
                  <SkewButton label={t('chooseShot')} height={46} style={{ flex: 1 }} icon={<Icon name="image" size={17} color="#fff" stroke={1.9} />} onPress={() => upload('library')} />
                  {Platform.OS !== 'web' ? <SkewButton label={t('takePhoto')} height={46} color={C.ink} style={{ flex: 1 }} icon={<Icon name="camera" size={17} color="#fff" stroke={1.9} />} onPress={() => upload('camera')} /> : null}
                </View>
              )}
            </>
          )}
          {err ? <Text style={s.err}>{err}</Text> : null}
        </View>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: { flexDirection: 'row', gap: 10, marginTop: 14 },
  stepLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 14 },
  no: { ...head(24, C.red, 0), width: 32, marginTop: -2 },
  sub: { fontSize: 12.5, lineHeight: 18, color: C.sub, marginTop: 3 },
  bank: { marginTop: 10, fontSize: 14, lineHeight: 21, color: C.ink, backgroundColor: C.paper, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, overflow: 'hidden' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 8 },
  qrBox: { marginTop: 8, alignItems: 'center', borderWidth: 1, borderColor: C.line, borderRadius: 14, paddingTop: 30, paddingBottom: 12, paddingHorizontal: 12, overflow: 'hidden' },
  qrTag: { position: 'absolute', top: 0, left: 0, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.red, paddingHorizontal: 10, paddingVertical: 5, borderBottomRightRadius: 10 },
  qr: { width: 200, height: 200, backgroundColor: '#fff', marginBottom: 8 },
  done: { flexDirection: 'row', gap: 12, marginTop: 10, backgroundColor: C.okBg, borderRadius: 12, padding: 10 },
  thumb: { width: 58, height: 76, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  ok: { width: 18, height: 18, borderRadius: 9, backgroundColor: C.ok, alignItems: 'center', justifyContent: 'center' },
  busy: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, height: 46 },
  err: { color: C.red, fontSize: 13, marginTop: 8 },
});
