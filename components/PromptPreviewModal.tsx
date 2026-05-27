
import React, { useState } from 'react';

interface PromptPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  promptText: string;
}

export const PromptPreviewModal: React.FC<PromptPreviewModalProps> = ({ isOpen, onClose, promptText }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 md:p-8 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl shadow-2xl overflow-hidden flex flex-col h-[80vh] md:h-[85vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 md:px-6 md:py-4 border-b border-[var(--md-sys-color-outline-variant)] flex items-center justify-between bg-[var(--md-sys-color-surface-container)] shrink-0">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shadow-lg shrink-0">
               <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
            </div>
            <div className="min-w-0">
               <h3 className="text-xs md:text-sm font-bold text-[var(--md-sys-color-on-surface)] uppercase tracking-widest truncate">Prompt Payload</h3>
               <p className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] font-bold uppercase tracking-wider truncate hidden sm:block">Raw JSON/Text for Nano Banana Pro</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
                onClick={handleCopy}
                className={`p-2 rounded-lg transition-all active:scale-95 border ${copied ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] border-transparent'}`}
                title="Copy to Clipboard"
            >
                {copied ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                )}
            </button>
            <button 
                onClick={onClose} 
                className="p-2 text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] rounded-lg transition-colors active:scale-95"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 relative bg-[var(--md-sys-color-surface-container-lowest)]">
           <textarea 
             value={promptText} 
             readOnly 
             className="w-full h-full bg-transparent p-4 md:p-6 text-xs md:text-sm font-mono text-[var(--md-sys-color-on-surface)] outline-none resize-none custom-scrollbar leading-relaxed selection:bg-[var(--md-sys-color-primary)]/30"
           />
        </div>
      </div>
    </div>
  );
};
