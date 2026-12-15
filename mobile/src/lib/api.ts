// Talks to the Nikken Select server (the same one that runs the website and the staff admin).
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// The web preview (served by the shop site at /app) talks to the site it is served from; the phone apps use extra.apiUrl.
const webOrigin = Platform.OS === 'web' && typeof window !== 'undefined' && /^https?:/.test(window.location.origin) ? window.location.origin : '';
export const API = (process.env.EXPO_PUBLIC_API_URL || webOrigin || (Constants.expoConfig?.extra as any)?.apiUrl || 'https://nikkenselect.vercel.app').replace(/\/$/, '');

export type Product = {
  id: number; sku: string; brand: string; category: string; line: string; name_en: string; name_zh: string; name_ms: string;
  features_en: string; features_zh: string; features_ms: string; image_url: string; price: number; base_price: number; retail_price: number;
  sided: boolean; stock: number; warranty: string; vehicles: number[]; oem?: string[];
};
export type Vehicle = { id: number; make: string; model: string; years: string; gen?: string; engine?: string; cc?: number; trans?: string };
/** "Myvi 1.5 AT 4-speed" and "M600 · 2017– · 1496cc" */
export const carName = (v: Vehicle) => `${v.model}${v.engine ? ` ${v.engine}` : ''}${v.trans ? ` ${v.trans}` : ''}`;
export const carSpec = (v: Vehicle) => [v.gen, v.years, v.cc ? `${v.cc}cc` : ''].filter(Boolean).join(' · ');
export type Category = { key: string; name_en: string; name_zh: string; name_ms: string };
export type Banner = { id: number; image_url: string; link: string; title: string };
export type MapLinks = { waze: string; google: string };
export type Pickup = MapLinks & { id: number; name: string; address: string; hours: string; lat: number | null; lng: number | null };
export type Account = { kind: 'retail' | 'workshop' | 'shop'; company: string; status: string; name: string; phone: string; email: string; address: string; state: string };
export type Catalog = {
  products: Product[]; vehicles: Vehicle[]; brands: string[]; categories: Category[]; pickups: Pickup[]; states: string[]; banners?: Banner[];
  shipping: { peninsular: number; east: number; freeOver: number }; onlineFee: { pct: number; fixed: number };
  whatsapp: string; notice: string; onlinePayment: boolean; trade: boolean; level: 'retail' | 'workshop' | 'shop'; account: Account | null; bankDetails: string;
  membership: Membership; duitnow: boolean;
};
export type Tier = { id: number; name: string; mark: string; min_points: number; discount_pct: number };
export type Membership = { member: boolean; points: number; tier: Tier | null; next: Tier | null; pct: number; tiers: Tier[]; kinds: string[]; perRm: number; months: number };
export type OrderLine = { product_id: number; side: string; qty: number; name?: string };
export type OrderSummary = { no: string; status: string; pay_status: string; payment: string; fulfilment: string; total: number; created_at: string; items: number; token?: string; lines?: OrderLine[] };
export type OrderDetail = OrderSummary & {
  subtotal: number; shipping: number; fee: number; discount: number; tier_name: string; price_level: string; address: string; state: string; pickup: (MapLinks & { name: string; address: string; hours: string }) | null;
  receipt_url: string; receipt_at: string | null; duitnow: { qr: string; name: string } | null;
  items: { sku: string; name: string; side: string; qty: number; unit_price: number; line_total: number; product_id: number }[];
  message: string; whatsapp: string; bankDetails: string;
};

export class ApiError extends Error { constructor(public code: string, public status: number) { super(code); } }

export async function call<T>(path: string, opts: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const r = await fetch(API + path, {
    method: opts.method || (opts.body ? 'POST' : 'GET'),
    headers: { Accept: 'application/json', ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(j.error || 'network', r.status);
  return j as T;
}

/** Sends the bank transfer receipt (a base64 JPEG) for an order. Plain JSON works the same on iOS, Android and web. */
export const uploadReceipt = (no: string, tok: string, image: string) =>
  call<{ receipt_url: string }>(`/api/app/orders/${encodeURIComponent(no)}/receipt?t=${encodeURIComponent(tok)}`, { body: { image } });
