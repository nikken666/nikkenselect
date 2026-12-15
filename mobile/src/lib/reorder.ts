// "Order again": put the lines of an earlier order back in the cart (parts no longer sold are left out).
import type { Catalog, OrderLine } from './api';
import type { Line } from './store';

export function orderAgain(lines: OrderLine[], catalog: Catalog, addLine: (l: Line) => void) {
  let added = 0, skipped = 0;
  for (const l of lines) {
    const p = catalog.products.find(x => x.id === l.product_id);
    if (!p) { skipped++; continue; }
    addLine({ id: p.id, side: p.sided ? l.side || 'LR' : '', qty: Math.max(1, l.qty) });
    added += l.qty;
  }
  return { added, skipped };
}
