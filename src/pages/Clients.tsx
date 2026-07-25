import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon, SearchIcon, MailIcon, PhoneIcon, Trash2Icon, MapPinIcon } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Label, Input, Select } from '../components/ui/Field';
import { useStore } from '../store/useStore';
import { eur, dateFR, uid } from '../lib/format';
import { SECTOR } from '../lib/theme';
import type { Client, Sector } from '../types';
import { TEAM } from '../data/seed';

const statusStyle: Record<Client['status'], string> = {
  actif: 'bg-reef-100 text-reef-500',
  inactif: 'bg-ink-muted/15 text-ink-muted',
  'à risque': 'bg-coral-100 text-coral-500'
};
const statusEmoji: Record<Client['status'], string> = { actif: '🟢', inactif: '⚪', 'à risque': '🔴' };

function ClientForm({ onSubmit, onCancel }: {onSubmit: (c: Client) => void;onCancel: () => void;}) {
  const [f, setF] = useState<Client>({
    id: uid(), name: '', company: '', email: '', phone: '', sector: 'PME', city: '',
    since: new Date().toISOString().slice(0, 10), revenue: 0, status: 'actif', owner: TEAM[0], contactsCount: 1
  });
  const set = (p: Partial<Client>) => setF((prev) => ({ ...prev, ...p }));
  return (
    <form onSubmit={(e) => {e.preventDefault();if (f.name && f.company) onSubmit(f);}} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><Label>Contact *</Label><Input value={f.name} onChange={(e) => set({ name: e.target.value })} required /></div>
        <div><Label>Entreprise *</Label><Input value={f.company} onChange={(e) => set({ company: e.target.value })} required /></div>
        <div><Label>Email</Label><Input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} /></div>
        <div><Label>Téléphone</Label><Input value={f.phone} onChange={(e) => set({ phone: e.target.value })} /></div>
        <div><Label>Ville</Label><Input value={f.city} onChange={(e) => set({ city: e.target.value })} /></div>
        <div><Label>Secteur</Label>
          <Select value={f.sector} onChange={(e) => set({ sector: e.target.value as Sector })}>
            {Object.keys(SECTOR).map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        <div><Label>CA annuel (€)</Label><Input type="number" value={f.revenue} onChange={(e) => set({ revenue: Number(e.target.value) })} /></div>
        <div><Label>Statut</Label>
          <Select value={f.status} onChange={(e) => set({ status: e.target.value as Client['status'] })}>
            <option value="actif">Actif</option><option value="inactif">Inactif</option><option value="à risque">À risque</option>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Ajouter le client</Button>
      </div>
    </form>);

}

export function Clients() {
  const clients = useStore((s) => s.clients);
  const addClient = useStore((s) => s.addClient);
  const deleteClient = useStore((s) => s.deleteClient);
  const logActivity = useStore((s) => s.logActivity);
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    const t = q.toLowerCase();
    return clients.filter((c) => !t || c.name.toLowerCase().includes(t) || c.company.toLowerCase().includes(t));
  }, [clients, q]);

  const totalRevenue = clients.reduce((a, c) => a + c.revenue, 0);

  return (
    <div>
      <PageHeader
        emoji="🤝"
        title="Clients"
        subtitle={`${clients.length} clients · ${eur(totalRevenue)} de CA total`}
        actions={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Nouveau client</Button>} />
      

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(['actif', 'à risque', 'inactif'] as const).map((st) =>
        <Card key={st} className="p-4">
            <div className="text-2xl">{statusEmoji[st]}</div>
            <div className="mt-1 font-display text-2xl font-bold text-ink">{clients.filter((c) => c.status === st).length}</div>
            <div className="text-xs capitalize text-ink-muted">{st}</div>
          </Card>
        )}
        <Card className="bg-ink p-4 text-white">
          <div className="text-2xl">💎</div>
          <div className="mt-1 font-display text-2xl font-bold">{eur(totalRevenue)}</div>
          <div className="text-xs text-white/60">CA cumulé</div>
        </Card>
      </div>

      <div className="relative mb-4 max-w-md">
        <SearchIcon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un client…"
        className="w-full rounded-xl border border-grape-100 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-grape-300 focus:outline-none focus:ring-2 focus:ring-grape-300/40" />
      </div>

      {filtered.length === 0 ?
      <EmptyState emoji="🤝" title="Aucun client" description="Convertissez un prospect ou ajoutez un client manuellement."
      action={<Button onClick={() => setCreating(true)}><PlusIcon size={16} /> Ajouter</Button>} /> :

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c, i) =>
        <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }} whileHover={{ y: -3 }}>
              <Card className="group flex h-full flex-col p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={c.name} size={48} />
                    <div className="min-w-0">
                      <div className="truncate font-display font-bold text-ink">{c.company}</div>
                      <div className="truncate text-sm text-ink-muted">{c.name}</div>
                    </div>
                  </div>
                  <Badge className={statusStyle[c.status]}>{statusEmoji[c.status]} {c.status}</Badge>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge className={SECTOR[c.sector].classes}>{SECTOR[c.sector].emoji} {c.sector}</Badge>
                  <Badge className="bg-grape-100 text-grape-600"><MapPinIcon size={11} /> {c.city}</Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-grape-50/60 p-3">
                    <div className="text-xs text-ink-muted">CA annuel</div>
                    <div className="font-display text-lg font-bold text-ink">{eur(c.revenue)}</div>
                  </div>
                  <div className="rounded-xl bg-reef-50 p-3">
                    <div className="text-xs text-ink-muted">Client depuis</div>
                    <div className="text-sm font-bold text-ink">{dateFR(c.since)}</div>
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <a href={`mailto:${c.email}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-grape-100 py-2 text-sm font-semibold text-ink-soft hover:bg-grape-50">
                    <MailIcon size={15} className="text-grape-500" /> Email
                  </a>
                  <a href={`tel:${c.phone}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-grape-100 py-2 text-sm font-semibold text-ink-soft hover:bg-grape-50">
                    <PhoneIcon size={15} className="text-reef-500" /> Appeler
                  </a>
                  <button onClick={() => {deleteClient(c.id);toast.success('Client supprimé');}} aria-label="Supprimer"
              className="rounded-xl border border-grape-100 p-2 text-ink-muted hover:border-coral-300 hover:bg-coral-50 hover:text-coral-500">
                    <Trash2Icon size={15} />
                  </button>
                </div>
              </Card>
            </motion.div>
        )}
        </div>
      }

      <Modal open={creating} onClose={() => setCreating(false)} title="Nouveau client 🤝" maxWidth="max-w-2xl">
        <ClientForm onCancel={() => setCreating(false)} onSubmit={(c) => {addClient(c);logActivity({ kind: 'système', text: `Client ${c.company} ajouté`, who: 'Vous' });setCreating(false);toast.success(`« ${c.company} » ajouté 🎉`);}} />
      </Modal>
    </div>);

}