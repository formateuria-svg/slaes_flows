import React from 'react';
import { PlusIcon, Trash2Icon } from 'lucide-react';
import { Input } from '../ui/Field';
import { eur2 } from '../../lib/format';
import { uid } from '../../lib/format';
import type { LineItem } from '../../types';

interface Props {
  items: LineItem[];
  taxRate: number;
  onChange: (items: LineItem[]) => void;
  onTaxChange: (rate: number) => void;
}

export function LineItemsEditor({ items, taxRate, onChange, onTaxChange }: Props) {
  const update = (id: string, patch: Partial<LineItem>) =>
  onChange(items.map((it) => it.id === id ? { ...it, ...patch } : it));
  const add = () => onChange([...items, { id: uid(), label: '', qty: 1, unitPrice: 0 }]);
  const remove = (id: string) => onChange(items.filter((it) => it.id !== id));

  const ht = items.reduce((a, it) => a + it.qty * it.unitPrice, 0);
  const tva = ht * (taxRate / 100);

  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold text-ink-soft">Lignes</div>
      <div className="space-y-2">
        {items.map((it) =>
        <div key={it.id} className="flex items-center gap-2">
            <Input value={it.label} onChange={(e) => update(it.id, { label: e.target.value })} placeholder="Désignation" className="flex-1" />
            <Input type="number" value={it.qty} onChange={(e) => update(it.id, { qty: Number(e.target.value) })} className="w-16" min={0} />
            <Input type="number" value={it.unitPrice} onChange={(e) => update(it.id, { unitPrice: Number(e.target.value) })} className="w-24" min={0} />
            <div className="w-24 shrink-0 text-right text-sm font-bold text-ink">{eur2(it.qty * it.unitPrice)}</div>
            <button type="button" onClick={() => remove(it.id)} aria-label="Retirer" className="rounded-lg p-1.5 text-ink-muted hover:bg-coral-50 hover:text-coral-500">
              <Trash2Icon size={15} />
            </button>
          </div>
        )}
      </div>
      <button type="button" onClick={add} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-grape-600 hover:text-grape-700">
        <PlusIcon size={15} /> Ajouter une ligne
      </button>

      <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-grape-50/60 p-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-ink-muted">TVA</span>
          <Input type="number" value={taxRate} onChange={(e) => onTaxChange(Number(e.target.value))} className="w-16" />
          <span className="text-ink-muted">%</span>
        </div>
        <div className="text-right text-sm">
          <div className="text-ink-muted">Total HT : <span className="font-semibold text-ink">{eur2(ht)}</span></div>
          <div className="text-ink-muted">TVA : <span className="font-semibold text-ink">{eur2(tva)}</span></div>
          <div className="mt-0.5 font-display text-lg font-bold text-grape-600">{eur2(ht + tva)} TTC</div>
        </div>
      </div>
    </div>);

}