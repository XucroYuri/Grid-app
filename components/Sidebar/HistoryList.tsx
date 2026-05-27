
import React from 'react';
import { HistoryItem, Language } from '../../types';
import { useHistoryListInteraction } from '../../hooks/ui/useHistoryListInteraction';

interface HistoryListProps {
  lang: Language;
  history: HistoryItem[];
  currentHistoryId: string | null;
  onLoad: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  onSaveSession: (title: string, desc: string) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ 
  history, currentHistoryId, onLoad, onDelete, onClear, onSaveSession
}) => {
  const { t, formatDate, handleThumbnailClick } = useHistoryListInteraction();
  const [isEditing, setIsEditing] = React.useState(false);
  const [editTitle, setEditTitle] = React.useState('');
  const [editDesc, setEditDesc] = React.useState('');

  const currentItem = history.find(h => h.id === currentHistoryId);

  const handleStartEdit = () => {
    if (currentItem) {
        setEditTitle(currentItem.title);
        setEditDesc(currentItem.summary);
        setIsEditing(true);
    }
  };

  const handleSave = () => {
      if (!editTitle.trim()) return;
      onSaveSession(editTitle, editDesc);
      setIsEditing(false);
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-left-4">
      <div className="flex items-center justify-between mb-4 shrink-0 px-2">
        <h3 className="text-sm font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-[0.2em]">{t('historyTitle')}</h3>
        {history.length > 0 && (
          <button 
            onClick={onClear}
            title={t('clearHistory')}
            className="text-[var(--md-sys-color-on-surface-variant)] hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-[var(--md-sys-color-surface-container-high)] active:scale-95"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        )}
      </div>

      {currentHistoryId && !isEditing && (
          <div className="mx-2 mb-4">
              <button 
                onClick={handleStartEdit}
                className="w-full py-3 bg-emerald-600/10 border border-emerald-500/30 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 group shadow-lg shadow-emerald-900/10"
              >
                  <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                  <span className="text-[10px] font-black uppercase tracking-widest">Edit Session Info</span>
              </button>
          </div>
      )}

      {isEditing && (
          <div className="mx-2 mb-4 p-4 bg-[var(--md-sys-color-surface-container)] border border-emerald-500/30 rounded-xl space-y-3 animate-in fade-in zoom-in-95 shadow-xl">
              <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Update Metadata</span>
                  </div>
                  <button onClick={() => setIsEditing(false)} className="text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] transition-colors"><svg className="w-4 h-4" fill="none" viewBox="0 0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>
              <div className="space-y-2">
                  <input 
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      className="w-full bg-[var(--md-sys-color-surface-container-high)] border border-[var(--md-sys-color-outline-variant)] rounded-lg px-3 py-2 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-emerald-500/50 transition-all font-bold placeholder:font-medium placeholder:[var(--md-sys-color-outline)]"
                      placeholder="Session Title (Required)"
                      autoFocus
                  />
                  <textarea 
                      value={editDesc}
                      onChange={e => setEditDesc(e.target.value)}
                      className="w-full bg-[var(--md-sys-color-surface-container-high)] border border-[var(--md-sys-color-outline-variant)] rounded-lg px-3 py-2 text-xs text-[var(--md-sys-color-on-surface-variant)] outline-none focus:border-emerald-500/50 h-20 resize-none custom-scrollbar placeholder:[var(--md-sys-color-outline)]"
                      placeholder="Session Description / Notes..."
                  />
              </div>
              <div className="flex gap-2">
                  <button 
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-2 bg-[var(--md-sys-color-surface-container-high)] hover:bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface-variant)] rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                      Cancel
                  </button>
                  <button 
                      onClick={handleSave}
                      disabled={!editTitle.trim()}
                      className="flex-[2] py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 border border-emerald-400/20"
                  >
                      Save Changes
                  </button>
              </div>
          </div>
      )}

      {/* Persistence Information Banner */}
      <div className="mx-2 mb-4 p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl space-y-3 shadow-inner">
         <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            <span className="text-[10px] font-black text-indigo-500 dark:text-indigo-300 uppercase tracking-widest">{t('storageStatusTitle')}</span>
         </div>
         <p className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
            {t('storageStatusDesc')}
         </p>
      </div>

      {/* Privacy & Security Banner */}
      <div className="mx-2 mb-6 p-4 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl space-y-3">
         <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-300 uppercase tracking-widest">{t('privacyTitle')}</span>
         </div>
         <p className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
            {t('privacyDesc')}
         </p>
         <div className="flex items-center gap-2">
             <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
             <span className="text-[9px] font-mono font-bold text-emerald-600/70 dark:text-emerald-500/70">{t('securityShield')}</span>
         </div>
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-[var(--md-sys-color-on-surface-variant)] text-center px-4 space-y-4">
          <div className="w-20 h-20 bg-[var(--md-sys-color-surface-container)] rounded-full flex items-center justify-center border border-[var(--md-sys-color-outline-variant)] opacity-40">
             <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
          </div>
          <p className="text-xs font-black uppercase tracking-[0.3em] opacity-30 leading-relaxed">{t('noHistory')}</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2 pb-6">
          <div className="px-2 mb-2 flex items-center justify-between">
             <span className="text-[9px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest">{t('sessionCount')} : {history.length}</span>
             <span className="text-[9px] font-bold text-indigo-500/60 font-mono">DB_PROVIDER: IndexedDB</span>
          </div>
          {history.map(item => {
            const isActive = currentHistoryId === item.id;
            
            return (
              <div 
                key={item.id}
                className={`group relative p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] ${isActive ? 'bg-[var(--md-sys-color-primary-container)]/10 border-[var(--md-sys-color-primary)]/50 shadow-lg ring-1 ring-[var(--md-sys-color-primary)]/20' : 'bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
                onClick={() => onLoad(item)}
              >
                <div className="flex flex-col gap-2.5 pr-10">
                  <div className="flex items-center gap-2">
                     <span className="text-[9px] font-black text-indigo-500/80 uppercase tracking-tighter bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">{t('localOnlyTag')}</span>
                     <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-tighter">{formatDate(item.timestamp)}</span>
                  </div>
                  <h4 className={`text-sm font-bold truncate ${isActive ? 'text-[var(--md-sys-color-primary)]' : 'text-[var(--md-sys-color-on-surface)]'}`}>
                    {item.title || 'Untitled Session'}
                  </h4>
                  <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)] line-clamp-2 italic leading-relaxed opacity-80">
                    "{item.summary}"
                  </p>
                </div>

                <div className="absolute top-5 right-4 flex flex-col items-end gap-3 translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    className="p-2 text-[var(--md-sys-color-on-surface-variant)] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                    title={t('deleteAction')}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="flex -space-x-2 overflow-hidden">
                          {item.thumbnailUrl ? (
                            <div 
                              className="inline-block h-8 w-8 rounded-lg ring-2 ring-[var(--md-sys-color-surface)] overflow-hidden bg-[var(--md-sys-color-surface-container)] hover:scale-125 transition-transform origin-center cursor-zoom-in relative z-10 border border-[var(--glass-border)] shadow-lg"
                              onClick={(e) => handleThumbnailClick(e, item)}
                            >
                               <img src={item.thumbnailUrl} className="h-full w-full object-cover opacity-70 group-hover:opacity-100" alt="" />
                            </div>
                          ) : (
                             <div className="h-8 w-8 rounded-lg bg-[var(--md-sys-color-surface-container)] border border-dashed border-[var(--md-sys-color-outline-variant)] flex items-center justify-center text-[10px] text-[var(--md-sys-color-outline)] font-black font-mono">
                                NO_P
                             </div>
                          )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-[var(--md-sys-color-outline)] uppercase tracking-widest leading-none mb-1">
                          {item.shotCount} Shots
                        </span>
                        <span className="text-[8px] text-[var(--md-sys-color-on-surface-variant)] font-bold tracking-tighter uppercase">{item.style.split(',')[0]}</span>
                      </div>
                   </div>
                   
                   <div className="text-[10px] font-black text-indigo-400/40 uppercase group-hover:text-indigo-400 transition-colors">Load_Task →</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
