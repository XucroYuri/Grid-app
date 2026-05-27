
import React from 'react';

interface FooterProps {
  historyCount: number;
}

export const Footer: React.FC<FooterProps> = ({ historyCount }) => {
  return (
    <footer className="h-8 px-6 bg-[var(--md-sys-color-surface-container-lowest)] flex items-center justify-between border-t border-[var(--md-sys-color-outline-variant)] text-[11px] text-[var(--md-sys-color-outline)] uppercase tracking-tight font-medium">
      <div className="flex items-center gap-4">
        <span className="font-bold text-[var(--md-sys-color-on-surface-variant)]">Grid-Cine Director v3.0.0 Beta</span>
        <span className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${historyCount > 0 ? 'bg-emerald-500' : 'bg-[var(--md-sys-color-outline)]'}`} /> 
          Local Cache: {historyCount}/10
        </span>
      </div>
      <div className="flex gap-4">
        <span>Gemini 3.0 & Sora (Preview)</span>
        <span className="opacity-50">&copy; 2026 Grid-Cine Systems</span>
      </div>
    </footer>
  );
};