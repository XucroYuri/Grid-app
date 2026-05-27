
import React from 'react';
import { useShotNotesInteraction } from '../../hooks/ui/useShotNotesInteraction';

interface ShotNotesProps {
  shotId: string;
  readOnly?: boolean;
}

export const ShotNotes: React.FC<ShotNotesProps> = ({ shotId, readOnly = false }) => {
  const {
    isNotesOpen, setIsNotesOpen,
    noteText, setNoteText,
    textareaRef,
    handleNoteBlur,
    isListening, isSupported, toggleListening,
    t
  } = useShotNotesInteraction(shotId);

  return (
    <div className="border border-[var(--md-sys-color-outline-variant)] rounded-xl bg-[var(--md-sys-color-surface-container)] overflow-hidden">
         <button 
             onClick={() => setIsNotesOpen(!isNotesOpen)} 
             className="w-full px-3 py-2 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors"
         >
             <div className="flex items-center gap-2">
                 <span>{t('notesLabel')}</span>
                 {noteText && <div className="w-1.5 h-1.5 rounded-full bg-[var(--md-sys-color-primary)]" />}
             </div>
             <svg className={`w-3 h-3 transition-transform ${isNotesOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
         </button>
         
         {isNotesOpen && (
             <div className="p-3 border-t border-[var(--md-sys-color-outline-variant)] animate-in slide-in-from-top-2 relative">
                 {isSupported && !readOnly && (
                    <button
                        onClick={toggleListening}
                        className={`absolute top-2 right-2 p-1.5 rounded-lg z-10 transition-all ${
                            isListening 
                            ? 'bg-red-500/20 text-red-400 animate-pulse border border-red-500/50' 
                            : 'bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-dim)] border border-transparent'
                        }`}
                        title={isListening ? "Stop Dictation" : "Start Dictation"}
                    >
                        {isListening ? (
                             <span className="block w-3 h-3 bg-red-500 rounded-sm" />
                        ) : (
                             <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                        )}
                    </button>
                 )}
                 <textarea 
                     ref={textareaRef}
                     value={noteText}
                     onChange={(e) => setNoteText(e.target.value)}
                     onBlur={handleNoteBlur}
                     placeholder={t('notesPlaceholder')}
                     disabled={readOnly}
                     rows={3}
                     className={`w-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-lg p-2 text-xs text-[var(--md-sys-color-on-surface)] leading-relaxed outline-none focus:border-blue-500/30 focus:ring-1 focus:ring-blue-500/30 resize-y custom-scrollbar placeholder-[var(--md-sys-color-outline)] ${readOnly ? 'cursor-not-allowed opacity-70' : ''}`}
                 />
             </div>
         )}
      </div>
  );
};
