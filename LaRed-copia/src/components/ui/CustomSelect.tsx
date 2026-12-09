// src/components/ui/CustomSelect.tsx
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variant?: 'dark' | 'adaptive';
}

export function CustomSelect({ value, onChange, options, placeholder = 'Seleccionar...', disabled, className = '', variant = 'dark' }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isAdaptive = variant === 'adaptive';
  const bgClass = isAdaptive ? 'bg-white dark:bg-dark-800' : 'bg-dark-700';
  const borderClass = isAdaptive ? 'border-slate-300 dark:border-dark-600' : 'border-dark-600';
  const textClass = isAdaptive ? 'text-slate-900 dark:text-white' : 'text-white';
  const placeholderClass = isAdaptive ? 'text-slate-500 dark:text-dark-500' : 'text-dark-500';
  const hoverClass = isAdaptive ? 'hover:border-orange-500 dark:hover:border-dark-500' : 'hover:border-dark-500';
  
  const dropdownBg = isAdaptive ? 'bg-white dark:bg-dark-800' : 'bg-dark-800';
  const optionHover = isAdaptive ? 'hover:bg-slate-100 dark:hover:bg-dark-700' : 'hover:bg-dark-700';
  const optionText = isAdaptive ? 'text-slate-700 dark:text-dark-200' : 'text-dark-200';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative w-full" ref={containerRef}>
      <div
        className={`w-full flex items-center justify-between ${bgClass} border ${borderClass} rounded-xl px-4 py-3 text-sm transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : `cursor-pointer ${hoverClass}`} ${isOpen ? 'border-orange-600 dark:border-orange-600' : ''} ${className}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className={selectedOption ? textClass : placeholderClass}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 ${placeholderClass} transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <ul className={`absolute z-50 w-full mt-1 ${dropdownBg} border ${borderClass} rounded-xl shadow-lg max-h-60 overflow-y-auto overflow-x-hidden`}>
          {options.length === 0 ? (
            <li className={`px-4 py-3 text-sm ${placeholderClass} text-center`}>No hay opciones disponibles</li>
          ) : (
            options.map((option) => (
              <li
                key={option.value}
                className={`px-4 py-3 text-sm cursor-pointer transition-colors ${optionHover} ${value === option.value ? 'bg-orange-50 dark:bg-orange-600/10 text-orange-600 dark:text-orange-500 font-medium' : optionText}`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
