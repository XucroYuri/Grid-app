
import React from 'react';
import { EditorViewMode } from '../../../hooks/controllers/useScriptEditorController';
import { ProductionScript } from '../../../types';
import { useGlobalContext } from '../../../contexts/GlobalContext';
import { useTranslation } from '../../../i18n';

interface ScriptWorkspaceProps {
  script: string;
  setScript: (s: string) => void;
  structuredScript: ProductionScript | null;
  setStructuredScript: (s: ProductionScript | null) => void;
  viewMode: EditorViewMode;
  setViewMode: (m: EditorViewMode) => void;
  isProcessing: boolean;
  jsonError: string | null;
  setJsonError: (s: string | null) => void;
  handleExportJson: () => void;
}

export const ScriptWorkspace: React.FC<ScriptWorkspaceProps> = ({
  script, setScript,
  structuredScript, setStructuredScript,
  viewMode, setViewMode,
  isProcessing,
  jsonError, setJsonError,
  handleExportJson
}) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);

  // Helper to render the screenplay format
  const renderScreenplayContent = () => {
      if (!structuredScript?.Screenplay?.ScriptSequence) return (
          <div className="flex flex-col items-center justify-center h-full text-[var(--md-sys-color-outline)] gap-6 select-none opacity-50">
              <div className="w-20 h-20 rounded-3xl bg-[var(--md-sys-color-surface-container-high)] flex items-center justify-center border-2 border-dashed border-[var(--md-sys-color-outline-variant)]">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <span className="text-xs font-black uppercase tracking-[0.2em]">{t('noStructure')}</span>
          </div>
      );

      return (
          <div className="max-w-[850px] mx-auto min-h-full py-16 px-8 md:px-16 bg-white text-black font-mono text-[13px] md:text-[14px] leading-[1.6] shadow-xl my-8">
              {/* Title Page Simulation */}
              <div className="text-center mb-20 border-b pb-8 border-black/10">
                  <h1 className="text-2xl font-bold underline decoration-2 underline-offset-4 uppercase tracking-widest mb-4">
                      {structuredScript.Screenplay.Metadata.Title || t('untitledScript')}
                  </h1>
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                      By {structuredScript.Screenplay.Metadata.Author || t('byUnknown')}
                  </p>
              </div>
              
              {structuredScript.Screenplay.ScriptSequence.map((item, idx) => {
                  if (item.Scene) {
                      const heading = item.Scene.SceneHeading;
                      return (
                          <div key={idx} className="mb-8 group">
                              {/* Scene Heading */}
                              <div className="font-bold uppercase mb-4 bg-slate-900 text-white px-3 py-1 inline-block text-xs tracking-wider shadow-sm rounded-sm">
                                  {heading?.Location || 'UNKNOWN LOCATION'} {heading?.Time ? `- ${heading.Time}` : ''}
                              </div>
                              
                              <div className="space-y-4">
                                  {item.Scene.SceneContent?.map((content: any, cIdx: number) => {
                                      // Action
                                      if (content.Action) {
                                          const text = typeof content.Action === 'string' ? content.Action : content.Action.Text;
                                          return <p key={cIdx} className="mb-2 text-gray-800">{text}</p>;
                                      }
                                      
                                      // Dialogue
                                      if (content.Dialogue) {
                                          return (
                                              <div key={cIdx} className="flex flex-col items-center my-4 w-full max-w-[400px] mx-auto">
                                                  <div className="font-bold uppercase tracking-wider mb-0.5">
                                                      {content.Dialogue.Character} 
                                                      {content.Dialogue.Extension ? ` (${content.Dialogue.Extension})` : ''}
                                                  </div>
                                                  {content.Dialogue.Parenthetical && (
                                                      <div className="text-xs italic text-gray-600 mb-0.5">
                                                          ({content.Dialogue.Parenthetical})
                                                      </div>
                                                  )}
                                                  <div className="text-center text-gray-900 relative">
                                                      {content.Dialogue.Speech}
                                                  </div>
                                              </div>
                                          );
                                      }
                                      
                                      // Transition
                                      if (content.Transition) {
                                          return <div key={cIdx} className="text-right font-bold uppercase text-xs my-4 pr-4">{content.Transition}</div>;
                                      }

                                      return null;
                                  })}
                              </div>
                          </div>
                      )
                  }
                  return null;
              })}
              
              <div className="text-center mt-16 text-gray-300 text-xs uppercase tracking-widest font-bold">
                  {t('endScript')}
              </div>
          </div>
      );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[var(--md-sys-color-surface-container-low)] relative h-full">
        
        {/* Toolbar */}
        <div className="h-14 flex items-center justify-between px-6 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/80 backdrop-blur-sm z-20 shrink-0">
            <div className="flex bg-[var(--md-sys-color-surface-container)] p-1 rounded-xl border border-[var(--md-sys-color-outline-variant)]">
                {(['WRITER', 'CODE', 'PREVIEW'] as EditorViewMode[]).map(mode => {
                    const labelKey = `mode${mode.charAt(0).toUpperCase() + mode.slice(1).toLowerCase()}` as any;
                    return (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === mode ? 'bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-primary)] shadow-sm' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                        >
                            {t(labelKey) || mode}
                        </button>
                    )
                })}
            </div>
            <div className="flex items-center gap-3">
                {structuredScript && (
                    <button onClick={handleExportJson} className="text-[10px] font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-primary)] flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[var(--md-sys-color-surface-container-high)] transition-all border border-transparent hover:border-[var(--md-sys-color-outline-variant)]">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        {t('exportJson')}
                    </button>
                )}
            </div>
        </div>

        {/* Editor Surface */}
        <div className="flex-1 relative overflow-hidden bg-[var(--md-sys-color-surface-container-lowest)]">
            {/* WRITER MODE */}
            <div className={`absolute inset-0 flex flex-col ${viewMode === 'WRITER' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
                <textarea 
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    className="flex-1 w-full bg-transparent text-[var(--md-sys-color-on-surface)] p-8 md:p-12 font-mono text-base leading-loose resize-none outline-none custom-scrollbar placeholder:text-[var(--md-sys-color-outline)] max-w-4xl mx-auto selection:bg-[var(--md-sys-color-primary)]/20"
                    placeholder={t('scriptPlaceholder')}
                    spellCheck={false}
                />
            </div>

            {/* CODE MODE */}
            <div className={`absolute inset-0 flex flex-col bg-[#0d1117] ${viewMode === 'CODE' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'}`}>
                <textarea 
                    value={structuredScript ? JSON.stringify(structuredScript, null, 2) : ''}
                    onChange={(e) => {
                        try {
                            const parsed = JSON.parse(e.target.value);
                            setStructuredScript(parsed);
                            setJsonError(null);
                        } catch(err) { setJsonError("Invalid JSON") }
                    }}
                    className="flex-1 w-full bg-transparent text-[#c9d1d9] p-6 font-mono text-xs leading-relaxed resize-none outline-none custom-scrollbar"
                    placeholder={t('jsonPlaceholder')}
                    spellCheck={false}
                />
                {jsonError && <div className="absolute bottom-6 right-6 bg-red-900/90 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-lg border border-red-500/30 animate-bounce">{jsonError}</div>}
            </div>

            {/* PREVIEW MODE */}
            <div className={`absolute inset-0 flex flex-col bg-[var(--md-sys-color-surface-container-low)] ${viewMode === 'PREVIEW' ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'} overflow-y-auto custom-scrollbar`}>
                {renderScreenplayContent()}
            </div>

            {/* Processing Overlay */}
            {isProcessing && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-[var(--md-sys-color-background)]/80 backdrop-blur-md animate-in fade-in duration-500">
                    <div className="flex flex-col items-center gap-6">
                        <div className="w-16 h-16 border-4 border-[var(--md-sys-color-surface-container-high)] border-t-[var(--md-sys-color-primary)] rounded-full animate-spin shadow-2xl" />
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-[var(--md-sys-color-primary)] animate-pulse">{t('standardizing')}</span>
                    </div>
                </div>
            )}
        </div>

        {/* Status Bar */}
        <div className="h-8 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] flex items-center justify-between px-6 shrink-0 z-20">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-[var(--md-sys-color-outline)]">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    <span className="text-[10px] font-mono font-bold tracking-wider">{script.length} Chars</span>
                </div>
                <div className="w-px h-3 bg-[var(--md-sys-color-outline-variant)]" />
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${structuredScript ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${structuredScript ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {structuredScript ? t('ready') : t('draftMode')}
                    </span>
                </div>
            </div>
            <div className="text-[10px] font-mono font-bold text-[var(--md-sys-color-outline)] tracking-wider">UTF-8</div>
        </div>
    </div>
  );
};
