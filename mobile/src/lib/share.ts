// Share a product with the system's share sheet (in the browser: the link is copied when sharing is not possible).
import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { API, type Product } from './api';

export async function shareProduct(_p: Product, name: string) {
  const text = `${name} — Nikken Select\n${API}`;
  try { await Share.share({ message: text }); } catch { if (Platform.OS === 'web') await Clipboard.setStringAsync(text).catch(() => {}); }
}
