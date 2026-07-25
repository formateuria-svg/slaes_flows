import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { GripVerticalIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { useStore } from '../store/useStore';
import { eur } from '../lib/format';
import { STAGES, SECTOR } from '../lib/theme';
import type { PipelineStage } from '../types';

const columns = STAGES.filter((s) => s.key !== 'perdu');

export function Pipeline() {
  const prospects = useStore((s) => s.prospects);
  const moveProspect = useStore((s) => s.moveProspect);
  const logActivity = useStore((s) => s.logActivity);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<PipelineStage | null>(null);

  const drop = (stage: PipelineStage) => {
    if (dragId) {
      const p = prospects.find((x) => x.id === dragId);
      if (p && p.stage !== stage) {
        moveProspect(dragId, stage);
        logActivity({ kind: 'système', text: `${p.name} déplacé vers « ${STAGES.find((s) => s.key === stage)?.label} »`, who: 'Vous' });
        if (stage === 'gagne') toast.success(`${p.name} — Affaire gagnée ! 🏆`);else
        toast.success('Prospect déplacé');
      }
    }
    setDragId(null);
    setOverCol(null);
  };

  const totalPipeline = prospects.
  filter((p) => p.stage !== 'gagne' && p.stage !== 'perdu').
  reduce((a, p) => a + p.value, 0);

  return (
    <div>
      <PageHeader
        emoji="🚀"
        title="Pipeline commercial"
        subtitle={`Glissez-déposez vos affaires · ${eur(totalPipeline)} en cours`} />
      

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((col) => {
          const items = prospects.filter((p) => p.stage === col.key);
          const sum = items.reduce((a, p) => a + p.value, 0);
          const isOver = overCol === col.key;
          return (
            <div
              key={col.key}
              onDragOver={(e) => {e.preventDefault();setOverCol(col.key);}}
              onDrop={() => drop(col.key)}
              className={`flex w-72 shrink-0 flex-col rounded-2.5xl border p-3 transition-colors ${
              isOver ? 'border-grape-300 bg-grape-50' : 'border-grape-100/70 bg-white/60'}`
              }>
              
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="text-base">{col.emoji}</span>
                  <span className="font-display font-bold text-ink">{col.label}</span>
                  <span className="rounded-full bg-grape-100 px-1.5 py-0.5 text-xs font-bold text-grape-600">{items.length}</span>
                </div>
              </div>
              <div className="mb-3 px-1 text-xs font-semibold text-ink-muted">{eur(sum)}</div>

              <div className="flex flex-1 flex-col gap-2.5">
                {items.map((p) =>
                <motion.div
                  key={p.id}
                  layout
                  draggable
                  onDragStart={() => setDragId(p.id)}
                  onDragEnd={() => {setDragId(null);setOverCol(null);}}
                  whileHover={{ y: -2 }}
                  whileDrag={{ scale: 1.03, rotate: 1 }}
                  className={`group cursor-grab rounded-2xl border border-grape-100 bg-white p-3 shadow-soft active:cursor-grabbing ${
                  dragId === p.id ? 'opacity-40' : ''}`
                  }>
                  
                    <div className="flex items-start gap-2">
                      <GripVerticalIcon size={15} className="mt-0.5 shrink-0 text-ink-muted/40 group-hover:text-ink-muted" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-ink">{p.company}</div>
                        <div className="truncate text-xs text-ink-muted">{p.name}</div>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <Badge className={SECTOR[p.sector].classes}>{SECTOR[p.sector].emoji}</Badge>
                      <span className="font-display text-sm font-bold text-grape-600">{eur(p.value)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <Avatar name={p.owner} size={22} />
                      <div className="flex items-center gap-1">
                        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-grape-100">
                          <div className="h-full rounded-full bg-reef-400" style={{ width: `${p.score}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-ink-muted">{p.score}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                {items.length === 0 &&
                <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-grape-200 py-8 text-center text-xs text-ink-muted">
                    Déposez ici
                  </div>
                }
              </div>
            </div>);

        })}
      </div>
    </div>);

}