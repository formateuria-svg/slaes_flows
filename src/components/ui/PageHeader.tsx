import React from 'react';
import { motion } from 'framer-motion';

interface PageHeaderProps {
  emoji: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export function PageHeader({ emoji, title, subtitle, actions }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      
      <div className="flex items-center gap-3">
        <span className="text-3xl sm:text-4xl">{emoji}</span>
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
          <p className="text-sm text-ink-muted">{subtitle}</p>
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </motion.div>);

}