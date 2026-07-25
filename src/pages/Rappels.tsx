import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, CheckIcon, Trash2Icon, SparklesIcon, BellIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Label, Input, Select } from '../components/ui/Field';
import { useStore } from '../store/useStore';
import { dateFR, relativeFR, uid } from '../lib/format';
import { PRIORITY } from '../lib/theme';
import { suggestFollowUps } from '../lib/ai';
import type { Reminder, Priority } from '../types';

function ReminderForm({ onSubmit, onCancel }: {onSubmit: (r: Reminder) => void;onCancel: () => void;}) {
  const [f, setF] = useState<Reminder>({
    id: uid(), label: '', relatedTo: '', dueDate: new Date().toISOString().slice(0, 10), priority: 'moyenne', done: false, auto: false
  });
  const set = (p: Partial<Reminder>) => setF((prev) => ({ ...prev, ...p }));
  return (
    <form onSubmit={(e) => {e.preventDefault();if (f.label.trim()) onSubmit(f);}} className="space-y-4">
      <div><Label>Rappel *</Label><Input value={f.label} onChange={(e) => set({ label: e.target.value })} placeholder="Relancer le devis Delaroche" required /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Lié à</Label><Input value={f.relatedTo} onChange={(e) => set({ relatedTo: e.target.value })} placeholder="Thomas Bernard" /></div>
        <div><Label>Échéance</Label><Input type="date" value={f.dueDate} onChange={(e) => set({ dueDate: e.target.value })} /></div>
      </div>
      <div><Label>Priorité</Label>
        <Select value={f.priority} onChange={(e) => set({ priority: e.target.value as Priority })}>
          <option value="haute">🔥 Haute</option><option value="moyenne">⚡ Moyenne</option><option value="basse">🌱 Basse</option>
        </Select>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Créer le rappel</Button>
      </div>
    </form>);

}

export function Rappels() {
  const reminders = useStore((s) => s.reminders);
  const addReminder = useStore((s) => s.addReminder);
  const toggleReminder = useStore((s) => s.toggleReminder);
  const deleteReminder = useStore((s) => s.deleteReminder);
  const prospects = useStore((s) => s.prospects);
  const logActivity = useStore((s) => s.logActivity);
  const [creating, setCreating] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const active = useMemo(() => reminders.filter((r) => !r.done).sort((a, b) => a.dueDate.localeCompare(b.dueDate)), [reminders]);
  const done = useMemo(() => reminders.filter((r) => r.done), [reminders]);
  const todayKey = new Date().toISOString().slice(0, 10);

  const generateAuto = async () => {
    setAiLoading(true);
    const suggestions = await suggestFollowUps(prospects);
    suggestions.forEach((s) => {
      addReminder({
        id: uid(), label: `${s.channel === 'appel' ? '📞 Appeler' : '📧 Relancer'} ${s.prospect} — ${s.reason}`,
        relatedTo: `${s.prospect} · ${s.company}`, dueDate: todayKey, priority: 'moyenne', done: false, auto: true
      });
    });
    logActivity({ kind: 'ia', text: `${suggestions.length} relances automatiques générées`, who: 'Assistant IA' });
    setAiLoading(false);
    toast.success(`${suggestions.length} relances automatiques ajoutées ✨`);
  };

  return (
    <div>
      <PageHeader emoji="🔔" title="Rappels & relances" subtitle={`${active.length} rappels actifs`}
      actions={
      <>
            <Button variant="secondary" onClick={generateAuto} disabled={aiLoading}>
              <SparklesIcon size={16} className={aiLoading ? 'animate-spin' : ''} /> Relances IA
            </Button>
            <Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouveau rappel</Button>
          </>
      } />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {active.length === 0 ?
          <EmptyState emoji="🎉" title="Tout est à jour !" description="Aucun rappel en attente. Générez des relances IA ou créez-en un."
          action={<Button onClick={generateAuto}><SparklesIcon size={16} /> Générer des relances IA</Button>} /> :

          <div className="space-y-2.5">
              <AnimatePresence mode="popLayout">
                {active.map((r) => {
                const late = r.dueDate < todayKey;
                return (
                  <motion.div key={r.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}>
                      <Card className={`group flex items-start gap-3 p-4 ${late ? 'border-coral-200' : ''}`}>
                        <button onClick={() => {toggleReminder(r.id);toast.success('Rappel terminé ✅');}} aria-label="Terminer"
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-grape-200 transition-colors hover:border-reef-400 hover:bg-reef-50">
                          <CheckIcon size={14} className="text-transparent group-hover:text-reef-400" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink">{r.label}</span>
                            {r.auto && <Badge className="bg-reef-100 text-reef-500">✨ Auto</Badge>}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            {r.relatedTo && <span className="text-ink-muted">{r.relatedTo}</span>}
                            <Badge className={PRIORITY[r.priority].classes}>{PRIORITY[r.priority].emoji} {PRIORITY[r.priority].label}</Badge>
                            <span className={late ? 'font-semibold text-coral-500' : 'text-ink-muted'}>
                              {late ? '⏰ En retard · ' : ''}{relativeFR(r.dueDate)}
                            </span>
                          </div>
                        </div>
                        <button onClick={() => {deleteReminder(r.id);toast.success('Rappel supprimé');}} aria-label="Supprimer"
                      className="rounded-lg p-1.5 text-ink-muted opacity-0 transition-opacity hover:bg-coral-50 hover:text-coral-500 group-hover:opacity-100"><Trash2Icon size={15} /></button>
                      </Card>
                    </motion.div>);

              })}
              </AnimatePresence>
            </div>
          }

          {done.length > 0 &&
          <div className="mt-6">
              <h3 className="mb-2 text-sm font-bold text-ink-muted">Terminés ({done.length})</h3>
              <div className="space-y-2">
                {done.map((r) =>
              <div key={r.id} className="flex items-center gap-3 rounded-xl border border-grape-100/70 bg-grape-50/30 px-4 py-2.5 opacity-60">
                    <div className="flex h-5 w-5 items-center justify-center rounded-md bg-reef-400 text-white"><CheckIcon size={13} /></div>
                    <span className="flex-1 text-sm text-ink-soft line-through">{r.label}</span>
                    <button onClick={() => deleteReminder(r.id)} aria-label="Supprimer" className="text-ink-muted hover:text-coral-500"><Trash2Icon size={14} /></button>
                  </div>
              )}
              </div>
            </div>
          }
        </div>

        <Card className="h-fit bg-ink p-5 text-white">
          <div className="flex items-center gap-2 text-lg font-bold"><SparklesIcon size={20} className="text-sun-300" /> Relances auto</div>
          <p className="mt-2 text-sm text-white/70">
            L'IA analyse vos prospects sans contact récent et propose des relances au bon moment, sur le bon canal.
          </p>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-white/80"><span>📧</span> Email pour les petits montants</div>
            <div className="flex items-center gap-2 text-white/80"><span>📞</span> Appel pour les gros comptes</div>
            <div className="flex items-center gap-2 text-white/80"><span>⏰</span> Priorité selon l'ancienneté</div>
          </div>
          <Button className="mt-4 w-full bg-white text-ink hover:bg-white/90" onClick={generateAuto} disabled={aiLoading}>
            {aiLoading ? <SparklesIcon size={16} className="animate-spin" /> : <BellIcon size={16} />} Générer maintenant
          </Button>
        </Card>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouveau rappel 🔔" maxWidth="max-w-lg">
        <ReminderForm onCancel={() => setCreating(false)} onSubmit={(r) => {addReminder(r);setCreating(false);toast.success('Rappel créé 🔔');}} />
      </Modal>
    </div>);

}