import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboardIcon,
  TargetIcon,
  UsersIcon,
  KanbanIcon,
  FileTextIcon,
  ReceiptIcon,
  ScrollTextIcon,
  CalendarIcon,
  BellIcon,
  BarChart3Icon,
  SparklesIcon,
  XIcon } from
'lucide-react';
import { useStore } from '../../store/useStore';

const nav = [
{ to: '/', label: 'Tableau de bord', icon: LayoutDashboardIcon, emoji: '📊', end: true },
{ to: '/prospects', label: 'Prospects', icon: TargetIcon, emoji: '🎯' },
{ to: '/clients', label: 'Clients', icon: UsersIcon, emoji: '🤝' },
{ to: '/pipeline', label: 'Pipeline', icon: KanbanIcon, emoji: '🚀' },
{ to: '/devis', label: 'Devis', icon: FileTextIcon, emoji: '📄' },
{ to: '/factures', label: 'Factures', icon: ReceiptIcon, emoji: '🧾' },
{ to: '/contrats', label: 'Contrats', icon: ScrollTextIcon, emoji: '🖊️' },
{ to: '/agenda', label: 'Agenda', icon: CalendarIcon, emoji: '📅' },
{ to: '/rappels', label: 'Rappels', icon: BellIcon, emoji: '🔔' },
{ to: '/statistiques', label: 'Statistiques', icon: BarChart3Icon, emoji: '📈' },
{ to: '/ia', label: 'Assistant IA', icon: SparklesIcon, emoji: '✨' }];


function NavItems({ onNavigate }: {onNavigate?: () => void;}) {
  const reminders = useStore((s) => s.reminders.filter((r) => !r.done).length);
  return (
    <nav className="flex flex-col gap-1 px-3">
      {nav.map((item) =>
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
        isActive ? 'text-grape-600' : 'text-ink-soft hover:bg-grape-50 hover:text-ink'}`

        }>
        
          {({ isActive }) =>
        <>
              {isActive &&
          <motion.span
            layoutId="nav-active"
            className="absolute inset-0 rounded-xl bg-grape-100"
            transition={{ type: 'spring', stiffness: 500, damping: 38 }} />

          }
              <span className="relative text-lg">{item.emoji}</span>
              <span className="relative flex-1">{item.label}</span>
              {item.to === '/rappels' && reminders > 0 &&
          <span className="relative rounded-full bg-coral-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {reminders}
                </span>
          }
              {item.to === '/ia' &&
          <span className="relative rounded-full bg-reef-100 px-1.5 py-0.5 text-[10px] font-bold text-reef-500">
                  IA
                </span>
          }
            </>
        }
        </NavLink>
      )}
    </nav>);

}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-6 py-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-grape-500 shadow-soft">
        <span className="text-xl">🚀</span>
      </div>
      <div>
        <div className="font-display text-lg font-bold leading-none text-ink">SalesFlow</div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-grape-400">CRM B2B</div>
      </div>
    </div>);

}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-grape-100/70 bg-white/70 glass">
      <Brand />
      <div className="flex-1 overflow-y-auto pb-6">
        <NavItems />
      </div>
      <div className="mx-3 mb-4 rounded-2xl bg-ink p-4 text-white">
        <div className="mb-1 text-sm font-bold">Passez au plan Pro 💜</div>
        <p className="text-xs text-white/70">IA illimitée + support prioritaire.</p>
      </div>
    </aside>);

}

export function MobileSidebar({ open, onClose }: {open: boolean;onClose: () => void;}) {
  return (
    <AnimatePresence>
      {open &&
      <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
          className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }} />
        
          <motion.aside
          className="absolute left-0 top-0 flex h-full w-72 flex-col bg-white shadow-pop"
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'spring', stiffness: 360, damping: 34 }}>
          
            <div className="flex items-center justify-between pr-4">
              <Brand />
              <button onClick={onClose} aria-label="Fermer le menu" className="rounded-lg p-2 text-ink-muted hover:bg-grape-50">
                <XIcon size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pb-6">
              <NavItems onNavigate={onClose} />
            </div>
          </motion.aside>
        </div>
      }
    </AnimatePresence>);

}