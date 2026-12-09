// src/components/ui/Badge.tsx
import React from 'react';

type BadgeVariant = 'orange' | 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'purple';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'gray', size = 'md', dot = false, className = '' }) => {
  const variants: Record<BadgeVariant, string> = {
    orange: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/30',
    green: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30',
    red: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30',
    yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-500/30',
    blue: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30',
    gray: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-dark-700 dark:text-dark-300 dark:border-dark-600',
    purple: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30',
  };

  const dotColors: Record<BadgeVariant, string> = {
    orange: 'bg-orange-500 dark:bg-orange-400',
    green: 'bg-green-500 dark:bg-green-400',
    red: 'bg-red-500 dark:bg-red-400',
    yellow: 'bg-yellow-500 dark:bg-yellow-400',
    blue: 'bg-blue-500 dark:bg-blue-400',
    gray: 'bg-slate-500 dark:bg-dark-400',
    purple: 'bg-purple-500 dark:bg-purple-400',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${variants[variant]} ${sizes[size]} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};

export const statusToBadge = (status: string): { label: string; variant: BadgeVariant } => {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    pendiente: { label: 'Pendiente', variant: 'yellow' },
    en_curso: { label: 'En Curso', variant: 'blue' },
    completado: { label: 'Completado', variant: 'green' },
    cancelado: { label: 'Cancelado', variant: 'red' },
  };
  return map[status] ?? { label: status, variant: 'gray' };
};
