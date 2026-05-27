
import React from 'react';
import { Shot } from '../../types';
import { useTranslation } from '../../i18n';
import { useGlobalContext } from '../../contexts/GlobalContext';

interface ShotHeaderProps {
  activeShot: Shot;
  resolvedAssets: Record<string, string>;
  onLinkAsset?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
}

export const ShotHeader: React.FC<ShotHeaderProps> = ({ 
  activeShot, 
  resolvedAssets,
  onLinkAsset,
  onPrev, 
  onNext, 
  canPrev = false, 
  canNext = false 
}) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);

  const linkedAssetNames = activeShot.characters || [];

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
       <div className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-indigo-600 dark:text-indigo-300 shadow-sm shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                {activeShot.formatted_id || `SHOT_${activeShot.shot_id}`}
             </div>
             
             <div className="h-4 w-px bg-[var(--md-sys-color-outline-variant)]" />

             {/* LINKED ASSETS QUICK VIEW & ADD */}
             <div className="flex items-center gap-1.5 overflow-hidden">
                <div className="flex -space-x-1.5 overflow-hidden">
                    {linkedAssetNames.map(name => (
                        <div 
                            key={name}
                            className="w-7 h-7 md:w-6 md:h-6 rounded-full border-2 border-[var(--md-sys-color-surface)] bg-[var(--md-sys-color-surface-container)] overflow-hidden shadow-sm"
                            title={name}
                        >
                            {resolvedAssets[name] ? (
                                <img src={resolvedAssets[name]} className="w-full h-full object-cover" alt={name} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-[8px] text-[var(--md-sys-color-outline)] font-bold uppercase">
                                    {name.charAt(0)}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                
                <button 
                    onClick={onLinkAsset}
                    className="w-7 h-7 md:w-6 md:h-6 rounded-full bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] flex items-center justify-center text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-primary)] hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all active:scale-90"
                    title={t('linkPrompt')}
                >
                    <svg className="w-3.5 h-3.5 md:w-3 md:h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 4v16m8-8H4"/></svg>
                </button>
             </div>
          </div>
          
          <h2 className="text-lg md:text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] leading-snug truncate" title={activeShot.narrative_desc}>
            {activeShot.narrative_desc}
          </h2>
       </div>

       {/* SEQUENTIAL NAVIGATION CONTROLS */}
       <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
          <div className="flex items-center bg-[var(--md-sys-color-surface-container-low)] p-1.5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] shadow-sm backdrop-blur-md">
              <button 
                onClick={onPrev}
                disabled={!canPrev}
                title={t('navPrevTooltip')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  canPrev 
                    ? 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] hover:text-[var(--md-sys-color-on-surface)] active:scale-95' 
                    : 'text-[var(--md-sys-color-outline)] cursor-not-allowed opacity-40'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M15 19l-7-7 7-7" /></svg>
                <span className="hidden sm:inline">Prev</span>
              </button>
              
              <div className="w-px h-6 bg-[var(--md-sys-color-outline-variant)] mx-1" />
              
              <button 
                onClick={onNext}
                disabled={!canNext}
                title={t('navNextTooltip')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  canNext 
                    ? 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] hover:text-[var(--md-sys-color-on-surface)] active:scale-95' 
                    : 'text-[var(--md-sys-color-outline)] cursor-not-allowed opacity-40'
                }`}
              >
                <span className="hidden sm:inline">Next</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M9 5l7 7-7 7" /></svg>
              </button>
          </div>
       </div>
    </div>
  );
};
