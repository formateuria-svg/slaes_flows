import type {
  Prospect,
  Client,
  Quote,
  Invoice,
  Contract,
  AgendaEvent,
  Reminder,
  Activity } from
'../types';

const iso = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
};
const ymd = (offsetDays: number) => iso(offsetDays).slice(0, 10);

export const seedProspects: Prospect[] = [
{
  id: 'p1', name: 'Camille Rousseau', company: 'Novatek Solutions', email: 'c.rousseau@novatek.fr',
  phone: '06 12 44 87 21', sector: 'PME', stage: 'negociation', value: 42000, priority: 'haute',
  score: 92, owner: 'Léa Martin', city: 'Lyon', createdAt: iso(-22), lastContact: iso(-2),
  notes: 'Très intéressée par le module analytics. Décision avant fin de mois.', tags: ['SaaS', 'Chaud']
},
{
  id: 'p2', name: 'Thomas Bernard', company: 'Cabinet Delaroche', email: 't.bernard@delaroche.fr',
  phone: '06 78 09 33 12', sector: 'Cabinet', stage: 'proposition', value: 18500, priority: 'haute',
  score: 84, owner: 'Léa Martin', city: 'Paris', createdAt: iso(-15), lastContact: iso(-4),
  notes: 'Attend le devis détaillé avec options de formation.', tags: ['Juridique']
},
{
  id: 'p3', name: 'Inès Fontaine', company: 'AssurPlus', email: 'i.fontaine@assurplus.fr',
  phone: '07 22 11 90 04', sector: 'Assurance', stage: 'qualifie', value: 65000, priority: 'haute',
  score: 88, owner: 'Karim Aziz', city: 'Marseille', createdAt: iso(-30), lastContact: iso(-1),
  notes: 'Gros potentiel multi-agences. Besoin de références clients.', tags: ['Grand compte']
},
{
  id: 'p4', name: 'Hugo Lefèvre', company: 'TéléConnect', email: 'h.lefevre@teleconnect.fr',
  phone: '06 55 47 21 88', sector: 'Télécom', stage: 'contacte', value: 27000, priority: 'moyenne',
  score: 61, owner: 'Karim Aziz', city: 'Lille', createdAt: iso(-9), lastContact: iso(-6),
  notes: 'Premier échange positif, à recontacter.', tags: []
},
{
  id: 'p5', name: 'Sarah Nguyen', company: 'ServiPro', email: 's.nguyen@servipro.fr',
  phone: '07 61 20 45 39', sector: 'Services', stage: 'nouveau', value: 12000, priority: 'basse',
  score: 38, owner: 'Léa Martin', city: 'Nantes', createdAt: iso(-3), lastContact: iso(-3),
  notes: 'Inbound via site web.', tags: ['Inbound']
},
{
  id: 'p6', name: 'Marc Dubois', company: 'Groupe Helios', email: 'm.dubois@helios.fr',
  phone: '06 90 12 76 54', sector: 'PME', stage: 'nouveau', value: 33000, priority: 'moyenne',
  score: 54, owner: 'Karim Aziz', city: 'Bordeaux', createdAt: iso(-1), lastContact: iso(-1),
  notes: 'Recommandé par un client actuel.', tags: ['Referral']
},
{
  id: 'p7', name: 'Julie Moreau', company: 'Cabinet Verlaine', email: 'j.moreau@verlaine.fr',
  phone: '07 03 88 21 09', sector: 'Cabinet', stage: 'contacte', value: 21000, priority: 'moyenne',
  score: 58, owner: 'Léa Martin', city: 'Toulouse', createdAt: iso(-12), lastContact: iso(-8),
  notes: 'Souhaite une démo la semaine prochaine.', tags: []
},
{
  id: 'p8', name: 'Antoine Girard', company: 'MutuelleSud', email: 'a.girard@mutuellesud.fr',
  phone: '06 44 55 66 77', sector: 'Assurance', stage: 'qualifie', value: 48000, priority: 'haute',
  score: 79, owner: 'Karim Aziz', city: 'Nice', createdAt: iso(-18), lastContact: iso(-5),
  notes: 'Budget validé, attend la proposition.', tags: ['Chaud']
},
{
  id: 'p9', name: 'Léna Petit', company: 'FibreNet', email: 'l.petit@fibrenet.fr',
  phone: '07 12 34 56 78', sector: 'Télécom', stage: 'proposition', value: 39000, priority: 'moyenne',
  score: 66, owner: 'Léa Martin', city: 'Strasbourg', createdAt: iso(-20), lastContact: iso(-7),
  notes: 'Compare 2 solutions concurrentes.', tags: ['Compétitif']
},
{
  id: 'p10', name: 'Nicolas Faure', company: 'CleanServ', email: 'n.faure@cleanserv.fr',
  phone: '06 87 65 43 21', sector: 'Services', stage: 'perdu', value: 15000, priority: 'basse',
  score: 22, owner: 'Karim Aziz', city: 'Rennes', createdAt: iso(-45), lastContact: iso(-20),
  notes: 'A choisi un concurrent moins cher.', tags: []
},
{
  id: 'p11', name: 'Emma Lambert', company: 'TechVision', email: 'e.lambert@techvision.fr',
  phone: '07 98 76 54 32', sector: 'PME', stage: 'gagne', value: 52000, priority: 'haute',
  score: 96, owner: 'Léa Martin', city: 'Lyon', createdAt: iso(-38), lastContact: iso(-2),
  notes: 'Contrat signé ! Onboarding en cours.', tags: ['Client']
},
{
  id: 'p12', name: 'Paul Mercier', company: 'AxaTop', email: 'p.mercier@axatop.fr',
  phone: '06 11 22 33 44', sector: 'Assurance', stage: 'negociation', value: 71000, priority: 'haute',
  score: 90, owner: 'Karim Aziz', city: 'Paris', createdAt: iso(-25), lastContact: iso(-3),
  notes: 'Négociation sur la durée d\'engagement.', tags: ['Grand compte', 'Chaud']
}];


export const seedClients: Client[] = [
{
  id: 'c1', name: 'Emma Lambert', company: 'TechVision', email: 'e.lambert@techvision.fr',
  phone: '07 98 76 54 32', sector: 'PME', city: 'Lyon', since: ymd(-38), revenue: 52000,
  status: 'actif', owner: 'Léa Martin', contactsCount: 4
},
{
  id: 'c2', name: 'Sophie Durand', company: 'Groupe Atlas', email: 's.durand@atlas.fr',
  phone: '06 33 44 55 66', sector: 'Services', city: 'Paris', since: ymd(-210), revenue: 128000,
  status: 'actif', owner: 'Karim Aziz', contactsCount: 7
},
{
  id: 'c3', name: 'Xavier Roy', company: 'Assurances Boréal', email: 'x.roy@boreal.fr',
  phone: '07 55 66 77 88', sector: 'Assurance', city: 'Marseille', since: ymd(-410), revenue: 315000,
  status: 'actif', owner: 'Léa Martin', contactsCount: 12
},
{
  id: 'c4', name: 'Claire Vidal', company: 'Cabinet Vidal & Associés', email: 'c.vidal@vidal.fr',
  phone: '06 22 33 44 55', sector: 'Cabinet', city: 'Toulouse', since: ymd(-150), revenue: 47000,
  status: 'à risque', owner: 'Karim Aziz', contactsCount: 3
},
{
  id: 'c5', name: 'Bruno Meyer', company: 'OrangeLink Télécom', email: 'b.meyer@orangelink.fr',
  phone: '07 44 55 66 77', sector: 'Télécom', city: 'Lille', since: ymd(-320), revenue: 189000,
  status: 'actif', owner: 'Léa Martin', contactsCount: 9
},
{
  id: 'c6', name: 'Aline Robert', company: 'PixelForge', email: 'a.robert@pixelforge.fr',
  phone: '06 77 88 99 00', sector: 'PME', city: 'Nantes', since: ymd(-95), revenue: 36000,
  status: 'inactif', owner: 'Karim Aziz', contactsCount: 2
}];


export const seedQuotes: Quote[] = [
{
  id: 'q1', number: 'DEV-2026-0142', clientName: 'Thomas Bernard', company: 'Cabinet Delaroche',
  status: 'envoyé', createdAt: ymd(-4), validUntil: ymd(26), taxRate: 20,
  items: [
  { id: 'i1', label: 'Licence SalesFlow Pro (10 sièges)', qty: 10, unitPrice: 49 },
  { id: 'i2', label: 'Formation équipe (1 journée)', qty: 1, unitPrice: 1200 },
  { id: 'i3', label: 'Configuration & import de données', qty: 1, unitPrice: 850 }]

},
{
  id: 'q2', number: 'DEV-2026-0138', clientName: 'Inès Fontaine', company: 'AssurPlus',
  status: 'accepté', createdAt: ymd(-11), validUntil: ymd(19), taxRate: 20,
  items: [
  { id: 'i1', label: 'Licence SalesFlow Enterprise (40 sièges)', qty: 40, unitPrice: 79 },
  { id: 'i2', label: 'Module IA avancé', qty: 1, unitPrice: 4900 }]

},
{
  id: 'q3', number: 'DEV-2026-0151', clientName: 'Léna Petit', company: 'FibreNet',
  status: 'brouillon', createdAt: ymd(-1), validUntil: ymd(29), taxRate: 20,
  items: [{ id: 'i1', label: 'Licence SalesFlow Pro (25 sièges)', qty: 25, unitPrice: 49 }]
},
{
  id: 'q4', number: 'DEV-2026-0129', clientName: 'Nicolas Faure', company: 'CleanServ',
  status: 'refusé', createdAt: ymd(-20), validUntil: ymd(-5), taxRate: 20,
  items: [{ id: 'i1', label: 'Licence SalesFlow Start (5 sièges)', qty: 5, unitPrice: 29 }]
}];


export const seedInvoices: Invoice[] = [
{
  id: 'f1', number: 'FAC-2026-0088', clientName: 'Sophie Durand', company: 'Groupe Atlas',
  status: 'payé', issuedAt: ymd(-30), dueDate: ymd(0), taxRate: 20,
  items: [{ id: 'i1', label: 'Abonnement annuel Enterprise', qty: 1, unitPrice: 24000 }]
},
{
  id: 'f2', number: 'FAC-2026-0091', clientName: 'Xavier Roy', company: 'Assurances Boréal',
  status: 'envoyé', issuedAt: ymd(-8), dueDate: ymd(22), taxRate: 20,
  items: [
  { id: 'i1', label: 'Licences additionnelles (15)', qty: 15, unitPrice: 79 },
  { id: 'i2', label: 'Support premium', qty: 1, unitPrice: 3600 }]

},
{
  id: 'f3', number: 'FAC-2026-0079', clientName: 'Cabinet Vidal & Associés', company: 'Cabinet Vidal & Associés',
  status: 'en retard', issuedAt: ymd(-45), dueDate: ymd(-15), taxRate: 20,
  items: [{ id: 'i1', label: 'Abonnement trimestriel Pro', qty: 1, unitPrice: 4200 }]
},
{
  id: 'f4', number: 'FAC-2026-0093', clientName: 'Bruno Meyer', company: 'OrangeLink Télécom',
  status: 'payé', issuedAt: ymd(-12), dueDate: ymd(18), taxRate: 20,
  items: [{ id: 'i1', label: 'Renouvellement annuel Pro (30 sièges)', qty: 30, unitPrice: 588 }]
}];


export const seedContracts: Contract[] = [
{
  id: 'ct1', number: 'CTR-2026-0021', clientName: 'Sophie Durand', company: 'Groupe Atlas',
  title: 'Abonnement Enterprise annuel', status: 'signé', value: 128000, startDate: ymd(-210),
  endDate: ymd(155), autoRenew: true
},
{
  id: 'ct2', number: 'CTR-2026-0018', clientName: 'Xavier Roy', company: 'Assurances Boréal',
  title: 'Contrat cadre multi-agences', status: 'signé', value: 315000, startDate: ymd(-410),
  endDate: ymd(-45), autoRenew: false
},
{
  id: 'ct3', number: 'CTR-2026-0026', clientName: 'Inès Fontaine', company: 'AssurPlus',
  title: 'Déploiement Enterprise + IA', status: 'envoyé', value: 65000, startDate: ymd(5),
  endDate: ymd(370), autoRenew: true
},
{
  id: 'ct4', number: 'CTR-2026-0024', clientName: 'Bruno Meyer', company: 'OrangeLink Télécom',
  title: 'Abonnement Pro annuel', status: 'signé', value: 18000, startDate: ymd(-320),
  endDate: ymd(45), autoRenew: true
}];


export const seedEvents: AgendaEvent[] = [
{ id: 'e1', title: 'Négo finale Novatek', type: 'rdv', date: ymd(0), time: '10:00', durationMin: 60, relatedTo: 'Camille Rousseau · Novatek', done: false },
{ id: 'e2', title: 'Appel de suivi AssurPlus', type: 'appel', date: ymd(0), time: '14:30', durationMin: 30, relatedTo: 'Inès Fontaine · AssurPlus', done: false },
{ id: 'e3', title: 'Démo produit Cabinet Verlaine', type: 'démo', date: ymd(1), time: '11:00', durationMin: 45, relatedTo: 'Julie Moreau · Verlaine', done: false },
{ id: 'e4', title: 'Relance devis Delaroche', type: 'relance', date: ymd(1), time: '09:15', durationMin: 15, relatedTo: 'Thomas Bernard · Delaroche', done: false },
{ id: 'e5', title: 'Préparer proposition MutuelleSud', type: 'tâche', date: ymd(2), time: '16:00', durationMin: 90, relatedTo: 'Antoine Girard · MutuelleSud', done: false },
{ id: 'e6', title: 'RDV signature AxaTop', type: 'rdv', date: ymd(3), time: '15:00', durationMin: 60, relatedTo: 'Paul Mercier · AxaTop', done: false },
{ id: 'e7', title: 'Point onboarding TechVision', type: 'appel', date: ymd(-1), time: '10:30', durationMin: 30, relatedTo: 'Emma Lambert · TechVision', done: true },
{ id: 'e8', title: 'Relance FibreNet', type: 'relance', date: ymd(4), time: '09:00', durationMin: 15, relatedTo: 'Léna Petit · FibreNet', done: false }];


export const seedReminders: Reminder[] = [
{ id: 'r1', label: 'Envoyer les références clients à AssurPlus', relatedTo: 'Inès Fontaine', dueDate: ymd(0), priority: 'haute', done: false, auto: false },
{ id: 'r2', label: 'Relancer Delaroche — devis sans réponse (4j)', relatedTo: 'Thomas Bernard', dueDate: ymd(1), priority: 'haute', done: false, auto: true },
{ id: 'r3', label: 'Recontacter TéléConnect', relatedTo: 'Hugo Lefèvre', dueDate: ymd(2), priority: 'moyenne', done: false, auto: true },
{ id: 'r4', label: 'Préparer contrat AxaTop', relatedTo: 'Paul Mercier', dueDate: ymd(3), priority: 'haute', done: false, auto: false },
{ id: 'r5', label: 'Vérifier facture en retard Cabinet Vidal', relatedTo: 'Claire Vidal', dueDate: ymd(-1), priority: 'haute', done: false, auto: true },
{ id: 'r6', label: 'Relancer FibreNet — proposition (7j)', relatedTo: 'Léna Petit', dueDate: ymd(4), priority: 'moyenne', done: false, auto: true }];


export const seedActivities: Activity[] = [
{ id: 'a1', kind: 'ia', text: "L'IA a priorisé 3 prospects chauds pour aujourd'hui", at: iso(0), who: 'Assistant IA' },
{ id: 'a2', kind: 'email', text: 'Email de relance envoyé à Thomas Bernard', at: iso(0), who: 'Léa Martin' },
{ id: 'a3', kind: 'appel', text: 'Appel de 12 min avec Inès Fontaine', at: iso(-1), who: 'Karim Aziz' },
{ id: 'a4', kind: 'système', text: 'Devis DEV-2026-0138 accepté par AssurPlus', at: iso(-1), who: 'Système' },
{ id: 'a5', kind: 'note', text: 'Ajout note sur la négociation AxaTop', at: iso(-2), who: 'Karim Aziz' },
{ id: 'a6', kind: 'ia', text: '2 relances automatiques programmées', at: iso(-2), who: 'Assistant IA' }];


export const TEAM = ['Léa Martin', 'Karim Aziz'];
export const CURRENT_USER = { name: 'Léa Martin', role: 'Responsable commerciale', avatar: "/c3506157-2e8b-489a-bb24-2de522ee51aa.jpg" };