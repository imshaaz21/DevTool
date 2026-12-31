import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  label: string;
  value: string;
}

interface CustomSelectProps {
  value: string;
  options: (string | SelectOption)[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  dropdownClassName?: string;
}

export function CustomSelect({
  value,
  options,
  onChange,
  disabled = false,
  className = '',
  dropdownClassName = ''
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const formattedOptions: SelectOption[] = options.map(opt =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );

  const selectedOption = formattedOptions.find(o => o.value === value);
  const selectedLabel = selectedOption?.label || value;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-bold rounded-base border-2 border-border bg-bw text-text shadow-shadow-sm hover:bg-surfaceMuted transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
          disabled ? 'opacity-40 cursor-not-allowed shadow-none' : 'cursor-pointer'
        } ${className}`}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          size={14}
          strokeWidth={2.5}
          className={`shrink-0 text-text transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div
          className={`absolute z-50 w-full mt-1.5 bg-bw border-2 border-border rounded-base shadow-shadow py-1 max-h-60 overflow-y-auto overflow-x-hidden ${dropdownClassName}`}
        >
          {formattedOptions.map(opt => {
            const isSelected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition-colors ${
                  isSelected
                    ? 'bg-main font-bold text-mtext'
                    : 'text-text hover:bg-surfaceMuted font-medium'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check size={13} strokeWidth={2.5} className="shrink-0 text-mtext ml-2" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
