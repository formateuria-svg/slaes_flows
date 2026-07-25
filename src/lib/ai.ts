import type { Prospect } from '../types';

/* Simulated AI engine — deterministic, local. Can be swapped for a real API later. */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type EmailTone = 'chaleureux' | 'professionnel' | 'direct';
export type EmailGoal = 'premier-contact' | 'relance' | 'proposition' | 'closing';

const GOAL_LABEL: Record<EmailGoal, string> = {
  'premier-contact': 'un premier contact',
  relance: 'une relance',
  proposition: "l'envoi d'une proposition",
  closing: 'une conclusion de vente'
};

export async function generateEmail(
prospect: Prospect,
goal: EmailGoal,
tone: EmailTone)
: Promise<{subject: string;body: string;}> {
  await wait(1100);
  const first = prospect.name.split(' ')[0];
  const greet = tone === 'chaleureux' ? `Bonjour ${first} 👋` : tone === 'direct' ? `Bonjour ${first},` : `Bonjour ${first},`;

  const openers: Record<EmailGoal, string> = {
    'premier-contact': `J'espère que vous allez bien. Je me permets de vous contacter car nous accompagnons des entreprises du secteur ${prospect.sector.toLowerCase()} comme ${prospect.company} pour structurer et accélérer leur activité commerciale.`,
    relance: `Je reviens vers vous suite à nos derniers échanges concernant le projet de ${prospect.company}. Je voulais m'assurer que vous disposiez de tous les éléments nécessaires pour avancer.`,
    proposition: `Comme convenu, je vous adresse notre proposition pour ${prospect.company}. Elle a été pensée pour répondre précisément aux enjeux que vous m'avez partagés.`,
    closing: `Nous touchons au but ! Je souhaitais faire un dernier point avec vous pour finaliser notre collaboration avec ${prospect.company}.`
  };

  const value =
  prospect.value >= 40000 ?
  "Sur un projet de cette envergure, notre équipe dédiée assure un déploiement sur-mesure et un accompagnement rapproché." :
  "Notre solution se met en place rapidement, sans friction pour vos équipes.";

  const cta: Record<EmailGoal, string> = {
    'premier-contact': 'Seriez-vous disponible pour un échange de 20 minutes cette semaine ?',
    relance: 'Un créneau en visio cette semaine vous conviendrait-il pour en discuter ?',
    proposition: "Je reste à votre disposition pour parcourir cette proposition ensemble. Quand seriez-vous disponible ?",
    closing: 'Pouvons-nous convenir d\'un dernier rendez-vous pour signer et lancer le projet ?'
  };

  const sign = tone === 'chaleureux' ? 'Au plaisir d\'échanger,' : 'Bien cordialement,';

  const body = `${greet}

${openers[goal]}

${value}

${cta[goal]}

${sign}
${prospect.owner}
SalesFlow CRM`;

  const subject =
  goal === 'relance' ?
  `Suite à notre échange — ${prospect.company}` :
  goal === 'proposition' ?
  `Votre proposition SalesFlow — ${prospect.company}` :
  goal === 'closing' ?
  `Finalisons ensemble — ${prospect.company}` :
  `${prospect.company} × SalesFlow — ${GOAL_LABEL[goal]}`;

  return { subject, body };
}

export interface ScoredProspect extends Prospect {
  aiScore: number;
  reasons: string[];
  action: string;
}

export function prioritize(prospects: Prospect[]): ScoredProspect[] {
  const stageWeight: Record<string, number> = {
    negociation: 35, proposition: 28, qualifie: 22, contacte: 12, nouveau: 6, gagne: 0, perdu: -100
  };
  return prospects.
  filter((p) => p.stage !== 'gagne' && p.stage !== 'perdu').
  map((p) => {
    const daysSince = Math.round((Date.now() - new Date(p.lastContact).getTime()) / 86400000);
    const reasons: string[] = [];
    let score = 0;
    score += Math.round(p.score * 0.4);
    reasons.push(`Score d'engagement ${p.score}/100`);
    score += stageWeight[p.stage] ?? 0;
    reasons.push(`Étape « ${p.stage} »`);
    score += Math.min(20, p.value / 4000);
    if (p.value >= 40000) reasons.push('Valeur potentielle élevée 💶');
    if (daysSince >= 5) {
      score += Math.min(15, daysSince);
      reasons.push(`Pas de contact depuis ${daysSince} j ⏳`);
    }
    if (p.priority === 'haute') {
      score += 10;
      reasons.push('Marquée priorité haute 🔥');
    }
    const action =
    daysSince >= 5 ?
    'Relancer aujourd\'hui' :
    p.stage === 'negociation' ?
    'Proposer un RDV de closing' :
    p.stage === 'proposition' ?
    'Vérifier la réception de la proposition' :
    'Qualifier le besoin';
    return { ...p, aiScore: Math.round(Math.min(100, score)), reasons, action };
  }).
  sort((a, b) => b.aiScore - a.aiScore);
}

export interface AutoFollowUp {
  prospect: string;
  company: string;
  when: string;
  channel: 'email' | 'appel';
  reason: string;
}

export async function suggestFollowUps(prospects: Prospect[]): Promise<AutoFollowUp[]> {
  await wait(900);
  return prospects.
  filter((p) => p.stage !== 'gagne' && p.stage !== 'perdu').
  map((p) => {
    const daysSince = Math.round((Date.now() - new Date(p.lastContact).getTime()) / 86400000);
    return { p, daysSince };
  }).
  filter(({ daysSince }) => daysSince >= 3).
  sort((a, b) => b.daysSince - a.daysSince).
  slice(0, 5).
  map(({ p, daysSince }) => ({
    prospect: p.name,
    company: p.company,
    when: daysSince >= 7 ? "Aujourd'hui" : 'Dans 1 jour',
    channel: p.value >= 40000 ? 'appel' : 'email',
    reason: `${daysSince} jours sans contact — étape ${p.stage}`
  }));
}