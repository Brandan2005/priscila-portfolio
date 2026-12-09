// src/components/ui/Card.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  glass = false,
  onClick,
  padding = 'md',
}) => {
  const base = glass
    ? 'glass rounded-2xl'
    : 'bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl';

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const hoverClass = hover
    ? 'cursor-pointer hover:border-orange-500 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300'
    : '';

  return (
    <motion.div
      className={`${base} ${paddings[padding]} ${hoverClass} ${className}`}
      onClick={onClick}
      whileHover={hover ? { y: -2 } : undefined}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; positive: boolean };
  color?: 'orange' | 'green' | 'blue' | 'purple';
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend, color = 'orange' }) => {
  const colors = {
    orange: 'text-orange-500 bg-orange-50 dark:bg-orange-600/10 border-orange-200 dark:border-orange-600/20',
    green: 'text-green-500 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20',
    blue: 'text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20',
    purple: 'text-purple-500 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-2xl p-3 sm:p-6 hover:border-slate-300 dark:hover:border-dark-600 transition-colors duration-200 flex flex-col items-center sm:items-start text-center sm:text-left"
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between mb-2 sm:mb-4 w-full">
        <div className={`w-8 h-8 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center mb-1 sm:mb-0 ${colors[color]}`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-medium ${trend.positive ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
            {trend.positive ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <p className="text-xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white mb-0.5 sm:mb-1">{value}</p>
      <p className="text-[10px] sm:text-sm leading-tight text-slate-500 dark:text-dark-400 mt-1 sm:mt-0">{label}</p>
    </motion.div>
  );
};
