import React from 'react';
import { twMerge } from 'tailwind-merge';
import { initials } from '../../lib/format';

interface AvatarProps {
  name: string;
  src?: string;
  className?: string;
  size?: number;
}

const palettes = [
'bg-grape-100 text-grape-600',
'bg-reef-100 text-reef-500',
'bg-coral-100 text-coral-500',
'bg-sun-300/40 text-sun-500',
'bg-sky2-300/30 text-sky2-500'];


export function Avatar({ name, src, className, size = 40 }: AvatarProps) {
  const idx = name.charCodeAt(0) % palettes.length;
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size }}
        className={twMerge('rounded-full object-cover ring-2 ring-white', className)} />);


  }
  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={twMerge(
        'inline-flex items-center justify-center rounded-full font-bold ring-2 ring-white',
        palettes[idx],
        className
      )}>
      
      {initials(name)}
    </div>);

}