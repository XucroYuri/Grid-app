
import React, { useState } from 'react';
import { Language, ShotGenerationMeta } from '../../types';
import { usePreviewInteraction } from '../../hooks/ui/usePreviewInteraction';

interface PreviewMonitorProps {
  lang: Language;
  currentStoryboardUrl: string | null;
  currentVideoUrl?: string | null; // Video Support
  savedMeta?: ShotGenerationMeta;
  isGenerating: boolean;
  isGeneratingVideo?: boolean;
  videoProgress?: number;
  onDownload: () => void;
  error?: string | null;
  onRetry?: () => void;
  filename?: string; 
}

export const PreviewMonitor: React.FC<PreviewMonitorProps> = ({ 
  lang, currentStoryboardUrl, currentVideoUrl, savedMeta, 
  isGenerating, isGeneratingVideo, videoProgress,
  onDownload, error, onRetry, filename
}) => {
  const { 
    t, effectiveRatio, globalRatio, 
    getAspectRatioClass, handlePreview,
    handleExportSequence, isExportingSequence
  } = usePreviewInteraction(currentStoryboardUrl, savedMeta, onDownload, filename);

  const [viewMode, setViewMode] = useState<'VIDEO' | 'IMAGE'>('VIDEO');
  const [videoLoadError, setVideoLoadError] = useState(false);

  const hasVideo = !!currentVideoUrl;
  const hasImage = !!currentStoryboardUrl;
  
  // Auto-switch logic when new assets arrive
  React.useEffect(() => {
      if (currentVideoUrl) {
          setVideoLoadError(false);
          setViewMode('VIDEO');
      } else if (currentStoryboardUrl && !currentVideoUrl) {
          setViewMode('IMAGE');
      }
  }, [currentVideoUrl, currentStoryboardUrl]);

  const showVideo = hasVideo && viewMode === 'VIDEO' && !isGenerating && !isGeneratingVideo;

  return (
    <div className="flex-1 flex flex-col gap-4 min-w-0 transition-all duration-500 ease-in-out">
       <div className="flex items-center justify-between px-1 shrink-0">
          <h3 className="text-sm font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-[0.2em]">{t('visualOutput')}</h3>
          <div className="flex items-center gap-3">
             <div className="px-2 py-0.5 rounded bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[10px] font-mono font-bold text-[var(--md-sys-color-outline)]">
                {effectiveRatio} {currentStoryboardUrl && savedMeta && effectiveRatio !== globalRatio && `(${t('locked')})`}
             </div>
             
             {/* Media Type Toggles */}
             {hasVideo && hasImage && !isGenerating && !isGeneratingVideo && (
                 <div className="flex bg-[var(--md-sys-color-surface-container)] rounded-lg p-0.5 border border-[var(--md-sys-color-outline-variant)]">
                     <button 
                        onClick={() => setViewMode('IMAGE')}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all ${viewMode === 'IMAGE' ? 'bg-white text-black shadow-sm' : 'text-[var(--md-sys-color-outline)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                     >
                        IMG
                     </button>
                     <button 
                        onClick={() => setViewMode('VIDEO')}
                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all ${viewMode === 'VIDEO' ? 'bg-indigo-500 text-white shadow-sm' : 'text-[var(--md-sys-color-outline)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                     >
                        {videoLoadError && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                        SORA
                     </button>
                 </div>
             )}

             {(isGenerating || isGeneratingVideo) && (
                <div className="flex items-center gap-2">
                   <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"/>
                   <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold hidden sm:inline">{t('renderActive')}</span>
                </div>
             )}
          </div>
       </div>
       
       <div className="flex items-center justify-center bg-[var(--md-sys-color-surface-container-lowest)] rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] p-3 md:p-4 shadow-xl relative overflow-hidden min-h-[250px] md:min-h-[300px]">
         <div className={`relative transition-all duration-500 ease-in-out bg-[var(--md-sys-color-surface-container)] rounded-xl overflow-hidden ring-1 ring-[var(--md-sys-color-outline-variant)] shadow-2xl ${getAspectRatioClass(effectiveRatio)}`}>
            
            {!currentStoryboardUrl && !currentVideoUrl && !isGenerating && !isGeneratingVideo && !error && (
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(var(--md-sys-color-primary) 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
            )}
            
            {/* Loading State - Image */}
            {isGenerating && (
                <div className="absolute inset-0 bg-[var(--md-sys-color-background)]/90 z-20 flex flex-col items-center justify-center gap-6 backdrop-blur-sm animate-in fade-in">
                    <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                    <span className="text-sm font-mono text-indigo-400 animate-pulse uppercase tracking-widest">{t('processingTensor')}</span>
                </div>
            )}

            {/* Loading State - Video */}
            {isGeneratingVideo && (
                <div className="absolute inset-0 bg-black/90 z-20 flex flex-col items-center justify-center gap-6 backdrop-blur-sm animate-in fade-in p-8">
                    <div className="w-full max-w-[200px] space-y-2">
                        <div className="flex justify-between text-[10px] font-bold text-white uppercase tracking-widest">
                            <span>Generating Video (Sora)</span>
                            <span>{videoProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${videoProgress}%` }} />
                        </div>
                    </div>
                    <span className="text-xs font-mono text-indigo-300 animate-pulse">Running Sora Logic...</span>
                </div>
            )}

            {/* Error State */}
            {error && !isGenerating && !isGeneratingVideo && (
                <div className="absolute inset-0 bg-red-950/80 z-20 flex flex-col items-center justify-center gap-6 backdrop-blur-md animate-in fade-in p-8 text-center">
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20">
                       <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <div>
                        <h4 className="text-white font-black uppercase tracking-widest mb-2">Generation Failed</h4>
                        <p className="text-xs text-red-200/70 font-mono max-w-sm mx-auto mb-4">{error}</p>
                        {onRetry && (
                            <button 
                                onClick={onRetry}
                                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition-all shadow-lg active:scale-95"
                            >
                                Retry Render
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Main Content (Video or Image) */}
            {showVideo ? (
                <div className="relative w-full h-full group bg-black rounded-xl overflow-hidden">
                    {videoLoadError ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 z-10 p-6 text-center">
                            <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-3">
                                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4">Playback Failed</span>
                            <button 
                                onClick={() => setVideoLoadError(false)}
                                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all"
                            >
                                Retry
                            </button>
                        </div>
                    ) : (
                        <>
                            <video 
                                src={currentVideoUrl!} 
                                controls 
                                autoPlay 
                                loop 
                                muted 
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-contain shadow-2xl"
                                onError={() => {
                                    console.error("Video playback error");
                                    setVideoLoadError(true);
                                }}
                            />
                            <div className="absolute top-4 left-4 z-30 pointer-events-none">
                                <span className="bg-indigo-600/80 text-white text-[9px] font-black px-2 py-1 rounded backdrop-blur-md uppercase tracking-wider shadow-lg">{t('veoPreview')}</span>
                            </div>
                        </>
                    )}
                </div>
            ) : (
                currentStoryboardUrl && !error && (
                <div className="relative w-full h-full group cursor-zoom-in" onClick={handlePreview}>
                    <img src={currentStoryboardUrl} className="w-full h-full object-cover" alt="Generated Storyboard" />
                    <div className="absolute inset-x-0 bottom-0 p-4 md:p-8 bg-gradient-to-t from-slate-950/90 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-wrap justify-center gap-2 md:gap-3" onClick={(e) => e.stopPropagation()}>
                        <button 
                        onClick={handlePreview}
                        className="flex items-center gap-2 px-3 py-2 md:px-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-xl text-white text-[10px] md:text-xs font-black uppercase tracking-widest transition-all hover:scale-105 shadow-xl"
                        >
                        <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                        {t('preview')}
                        </button>
                        <button 
                        onClick={onDownload}
                        className="flex items-center gap-2 px-3 py-2 md:px-4 bg-indigo-600 hover:bg-indigo-500 backdrop-blur-md border border-white/10 rounded-xl text-white text-[10px] md:text-xs font-black uppercase tracking-widest transition-all hover:scale-105 shadow-xl"
                        >
                        <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        {t('download')}
                        </button>
                        <button 
                        onClick={handleExportSequence}
                        disabled={isExportingSequence}
                        className="flex items-center gap-2 px-3 py-2 md:px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 backdrop-blur-md border border-white/10 rounded-xl text-white text-[10px] md:text-xs font-black uppercase tracking-widest transition-all hover:scale-105 shadow-xl"
                        title="Export as image sequence (ZIP)"
                        >
                        {isExportingSequence ? (
                            <div className="w-3.5 h-3.5 md:w-4 md:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                        )}
                        {t('sequence')}
                        </button>
                    </div>
                </div>
                )
            )}

            {!currentStoryboardUrl && !currentVideoUrl && !isGenerating && !isGeneratingVideo && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 opacity-30">
                <div className="w-20 h-20 border-2 border-dashed border-[var(--md-sys-color-outline)] rounded-3xl flex items-center justify-center">
                    <span className="font-mono text-4xl font-light text-[var(--md-sys-color-outline)]">+</span>
                </div>
                <span className="text-sm font-black uppercase tracking-[0.25em] text-[var(--md-sys-color-outline)]">{t('awaitingSignal')}</span>
            </div>
            )}
         </div>
       </div>
    </div>
  );
};
