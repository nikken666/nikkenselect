// Home banner: the brand slide first, then the banners staff set in the admin (Settings → Home banners).
import React, { useEffect, useRef, useState } from 'react';
import { Linking, Platform, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { Banner, Product } from '../lib/api';
import { JP } from '../lib/jp';
import { useApp } from '../lib/store';
import { brandHead, R, round, S, useTheme } from '../lib/theme';
import { Stripes, Vertical } from './Brand';
import { Press } from './UI';

/** The brand slide: vertical Japanese, racing stripes and the front strut. Drawn on a 358 × 201 board and scaled. */
function BrandSlide({ hero, w, h }: { hero: Product; w: number; h: number }) {
  const T = useTheme(), { t, lang } = useApp(), k = h / 201, zh = lang === 'zh';
  return (
    <Press onPress={() => router.push(`/product/${hero.id}`)} accessibilityLabel={`${t('bannerEb')} ${t('bannerTitle').replace('\n', ' ')}. ${t('shopNow')}`} dim={0.85} style={{ width: w, height: h, backgroundColor: T.C.cell, overflow: 'hidden' }}>
      <Stripes style={{ right: -34 * k, top: -30 * k }} height={262 * k} scale={k} ink={T.hex.label} />
      <Image source={{ uri: hero.image_url }} style={{ position: 'absolute', right: 18 * k, top: -12 * k, width: 150 * k, height: 222 * k, transform: [{ rotate: '-13deg' }] }} contentFit="contain" />
      <Vertical columns={JP.tagline} size={18 * k} color={T.hex.label} style={{ position: 'absolute', left: 18 * k, top: 20 * k }} />
      <View style={{ position: 'absolute', left: 76 * k, top: 24 * k }}>
        <Text allowFontScaling={false} style={brandHead(13 * k, T.hex.accent, 1.4 * k)}>{t('bannerEb')}</Text>
        <Text allowFontScaling={false} style={[brandHead((zh ? 24 : 27) * k, T.hex.label, 0.2, zh), { marginTop: 6 * k, lineHeight: (zh ? 29 : 26) * k }]}>{t('bannerTitle')}</Text>
        <View style={{ alignSelf: 'flex-start', marginTop: 16 * k }}>
          <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: T.C.inverse, transform: [{ skewX: '-12deg' }] }} />
          <Text allowFontScaling={false} style={[brandHead((zh ? 14 : 15) * k, T.hex.onInverse, 0.8 * k, zh), { paddingHorizontal: 20 * k, paddingVertical: 8 * k }]}>{t('shopNow')}</Text>
        </View>
      </View>
    </Press>
  );
}

export function Banners({ banners, hero }: { banners: Banner[]; hero?: Product }) {
  const T = useTheme(), { catalog, setPartsFilter } = useApp();
  const { width } = useWindowDimensions();
  const w = Math.min(width, Platform.OS === 'web' ? 680 : 720) - 2 * S.l, h = Math.round(w * 9 / 16);
  const slides = (hero ? 1 : 0) + banners.length;
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null), touched = useRef(false);
  const [at, setAt] = useState(0);

  // turns every 6 s until the customer swipes; never with Reduce Motion
  useEffect(() => {
    if (slides < 2 || T.still) return;
    const id = setInterval(() => { if (!touched.current) setAt(i => { const n = (i + 1) % slides; ref.current?.scrollTo({ x: n * w, animated: true }); return n; }); }, 6000);
    return () => clearInterval(id);
  }, [slides, w, T.still]);

  const open = (b: Banner) => {
    const i = b.link.indexOf(':'), kind = b.link.slice(0, i), v = b.link.slice(i + 1);
    if (kind === 'cat') { setPartsFilter({ cat: v, brand: '' }); router.navigate('/parts'); }
    else if (kind === 'product') { const p = catalog?.products.find(x => x.sku === v); if (p) router.push(`/product/${p.id}`); }
    else if (/^https:/.test(b.link)) Linking.openURL(b.link).catch(() => {});
  };

  if (!slides) return null;
  return (
    <View style={{ marginTop: S.xxl }}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={[round(R.group), { width: w, height: h, flexGrow: 0, overflow: 'hidden' }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}
        onScrollBeginDrag={() => { touched.current = true; }} onTouchStart={() => { touched.current = true; }} scrollEventThrottle={32} onScroll={e => setAt(Math.round(e.nativeEvent.contentOffset.x / w))}>
        {hero ? <BrandSlide hero={hero} w={w} h={h} /> : null}
        {banners.map(b => (
          <Press key={b.id} onPress={() => open(b)} disabled={!b.link} dim={0.85} style={{ width: w, height: h }} accessibilityRole={b.link ? 'link' : 'image'} accessibilityLabel={b.title || 'NIKKEN'}>
            <Image source={{ uri: b.image_url }} style={{ width: w, height: h }} contentFit="cover" transition={T.still ? 0 : 150} />
          </Press>
        ))}
      </ScrollView>
      {slides > 1 ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: S.m }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
          {Array.from({ length: slides }, (_, i) => <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i === at ? T.C.label : T.C.label3 }} />)}
        </View>
      ) : null}
    </View>
  );
}
