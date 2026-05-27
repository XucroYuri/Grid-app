
import React, { useState } from 'react';

interface APIKeyInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  description?: string;
  color?: string;
  link?: { url: string; text: string };
}

export const APIKeyInput: React.FC<APIKeyInputProps> = ({
  label, value, onChange, placeholder, description, color = 'blue', link
}) => {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-2">
        <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full bg-${color}-500 shadow-sm`}></span>
                {label}
            </label>
            {link && <a href={link.url} target="_blank" rel="noreferrer" className={`text-[9px] text-${color}-500 hover:underline font-medium`}>{link.text}</a>}
        </div>
        <div className="relative group">
            <input 
                type={show ? "text" : "password"}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                spellCheck={false}
                className="w-full bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-xl pl-3 pr-10 py-2.5 text-xs font-mono text-[var(--md-sys-color-on-surface)] outline-none focus:border-blue-500/50 focus:bg-[var(--md-sys-color-surface)] transition-all placeholder:text-[var(--md-sys-color-outline)]"
            />
            <button 
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--md-sys-color-outline)] hover:text-[var(--md-sys-color-on-surface)] transition-colors focus:outline-none"
                tabIndex={-1}
                title={show ? "Hide Key" : "Show Key"}
            >
                {show ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
            </button>
        </div>
        {description && <p className="text-[9px] text-[var(--md-sys-color-outline)] leading-tight">{description}</p>}
    </div>
  );
};
