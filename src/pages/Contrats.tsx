import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, ScrollTextIcon, PenLineIcon, Trash2Icon, RefreshCwIcon, CalendarIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Label, Input } from '../components/ui/Field';
import { useStore } from '../store/useStore';
import { eur, dateFR, uid } from '../lib/format';
import { DOC_STATUS } from '../lib/theme';
import type { Contract } from '../types';

const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);

function ContractForm({ onSubmit, onCancel, count }: {onSubmit: (c: Contract) => void;onCancel: () => void;count: number;}) {
  const [f, setF] = useState<Contract>({
    id: uid(), number: `CTR-2026-${String(30 + count).padStart(4, '0')}`, clientName: '', company: '',
    title: '', status: 'brouillon', value: 24000, startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10), autoRenew: true
  });
  const set = (p: Partial<Contract>) => setF((prev) => ({ ...prev, ...p }));
  return (
    <form onSubmit={(e) => {e.preventDefault();if (f.company && f.title) onSubmit(f);}} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Intitulé *</Label><Input value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="Abonnement Enterprise annuel" required /></div>
        <div><Label>Entreprise *</Label><Input value={f.company} onChange={(e) => set({ company: e.target.value })} required /></div>
        <div><Label>Contact</Label><Input value={f.clientName} onChange={(e) => set({ clientName: e.target.value })} /></div>
        <div><Label>Valeur (€)</Label><Input type="number" value={f.value} onChange={(e) => set({ value: Number(e.target.value) })} /></div>
        <div><Label>Début</Label><Input type="date" value={f.startDate} onChange={(e) => set({ startDate: e.target.value })} /></div>
        <div><Label>Fin</Label><Input type="date" value={f.endDate} onChange={(e) => set({ endDate: e.target.value })} /></div>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
        <input type="checkbox" checked={f.autoRenew} onChange={(e) => set({ autoRenew: e.target.checked })} className="h-4 w-4 accent-grape-500" />
        Renouvellement automatique 🔄
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Créer le contrat</Button>
      </div>
    </form>);

}

export function Contrats() {
  const contracts = useStore((s) => s.contracts);
  const addContract = useStore((s) => s.addContract);
  const updateContract = useStore((s) => s.updateContract);
  const deleteContract = useStore((s) => s.deleteContract);
  const logActivity = useStore((s) => s.logActivity);
  const [creating, setCreating] = useState(false);

  const totalValue = contracts.filter((c) => c.status === 'signé').reduce((a, c) => a + c.value, 0);
  const expiringSoon = useMemo(
    () => contracts.filter((c) => c.status === 'signé' && daysBetween(new Date().toISOString(), c.endDate) <= 60 && daysBetween(new Date().toISOString(), c.endDate) >= 0),
    [contracts]
  );

  return (
    <div>
      <PageHeader emoji="🖊️" title="Contrats" subtitle={`${contracts.length} contrats · ${eur(totalValue)} sous contrat`}
      actions={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouveau contrat</Button>} />

      {expiringSoon.length > 0 &&
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
      className="mb-4 flex items-center gap-3 rounded-2xl border border-sun-300 bg-sun-300/15 px-4 py-3">
          <span className="text-xl">⏳</span>
          <div className="text-sm font-semibold text-ink-soft">
            {expiringSoon.length} contrat(s) arrivent à échéance sous 60 jours — pensez au renouvellement.
          </div>
        </motion.div>
      }

      {contracts.length === 0 ?
      <EmptyState emoji="🖊️" title="Aucun contrat" action={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Créer un contrat</Button>} /> :

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {contracts.map((c, i) => {
          const st = DOC_STATUS[c.status];
          const remaining = daysBetween(new Date().toISOString(), c.endDate);
          const total = daysBetween(c.startDate, c.endDate);
          const elapsed = Math.max(0, Math.min(100, (total - remaining) / total * 100));
          const expired = remaining < 0;
          return (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.3) }}>
                <Card className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-grape-100"><ScrollTextIcon size={20} className="text-grape-600" /></div>
                      <div>
                        <div className="font-display font-bold text-ink">{c.title}</div>
                        <div className="text-sm text-ink-muted">{c.company} · {c.number}</div>
                      </div>
                    </div>
                    <Badge className={st.classes}>{st.emoji} {st.label}</Badge>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5 text-ink-muted"><CalendarIcon size={14} /> {dateFR(c.startDate)} → {dateFR(c.endDate)}</div>
                    <div className="font-display text-lg font-bold text-grape-600">{eur(c.value)}</div>
                  </div>

                  {c.status === 'signé' &&
                <div className="mt-3">
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-ink-muted">Durée écoulée</span>
                        <span className={`font-semibold ${expired ? 'text-coral-500' : 'text-ink-soft'}`}>
                          {expired ? 'Expiré' : `${remaining} j restants`}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-grape-100">
                        <div className={`h-full rounded-full ${expired ? 'bg-coral-400' : remaining <= 60 ? 'bg-sun-400' : 'bg-reef-400'}`} style={{ width: `${elapsed}%` }} />
                      </div>
                    </div>
                }

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-grape-100 pt-4">
                    {c.autoRenew && <Badge className="bg-reef-100 text-reef-500">🔄 Auto-renouvelé</Badge>}
                    {c.status === 'envoyé' && <Button size="sm" onClick={() => {updateContract(c.id, { status: 'signé' });logActivity({ kind: 'système', text: `Contrat ${c.number} signé`, who: 'Vous' });toast.success('Contrat signé 🖊️');}}><PenLineIcon size={13} /> Marquer signé</Button>}
                    {c.status === 'brouillon' && <Button size="sm" variant="soft" onClick={() => {updateContract(c.id, { status: 'envoyé' });toast.success('Contrat envoyé 📤');}}>Envoyer</Button>}
                    {expired && c.status === 'signé' && <Button size="sm" variant="soft" onClick={() => {updateContract(c.id, { endDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10), startDate: new Date().toISOString().slice(0, 10) });toast.success('Contrat renouvelé 🎉');}}><RefreshCwIcon size={13} /> Renouveler</Button>}
                    <button onClick={() => {deleteContract(c.id);toast.success('Contrat supprimé');}} aria-label="Supprimer"
                  className="ml-auto rounded-lg p-2 text-ink-muted hover:bg-coral-50 hover:text-coral-500"><Trash2Icon size={15} /></button>
                  </div>
                </Card>
              </motion.div>);

        })}
        </div>
      }

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouveau contrat 🖊️" maxWidth="max-w-2xl">
        <ContractForm count={contracts.length} onCancel={() => setCreating(false)} onSubmit={(c) => {addContract(c);logActivity({ kind: 'système', text: `Contrat ${c.number} créé`, who: 'Vous' });setCreating(false);toast.success('Contrat créé 🖊️');}} />
      </Modal>
    </div>);

}