import { create } from 'zustand';
import type {
  Prospect,
  Client,
  Quote,
  Invoice,
  Contract,
  AgendaEvent,
  Reminder,
  Activity,
  PipelineStage } from
'../types';
import {
  seedProspects,
  seedClients,
  seedQuotes,
  seedInvoices,
  seedContracts,
  seedEvents,
  seedReminders,
  seedActivities } from
'../data/seed';
import { uid } from '../lib/format';

interface StoreState {
  prospects: Prospect[];
  clients: Client[];
  quotes: Quote[];
  invoices: Invoice[];
  contracts: Contract[];
  events: AgendaEvent[];
  reminders: Reminder[];
  activities: Activity[];

  // prospects
  addProspect: (p: Prospect) => void;
  updateProspect: (id: string, patch: Partial<Prospect>) => void;
  deleteProspect: (id: string) => void;
  moveProspect: (id: string, stage: PipelineStage) => void;
  convertToClient: (id: string) => void;

  // clients
  addClient: (c: Client) => void;
  updateClient: (id: string, patch: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  // quotes
  addQuote: (q: Quote) => void;
  updateQuote: (id: string, patch: Partial<Quote>) => void;
  deleteQuote: (id: string) => void;

  // invoices
  addInvoice: (f: Invoice) => void;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;

  // contracts
  addContract: (c: Contract) => void;
  updateContract: (id: string, patch: Partial<Contract>) => void;
  deleteContract: (id: string) => void;

  // agenda
  addEvent: (e: AgendaEvent) => void;
  updateEvent: (id: string, patch: Partial<AgendaEvent>) => void;
  deleteEvent: (id: string) => void;
  toggleEvent: (id: string) => void;

  // reminders
  addReminder: (r: Reminder) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;

  logActivity: (a: Omit<Activity, 'id' | 'at'> & {at?: string;}) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  prospects: seedProspects,
  clients: seedClients,
  quotes: seedQuotes,
  invoices: seedInvoices,
  contracts: seedContracts,
  events: seedEvents,
  reminders: seedReminders,
  activities: seedActivities,

  addProspect: (p) => set((s) => ({ prospects: [p, ...s.prospects] })),
  updateProspect: (id, patch) =>
  set((s) => ({ prospects: s.prospects.map((p) => p.id === id ? { ...p, ...patch } : p) })),
  deleteProspect: (id) => set((s) => ({ prospects: s.prospects.filter((p) => p.id !== id) })),
  moveProspect: (id, stage) =>
  set((s) => ({ prospects: s.prospects.map((p) => p.id === id ? { ...p, stage } : p) })),
  convertToClient: (id) => {
    const p = get().prospects.find((x) => x.id === id);
    if (!p) return;
    const client: Client = {
      id: uid(), name: p.name, company: p.company, email: p.email, phone: p.phone,
      sector: p.sector, city: p.city, since: new Date().toISOString().slice(0, 10),
      revenue: p.value, status: 'actif', owner: p.owner, contactsCount: 1
    };
    set((s) => ({
      clients: [client, ...s.clients],
      prospects: s.prospects.map((x) => x.id === id ? { ...x, stage: 'gagne' } : x)
    }));
    get().logActivity({ kind: 'système', text: `${p.name} converti en client 🎉`, who: 'Système' });
  },

  addClient: (c) => set((s) => ({ clients: [c, ...s.clients] })),
  updateClient: (id, patch) =>
  set((s) => ({ clients: s.clients.map((c) => c.id === id ? { ...c, ...patch } : c) })),
  deleteClient: (id) => set((s) => ({ clients: s.clients.filter((c) => c.id !== id) })),

  addQuote: (q) => set((s) => ({ quotes: [q, ...s.quotes] })),
  updateQuote: (id, patch) =>
  set((s) => ({ quotes: s.quotes.map((q) => q.id === id ? { ...q, ...patch } : q) })),
  deleteQuote: (id) => set((s) => ({ quotes: s.quotes.filter((q) => q.id !== id) })),

  addInvoice: (f) => set((s) => ({ invoices: [f, ...s.invoices] })),
  updateInvoice: (id, patch) =>
  set((s) => ({ invoices: s.invoices.map((f) => f.id === id ? { ...f, ...patch } : f) })),
  deleteInvoice: (id) => set((s) => ({ invoices: s.invoices.filter((f) => f.id !== id) })),

  addContract: (c) => set((s) => ({ contracts: [c, ...s.contracts] })),
  updateContract: (id, patch) =>
  set((s) => ({ contracts: s.contracts.map((c) => c.id === id ? { ...c, ...patch } : c) })),
  deleteContract: (id) => set((s) => ({ contracts: s.contracts.filter((c) => c.id !== id) })),

  addEvent: (e) => set((s) => ({ events: [...s.events, e] })),
  updateEvent: (id, patch) =>
  set((s) => ({ events: s.events.map((e) => e.id === id ? { ...e, ...patch } : e) })),
  deleteEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
  toggleEvent: (id) =>
  set((s) => ({ events: s.events.map((e) => e.id === id ? { ...e, done: !e.done } : e) })),

  addReminder: (r) => set((s) => ({ reminders: [r, ...s.reminders] })),
  toggleReminder: (id) =>
  set((s) => ({ reminders: s.reminders.map((r) => r.id === id ? { ...r, done: !r.done } : r) })),
  deleteReminder: (id) => set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

  logActivity: (a) =>
  set((s) => ({
    activities: [{ id: uid(), at: a.at ?? new Date().toISOString(), ...a }, ...s.activities].slice(0, 50)
  }))
}));