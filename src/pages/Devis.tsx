import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, FileTextIcon, SendIcon, CheckIcon, XIcon, Trash2Icon, RefreshCwIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Label, Input } from '../components/ui/Field';
import { LineItemsEditor } from '../components/docs/LineItemsEditor';
import { useStore } from '../store/useStore';
import { eur2, dateFR, uid } from '../lib/format';
import { itemsTTC } from '../lib/docs';
import { DOC_STATUS } from '../lib/theme';
import type { Quote, DocStatus, LineItem } from '../types';

const nextNumber = (n: number) => `DEV-2026-${String(160 + n).padStart(4, '0')}`;

function QuoteForm({ onSubmit, onCancel, count }: {onSubmit: (q: Quote) => void;onCancel: () => void;count: number;}) {
  const [clientName, setClientName] = useState('');
  const [company, setCompany] = useState('');
  const [items, setItems] = useState<LineItem[]>([{ id: uid(), label: 'Licence SalesFlow Pro', qty: 1, unitPrice: 49 }]);
  const [taxRate, setTaxRate] = useState(20);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!company.trim()) return;
        onSubmit({
          id: uid(), number: nextNumber(count), clientName, company, status: 'brouillon',
          items, createdAt: new Date().toISOString().slice(0, 10),
          validUntil: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), taxRate
        });
      }}
      className="space-y-4">
      
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Contact</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Thomas Bernard" /></div>
        <div><Label>Entreprise *</Label><Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Cabinet Delaroche" required /></div>
      </div>
      <LineItemsEditor items={items} taxRate={taxRate} onChange={setItems} onTaxChange={setTaxRate} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Créer le devis</Button>
      </div>
    </form>);

}

export function Devis() {
  const quotes = useStore((s) => s.quotes);
  const addQuote = useStore((s) => s.addQuote);
  const updateQuote = useStore((s) => s.updateQuote);
  const deleteQuote = useStore((s) => s.deleteQuote);
  const addInvoice = useStore((s) => s.addInvoice);
  const logActivity = useStore((s) => s.logActivity);
  const invoices = useStore((s) => s.invoices);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState<DocStatus | 'all'>('all');

  const filtered = useMemo(
    () => filter === 'all' ? quotes : quotes.filter((q) => q.status === filter),
    [quotes, filter]
  );

  const setStatus = (q: Quote, status: DocStatus) => {
    updateQuote(q.id, { status });
    logActivity({ kind: 'système', text: `Devis ${q.number} — ${DOC_STATUS[status].label}`, who: 'Vous' });
    toast.success(`Devis ${DOC_STATUS[status].label.toLowerCase()} ${DOC_STATUS[status].emoji}`);
  };

  const toInvoice = (q: Quote) => {
    addInvoice({
      id: uid(), number: `FAC-2026-${String(100 + invoices.length).padStart(4, '0')}`,
      clientName: q.clientName, company: q.company, status: 'envoyé', items: q.items,
      issuedAt: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), taxRate: q.taxRate
    });
    logActivity({ kind: 'système', text: `Facture générée depuis le devis ${q.number}`, who: 'Vous' });
    toast.success('Facture générée depuis le devis 🧾');
  };

  const stats = {
    total: quotes.length,
    value: quotes.reduce((a, q) => a + itemsTTC(q.items, q.taxRate), 0),
    accepted: quotes.filter((q) => q.status === 'accepté').length
  };

  return (
    <div>
      <PageHeader
        emoji="📄"
        title="Devis"
        subtitle={`${stats.total} devis · ${eur2(stats.value)} · ${stats.accepted} acceptés`}
        actions={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouveau devis</Button>} />
      

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'brouillon', 'envoyé', 'accepté', 'refusé'] as const).map((f) =>
        <button key={f} onClick={() => setFilter(f)}
        className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
        filter === f ? 'bg-grape-500 text-white shadow-soft' : 'bg-white text-ink-soft hover:bg-grape-50 border border-grape-100'}`
        }>
            {f === 'all' ? '📋 Tous' : `${DOC_STATUS[f].emoji} ${DOC_STATUS[f].label}`}
          </button>
        )}
      </div>

      {filtered.length === 0 ?
      <EmptyState emoji="📄" title="Aucun devis" description="Créez votre premier devis pour lancer une proposition commerciale."
      action={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Créer un devis</Button>} /> :

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((q, i) => {
          const st = DOC_STATUS[q.status];
          return (
            <motion.div key={q.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
                <Card className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-grape-100"><FileTextIcon size={20} className="text-grape-600" /></div>
                      <div>
                        <div className="font-display font-bold text-ink">{q.number}</div>
                        <div className="text-sm text-ink-muted">{q.company}</div>
                      </div>
                    </div>
                    <Badge className={st.classes}>{st.emoji} {st.label}</Badge>
                  </div>

                  <div className="mt-4 space-y-1 rounded-xl bg-grape-50/40 p-3">
                    {q.items.slice(0, 2).map((it) =>
                  <div key={it.id} className="flex justify-between text-sm">
                        <span className="truncate pr-2 text-ink-soft">{it.qty}× {it.label}</span>
                        <span className="shrink-0 font-semibold text-ink">{eur2(it.qty * it.unitPrice)}</span>
                      </div>
                  )}
                    {q.items.length > 2 && <div className="text-xs text-ink-muted">+{q.items.length - 2} ligne(s)</div>}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-xs text-ink-muted">Valable jusqu'au {dateFR(q.validUntil)}</div>
                    <div className="font-display text-xl font-bold text-grape-600">{eur2(itemsTTC(q.items, q.taxRate))}</div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-grape-100 pt-4">
                    {q.status === 'brouillon' && <Button size="sm" onClick={() => setStatus(q, 'envoyé')}><SendIcon size={14} /> Envoyer</Button>}
                    {q.status === 'envoyé' &&
                  <>
                        <Button size="sm" variant="soft" onClick={() => setStatus(q, 'accepté')}><CheckIcon size={14} /> Accepté</Button>
                        <Button size="sm" variant="ghost" onClick={() => setStatus(q, 'refusé')}><XIcon size={14} /> Refusé</Button>
                      </>
                  }
                    {q.status === 'accepté' && <Button size="sm" onClick={() => toInvoice(q)}><RefreshCwIcon size={14} /> Convertir en facture</Button>}
                    <button onClick={() => {deleteQuote(q.id);toast.success('Devis supprimé');}} aria-label="Supprimer"
                  className="ml-auto rounded-lg p-2 text-ink-muted hover:bg-coral-50 hover:text-coral-500"><Trash2Icon size={15} /></button>
                  </div>
                </Card>
              </motion.div>);

        })}
        </div>
      }

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouveau devis 📄" maxWidth="max-w-2xl">
        <QuoteForm count={quotes.length} onCancel={() => setCreating(false)} onSubmit={(q) => {addQuote(q);logActivity({ kind: 'système', text: `Devis ${q.number} créé`, who: 'Vous' });setCreating(false);toast.success('Devis créé 📄');}} />
      </Modal>
    </div>);

}