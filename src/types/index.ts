export type ID = string;

export type PipelineStage =
'nouveau' |
'contacte' |
'qualifie' |
'proposition' |
'negociation' |
'gagne' |
'perdu';

export type Priority = 'haute' | 'moyenne' | 'basse';

export type Sector = 'PME' | 'Cabinet' | 'Assurance' | 'Télécom' | 'Services';

export interface Prospect {
  id: ID;
  name: string;
  company: string;
  email: string;
  phone: string;
  sector: Sector;
  stage: PipelineStage;
  value: number;
  priority: Priority;
  score: number;
  owner: string;
  city: string;
  createdAt: string;
  lastContact: string;
  notes: string;
  tags: string[];
}

export interface Client {
  id: ID;
  name: string;
  company: string;
  email: string;
  phone: string;
  sector: Sector;
  city: string;
  since: string;
  revenue: number;
  status: 'actif' | 'inactif' | 'à risque';
  owner: string;
  contactsCount: number;
}

export type DocStatus = 'brouillon' | 'envoyé' | 'accepté' | 'refusé' | 'payé' | 'en retard' | 'signé';

export interface LineItem {
  id: ID;
  label: string;
  qty: number;
  unitPrice: number;
}

export interface Quote {
  id: ID;
  number: string;
  clientName: string;
  company: string;
  status: DocStatus;
  items: LineItem[];
  createdAt: string;
  validUntil: string;
  taxRate: number;
}

export interface Invoice {
  id: ID;
  number: string;
  clientName: string;
  company: string;
  status: DocStatus;
  items: LineItem[];
  issuedAt: string;
  dueDate: string;
  taxRate: number;
}

export interface Contract {
  id: ID;
  number: string;
  clientName: string;
  company: string;
  title: string;
  status: DocStatus;
  value: number;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
}

export type EventType = 'rdv' | 'appel' | 'démo' | 'relance' | 'tâche';

export interface AgendaEvent {
  id: ID;
  title: string;
  type: EventType;
  date: string; // ISO
  time: string;
  durationMin: number;
  relatedTo: string;
  done: boolean;
}

export interface Reminder {
  id: ID;
  label: string;
  relatedTo: string;
  dueDate: string;
  priority: Priority;
  done: boolean;
  auto: boolean;
}

export interface Activity {
  id: ID;
  kind: 'email' | 'appel' | 'note' | 'système' | 'ia';
  text: string;
  at: string;
  who: string;
}