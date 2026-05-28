
import React from 'react';
import { InspectorTab } from '../../../hooks/controllers/useScriptEditorController';
import { useGlobalContext } from '../../../contexts/GlobalContext';
import { useTranslation } from '../../../i18n';

interface ScriptInspectorProps {
  stats: any;
  inspectorTab: InspectorTab;
  setInspectorTab: (t: InspectorTab) => void;
  isProcessing: boolean;
  scriptHasContent: boolean;
  readOnly?: boolean;
  handleMagicFormat: () => void;
  canProceedToStoryboard?: boolean;
  handleProceedToStoryboarding?: () => void;
}

export const ScriptInspector: React.FC<ScriptInspectorProps> = ({
  stats,
  inspectorTab,
  setInspectorTab,
  isProcessing,
  scriptHasContent,
  readOnly = false,
  handleMagicFormat,
  canProceedToStoryboard,
  handleProceedToStoryboarding
}) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);

  return (
    <div className="flex flex-col h-full bg-[var(--md-sys-color-surface-container-low)]">
        {/* Header */}
        <div className="h-14 flex items-center px-6 border-b border-[var(--md-sys-color-outline-variant)] justify-between shrink-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">{t('scriptInspector')}</span>
            <div className="flex gap-1 bg-[var(--md-sys-color-surface-container)] p-1 rounded-lg border border-[var(--md-sys-color-outline-variant)]">
                <button 
                    onClick={() => setInspectorTab('BREAKDOWN')} 
                    className={`px-3 py-1 rounded-md text-[9px] font-bold uppercase transition-all ${inspectorTab === 'BREAKDOWN' ? 'bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-primary)] shadow-sm' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                >
                    {t('stats')}
                </button>
                <button 
                    onClick={() => setInspectorTab('LINT')} 
                    className={`px-3 py-1 rounded-md text-[9px] font-bold uppercase transition-all ${inspectorTab === 'LINT' ? 'bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-primary)] shadow-sm' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                >
                    {t('lint')}
                </button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
            
            {/* AI Action Card */}
            <div className="p-5 bg-[var(--md-sys-color-surface)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-[var(--md-sys-color-primary)]">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    <span className="text-xs font-black uppercase tracking-wide">{t('aiStandardize')}</span>
                </div>
                <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                    {t('aiStandardizeDesc')}
                </p>
                <button 
                    onClick={handleMagicFormat}
                    disabled={readOnly || isProcessing || !scriptHasContent}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                >
                    {isProcessing && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                    {isProcessing ? t('statusThinking') : t('runFormat')}
                </button>
            </div>

            {canProceedToStoryboard && (
                <div className="p-5 bg-[var(--md-sys-color-surface)] rounded-2xl border border-emerald-500/30 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 text-emerald-500">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v16l16-8L4 4z" /></svg>
                        <span className="text-xs font-black uppercase tracking-wide">{t('proceedToStoryboarding' as any) || 'Proceed to Storyboarding'}</span>
                    </div>
                    <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                        {t('proceedToStoryboardingDesc' as any) || 'Generate storyboard cuts from this screenplay.'}
                    </p>
                    <button
                        onClick={handleProceedToStoryboarding}
                        disabled={readOnly || isProcessing || !handleProceedToStoryboarding}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                    >
                        {t('proceedToStoryboarding' as any) || 'Proceed to Storyboarding'}
                    </button>
                </div>
            )}

            {/* Breakdown Stats */}
            {stats && inspectorTab === 'BREAKDOWN' && (
                <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-5 bg-[var(--md-sys-color-surface)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] text-center shadow-sm hover:border-[var(--md-sys-color-outline)] transition-colors">
                            <div className="text-3xl font-black text-blue-600 dark:text-blue-400 mb-1">{stats.sceneCount}</div>
                            <div className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-wider">{t('scenes')}</div>
                        </div>
                        <div className="p-5 bg-[var(--md-sys-color-surface)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] text-center shadow-sm hover:border-[var(--md-sys-color-outline)] transition-colors">
                            <div className="text-3xl font-black text-emerald-500 mb-1">{stats.totalDialogues}</div>
                            <div className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-wider">{t('dialogues')}</div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-[10px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-wider px-1">{t('castBreakdown')}</h4>
                        <div className="space-y-2 bg-[var(--md-sys-color-surface)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] overflow-hidden">
                            {stats.sortedChars.length === 0 ? (
                                <div className="p-4 text-center text-[10px] text-[var(--md-sys-color-outline)] italic">{t('noChars')}</div>
                            ) : (
                                stats.sortedChars.map(([name, count]: [string, number], i: number) => (
                                    <div key={name} className={`flex justify-between items-center px-5 py-3 ${i !== stats.sortedChars.length - 1 ? 'border-b border-[var(--md-sys-color-outline-variant)]/50' : ''}`}>
                                        <span className="text-[11px] font-bold text-[var(--md-sys-color-on-surface)]">{name}</span>
                                        <span className="text-[10px] font-mono text-[var(--md-sys-color-on-surface-variant)] bg-[var(--md-sys-color-surface-container-high)] px-2 py-0.5 rounded-md">{count} {t('lines')}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-[10px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-wider px-1">{t('keyProps')}</h4>
                        <div className="flex flex-wrap gap-2">
                            {stats.props.length === 0 ? (
                                <span className="text-[10px] text-[var(--md-sys-color-outline)] italic px-1">{t('noProps')}</span>
                            ) : (
                                stats.props.map((p: any) => (
                                    <span key={p.name} className="px-3 py-1.5 rounded-lg bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] text-[10px] font-medium text-[var(--md-sys-color-on-surface-variant)] capitalize shadow-sm">
                                        {p.name} <span className="opacity-40 ml-1 text-[9px]">({p.scenes.length})</span>
                                    </span>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Linting Mock */}
            {inspectorTab === 'LINT' && (
                <div className="space-y-3 animate-in slide-in-from-right-4 fade-in duration-300">
                    <div className="p-4 bg-[var(--md-sys-color-surface)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0 shadow-sm" />
                        <div>
                            <div className="text-[11px] font-bold text-[var(--md-sys-color-on-surface)]">{t('structureValid')}</div>
                            <div className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed mt-1">{t('structureValidDesc')}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};
