import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MenuIcon, SearchIcon, BellIcon, PlusIcon } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Avatar } from '../ui/Avatar';
import { CURRENT_USER } from '../../data/seed';

interface Result {
  label: string;
  sub: string;
  to: string;
  emoji: string;
}

export function Topbar({ onMenu, onQuickAdd }: {onMenu: () => void;onQuickAdd: () => void;}) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const prospects = useStore((s) => s.prospects);
  const clients = useStore((s) => s.clients);
  const reminders = useStore((s) => s.reminders);
  const activities = useStore((s) => s.activities);
  const openReminders = reminders.filter((r) => !r.done);

  const results = useMemo<Result[]>(() => {
    if (!q.trim()) return [];
    const t = q.toLowerCase();
    const r: Result[] = [];
    prospects.forEach((p) => {
      if (p.name.toLowerCase().includes(t) || p.company.toLowerCase().includes(t))
      r.push({ label: p.name, sub: `Prospect · ${p.company}`, to: '/prospects', emoji: '🎯' });
    });
    clients.forEach((c) => {
      if (c.name.toLowerCase().includes(t) || c.company.toLowerCase().includes(t))
      r.push({ label: c.name, sub: `Client · ${c.company}`, to: '/clients', emoji: '🤝' });
    });
    return r.slice(0, 6);
  }, [q, prospects, clients]);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-grape-100/70 bg-white/70 glass px-4 py-3 sm:px-6">
      <button onClick={onMenu} className="rounded-lg p-2 text-ink-soft hover:bg-grape-50 lg:hidden" aria-label="Menu">
        <MenuIcon size={20} />
      </button>

      <div className="relative flex-1 max-w-md">
        <SearchIcon size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          placeholder="Rechercher un prospect, un client…"
          className="w-full rounded-xl border border-grape-100 bg-grape-50/50 py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-grape-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-grape-300/40" />
        
        <AnimatePresence>
          {focus && results.length > 0 &&
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-grape-100 bg-white shadow-pop">
            
              {results.map((r, i) =>
            <button
              key={i}
              onMouseDown={() => {
                navigate(r.to);
                setQ('');
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-grape-50">
              
                  <span className="text-lg">{r.emoji}</span>
                  <div>
                    <div className="text-sm font-semibold text-ink">{r.label}</div>
                    <div className="text-xs text-ink-muted">{r.sub}</div>
                  </div>
                </button>
            )}
            </motion.div>
          }
        </AnimatePresence>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onQuickAdd}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-grape-500 px-3.5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-grape-600">
          
          <PlusIcon size={16} /> Nouveau
        </button>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            onBlur={() => setTimeout(() => setNotifOpen(false), 150)}
            className="relative rounded-xl p-2.5 text-ink-soft hover:bg-grape-50"
            aria-label="Notifications">
            
            <BellIcon size={19} />
            {openReminders.length > 0 &&
            <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-coral-500" />
              </span>
            }
          </button>
          <AnimatePresence>
            {notifOpen &&
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-grape-100 bg-white shadow-pop">
              
                <div className="border-b border-grape-100 px-4 py-3 font-display font-bold text-ink">Notifications 🔔</div>
                <div className="max-h-80 overflow-y-auto">
                  {activities.slice(0, 6).map((a) =>
                <div key={a.id} className="flex gap-3 px-4 py-2.5 hover:bg-grape-50">
                      <span className="mt-0.5 text-base">
                        {a.kind === 'ia' ? '✨' : a.kind === 'email' ? '📧' : a.kind === 'appel' ? '📞' : a.kind === 'système' ? '⚙️' : '📝'}
                      </span>
                      <div>
                        <div className="text-sm text-ink">{a.text}</div>
                        <div className="text-xs text-ink-muted">{a.who}</div>
                      </div>
                    </div>
                )}
                </div>
                <button
                onMouseDown={() => navigate('/rappels')}
                className="w-full border-t border-grape-100 px-4 py-2.5 text-sm font-semibold text-grape-600 hover:bg-grape-50">
                
                  Voir tous les rappels
                </button>
              </motion.div>
            }
          </AnimatePresence>
        </div>

        <button onClick={() => navigate('/statistiques')} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-grape-50" aria-label="Profil">
          <Avatar name={CURRENT_USER.name} src={CURRENT_USER.avatar} size={34} />
          <div className="hidden text-left sm:block">
            <div className="text-sm font-semibold leading-none text-ink">{CURRENT_USER.name}</div>
            <div className="text-[11px] text-ink-muted">{CURRENT_USER.role}</div>
          </div>
        </button>
      </div>
    </header>);

}