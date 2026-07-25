import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from
'recharts';
import { ArrowRightIcon, SparklesIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { StatCard } from '../components/dashboard/StatCard';
import { useStore } from '../store/useStore';
import { eur, dateFR, relativeFR } from '../lib/format';
import { stageMeta, PRIORITY, SECTOR } from '../lib/theme';
import { prioritize } from '../lib/ai';

const revenueData = [
{ m: 'Jan', v: 42 }, { m: 'Fév', v: 58 }, { m: 'Mar', v: 51 },
{ m: 'Avr', v: 74 }, { m: 'Mai', v: 68 }, { m: 'Juin', v: 92 }, { m: 'Juil', v: 108 }];


export function Dashboard() {
  const prospects = useStore((s) => s.prospects);
  const clients = useStore((s) => s.clients);
  const invoices = useStore((s) => s.invoices);
  const events = useStore((s) => s.events);
  const activities = useStore((s) => s.activities);

  const pipelineValue = prospects.
  filter((p) => p.stage !== 'gagne' && p.stage !== 'perdu').
  reduce((a, p) => a + p.value, 0);
  const won = prospects.filter((p) => p.stage === 'gagne').length;
  const total = prospects.filter((p) => p.stage === 'gagne' || p.stage === 'perdu').length;
  const winRate = total ? Math.round(won / total * 100) : 0;
  const paid = invoices.filter((i) => i.status === 'payé');
  const revenue = paid.reduce(
    (a, i) => a + i.items.reduce((s, it) => s + it.qty * it.unitPrice, 0) * (1 + i.taxRate / 100),
    0
  );

  const topAI = useMemo(() => prioritize(prospects).slice(0, 4), [prospects]);

  const sectorData = useMemo(() => {
    const map: Record<string, number> = {};
    prospects.forEach((p) => map[p.sector] = (map[p.sector] ?? 0) + 1);
    const colors: Record<string, string> = {
      PME: '#8a54ef', Cabinet: '#2f97ff', Assurance: '#22cba7', Télécom: '#ff6f4d', Services: '#ffbe20'
    };
    return Object.entries(map).map(([name, value]) => ({ name, value, color: colors[name] }));
  }, [prospects]);

  const todayEvents = events.
  filter((e) => e.date === new Date().toISOString().slice(0, 10) && !e.done).
  sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div>
      <PageHeader
        emoji="📊"
        title="Bonjour Léa 👋"
        subtitle={`Vous avez ${todayEvents.length} rendez-vous et ${topAI.length} prospects chauds aujourd'hui`}
        actions={
        <Link
          to="/ia"
          className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-ink-soft">
          
            <SparklesIcon size={16} className="text-sun-300" /> Assistant IA
          </Link>
        } />
      

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard emoji="💰" label="Pipeline en cours" value={eur(pipelineValue)} delta={12} accent="bg-grape-400" index={0} />
        <StatCard emoji="🤝" label="Clients actifs" value={String(clients.filter((c) => c.status === 'actif').length)} delta={8} accent="bg-reef-400" index={1} />
        <StatCard emoji="🏆" label="Taux de closing" value={`${winRate}%`} delta={5} accent="bg-sun-400" index={2} />
        <StatCard emoji="🧾" label="CA encaissé" value={eur(revenue)} delta={18} accent="bg-coral-400" index={3} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Évolution du CA 📈</h2>
                <p className="text-sm text-ink-muted">7 derniers mois (en milliers €)</p>
              </div>
              <Badge className="bg-reef-100 text-reef-500">+22% ce mois</Badge>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8a54ef" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#8a54ef" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fill: '#6b6486', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b6486', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 14, border: '1px solid #e6dcfd', boxShadow: '0 8px 30px -12px rgba(80,40,160,.25)' }}
                    formatter={(v: number) => [`${v}k €`, 'CA']} />
                  
                  <Area type="monotone" dataKey="v" stroke="#6d2ee0" strokeWidth={3} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="p-5">
            <h2 className="mb-1 font-display text-lg font-bold text-ink">Prospects par secteur 🗂️</h2>
            <p className="mb-2 text-sm text-ink-muted">Répartition du portefeuille</p>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sectorData} dataKey="value" innerRadius={44} outerRadius={68} paddingAngle={3}>
                    {sectorData.map((d) =>
                    <Cell key={d.name} fill={d.color} />
                    )}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #e6dcfd' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {sectorData.map((d) =>
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-ink-soft">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  {d.name} · {d.value}
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* AI priorities */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <span className="text-xl">✨</span> Prospects prioritaires — IA
              </h2>
              <Link to="/ia" className="inline-flex items-center gap-1 text-sm font-semibold text-grape-600 hover:text-grape-700">
                Tout voir <ArrowRightIcon size={14} />
              </Link>
            </div>
            <div className="space-y-2.5">
              {topAI.map((p, i) => {
                const st = stageMeta(p.stage);
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 rounded-xl border border-grape-100/70 bg-grape-50/30 p-3">
                    
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white font-display text-sm font-bold text-grape-600 shadow-soft">
                      {p.aiScore}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-ink">{p.name}</span>
                        <Badge className={SECTOR[p.sector].classes}>{SECTOR[p.sector].emoji} {p.sector}</Badge>
                      </div>
                      <div className="truncate text-xs text-ink-muted">{p.company} · {p.action}</div>
                    </div>
                    <div className="hidden items-center gap-1.5 sm:flex">
                      <span className="h-2 w-2 rounded-full" style={{ background: st.dot }} />
                      <span className="text-xs font-semibold text-ink-soft">{st.label}</span>
                    </div>
                    <span className="font-display text-sm font-bold text-ink">{eur(p.value)}</span>
                  </motion.div>);

              })}
            </div>
          </Card>
        </motion.div>

        {/* Today agenda */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Aujourd'hui 📅</h2>
              <Link to="/agenda" className="text-sm font-semibold text-grape-600 hover:text-grape-700">Agenda</Link>
            </div>
            {todayEvents.length === 0 ?
            <p className="rounded-xl bg-grape-50/50 p-4 text-center text-sm text-ink-muted">
                Rien de prévu aujourd'hui 🎉
              </p> :

            <div className="space-y-2.5">
                {todayEvents.map((e) =>
              <div key={e.id} className="flex gap-3 rounded-xl border border-grape-100/70 p-3">
                    <div className="font-display text-sm font-bold text-grape-600">{e.time}</div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-ink">{e.title}</div>
                      <div className="truncate text-xs text-ink-muted">{e.relatedTo}</div>
                    </div>
                  </div>
              )}
              </div>
            }
            <div className="mt-4 border-t border-grape-100 pt-4">
              <h3 className="mb-2 text-sm font-bold text-ink">Activité récente</h3>
              <div className="space-y-2">
                {activities.slice(0, 4).map((a) =>
                <div key={a.id} className="flex items-start gap-2 text-xs">
                    <span>{a.kind === 'ia' ? '✨' : a.kind === 'email' ? '📧' : a.kind === 'appel' ? '📞' : a.kind === 'système' ? '⚙️' : '📝'}</span>
                    <div className="text-ink-soft">
                      {a.text}
                      <span className="ml-1 text-ink-muted">· {relativeFR(a.at)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>);

}