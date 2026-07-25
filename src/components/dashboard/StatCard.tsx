import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUpIcon, TrendingDownIcon } from 'lucide-react';
import { Card } from '../ui/Card';

interface StatCardProps {
  emoji: string;
  label: string;
  value: string;
  delta?: number;
  accent: string;
  index?: number;
}

export function StatCard({ emoji, label, value, delta, accent, index = 0 }: StatCardProps) {
  const up = (delta ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -3 }}>
      
      <Card className="relative overflow-hidden p-5">
        <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full ${accent} opacity-15`} />
        <div className="relative flex items-start justify-between">
          <span className="text-2xl">{emoji}</span>
          {delta !== undefined &&
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
            up ? 'bg-reef-100 text-reef-500' : 'bg-coral-100 text-coral-500'}`
            }>
            
              {up ? <TrendingUpIcon size={12} /> : <TrendingDownIcon size={12} />}
              {up ? '+' : ''}
              {delta}%
            </span>
          }
        </div>
        <div className="relative mt-4 font-display text-3xl font-bold text-ink">{value}</div>
        <div className="relative mt-0.5 text-sm text-ink-muted">{label}</div>
      </Card>
    </motion.div>);

}