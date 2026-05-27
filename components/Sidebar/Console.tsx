
import React, { useState, useEffect } from 'react';
import { HistoryItem } from '../../types';
import { HistoryList } from './HistoryList';
import { ProcessMonitor } from './ProcessMonitor';
import { useConsoleInteraction } from '../../hooks/ui/useConsoleInteraction';

interface ConsoleProps {
  isAnalyzing: boolean;
  analysisStage: number;
  onAnalyze: () => void;
  onResume?: () => void;
  error: string | null;
  history: HistoryItem[];
  currentHistoryId: string | null;
  onLoadHistory: (item: HistoryItem) => void;
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => void;
  onSaveSession: (title: string, desc: string) => void;
}

export const Console: React.FC<ConsoleProps> = ({
  isAnalyzing, analysisStage, onAnalyze, onResume, error, 
  history, currentHistoryId, onLoadHistory, onDeleteHistory, onClearHistory, onSaveSession
}) => {
  const {
    activeTab, setActiveTab,
    textareaRef,
    isListening, isSupported, toggleListening,
    handleKeyDown, handleScriptChange,
    script,
    t, lang
  } = useConsoleInteraction(isAnalyzing, onAnalyze);

  const [showErrorAlert, setShowErrorAlert] = useState(false);

  // Sync local alert visibility with incoming error prop
  useEffect(() => {
    if (error) {
        setShowErrorAlert(true);
    }
  }, [error]);

  const canResume = currentHistoryId && !isAnalyzing && analysisStage === 0 && onResume;

  return (
    <div className="flex flex-col h-full overflow-hidden bg-transparent">
      {/* Tabs as Pill Selectors */}
      <div className="shrink-0 px-6 pt-6 pb-2">
          <div className="flex bg-[var(--md-sys-color-surface-container)] p-1 rounded-full border border-[var(--md-sys-color-outline-variant)]">
            <button 
              onClick={() => setActiveTab('editor')}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${activeTab === 'editor' ? 'bg-[var(--md-sys-color-secondary)] text-[var(--md-sys-color-on-secondary-container)] text-white shadow-sm ring-1 ring-white/10' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
            >
              {t('modScript')}
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${activeTab === 'history' ? 'bg-[var(--md-sys-color-secondary)] text-[var(--md-sys-color-on-secondary-container)] text-white shadow-sm ring-1 ring-white/10' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
            >
              {t('historyTitle')}
            </button>
          </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 relative p-6 pt-2">
        {activeTab === 'editor' ? (
          isAnalyzing && analysisStage > 0 ? (
             <div className="flex-1 flex flex-col min-h-0 items-center justify-center">
                 <div className="w-full flex-1 overflow-y-auto custom-scrollbar mb-4">
                     <ProcessMonitor lang={lang} stage={analysisStage} />
                 </div>
                 <button 
                    onClick={onAnalyze} 
                    className="w-full py-4 rounded-full font-bold text-xs uppercase tracking-widest bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/20 transition-all active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                 >
                    Stop Analysis
                 </button>
             </div>
          ) : (
            <div className="flex flex-col h-full gap-4">
                
                {/* Editor Surface */}
                <div className="relative flex-1 w-full min-h-0 bg-transparent flex flex-col group/editor">
                    <div className="flex justify-between items-center mb-2 px-1">
                        <span className="text-[10px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-widest group-focus-within/editor:text-[var(--md-sys-color-primary)] transition-colors">
                            {t('screenplaySource')}
                        </span>
                        {isSupported && (
                            <button
                                onClick={toggleListening}
                                title={isListening ? "Stop Dictation" : "Voice Input (Microphone)"}
                                className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                                    isListening 
                                    ? 'bg-red-500/20 text-red-500 animate-pulse border border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.4)]' 
                                    : 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)]'
                                }`}
                            >
                                {isListening ? (
                                    <div className="w-2.5 h-2.5 bg-current rounded-[1px]" />
                                ) : (
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                                )}
                            </button>
                        )}
                    </div>

                    <textarea 
                      ref={textareaRef}
                      value={script} 
                      onChange={handleScriptChange} 
                      onKeyDown={handleKeyDown}
                      className="w-full h-full bg-transparent border-none outline-none text-sm md:text-base leading-relaxed font-mono text-[var(--md-sys-color-on-surface)] placeholder-[var(--md-sys-color-outline)] resize-none custom-scrollbar p-0 focus:text-[var(--md-sys-color-on-surface)] transition-colors" 
                      placeholder={t('screenplayPlaceholder')}
                      spellCheck={false}
                    />
                </div>
                
                {/* Dismissible Error Alert */}
                {showErrorAlert && error && (
                    <div className="shrink-0 mx-1 mb-2 p-4 bg-red-500/5 dark:bg-red-950/30 border border-red-500/20 rounded-xl flex flex-col gap-3 shadow-lg animate-in slide-in-from-bottom-2 backdrop-blur-md">
                        <div className="flex items-start gap-3">
                            <div className="shrink-0 mt-0.5 text-red-500 dark:text-red-400">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-black text-red-500 dark:text-red-400 uppercase tracking-widest mb-1">Analysis Failed</h4>
                                <p className="text-xs text-[var(--md-sys-color-on-surface)] dark:text-red-200/80 leading-relaxed font-mono break-words">{error}</p>
                            </div>
                            <button
                                onClick={() => setShowErrorAlert(false)}
                                className="shrink-0 p-1 text-[var(--md-sys-color-on-surface-variant)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Dismiss"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <button
                            onClick={onAnalyze}
                            className="w-full py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-black uppercase tracking-[0.2em] transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
                        >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            Retry Analysis
                        </button>
                    </div>
                )}
              
                {/* Action Bar */}
                <div className="shrink-0 pt-2 border-t border-[var(--md-sys-color-outline-variant)] flex gap-3">
                    {canResume && (
                        <button 
                        onClick={onResume}
                        className="flex-1 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white border border-emerald-600/30 transition-all active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                            Resume
                        </button>
                    )}
                    <button 
                        onClick={onAnalyze} 
                        disabled={isAnalyzing || !script.trim()} 
                        className={`flex-[2] py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600 focus-visible:ring-offset-[#09090b] ${
                            isAnalyzing 
                                ? 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] cursor-not-allowed' 
                                : error 
                                    ? 'bg-[var(--md-sys-color-tertiary)] text-[var(--md-sys-color-on-primary)] hover:opacity-90'
                                    : 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-primary-container)] shadow-blue-600/20'
                        }`}
                    >
                        {isAnalyzing ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <span>{error ? t('retry') : t('generateBtn')}</span>
                                {!error && <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                            </>
                        )}
                    </button>
                </div>
            </div>
          )
        ) : (
          <HistoryList 
            lang={lang}
            history={history}
            currentHistoryId={currentHistoryId}
            onLoad={onLoadHistory}
            onDelete={onDeleteHistory}
            onClear={onClearHistory}
            onSaveSession={onSaveSession}
          />
        )}
      </div>
    </div>
  );
};
