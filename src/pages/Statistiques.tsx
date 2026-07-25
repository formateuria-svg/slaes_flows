import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell,
  RadialBarChart, RadialBar, LineChart, Line, CartesianGrid, Legend } from
'recharts';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { StatCard } from '../components/dashboard/StatCard';
import { useStore } from '../store/useStore';
import { eur } from '../lib/format';
import { STAGES } from '../lib/theme';
import { itemsTTC } from '../lib/docs';
import { TEAM } from '../data/seed';

const monthly = [
{ m: 'Jan', devis: 12, gagne: 5 }, { m: 'Fév', devis: 18, gagne: 8 },
{ m: 'Mar', devis: 15, gagne: 7 }, { m: 'Avr', devis: 22, gagne: 11 },
{ m: 'Mai', devis: 19, gagne: 9 }, { m: 'Juin', devis: 26, gagne: 14 },
{ m: 'Juil', devis: 31, gagne: 18 }];


export function Statistiques() {
  const prospects = useStore((s) => s.prospects);
  const clients = useStore((s) => s.clients);
  const invoices = useStore((s) => s.invoices);

  const funnel = useMemo(
    () => STAGES.filter((s) => s.key !== 'perdu').map((s) => ({
      name: s.label, value: prospects.filter((p) => p.stage === s.key).length, color: s.dot
    })),
    [prospects]
  );

  const byOwner = useMemo(
    () => TEAM.map((t) => {
      const ps = prospects.filter((p) => p.owner === t);
      const won = ps.filter((p) => p.stage === 'gagne').length;
      const value = ps.filter((p) => p.stage !== 'perdu').reduce((a, p) => a + p.value, 0);
      return { name: t, won, value, deals: ps.length };
    }),
    [prospects]
  );

  const won = prospects.filter((p) => p.stage === 'gagne').length;
  const lost = prospects.filter((p) => p.stage === 'perdu').length;
  const winRate = won + lost ? Math.round(won / (won + lost) * 100) : 0;
  const avgDeal = prospects.length ? prospects.reduce((a, p) => a + p.value, 0) / prospects.length : 0;
  const revenue = invoices.filter((i) => i.status === 'payé').reduce((a, i) => a + itemsTTC(i.items, i.taxRate), 0);

  const gauge = [{ name: 'Closing', value: winRate, fill: '#6d2ee0' }];

  return (
    <div>
      <PageHeader emoji="📈" title="Statistiques" subtitle="Performance commerciale et prévisions" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard emoji="🏆" label="Taux de closing" value={`${winRate}%`} delta={5} accent="bg-grape-400" index={0} />
        <StatCard emoji="💶" label="Panier moyen" value={eur(avgDeal)} delta={9} accent="bg-reef-400" index={1} />
        <StatCard emoji="🧾" label="CA encaissé" value={eur(revenue)} delta={18} accent="bg-sun-400" index={2} />
        <StatCard emoji="🤝" label="Clients" value={String(clients.length)} delta={12} accent="bg-coral-400" index={3} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-ink">Devis vs affaires gagnées 📊</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ece7f8" vertical={false} />
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fill: '#6b6486', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b6486', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #e6dcfd' }} />
                  <Legend />
                  <Line type="monotone" dataKey="devis" name="Devis" stroke="#8a54ef" strokeWidth={3} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="gagne" name="Gagnés" stroke="#22cba7" strokeWidth={3} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="flex flex-col items-center p-5">
            <h2 className="mb-2 self-start font-display text-lg font-bold text-ink">Objectif closing 🎯</h2>
            <div className="relative h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="70%" outerRadius="100%" data={gauge} startAngle={90} endAngle={-270}>
                  <RadialBar background={{ fill: '#ece7f8' }} dataKey="value" cornerRadius={20} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="font-display text-4xl font-bold text-grape-600">{winRate}%</div>
                <div className="text-xs text-ink-muted">objectif 65%</div>
              </div>
            </div>
            <p className="mt-2 text-center text-sm text-ink-muted">{winRate >= 65 ? 'Objectif atteint ! 🎉' : `Plus que ${65 - winRate}% pour l'objectif`}</p>
          </Card>
        </motion.div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-ink">Entonnoir du pipeline 🔻</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnel} layout="vertical" margin={{ left: 20, right: 16 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b6486', fontSize: 12 }} width={90} />
                  <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #e6dcfd' }} cursor={{ fill: '#f3effe' }} />
                  <Bar dataKey="value" radius={[0, 10, 10, 0]}>
                    {funnel.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-ink">Performance de l'équipe 👥</h2>
            <div className="space-y-3">
              {byOwner.map((o, i) => {
                const max = Math.max(...byOwner.map((x) => x.value), 1);
                return (
                  <div key={o.name}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar name={o.name} size={32} />
                        <div>
                          <div className="text-sm font-semibold text-ink">{o.name}</div>
                          <div className="text-xs text-ink-muted">{o.deals} affaires · {o.won} gagnées</div>
                        </div>
                      </div>
                      <div className="font-display font-bold text-grape-600">{eur(o.value)}</div>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-grape-100">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${o.value / max * 100}%` }} transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
                      className={i === 0 ? 'h-full rounded-full bg-grape-500' : 'h-full rounded-full bg-reef-400'} />
                    </div>
                  </div>);

              })}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>);

}