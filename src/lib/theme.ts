import type { PipelineStage, DocStatus, Priority, Sector, EventType } from '../types';

export const STAGES: {key: PipelineStage;label: string;color: string;dot: string;emoji: string;}[] = [
{ key: 'nouveau', label: 'Nouveau', color: 'bg-sky2-400', dot: '#2f97ff', emoji: '✨' },
{ key: 'contacte', label: 'Contacté', color: 'bg-grape-400', dot: '#8a54ef', emoji: '📞' },
{ key: 'qualifie', label: 'Qualifié', color: 'bg-reef-400', dot: '#22cba7', emoji: '🎯' },
{ key: 'proposition', label: 'Proposition', color: 'bg-sun-400', dot: '#ffbe20', emoji: '📄' },
{ key: 'negociation', label: 'Négociation', color: 'bg-coral-400', dot: '#ff6f4d', emoji: '🤝' },
{ key: 'gagne', label: 'Gagné', color: 'bg-emerald-500', dot: '#10b981', emoji: '🏆' },
{ key: 'perdu', label: 'Perdu', color: 'bg-ink-muted', dot: '#6b6486', emoji: '💤' }];


export const stageMeta = (s: PipelineStage) => STAGES.find((x) => x.key === s)!;

export const PRIORITY: Record<Priority, {label: string;classes: string;emoji: string;}> = {
  haute: { label: 'Haute', classes: 'bg-coral-100 text-coral-500', emoji: '🔥' },
  moyenne: { label: 'Moyenne', classes: 'bg-sun-300/40 text-sun-500', emoji: '⚡' },
  basse: { label: 'Basse', classes: 'bg-reef-100 text-reef-500', emoji: '🌱' }
};

export const SECTOR: Record<Sector, {emoji: string;classes: string;}> = {
  PME: { emoji: '🏢', classes: 'bg-grape-100 text-grape-600' },
  Cabinet: { emoji: '⚖️', classes: 'bg-sky2-300/30 text-sky2-500' },
  Assurance: { emoji: '🛡️', classes: 'bg-reef-100 text-reef-500' },
  Télécom: { emoji: '📡', classes: 'bg-coral-100 text-coral-500' },
  Services: { emoji: '🧰', classes: 'bg-sun-300/40 text-sun-500' }
};

export const DOC_STATUS: Record<DocStatus, {label: string;classes: string;emoji: string;}> = {
  brouillon: { label: 'Brouillon', classes: 'bg-ink-muted/15 text-ink-muted', emoji: '📝' },
  envoyé: { label: 'Envoyé', classes: 'bg-sky2-300/25 text-sky2-500', emoji: '📤' },
  accepté: { label: 'Accepté', classes: 'bg-reef-100 text-reef-500', emoji: '✅' },
  refusé: { label: 'Refusé', classes: 'bg-coral-100 text-coral-500', emoji: '❌' },
  payé: { label: 'Payé', classes: 'bg-emerald-100 text-emerald-600', emoji: '💰' },
  'en retard': { label: 'En retard', classes: 'bg-coral-100 text-coral-500', emoji: '⏰' },
  signé: { label: 'Signé', classes: 'bg-grape-100 text-grape-600', emoji: '🖊️' }
};

export const EVENT_TYPE: Record<EventType, {label: string;classes: string;dot: string;emoji: string;}> = {
  rdv: { label: 'RDV', classes: 'bg-grape-100 text-grape-600', dot: '#8a54ef', emoji: '📅' },
  appel: { label: 'Appel', classes: 'bg-sky2-300/25 text-sky2-500', dot: '#2f97ff', emoji: '📞' },
  démo: { label: 'Démo', classes: 'bg-reef-100 text-reef-500', dot: '#22cba7', emoji: '🖥️' },
  relance: { label: 'Relance', classes: 'bg-coral-100 text-coral-500', dot: '#ff6f4d', emoji: '🔁' },
  tâche: { label: 'Tâche', classes: 'bg-sun-300/40 text-sun-500', dot: '#ffbe20', emoji: '✔️' }
};