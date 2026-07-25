import React, { useState } from 'react';
import { Label, Input, Select, Textarea } from '../ui/Field';
import { Button } from '../ui/Button';
import type { Prospect, Sector, PipelineStage, Priority } from '../../types';
import { TEAM } from '../../data/seed';
import { uid } from '../../lib/format';

interface ProspectFormProps {
  initial?: Prospect;
  onSubmit: (p: Prospect) => void;
  onCancel: () => void;
}

const sectors: Sector[] = ['PME', 'Cabinet', 'Assurance', 'Télécom', 'Services'];
const stages: {v: PipelineStage;l: string;}[] = [
{ v: 'nouveau', l: 'Nouveau' },
{ v: 'contacte', l: 'Contacté' },
{ v: 'qualifie', l: 'Qualifié' },
{ v: 'proposition', l: 'Proposition' },
{ v: 'negociation', l: 'Négociation' }];


export function ProspectForm({ initial, onSubmit, onCancel }: ProspectFormProps) {
  const [f, setF] = useState<Prospect>(
    initial ?? {
      id: uid(), name: '', company: '', email: '', phone: '', sector: 'PME',
      stage: 'nouveau', value: 10000, priority: 'moyenne', score: 50, owner: TEAM[0],
      city: '', createdAt: new Date().toISOString(), lastContact: new Date().toISOString(),
      notes: '', tags: []
    }
  );

  const set = (patch: Partial<Prospect>) => setF((prev) => ({ ...prev, ...patch }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!f.name.trim() || !f.company.trim()) return;
        onSubmit(f);
      }}
      className="space-y-4">
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Nom complet *</Label>
          <Input value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Camille Rousseau" required />
        </div>
        <div>
          <Label>Entreprise *</Label>
          <Input value={f.company} onChange={(e) => set({ company: e.target.value })} placeholder="Novatek Solutions" required />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} placeholder="c.rousseau@novatek.fr" />
        </div>
        <div>
          <Label>Téléphone</Label>
          <Input value={f.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="06 12 34 56 78" />
        </div>
        <div>
          <Label>Ville</Label>
          <Input value={f.city} onChange={(e) => set({ city: e.target.value })} placeholder="Lyon" />
        </div>
        <div>
          <Label>Secteur</Label>
          <Select value={f.sector} onChange={(e) => set({ sector: e.target.value as Sector })}>
            {sectors.map((s) =>
            <option key={s} value={s}>{s}</option>
            )}
          </Select>
        </div>
        <div>
          <Label>Étape</Label>
          <Select value={f.stage} onChange={(e) => set({ stage: e.target.value as PipelineStage })}>
            {stages.map((s) =>
            <option key={s.v} value={s.v}>{s.l}</option>
            )}
          </Select>
        </div>
        <div>
          <Label>Priorité</Label>
          <Select value={f.priority} onChange={(e) => set({ priority: e.target.value as Priority })}>
            <option value="haute">Haute 🔥</option>
            <option value="moyenne">Moyenne ⚡</option>
            <option value="basse">Basse 🌱</option>
          </Select>
        </div>
        <div>
          <Label>Valeur potentielle (€)</Label>
          <Input type="number" value={f.value} onChange={(e) => set({ value: Number(e.target.value) })} min={0} />
        </div>
        <div>
          <Label>Commercial</Label>
          <Select value={f.owner} onChange={(e) => set({ owner: e.target.value })}>
            {TEAM.map((t) =>
            <option key={t} value={t}>{t}</option>
            )}
          </Select>
        </div>
      </div>
      <div>
        <Label>Score d'engagement ({f.score}/100)</Label>
        <input
          type="range" min={0} max={100} value={f.score}
          onChange={(e) => set({ score: Number(e.target.value) })}
          className="w-full accent-grape-500" />
        
      </div>
      <div>
        <Label>Notes</Label>
        <Textarea rows={3} value={f.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Contexte, besoins, prochaines étapes…" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit">{initial ? 'Enregistrer' : 'Créer le prospect'}</Button>
      </div>
    </form>);

}