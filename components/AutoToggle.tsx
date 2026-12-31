import React from 'react';
import { Zap } from 'lucide-react';

interface AutoToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  activeColorClass?: string;
  activeTextClass?: string;
}

export function AutoToggle({
  enabled,
  onChange,
}: AutoToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-base border-2 border-border text-xs font-bold transition-colors ${
        enabled
          ? 'bg-main text-mtext'
          : 'bg-bw text-text hover:bg-surfaceMuted'
      }`}
      title={enabled ? 'Auto-processing enabled' : 'Auto-processing disabled'}
    >
      <Zap className={`w-3.5 h-3.5 stroke-[2] ${enabled ? 'fill-current' : ''}`} />
      <span>Auto</span>
      <span
        className={`w-7 h-4 rounded-base border-2 border-current transition-colors relative inline-block shrink-0 ${
          enabled ? 'bg-black' : 'bg-transparent'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-2 h-2 rounded-[1px] transition-transform duration-200 ${
            enabled
              ? 'translate-x-3 bg-main'
              : 'translate-x-0 bg-current'
          }`}
        />
      </span>
    </button>
  );
}
