
import React from 'react';
import { ProductionScript } from '../../../types';
import { useGlobalContext } from '../../../contexts/GlobalContext';
import { useTranslation } from '../../../i18n';

interface ScriptExplorerProps {
  structuredScript: ProductionScript | null;
  sceneCount?: number;
}

export const ScriptExplorer: React.FC<ScriptExplorerProps> = ({ structuredScript, sceneCount }) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);

  return (
    <div className="flex flex-col h-full bg-[var(--md-sys-color-surface-container-low)]">
        <div className="h-14 flex items-center px-6 border-b border-[var(--md-sys-color-outline-variant)] shrink-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">{t('scriptExplorer')}</span>
        </div>
        
        {/* Project Files */}
        <div className="p-4">
            <div className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-wider px-3 mb-2">{t('projectFiles')}</div>
            <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-2 bg-[var(--md-sys-color-primary-container)]/50 rounded-lg text-xs text-[var(--md-sys-color-on-surface)] font-bold cursor-default border border-[var(--md-sys-color-primary)]/20 shadow-sm">
                    <svg className="w-4 h-4 text-[var(--md-sys-color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <span>Script.fountain</span>
                </div>
                <div className="flex items-center gap-3 px-3 py-2 hover:bg-[var(--md-sys-color-surface-container-high)] rounded-lg text-xs text-[var(--md-sys-color-on-surface-variant)] cursor-pointer transition-colors border border-transparent">
                    <svg className="w-4 h-4 text-amber-500 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4-4m4 4v12" /></svg>
                    <span>Assets.json</span>
                </div>
            </div>
        </div>

        {/* Structure Outline */}
        <div className="flex-1 overflow-y-auto custom-scrollbar border-t border-[var(--md-sys-color-outline-variant)] pt-4">
            <div className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-wider px-6 mb-3 flex justify-between items-center">
                <span>{t('outline')}</span>
                <span className="bg-[var(--md-sys-color-surface-container-high)] px-1.5 py-0.5 rounded text-[var(--md-sys-color-on-surface)] border border-[var(--md-sys-color-outline-variant)]">{sceneCount || 0}</span>
            </div>
            <div className="space-y-0.5">
                {structuredScript?.Screenplay?.ScriptSequence.map((item, i) => {
                    if (!item.Scene) return null;
                    const loc = item.Scene.SceneHeading?.Location || t('sceneLabel').replace('{n}', (i+1).toString());
                    return (
                        <div key={i} className="group flex items-center gap-3 px-6 py-2 hover:bg-[var(--md-sys-color-surface-container-high)] cursor-pointer transition-colors border-l-2 border-transparent hover:border-[var(--md-sys-color-primary)]">
                            <div className="w-1.5 h-1.5 rounded-full bg-[var(--md-sys-color-outline-variant)] group-hover:bg-[var(--md-sys-color-primary)] transition-colors" />
                            <span className="text-[10px] font-medium text-[var(--md-sys-color-on-surface-variant)] group-hover:text-[var(--md-sys-color-on-surface)] truncate transition-colors uppercase tracking-tight">{loc}</span>
                        </div>
                    )
                })}
            </div>
            {!structuredScript && <div className="px-6 text-[10px] text-[var(--md-sys-color-outline)] opacity-50 italic mt-4 text-center">{t('outlineEmpty')}</div>}
        </div>
    </div>
  );
};
