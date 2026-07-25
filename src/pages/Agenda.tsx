import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, ChevronLeftIcon, ChevronRightIcon, CheckIcon, Trash2Icon, ClockIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Label, Input, Select } from '../components/ui/Field';
import { useStore } from '../store/useStore';
import { EVENT_TYPE } from '../lib/theme';
import { uid } from '../lib/format';
import type { AgendaEvent, EventType } from '../types';

const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

const toKey = (d: Date) => d.toISOString().slice(0, 10);

function EventForm({ onSubmit, onCancel, defaultDate }: {onSubmit: (e: AgendaEvent) => void;onCancel: () => void;defaultDate: string;}) {
  const [f, setF] = useState<AgendaEvent>({
    id: uid(), title: '', type: 'rdv', date: defaultDate, time: '10:00', durationMin: 30, relatedTo: '', done: false
  });
  const set = (p: Partial<AgendaEvent>) => setF((prev) => ({ ...prev, ...p }));
  return (
    <form onSubmit={(e) => {e.preventDefault();if (f.title.trim()) onSubmit(f);}} className="space-y-4">
      <div><Label>Titre *</Label><Input value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="RDV de closing…" required /></div>
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Type</Label>
          <Select value={f.type} onChange={(e) => set({ type: e.target.value as EventType })}>
            {Object.entries(EVENT_TYPE).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
          </Select>
        </div>
        <div><Label>Date</Label><Input type="date" value={f.date} onChange={(e) => set({ date: e.target.value })} /></div>
        <div><Label>Heure</Label><Input type="time" value={f.time} onChange={(e) => set({ time: e.target.value })} /></div>
        <div><Label>Durée (min)</Label><Input type="number" value={f.durationMin} onChange={(e) => set({ durationMin: Number(e.target.value) })} /></div>
      </div>
      <div><Label>Lié à</Label><Input value={f.relatedTo} onChange={(e) => set({ relatedTo: e.target.value })} placeholder="Camille Rousseau · Novatek" /></div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Ajouter au calendrier</Button>
      </div>
    </form>);

}

export function Agenda() {
  const events = useStore((s) => s.events);
  const addEvent = useStore((s) => s.addEvent);
  const toggleEvent = useStore((s) => s.toggleEvent);
  const deleteEvent = useStore((s) => s.deleteEvent);
  const [cursor, setCursor] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(toKey(new Date()));
  const [creating, setCreating] = useState(false);

  const grid = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map: Record<string, AgendaEvent[]> = {};
    events.forEach((e) => {(map[e.date] ??= []).push(e);});
    return map;
  }, [events]);

  const dayEvents = (eventsByDay[selectedDay] ?? []).sort((a, b) => a.time.localeCompare(b.time));
  const todayKey = toKey(new Date());

  return (
    <div>
      <PageHeader emoji="📅" title="Agenda" subtitle="Planifiez rendez-vous, appels et démos"
      actions={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouvel événement</Button>} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">{monthNames[cursor.getMonth()]} {cursor.getFullYear()}</h2>
            <div className="flex gap-1">
              <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="rounded-lg p-2 text-ink-soft hover:bg-grape-50" aria-label="Mois précédent"><ChevronLeftIcon size={18} /></button>
              <button onClick={() => setCursor(new Date())} className="rounded-lg px-3 py-2 text-sm font-semibold text-grape-600 hover:bg-grape-50">Aujourd'hui</button>
              <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="rounded-lg p-2 text-ink-soft hover:bg-grape-50" aria-label="Mois suivant"><ChevronRightIcon size={18} /></button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-bold text-ink-muted">
            {dayNames.map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {grid.map((date, i) => {
              if (!date) return <div key={i} />;
              const key = toKey(date);
              const evs = eventsByDay[key] ?? [];
              const isToday = key === todayKey;
              const isSel = key === selectedDay;
              return (
                <button key={i} onClick={() => setSelectedDay(key)}
                className={`relative flex aspect-square flex-col items-center justify-start rounded-xl p-1.5 text-sm transition-colors ${
                isSel ? 'bg-grape-500 text-white' : isToday ? 'bg-grape-100 text-grape-700' : 'hover:bg-grape-50 text-ink-soft'}`
                }>
                  <span className={`font-semibold ${isToday && !isSel ? 'text-grape-700' : ''}`}>{date.getDate()}</span>
                  {evs.length > 0 &&
                  <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                      {evs.slice(0, 3).map((e) =>
                    <span key={e.id} className="h-1.5 w-1.5 rounded-full" style={{ background: isSel ? '#fff' : EVENT_TYPE[e.type].dot }} />
                    )}
                    </div>
                  }
                </button>);

            })}
          </div>
        </Card>

        <Card className="flex flex-col p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">
            {new Date(selectedDay).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </h2>
          <div className="flex-1 space-y-2.5">
            <AnimatePresence mode="popLayout">
              {dayEvents.length === 0 ?
              <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="rounded-xl bg-grape-50/50 p-6 text-center text-sm text-ink-muted">Aucun événement ce jour ✨</motion.p> :

              dayEvents.map((e) => {
                const t = EVENT_TYPE[e.type];
                return (
                  <motion.div key={e.id} layout initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
                  className={`group rounded-xl border border-grape-100 p-3 ${e.done ? 'opacity-55' : ''}`}>
                      <div className="flex items-start gap-2">
                        <button onClick={() => toggleEvent(e.id)} aria-label="Terminer"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${e.done ? 'border-reef-400 bg-reef-400 text-white' : 'border-grape-200 hover:border-grape-400'}`}>
                          {e.done && <CheckIcon size={13} />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className={`text-sm font-semibold text-ink ${e.done ? 'line-through' : ''}`}>{e.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge className={t.classes}>{t.emoji} {t.label}</Badge>
                            <span className="flex items-center gap-1 text-xs text-ink-muted"><ClockIcon size={11} /> {e.time} · {e.durationMin}min</span>
                          </div>
                          {e.relatedTo && <div className="mt-1 truncate text-xs text-ink-muted">{e.relatedTo}</div>}
                        </div>
                        <button onClick={() => {deleteEvent(e.id);toast.success('Événement supprimé');}} aria-label="Supprimer"
                      className="rounded-lg p-1 text-ink-muted opacity-0 transition-opacity hover:bg-coral-50 hover:text-coral-500 group-hover:opacity-100"><Trash2Icon size={14} /></button>
                      </div>
                    </motion.div>);

              })
              }
            </AnimatePresence>
          </div>
          <Button variant="secondary" className="mt-4 w-full" onClick={() => setCreating(true)}><PlusIcon size={15} /> Ajouter ce jour</Button>
        </Card>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouvel événement 📅" maxWidth="max-w-lg">
        <EventForm defaultDate={selectedDay} onCancel={() => setCreating(false)} onSubmit={(e) => {addEvent(e);setCreating(false);setSelectedDay(e.date);toast.success('Événement ajouté 📅');}} />
      </Modal>
    </div>);

}