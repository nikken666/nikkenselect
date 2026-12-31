// App state: language, the customer's car, cart, saved orders, trade login and the catalogue (cached for a fast start).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CAR_PICKER } from './features';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { call, Catalog, Product } from './api';
import { DICT, fill, Key, Lang } from './i18n';

export type Line = { id: number; side: string; qty: number };
export type SavedOrder = { no: string; t: string; total: number; at: string };
export type Contact = { name: string; phone: string; email: string; address: string; state: string };

type Ctx = {
  ready: boolean; lang: Lang; setLang: (l: Lang) => void; t: (k: Key, v?: Record<string, string | number>) => string;
  catalog: Catalog | null; loadError: boolean; reload: () => Promise<void>;
  carId: number | null; setCarId: (id: number | null, year?: number | null) => void; carYear: number | null;
  cart: Line[]; addLine: (l: Line) => void; setLine: (id: number, side: string, qty: number) => void; setQty: (i: number, qty: number) => void; removeLine: (i: number) => void; clearCart: () => void;
  orders: SavedOrder[]; saveOrder: (o: SavedOrder) => void;
  token: string | null; /** also loads the prices of that account */ setToken: (t: string | null) => Promise<void>;
  contact: Contact; setContact: (c: Contact) => void;
  partsFilter: { cat: string; brand: string }; setPartsFilter: (f: { cat: string; brand: string }) => void;
  pushToken: string; setPushToken: (t: string) => void;
  name: (p: Product) => string; fitsCar: (p: Product) => boolean; carLabel: string; biz: boolean;
};

const AppCtx = createContext<Ctx | null>(null);
const K = 'ns1:';
const load = async <T,>(k: string, d: T): Promise<T> => { try { const v = await AsyncStorage.getItem(K + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k: string, v: unknown) => { AsyncStorage.setItem(K + k, JSON.stringify(v)).catch(() => {}); };
const deviceLang = (): Lang => {
  const code = getLocales()[0]?.languageCode || 'en';
  return code === 'zh' ? 'zh' : code === 'ms' ? 'ms' : 'en';
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangS] = useState<Lang>('en');
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [carId, setCarIdS] = useState<number | null>(null);
  const [carYear, setCarYear] = useState<number | null>(null);
  const [cart, setCart] = useState<Line[]>([]);
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [token, setTokenS] = useState<string | null>(null);
  const [contact, setContactS] = useState<Contact>({ name: '', phone: '', email: '', address: '', state: 'Selangor' });
  const [partsFilter, setPartsFilter] = useState({ cat: 'all', brand: '' });
  const [pushToken, setPushToken] = useState('');
  const tokenRef = useRef<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const c = await call<Catalog>('/api/app/catalog', { token: tokenRef.current });
      setCatalog(c); setLoadError(false); save('catalog', c);
    } catch { setLoadError(true); }
  }, []);

  useEffect(() => {
    (async () => {
      const [l, car, cy, ct, os, tk, cn, cached] = await Promise.all([
        load<Lang | null>('lang', null), load<number | null>('car', null), load<number | null>('carYear', null), load<Line[]>('cart', []), load<SavedOrder[]>('orders', []),
        load<string | null>('token', null), load<Contact | null>('contact', null), load<Catalog | null>('catalog', null)]);
      setLangS(l || deviceLang()); setCarIdS(car); setCarYear(cy); setCart(ct); setOrders(os); setTokenS(tk); tokenRef.current = tk;
      if (cn) setContactS(cn);
      if (cached) setCatalog(cached);
      setReady(true);
      reload();
    })();
  }, [reload]);

  const value = useMemo<Ctx>(() => {
    const dict = DICT[lang];
    // workshops and parts shops work on many cars: no "my car" for them, product pages list every car instead
    const biz = !!catalog?.account && catalog.account.kind !== 'retail';
    const myCar = biz || !CAR_PICKER ? null : carId;
    const car = catalog?.vehicles.find(v => v.id === myCar);
    return {
      ready, lang, catalog, loadError, reload, carId: myCar, carYear: myCar ? carYear : null, biz, cart, orders, token, contact, partsFilter, setPartsFilter, pushToken, setPushToken,
      setLang: l => { setLangS(l); save('lang', l); },
      t: (k, v) => (v ? fill(dict[k], v) : dict[k]),
      setCarId: (id, year = null) => { setCarIdS(id); save('car', id); setCarYear(year); save('carYear', year); },
      addLine: l => setCart(c => { const i = c.findIndex(x => x.id === l.id && x.side === l.side); const n = i >= 0 ? c.map((x, j) => j === i ? { ...x, qty: Math.min(999, x.qty + l.qty) } : x) : [...c, l]; save('cart', n); return n; }),
      setLine: (id, side, qty) => setCart(c => { const i = c.findIndex(x => x.id === id && x.side === side); const q = Math.max(0, Math.min(999, Math.round(qty) || 0)); const n = q === 0 ? c.filter((_, j) => j !== i) : i >= 0 ? c.map((x, j) => j === i ? { ...x, qty: q } : x) : [...c, { id, side, qty: q }]; save('cart', n); return n; }),
      setQty: (i, qty) => setCart(c => { const n = c.map((x, j) => j === i ? { ...x, qty: Math.max(1, Math.min(999, qty)) } : x); save('cart', n); return n; }),
      removeLine: i => setCart(c => { const n = c.filter((_, j) => j !== i); save('cart', n); return n; }),
      clearCart: () => { setCart([]); save('cart', []); },
      saveOrder: o => setOrders(os => { const n = [o, ...os.filter(x => x.no !== o.no)].slice(0, 50); save('orders', n); return n; }),
      setToken: tk => { setTokenS(tk); tokenRef.current = tk; save('token', tk); return reload(); },
      setContact: c => { setContactS(c); save('contact', c); },
      name: p => (lang === 'zh' ? p.name_zh : lang === 'ms' ? p.name_ms : p.name_en) || p.name_en,
      fitsCar: p => !myCar || p.vehicles.includes(myCar),
      carLabel: car ? `${car.make} ${car.model}${car.engine ? ` ${car.engine}` : ''}${car.trans ? ` ${car.trans}` : ''}` : '',
    };
  }, [ready, lang, catalog, loadError, reload, carId, carYear, cart, orders, token, contact, partsFilter, pushToken]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}
