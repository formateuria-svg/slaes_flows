import React from 'react';
import { twMerge } from 'tailwind-merge';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={twMerge(
        'rounded-2.5xl border border-grape-100/70 bg-white shadow-soft',
        className
      )}>
      
      {children}
    </div>);

}