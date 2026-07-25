import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ProspectForm } from '../components/prospects/ProspectForm';
import { ProspectDrawer } from '../components/prospects/ProspectDrawer';
import { EmailGeneratorModal } from '../components/ai/EmailGeneratorModal';
import { useStore } from '../store/useStore';
import { eur } from '../lib/format';
import { stageMeta, PRIORITY, SECTOR, STAGES } from '../lib/theme';
import type { Prospect, PipelineStage, Sector } from '../types';

export function Prospects() {
  const prospects = useStore((s) => s.prospects);
  const addProspect = useStore((s) => s.addProspect);
  const updateProspect = useStore((s) => s.updateProspect);
  const deleteProspect = useStore((s) => s.deleteProspect);
  const convertToClient = useStore((s) => s.convertToClient);
  const logActivity = useStore((s) => s.logActivity);

  const [q, setQ] = useState('');
  const [stage, setStage] = useState<PipelineStage | 'all'>('all');
  const [sector, setSector] = useState<Sector | 'all'>('all');
  const [selected, setSelected] = useState<Prospect | null>(null);
  const [editing, setEditing] = useState<Prospect | null>(null);
  const [creating, setCreating] = useState(false);
  const [emailFor, setEmailFor] = useState<Prospect | null>(null);

  const filtered = useMemo(() => {
    const t = q.toLowerCase();
    return prospects.filter((p) => {
      if (stage !== 'all' && p.stage !== stage) return false;
      if (sector !== 'all' && p.sector !== sector) return false;
      if (t && !p.name.toLowerCase().includes(t) && !p.company.toLowerCase().includes(t)) return false;
      return true;
    });
  }, [prospects, q, stage, sector]);

  return (
    <div>
      <PageHeader
        emoji="🎯"
        title="Prospects"
        subtitle={`${prospects.length} prospects · ${eur(prospects.filter((p) => p.stage !== 'gagne' && p.stage !== 'perdu').reduce((a, p) => a + p.value, 0))} de pipeline`}
        actions={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouveau prospect</Button>} />
      

      <Card className="mb-4 p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <SearchIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher…"
              className="w-full rounded-xl border border-grape-100 bg-grape-50/40 py-2.5 pl-9 pr-3 text-sm focus:border-grape-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape-300/40" />
            
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            <SlidersHorizontalIcon size={16} className="shrink-0 text-ink-muted" />
            <select value={stage} onChange={(e) => setStage(e.target.value as any)} className="shrink-0 rounded-xl border border-grape-100 bg-white px-3 py-2.5 text-sm font-semibold text-ink-soft focus:outline-none">
              <option value="all">Toutes les étapes</option>
              {STAGES.map((s) => <option key={s.key} value={s.key}>{s.emoji} {s.label}</option>)}
            </select>
            <select value={sector} onChange={(e) => setSector(e.target.value as any)} className="shrink-0 rounded-xl border border-grape-100 bg-white px-3 py-2.5 text-sm font-semibold text-ink-soft focus:outline-none">
              <option value="all">Tous secteurs</option>
              {Object.keys(SECTOR).map((s) => <option key={s} value={s}>{SECTOR[s as Sector].emoji} {s}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ?
      <EmptyState
        emoji="🔍"
        title="Aucun prospect trouvé"
        description="Ajustez vos filtres ou ajoutez un nouveau prospect à votre pipeline."
        action={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Ajouter un prospect</Button>} /> :


      <Card className="overflow-hidden">
          <div className="hidden grid-cols-12 gap-3 border-b border-grape-100 bg-grape-50/40 px-5 py-3 text-xs font-bold uppercase tracking-wide text-ink-muted lg:grid">
            <div className="col-span-4">Prospect</div>
            <div className="col-span-2">Secteur</div>
            <div className="col-span-2">Étape</div>
            <div className="col-span-1">Score</div>
            <div className="col-span-2 text-right">Valeur</div>
            <div className="col-span-1 text-right">Prio</div>
          </div>
          <div className="divide-y divide-grape-100/70">
            {filtered.map((p, i) => {
            const st = stageMeta(p.stage);
            return (
              <motion.button
                key={p.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(i * 0.02, 0.3) }}
                onClick={() => setSelected(p)}
                className="grid w-full grid-cols-12 items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-grape-50/50">
                
                  <div className="col-span-12 flex items-center gap-3 lg:col-span-4">
                    <Avatar name={p.name} size={40} />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-ink">{p.name}</div>
                      <div className="truncate text-xs text-ink-muted">{p.company} · {p.city}</div>
                    </div>
                  </div>
                  <div className="col-span-6 lg:col-span-2">
                    <Badge className={SECTOR[p.sector].classes}>{SECTOR[p.sector].emoji} {p.sector}</Badge>
                  </div>
                  <div className="col-span-6 flex items-center gap-1.5 lg:col-span-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: st.dot }} />
                    <span className="text-sm font-semibold text-ink-soft">{st.label}</span>
                  </div>
                  <div className="col-span-6 lg:col-span-1">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-10 overflow-hidden rounded-full bg-grape-100">
                        <div className="h-full rounded-full bg-reef-400" style={{ width: `${p.score}%` }} />
                      </div>
                      <span className="text-xs font-bold text-ink-soft">{p.score}</span>
                    </div>
                  </div>
                  <div className="col-span-3 text-right font-display font-bold text-ink lg:col-span-2">{eur(p.value)}</div>
                  <div className="col-span-3 flex justify-end lg:col-span-1">
                    <span className="text-lg" title={PRIORITY[p.priority].label}>{PRIORITY[p.priority].emoji}</span>
                  </div>
                </motion.button>);

          })}
          </div>
        </Card>
      }

      <ProspectDrawer
        prospect={selected}
        onClose={() => setSelected(null)}
        onEdit={(p) => {setSelected(null);setEditing(p);}}
        onDelete={(id) => {deleteProspect(id);setSelected(null);toast.success('Prospect supprimé');}}
        onConvert={(id) => {convertToClient(id);setSelected(null);toast.success('Converti en client 🎉');}}
        onGenEmail={(p) => {setSelected(null);setEmailFor(p);}} />
      

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouveau prospect 🎯" maxWidth="max-w-2xl">
        <ProspectForm
          onCancel={() => setCreating(false)}
          onSubmit={(p) => {addProspect(p);logActivity({ kind: 'système', text: `Prospect ${p.name} créé`, who: 'Vous' });setCreating(false);toast.success(`« ${p.name} » ajouté 🎉`);}} />
        
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Modifier le prospect ✏️" maxWidth="max-w-2xl">
        {editing &&
        <ProspectForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(p) => {updateProspect(p.id, p);setEditing(null);toast.success('Prospect mis à jour ✅');}} />

        }
      </Modal>

      <EmailGeneratorModal prospect={emailFor} onClose={() => setEmailFor(null)} />
    </div>);

}