// The tappable part of a product card. On iPhone a long press opens a menu (ProductLink.ios.tsx).
import React from 'react';
import type { ViewStyle } from 'react-native';
import { router } from 'expo-router';
import type { Product } from '../lib/api';
import { Press } from './UI';

export type ProductLinkProps = { p: Product; label: string; style?: ViewStyle; onAdd: () => void; children: React.ReactNode };

export const ProductLink = ({ p, label, style, children }: ProductLinkProps) =>
  <Press onPress={() => router.push(`/product/${p.id}`)} accessibilityLabel={label} style={style}>{children}</Press>;
