import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  SparklesIcon, MailIcon, RefreshCwIcon, TrendingUpIcon, ArrowRightIcon,
  PhoneIcon, ZapIcon, CheckIcon } from
'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { EmailGeneratorModal } from '../components/ai/EmailGeneratorModal';
import { useStore } from '../store/useStore';
import { eur } from '../lib/format';
import { SECTOR, stageMeta } from '../lib/theme';
import { prioritize, suggestFollowUps, AutoFollowUp } from '../lib/ai';
import type { Prospect } from '../types';

type Tab = 'priorisation' | 'email' | 'relances';

const tabs: {key: Tab;label: string;emoji: string;}[] = [
{ key: 'priorisation', label: 'Priorisation', emoji: '🎯' },
{ key: 'email', label: 'Génération d\'emails', emoji: '✉️' },
{ key: 'relances', label: 'Relances auto', emoji: '🔁' }];


export function AssistantIA() {
  const prospects = useStore((s) => s.prospects);
  const addReminder = useStore((s) => s.addReminder);
  const logActivity = useStore((s) => s.logActivity);
  const [tab, setTab] = useState<Tab>('priorisation');
  const [emailFor, setEmailFor] = useState<Prospect | null>(null);
  const [followups, setFollowups] = useState<AutoFollowUp[] | null>(null);
  const [loading, setLoading] = useState(false);

  const scored = useMemo(() => prioritize(prospects), [prospects]);

  const runFollowups = async () => {
    setLoading(true);
    const r = await suggestFollowUps(prospects);
    setFollowups(r);
    setLoading(false);
  };

  const acceptFollowup = (f: AutoFollowUp) => {
    addReminder({
      id: Math.random().toString(36).slice(2), label: `${f.channel === 'appel' ? '📞 Appeler' : '📧 Relancer'} ${f.prospect}`,
      relatedTo: `${f.prospect} · ${f.company}`, dueDate: new Date().toISOString().slice(0, 10), priority: 'moyenne', done: false, auto: true
    });
    logActivity({ kind: 'ia', text: `Relance programmée pour ${f.prospect}`, who: 'Assistant IA' });
    toast.success(`Relance programmée pour ${f.prospect} ✨`);
    setFollowups((prev) => prev?.filter((x) => x.prospect !== f.prospect) ?? null);
  };

  return (
    <div>
      <PageHeader emoji="✨" title="Assistant IA" subtitle="Votre copilote commercial : priorisez, rédigez, relancez" />

      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="mb-6 overflow-hidden rounded-2.5xl bg-ink p-6 text-white sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 animate-pulse rounded-full bg-reef-300" /> IA active
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Gagnez 5h par semaine ⏱️</h2>
            <p className="mt-1 max-w-lg text-white/70">
              L'IA analyse votre pipeline en continu pour vous dire qui contacter, quand, et quoi écrire.
            </p>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="font-display text-3xl font-bold text-sun-300">{scored.length}</div>
              <div className="text-xs text-white/60">à traiter</div>
            </div>
            <div className="text-center">
              <div className="font-display text-3xl font-bold text-reef-300">{scored.filter((s) => s.aiScore >= 75).length}</div>
              <div className="text-xs text-white/60">prioritaires</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) =>
        <button key={t.key} onClick={() => setTab(t.key)}
        className={`relative rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
        tab === t.key ? 'text-white' : 'text-ink-soft hover:bg-grape-50'}`
        }>
            {tab === t.key && <motion.span layoutId="ai-tab" className="absolute inset-0 rounded-xl bg-grape-500 shadow-soft" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="relative">{t.emoji} {t.label}</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* PRIORISATION */}
        {tab === 'priorisation' &&
        <motion.div key="prio" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-ink-muted">
              <TrendingUpIcon size={16} className="text-grape-500" /> Prospects classés par score IA (engagement × étape × valeur × ancienneté)
            </div>
            {scored.map((p, i) =>
          <motion.div key={p.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }}>
                <Card className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-grape-500 text-white">
                        <span className="font-display text-lg font-bold leading-none">{p.aiScore}</span>
                        <span className="text-[9px] opacity-80">/100</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-ink">{p.name}</span>
                          <Badge className={SECTOR[p.sector].classes}>{SECTOR[p.sector].emoji} {p.sector}</Badge>
                        </div>
                        <div className="text-sm text-ink-muted">{p.company} · {eur(p.value)}</div>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-wrap gap-1.5">
                      {p.reasons.slice(0, 3).map((r, j) =>
                  <span key={j} className="rounded-full bg-grape-50 px-2 py-0.5 text-xs text-ink-soft">{r}</span>
                  )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="hidden text-right sm:block">
                        <div className="text-xs text-ink-muted">Action conseillée</div>
                        <div className="text-sm font-bold text-grape-600">{p.action}</div>
                      </div>
                      <Button size="sm" onClick={() => setEmailFor(p)}><MailIcon size={14} /> Email</Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
          )}
          </motion.div>
        }

        {/* EMAIL */}
        {tab === 'email' &&
        <motion.div key="email" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div className="mb-3 text-sm text-ink-muted">Choisissez un prospect pour générer un email personnalisé (objectif + ton adaptables).</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {prospects.filter((p) => p.stage !== 'perdu').map((p, i) =>
            <motion.button key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}
            whileHover={{ y: -3 }} onClick={() => setEmailFor(p)}
            className="group text-left">
                  <Card className="flex h-full items-center gap-3 p-4 transition-colors group-hover:border-grape-300">
                    <Avatar name={p.name} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-ink">{p.name}</div>
                      <div className="truncate text-xs text-ink-muted">{p.company}</div>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-grape-100 text-grape-600 transition-colors group-hover:bg-grape-500 group-hover:text-white">
                      <SparklesIcon size={16} />
                    </div>
                  </Card>
                </motion.button>
            )}
            </div>
          </motion.div>
        }

        {/* RELANCES */}
        {tab === 'relances' &&
        <motion.div key="rel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {!followups &&
          <Card className="flex flex-col items-center p-10 text-center">
                <div className="mb-3 text-5xl animate-float">🔁</div>
                <h3 className="font-display text-xl font-bold text-ink">Relances automatiques intelligentes</h3>
                <p className="mt-1 max-w-md text-sm text-ink-muted">L'IA repère les prospects sans contact récent et propose le bon canal au bon moment.</p>
                <Button className="mt-5" onClick={runFollowups} disabled={loading}>
                  {loading ? <RefreshCwIcon size={16} className="animate-spin" /> : <ZapIcon size={16} />}
                  {loading ? 'Analyse en cours…' : 'Analyser mon pipeline'}
                </Button>
              </Card>
          }
            {loading &&
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3].map((i) => <div key={i} className="shimmer h-24 animate-shimmer rounded-2xl" />)}
              </div>
          }
            {followups && !loading &&
          <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-ink-soft">{followups.length} relance(s) suggérée(s)</div>
                  <Button size="sm" variant="ghost" onClick={runFollowups}><RefreshCwIcon size={14} /> Réanalyser</Button>
                </div>
                {followups.length === 0 ?
            <Card className="p-8 text-center text-ink-muted">Aucune relance nécessaire — pipeline à jour 🎉</Card> :

            followups.map((f, i) =>
            <motion.div key={f.prospect} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: i * 0.05 }}>
                      <Card className="flex items-center gap-3 p-4">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${f.channel === 'appel' ? 'bg-reef-100 text-reef-500' : 'bg-grape-100 text-grape-600'}`}>
                          {f.channel === 'appel' ? <PhoneIcon size={18} /> : <MailIcon size={18} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-ink">{f.prospect} <span className="text-ink-muted">· {f.company}</span></div>
                          <div className="text-xs text-ink-muted">{f.reason}</div>
                        </div>
                        <Badge className="bg-sun-300/30 text-sun-500">{f.when}</Badge>
                        <Button size="sm" onClick={() => acceptFollowup(f)}><CheckIcon size={14} /> Programmer</Button>
                      </Card>
                    </motion.div>
            )
            }
              </div>
          }
          </motion.div>
        }
      </AnimatePresence>

      <EmailGeneratorModal prospect={emailFor} onClose={() => setEmailFor(null)} />
    </div>);

}