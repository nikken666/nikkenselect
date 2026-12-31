// "Order again": puts the parts of an earlier order in the cart and opens it. When some of them are no longer sold,
// the page stays open and says so, with the way to the cart.
import React, { useState } from 'react';
import { router } from 'expo-router';
import type { OrderLine } from '../lib/api';
import { thud, warn } from '../lib/feel';
import { orderAgain } from '../lib/reorder';
import { useApp } from '../lib/store';
import { S } from '../lib/theme';
import { Button, Note } from './UI';

export function useOrderAgain() {
  const { catalog, addLine, t } = useApp();
  const [left, setLeft] = useState<number | null>(null); // how many were added although others are gone
  const again = (lines: OrderLine[]) => {
    if (!catalog) return;
    const r = orderAgain(lines, catalog, addLine);
    if (r.added) thud(); else warn();
    if (r.added && !r.skipped) { setLeft(null); router.navigate('/cart'); } else setLeft(r.added);
  };
  const note = left === null ? null : (
    <Note tone="warn" icon="warnFill" title={left ? t('addedAgain', { n: left }) : undefined} text={t('notSold')}>
      {left ? <Button small kind="gray" label={t('viewCart')} style={{ alignSelf: 'flex-start', marginTop: S.s }} onPress={() => { setLeft(null); router.navigate('/cart'); }} /> : null}
    </Note>
  );
  return { again, note };
}
