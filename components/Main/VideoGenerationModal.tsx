
import React, { useState, useEffect } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';

interface VideoGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (prompt: string, useImage: boolean) => void;
  initialPrompt: string;
  sourceImageUrl: string | null;
  isGenerating: boolean;
}

export const VideoGenerationModal: React.FC<VideoGenerationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialPrompt,
  sourceImageUrl,
  isGenerating
}) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [useImage, setUseImage] = useState(!!sourceImageUrl);

  // Sync state when opening
  useEffect(() => {
    if (isOpen) {
      setPrompt(initialPrompt);
      setUseImage(!!sourceImageUrl);
    }
  }, [isOpen, initialPrompt, sourceImageUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--md-sys-color-outline-variant)] flex items-center justify-between bg-[var(--md-sys-color-surface-container)]">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
             </div>
             <div>
                <h3 className="text-sm font-black text-[var(--md-sys-color-on-surface)] uppercase tracking-wider">{t('veoModalTitle')}</h3>
                <p className="text-[10px] text-[var(--md-sys-color-outline)] font-bold uppercase tracking-wider">{t('veoModalSubtitle')}</p>
             </div>
          </div>
          <button onClick={onClose} disabled={isGenerating} className="p-2 text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
           
           {/* Source Image Section */}
           {sourceImageUrl && (
               <div className="space-y-3">
                   <div className="flex items-center justify-between">
                       <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest flex items-center gap-2">
                           <div className={`w-2 h-2 rounded-full ${useImage ? 'bg-emerald-500' : 'bg-slate-500'} transition-colors`} />
                           {t('sourceRef')}
                       </span>
                       <button 
                         onClick={() => setUseImage(!useImage)}
                         className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${useImage ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-outline)] border-[var(--md-sys-color-outline-variant)]'}`}
                       >
                           {useImage ? t('activeI2V') : t('ignoredT2V')}
                       </button>
                   </div>
                   
                   <div className={`relative aspect-video w-full rounded-xl overflow-hidden border transition-all ${useImage ? 'opacity-100 border-indigo-500/30 shadow-lg' : 'opacity-40 grayscale border-[var(--md-sys-color-outline-variant)]'}`}>
                       <img src={sourceImageUrl} className="w-full h-full object-cover" alt="Source" />
                       {!useImage && (
                           <div className="absolute inset-0 flex items-center justify-center">
                               <span className="bg-black/60 text-white px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest backdrop-blur">{t('disabled')}</span>
                           </div>
                       )}
                   </div>
               </div>
           )}

           {/* Prompt Editor */}
           <div className="space-y-3">
               <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest block px-1">{t('motionPrompt')}</span>
               <textarea 
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 className="w-full h-32 bg-[var(--md-sys-color-surface-container-high)] border border-[var(--md-sys-color-outline-variant)] rounded-xl p-4 text-sm text-[var(--md-sys-color-on-surface)] focus:border-indigo-500/50 outline-none resize-none leading-relaxed transition-all placeholder:text-[var(--md-sys-color-outline)]"
                 placeholder="Describe the motion and action..."
               />
               <p className="text-[10px] text-[var(--md-sys-color-outline)] px-1 leading-relaxed">
                   {t('motionPromptHint')}
               </p>
           </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 pt-4 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] flex gap-3">
            <button 
                onClick={onClose}
                disabled={isGenerating}
                className="flex-1 py-3.5 rounded-xl bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] font-bold text-xs uppercase tracking-widest hover:bg-[var(--md-sys-color-surface-container-highest)] transition-all"
            >
                {t('cancel')}
            </button>
            <button 
                onClick={() => onConfirm(prompt, useImage)}
                disabled={isGenerating || !prompt.trim()}
                className="flex-[2] py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /></svg>
                )}
                {t('startGen')}
            </button>
        </div>
      </div>
    </div>
  );
};
