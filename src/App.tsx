import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { useLocation } from 'react-router-dom';
import { Sidebar, MobileSidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Modal } from './components/ui/Modal';
import { ProspectForm } from './components/prospects/ProspectForm';
import { useStore } from './store/useStore';

import { Dashboard } from './pages/Dashboard';
import { Prospects } from './pages/Prospects';
import { Clients } from './pages/Clients';
import { Pipeline } from './pages/Pipeline';
import { Devis } from './pages/Devis';
import { Factures } from './pages/Factures';
import { Contrats } from './pages/Contrats';
import { Agenda } from './pages/Agenda';
import { Rappels } from './pages/Rappels';
import { Statistiques } from './pages/Statistiques';
import { AssistantIA } from './pages/AssistantIA';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="p-4 sm:p-6 lg:p-8">
        
        <Routes location={location}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/prospects" element={<Prospects />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/devis" element={<Devis />} />
          <Route path="/factures" element={<Factures />} />
          <Route path="/contrats" element={<Contrats />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/rappels" element={<Rappels />} />
          <Route path="/statistiques" element={<Statistiques />} />
          <Route path="/ia" element={<AssistantIA />} />
        </Routes>
      </motion.div>
    </AnimatePresence>);

}

export function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickAdd, setQuickAdd] = useState(false);
  const addProspect = useStore((s) => s.addProspect);
  const logActivity = useStore((s) => s.logActivity);

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <div className="mesh-bg flex min-h-screen w-full">
        <Sidebar />
        <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenu={() => setMobileOpen(true)} onQuickAdd={() => setQuickAdd(true)} />
          <main className="flex-1">
            <AnimatedRoutes />
          </main>
        </div>
      </div>

      <Modal
        open={quickAdd}
        onClose={() => setQuickAdd(false)}
        title="Nouveau prospect 🎯"
        subtitle="Ajoutez un prospect à votre pipeline"
        maxWidth="max-w-2xl">
        
        <ProspectForm
          onCancel={() => setQuickAdd(false)}
          onSubmit={(p) => {
            addProspect(p);
            logActivity({ kind: 'système', text: `Prospect ${p.name} créé`, who: 'Vous' });
            setQuickAdd(false);
            toast.success(`Prospect « ${p.name} » ajouté 🎉`);
          }} />
        
      </Modal>
    </BrowserRouter>);

}