import React, { useState } from 'react';
import { toast } from 'sonner';
import { SparklesIcon, CopyIcon, RefreshCwIcon, SendIcon, CheckIcon } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Label, Select } from '../ui/Field';
import type { Prospect } from '../../types';
import { generateEmail, EmailGoal, EmailTone } from '../../lib/ai';
import { useStore } from '../../store/useStore';

interface Props {
  prospect: Prospect | null;
  onClose: () => void;
}

export function EmailGeneratorModal({ prospect, onClose }: Props) {
  const [goal, setGoal] = useState<EmailGoal>('relance');
  const [tone, setTone] = useState<EmailTone>('professionnel');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{subject: string;body: string;} | null>(null);
  const [copied, setCopied] = useState(false);
  const logActivity = useStore((s) => s.logActivity);

  const run = async () => {
    if (!prospect) return;
    setLoading(true);
    setResult(null);
    const r = await generateEmail(prospect, goal, tone);
    setResult(r);
    setLoading(false);
  };

  const copy = () => {
    if (!result) return;
    navigator.clipboard?.writeText(`Objet : ${result.subject}\n\n${result.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
    toast.success('Email copié dans le presse-papier 📋');
  };

  const send = () => {
    if (!prospect || !result) return;
    logActivity({ kind: 'email', text: `Email « ${result.subject} » envoyé à ${prospect.name}`, who: 'Vous (IA)' });
    toast.success(`Email envoyé à ${prospect.name} 📧`);
    onClose();
    setResult(null);
  };

  return (
    <Modal
      open={!!prospect}
      onClose={() => {onClose();setResult(null);}}
      title="Générateur d'emails IA ✨"
      subtitle={prospect ? `Pour ${prospect.name} · ${prospect.company}` : ''}
      maxWidth="max-w-2xl">
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Objectif</Label>
          <Select value={goal} onChange={(e) => setGoal(e.target.value as EmailGoal)}>
            <option value="premier-contact">👋 Premier contact</option>
            <option value="relance">🔁 Relance</option>
            <option value="proposition">📄 Envoi de proposition</option>
            <option value="closing">🏆 Closing</option>
          </Select>
        </div>
        <div>
          <Label>Ton</Label>
          <Select value={tone} onChange={(e) => setTone(e.target.value as EmailTone)}>
            <option value="chaleureux">😊 Chaleureux</option>
            <option value="professionnel">💼 Professionnel</option>
            <option value="direct">⚡ Direct</option>
          </Select>
        </div>
      </div>

      <Button className="mt-4 w-full" onClick={run} disabled={loading}>
        {loading ? <RefreshCwIcon size={16} className="animate-spin" /> : <SparklesIcon size={16} />}
        {loading ? 'Rédaction en cours…' : result ? 'Régénérer' : "Générer l'email"}
      </Button>

      {loading &&
      <div className="mt-4 space-y-2">
          {[90, 100, 80, 95, 70].map((w, i) =>
        <div key={i} className="shimmer h-3.5 animate-shimmer rounded-full" style={{ width: `${w}%` }} />
        )}
        </div>
      }

      {result && !loading &&
      <div className="mt-4 rounded-2xl border border-grape-100 bg-grape-50/40 p-4">
          <div className="mb-2 border-b border-grape-100 pb-2">
            <span className="text-xs font-semibold text-ink-muted">Objet</span>
            <div className="font-semibold text-ink">{result.subject}</div>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink-soft">{result.body}</pre>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={copy}>
              {copied ? <CheckIcon size={15} className="text-reef-500" /> : <CopyIcon size={15} />}
              {copied ? 'Copié' : 'Copier'}
            </Button>
            <Button size="sm" onClick={send}>
              <SendIcon size={15} /> Envoyer
            </Button>
          </div>
        </div>
      }
    </Modal>);

}