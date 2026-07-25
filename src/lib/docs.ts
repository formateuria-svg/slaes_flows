import type { LineItem } from '../types';

export const itemsHT = (items: LineItem[]) => items.reduce((a, it) => a + it.qty * it.unitPrice, 0);
export const itemsTTC = (items: LineItem[], taxRate: number) => itemsHT(items) * (1 + taxRate / 100);