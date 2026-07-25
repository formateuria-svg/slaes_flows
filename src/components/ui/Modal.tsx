import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open &&
      <motion.div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}>
        
          <motion.div
          className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }} />
        
          <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={`relative w-full ${maxWidth} rounded-2.5xl bg-white shadow-pop max-h-[90vh] overflow-hidden flex flex-col`}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}>
          
            {(title || subtitle) &&
          <div className="flex items-start justify-between gap-4 border-b border-grape-100/70 px-6 py-4">
                <div>
                  {title && <h2 className="font-display text-xl font-bold text-ink">{title}</h2>}
                  {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
                </div>
                <button
              onClick={onClose}
              aria-label="Fermer"
              className="rounded-lg p-1.5 text-ink-muted hover:bg-grape-50 hover:text-ink transition-colors">
              
                  <XIcon size={20} />
                </button>
              </div>
          }
            <div className="overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      }
    </AnimatePresence>);

}