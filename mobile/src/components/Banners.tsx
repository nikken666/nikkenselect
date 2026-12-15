// Home banner carousel: the brand slide first, then the banners staff set in admin (Settings → Home banners).
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Linking, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useApp } from '../lib/store';
import type { Banner } from '../lib/api';
import { C } from '../lib/theme';
import { Press } from './UI';

export function Banners({ banners, first }: { banners: Banner[]; first?: React.ReactNode }) {
  const { catalog, setPartsFilter } = useApp();
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 720), h = Math.round(w * 9 / 16);
  const slides = (first ? 1 : 0) + banners.length;
  const ref = useRef<any>(null);
  const [at, setAt] = useState(0);
  const touched = useRef(false);

  // turn every 6 s until the customer swipes; never with Reduce Motion on
  useEffect(() => {
    if (slides < 2) return;
    let still = false, h2: ReturnType<typeof setInterval> | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then(r => {
      if (r || still) return;
      h2 = setInterval(() => { if (touched.current) return; setAt(i => { const n = (i + 1) % slides; ref.current?.scrollTo({ x: n * w, animated: true }); return n; }); }, 6000);
    }).catch(() => {});
    return () => { still = true; if (h2) clearInterval(h2); };
  }, [slides, w]);

  const open = (b: Banner) => {
    const [kind, v] = [b.link.split(':')[0], b.link.slice(b.link.indexOf(':') + 1)];
    if (kind === 'cat') { setPartsFilter({ cat: v, brand: '' }); router.navigate('/parts'); }
    else if (kind === 'product') { const p = catalog?.products.find(x => x.sku === v); if (p) router.push(`/product/${p.id}`); }
    else if (/^https:/.test(b.link)) Linking.openURL(b.link).catch(() => {});
  };

  if (!slides) return null;
  return (
    <View style={{ marginTop: 12, alignItems: 'center' }}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ width: w, borderRadius: 18 }}
        onScrollBeginDrag={() => { touched.current = true; }} scrollEventThrottle={32}
        onScroll={e => setAt(Math.round(e.nativeEvent.contentOffset.x / w))}>
        {first ? <View style={{ width: w, height: h }}>{first}</View> : null}
        {banners.map(b => (
          <Press key={b.id} onPress={() => open(b)} style={{ width: w, height: h }} accessibilityRole={b.link ? 'link' : 'image'} accessibilityLabel={b.title || undefined}>
            <Image source={{ uri: b.image_url }} style={[StyleSheet.absoluteFill, { borderRadius: 18 }]} contentFit="cover" transition={150} />
          </Press>
        ))}
      </ScrollView>
      {slides > 1 ? (
        <View style={s.dots} accessibilityElementsHidden>
          {Array.from({ length: slides }, (_, i) => <View key={i} style={[s.dot, i === at && s.on]} />)}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.outline },
  on: { width: 18, backgroundColor: C.red },
});
