import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, ReceiptIcon, SendIcon, BanknoteIcon, Trash2Icon, AlertTriangleIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Label, Input } from '../components/ui/Field';
import { LineItemsEditor } from '../components/docs/LineItemsEditor';
import { StatCard } from '../components/dashboard/StatCard';
import { useStore } from '../store/useStore';
import { eur, eur2, dateFR, uid } from '../lib/format';
import { itemsTTC } from '../lib/docs';
import { DOC_STATUS } from '../lib/theme';
import type { Invoice, DocStatus, LineItem } from '../types';

function InvoiceForm({ onSubmit, onCancel, count }: {onSubmit: (f: Invoice) => void;onCancel: () => void;count: number;}) {
  const [clientName, setClientName] = useState('');
  const [company, setCompany] = useState('');
  const [items, setItems] = useState<LineItem[]>([{ id: uid(), label: 'Abonnement annuel Pro', qty: 1, unitPrice: 5880 }]);
  const [taxRate, setTaxRate] = useState(20);
  return (
    <form onSubmit={(e) => {e.preventDefault();if (!company.trim()) return;onSubmit({
        id: uid(), number: `FAC-2026-${String(100 + count).padStart(4, '0')}`, clientName, company, status: 'brouillon',
        items, issuedAt: new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), taxRate
      });}} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Contact</Label><Input value={clientName} onChange={(e) => setClientName(e.target.value)} /></div>
        <div><Label>Entreprise *</Label><Input value={company} onChange={(e) => setCompany(e.target.value)} required /></div>
      </div>
      <LineItemsEditor items={items} taxRate={taxRate} onChange={setItems} onTaxChange={setTaxRate} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Créer la facture</Button>
      </div>
    </form>);

}

export function Factures() {
  const invoices = useStore((s) => s.invoices);
  const addInvoice = useStore((s) => s.addInvoice);
  const updateInvoice = useStore((s) => s.updateInvoice);
  const deleteInvoice = useStore((s) => s.deleteInvoice);
  const logActivity = useStore((s) => s.logActivity);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState<DocStatus | 'all'>('all');

  const filtered = useMemo(() => filter === 'all' ? invoices : invoices.filter((f) => f.status === filter), [invoices, filter]);

  const paid = invoices.filter((f) => f.status === 'payé').reduce((a, f) => a + itemsTTC(f.items, f.taxRate), 0);
  const pending = invoices.filter((f) => f.status === 'envoyé').reduce((a, f) => a + itemsTTC(f.items, f.taxRate), 0);
  const late = invoices.filter((f) => f.status === 'en retard').reduce((a, f) => a + itemsTTC(f.items, f.taxRate), 0);

  const setStatus = (f: Invoice, status: DocStatus) => {
    updateInvoice(f.id, { status });
    logActivity({ kind: 'système', text: `Facture ${f.number} — ${DOC_STATUS[status].label}`, who: 'Vous' });
    toast.success(`Facture ${DOC_STATUS[status].label.toLowerCase()} ${DOC_STATUS[status].emoji}`);
  };

  return (
    <div>
      <PageHeader emoji="🧾" title="Factures" subtitle={`${invoices.length} factures émises`}
      actions={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouvelle facture</Button>} />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard emoji="💰" label="Encaissé" value={eur(paid)} accent="bg-reef-400" index={0} />
        <StatCard emoji="⏳" label="En attente" value={eur(pending)} accent="bg-sun-400" index={1} />
        <StatCard emoji="⏰" label="En retard" value={eur(late)} accent="bg-coral-400" index={2} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'brouillon', 'envoyé', 'payé', 'en retard'] as const).map((f) =>
        <button key={f} onClick={() => setFilter(f)}
        className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
        filter === f ? 'bg-grape-500 text-white shadow-soft' : 'border border-grape-100 bg-white text-ink-soft hover:bg-grape-50'}`
        }>
            {f === 'all' ? '📋 Toutes' : `${DOC_STATUS[f].emoji} ${DOC_STATUS[f].label}`}
          </button>
        )}
      </div>

      {filtered.length === 0 ?
      <EmptyState emoji="🧾" title="Aucune facture" action={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Créer une facture</Button>} /> :

      <Card className="overflow-hidden">
          <div className="hidden grid-cols-12 gap-3 border-b border-grape-100 bg-grape-50/40 px-5 py-3 text-xs font-bold uppercase tracking-wide text-ink-muted md:grid">
            <div className="col-span-3">Facture</div>
            <div className="col-span-3">Client</div>
            <div className="col-span-2">Échéance</div>
            <div className="col-span-2 text-right">Montant TTC</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>
          <div className="divide-y divide-grape-100/70">
            {filtered.map((f, i) => {
            const st = DOC_STATUS[f.status];
            const overdue = f.status === 'en retard';
            return (
              <motion.div key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}
              className="grid grid-cols-12 items-center gap-3 px-5 py-3.5">
                  <div className="col-span-12 flex items-center gap-3 md:col-span-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${overdue ? 'bg-coral-100' : 'bg-grape-100'}`}>
                      <ReceiptIcon size={18} className={overdue ? 'text-coral-500' : 'text-grape-600'} />
                    </div>
                    <div>
                      <div className="font-semibold text-ink">{f.number}</div>
                      <Badge className={st.classes}>{st.emoji} {st.label}</Badge>
                    </div>
                  </div>
                  <div className="col-span-6 md:col-span-3">
                    <div className="truncate text-sm font-semibold text-ink">{f.company}</div>
                    <div className="truncate text-xs text-ink-muted">{f.clientName}</div>
                  </div>
                  <div className="col-span-6 flex items-center gap-1.5 text-sm md:col-span-2">
                    {overdue && <AlertTriangleIcon size={14} className="text-coral-500" />}
                    <span className={overdue ? 'font-semibold text-coral-500' : 'text-ink-soft'}>{dateFR(f.dueDate)}</span>
                  </div>
                  <div className="col-span-6 text-right font-display font-bold text-ink md:col-span-2">{eur2(itemsTTC(f.items, f.taxRate))}</div>
                  <div className="col-span-6 flex justify-end gap-1.5 md:col-span-2">
                    {f.status === 'brouillon' && <Button size="sm" onClick={() => setStatus(f, 'envoyé')}><SendIcon size={13} /> Envoyer</Button>}
                    {(f.status === 'envoyé' || f.status === 'en retard') && <Button size="sm" variant="soft" onClick={() => setStatus(f, 'payé')}><BanknoteIcon size={13} /> Payée</Button>}
                    <button onClick={() => {deleteInvoice(f.id);toast.success('Facture supprimée');}} aria-label="Supprimer"
                  className="rounded-lg p-2 text-ink-muted hover:bg-coral-50 hover:text-coral-500"><Trash2Icon size={15} /></button>
                  </div>
                </motion.div>);

          })}
          </div>
        </Card>
      }

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouvelle facture 🧾" maxWidth="max-w-2xl">
        <InvoiceForm count={invoices.length} onCancel={() => setCreating(false)} onSubmit={(f) => {addInvoice(f);logActivity({ kind: 'système', text: `Facture ${f.number} créée`, who: 'Vous' });setCreating(false);toast.success('Facture créée 🧾');}} />
      </Modal>
    </div>);

}