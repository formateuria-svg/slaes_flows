import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, MailIcon, PhoneIcon, MapPinIcon, PencilIcon, Trash2Icon, SparklesIcon, ArrowRightCircleIcon } from 'lucide-react';
import type { Prospect } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { eur, dateFR } from '../../lib/format';
import { stageMeta, PRIORITY, SECTOR } from '../../lib/theme';

interface Props {
  prospect: Prospect | null;
  onClose: () => void;
  onEdit: (p: Prospect) => void;
  onDelete: (id: string) => void;
  onConvert: (id: string) => void;
  onGenEmail: (p: Prospect) => void;
}

export function ProspectDrawer({ prospect, onClose, onEdit, onDelete, onConvert, onGenEmail }: Props) {
  return (
    <AnimatePresence>
      {prospect &&
      <div className="fixed inset-0 z-50">
          <motion.div
          className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        
          <motion.div
          className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-pop"
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
          
            <div className="flex items-center justify-between border-b border-grape-100 px-6 py-4">
              <h2 className="font-display text-lg font-bold text-ink">Fiche prospect</h2>
              <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-1.5 text-ink-muted hover:bg-grape-50">
                <XIcon size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="flex items-center gap-4">
                <Avatar name={prospect.name} size={60} />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-xl font-bold text-ink">{prospect.name}</h3>
                  <p className="truncate text-sm text-ink-muted">{prospect.company}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Badge className={SECTOR[prospect.sector].classes}>{SECTOR[prospect.sector].emoji} {prospect.sector}</Badge>
                <Badge className="bg-grape-100 text-grape-600">
                  <span className="h-2 w-2 rounded-full" style={{ background: stageMeta(prospect.stage).dot }} />
                  {stageMeta(prospect.stage).label}
                </Badge>
                <Badge className={PRIORITY[prospect.priority].classes}>{PRIORITY[prospect.priority].emoji} {PRIORITY[prospect.priority].label}</Badge>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-grape-50/60 p-3">
                  <div className="text-xs text-ink-muted">Valeur potentielle</div>
                  <div className="font-display text-lg font-bold text-ink">{eur(prospect.value)}</div>
                </div>
                <div className="rounded-xl bg-reef-50 p-3">
                  <div className="text-xs text-ink-muted">Score IA</div>
                  <div className="font-display text-lg font-bold text-reef-500">{prospect.score}/100</div>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-sm">
                <a href={`mailto:${prospect.email}`} className="flex items-center gap-3 rounded-xl border border-grape-100 px-3 py-2.5 hover:bg-grape-50">
                  <MailIcon size={16} className="text-grape-500" /> <span className="truncate">{prospect.email || '—'}</span>
                </a>
                <a href={`tel:${prospect.phone}`} className="flex items-center gap-3 rounded-xl border border-grape-100 px-3 py-2.5 hover:bg-grape-50">
                  <PhoneIcon size={16} className="text-reef-500" /> <span>{prospect.phone || '—'}</span>
                </a>
                <div className="flex items-center gap-3 rounded-xl border border-grape-100 px-3 py-2.5">
                  <MapPinIcon size={16} className="text-coral-500" /> <span>{prospect.city || '—'}</span>
                </div>
              </div>

              {prospect.notes &&
            <div className="mt-5">
                  <div className="mb-1.5 text-xs font-semibold text-ink-soft">Notes</div>
                  <p className="rounded-xl bg-sun-300/15 p-3 text-sm text-ink-soft">{prospect.notes}</p>
                </div>
            }

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-ink-muted">
                <div>Créé le {dateFR(prospect.createdAt)}</div>
                <div>Dernier contact {dateFR(prospect.lastContact)}</div>
                <div>Commercial : <span className="font-semibold text-ink-soft">{prospect.owner}</span></div>
              </div>

              {prospect.tags.length > 0 &&
            <div className="mt-4 flex flex-wrap gap-1.5">
                  {prospect.tags.map((t) =>
              <span key={t} className="rounded-full bg-grape-100 px-2 py-0.5 text-xs font-semibold text-grape-600">#{t}</span>
              )}
                </div>
            }
            </div>

            <div className="space-y-2 border-t border-grape-100 px-6 py-4">
              <Button className="w-full" onClick={() => onGenEmail(prospect)}>
                <SparklesIcon size={16} /> Générer un email avec l'IA
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => onEdit(prospect)}>
                  <PencilIcon size={15} /> Modifier
                </Button>
                {prospect.stage !== 'gagne' ?
              <Button variant="soft" onClick={() => onConvert(prospect.id)}>
                    <ArrowRightCircleIcon size={15} /> Convertir
                  </Button> :

              <Button variant="danger" onClick={() => onDelete(prospect.id)}>
                    <Trash2Icon size={15} /> Supprimer
                  </Button>
              }
              </div>
              {prospect.stage !== 'gagne' &&
            <button
              onClick={() => onDelete(prospect.id)}
              className="flex w-full items-center justify-center gap-1.5 py-1 text-sm font-semibold text-coral-500 hover:text-coral-400">
              
                  <Trash2Icon size={14} /> Supprimer ce prospect
                </button>
            }
            </div>
          </motion.div>
        </div>
      }
    </AnimatePresence>);

}