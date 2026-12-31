// iPhone: long press on a product opens the system menu with "Add to cart" and "Share".
import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { shareProduct } from '../lib/share';
import { useApp } from '../lib/store';
import { R, round } from '../lib/theme';
import type { ProductLinkProps } from './ProductLink';

export function ProductLink({ p, label, style, onAdd, children }: ProductLinkProps) {
  const { t, name } = useApp();
  const [down, setDown] = useState(false);
  return (
    <Link href={`/product/${p.id}`} asChild>
      <Link.Trigger>
        <Pressable accessibilityRole="button" accessibilityLabel={label} onPressIn={() => setDown(true)} onPressOut={() => setDown(false)} style={StyleSheet.flatten([round(R.tile), style, { opacity: down ? 0.6 : 1 }])}>{children}</Pressable>
      </Link.Trigger>
      <Link.Menu>
        <Link.MenuAction title={t('addToCart')} icon="bag.badge.plus" onPress={onAdd} />
        <Link.MenuAction title={t('share')} icon="square.and.arrow.up" onPress={() => shareProduct(p, name(p))} />
      </Link.Menu>
    </Link>
  );
}
