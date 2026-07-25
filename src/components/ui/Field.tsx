import React from 'react';
import { twMerge } from 'tailwind-merge';

const base =
'w-full rounded-xl border border-grape-100 bg-grape-50/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-grape-300 focus:bg-white focus:ring-2 focus:ring-grape-300/40 transition-colors';

export function Label({ children, htmlFor }: {children: React.ReactNode;htmlFor?: string;}) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-ink-soft">
      {children}
    </label>);

}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={twMerge(base, className)} {...props} />
);
Input.displayName = 'Input';

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={twMerge(base, 'resize-none', className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={twMerge(base, 'cursor-pointer appearance-none pr-9', className)} {...props}>
      {children}
    </select>);

}