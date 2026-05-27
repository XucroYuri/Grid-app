
import React, { useState } from 'react';
import { useLightbox } from '../Lightbox';
import { AssetVariant, AssetDetail as AssetDetailType, AssetTypeConfig, SceneMetadata, Shot } from '../../types';

interface AssetDetailProps {
  selectedAssetName: string | null;
  selectedAsset: AssetDetailType | null;
  selectedTypeConfig: AssetTypeConfig;
  variants: AssetVariant[];
  viewIndex: number;
  setViewIndex: (i: number) => void;
  currentVariant: AssetVariant | undefined;
  currentImgUrl: string | null;
  handleUpload: (file: File) => void;
  handleDeleteAsset: () => void;
  handleDeleteVariant: () => void;
  setActiveAssetVariant: (name: string, id: string) => void;
  updateAssetTags: (name: string, tags: string[]) => void;
  updateAssetDescription: (name: string, desc: string) => void; 
  updateAssetMetadata: (name: string, meta: SceneMetadata) => void;
  cycleView: (dir: number) => void;
  t: (key: any) => string;
  pickerTarget?: { shotId: string, cellIndex?: number } | null;
  onSelectForTarget?: (name: string) => void;
  targetShot?: Shot | null;
  handleToggleCellLink?: (index: number) => void;
  onMobileBack?: () => void;
}

export const AssetDetail: React.FC<AssetDetailProps> = ({
  selectedAssetName, selectedAsset, selectedTypeConfig,
  variants, viewIndex, setViewIndex,
  currentVariant, currentImgUrl,
  handleUpload, handleDeleteAsset, handleDeleteVariant, 
  setActiveAssetVariant, 
  updateAssetTags, updateAssetDescription, updateAssetMetadata,
  cycleView,
  t,
  pickerTarget, onSelectForTarget,
  targetShot, handleToggleCellLink,
  onMobileBack
}) => {
  const { openLightbox } = useLightbox();
  const [isDragging, setIsDragging] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [dragOverCell, setDragOverCell] = useState<number | null>(null);

  if (!selectedAsset || !selectedAssetName) {
     return (
        <div className="flex-1 flex flex-col items-center justify-center text-[var(--md-sys-color-on-surface-variant)] bg-[var(--md-sys-color-surface)] gap-8">
           <div className="w-32 h-32 bg-[var(--md-sys-color-surface-container)] rounded-[2.5rem] flex items-center justify-center border-2 border-dashed border-[var(--md-sys-color-outline-variant)] animate-pulse">
               <svg className="w-12 h-12 opacity-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 6h16M4 12h16M4 18h16" /></svg>
           </div>
           <p className="text-xs font-black uppercase tracking-[0.4em] opacity-40">{t('selectAssetPrompt') || 'SELECT_AN_ASSET'}</p>
        </div>
     );
  }

  const handleAddTag = () => {
    if (!newTag.trim() || !selectedAssetName) return;
    const currentTags = selectedAsset.tags || [];
    if (!currentTags.includes(newTag.trim())) {
      updateAssetTags(selectedAssetName, [...currentTags, newTag.trim()]);
    }
    setNewTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedAssetName) return;
    const currentTags = selectedAsset.tags || [];
    updateAssetTags(selectedAssetName, currentTags.filter(t => t !== tagToRemove));
  };

  const handlePreviewDragStart = (e: React.DragEvent) => {
      if (selectedAssetName) {
          e.dataTransfer.setData('gcdir/asset-name', selectedAssetName);
          e.dataTransfer.effectAllowed = 'copy';
      }
  };

  const handleCellDrop = (e: React.DragEvent, index: number) => {
      e.preventDefault();
      setDragOverCell(null);
      const name = e.dataTransfer.getData('gcdir/asset-name');
      if (name && handleToggleCellLink) {
          handleToggleCellLink(index);
      }
  };

  return (
     <div 
        className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--md-sys-color-surface)] relative" 
        onPaste={(e) => {
            const item = e.clipboardData?.items[0];
            if (item?.type.startsWith('image/') || item?.type.startsWith('video/')) {
                const file = item.getAsFile();
                if (file) handleUpload(file);
            }
        }}
     >
        {/* Header Bar */}
        <div className="min-h-16 border-b border-[var(--md-sys-color-outline-variant)] flex flex-wrap items-center justify-between px-6 py-3 shrink-0 bg-[var(--md-sys-color-surface-container)]/80 backdrop-blur-2xl z-20 gap-4">
           <div className="flex items-center gap-5 min-w-0">
              {onMobileBack && (
                  <button 
                    onClick={onMobileBack}
                    className="md:hidden p-2 rounded-full hover:bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)]"
                  >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                  </button>
              )}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${selectedTypeConfig.bg} bg-opacity-20 text-${selectedTypeConfig.color}-600 dark:text-${selectedTypeConfig.color}-400 border border-${selectedTypeConfig.color}-500/20 shadow-lg shadow-${selectedTypeConfig.color}-500/5`}>
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} d={selectedTypeConfig.icon} />
              </div>
              <div className="flex flex-col min-w-0">
                 <h2 className="text-lg font-black text-[var(--md-sys-color-on-surface)] uppercase tracking-wider truncate">{selectedAssetName}</h2>
                 <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-black uppercase tracking-[0.2em] font-mono text-${selectedTypeConfig.color}-600 dark:text-${selectedTypeConfig.color}-400`}>{selectedTypeConfig.label}</span>
                    {selectedAsset.activeVariantId && <span className="w-1 h-1 rounded-full bg-[var(--md-sys-color-outline)]" />}
                    {selectedAsset.activeVariantId && <span className="text-[9px] font-mono text-[var(--md-sys-color-on-surface-variant)] uppercase">Ver: {selectedAsset.activeVariantId.slice(0, 6)}</span>}
                 </div>
              </div>
           </div>
           
           {/* DELETE BUTTON REMOVED FROM HEADER TO AVOID OVERLAP WITH CLOSE BUTTON */}
        </div>

        <div className="flex-1 flex flex-col xl:flex-row min-h-0 overflow-hidden relative">
           <div 
             className={`flex-1 relative flex flex-col transition-all duration-500 bg-[radial-gradient(var(--md-sys-color-outline-variant)_1px,transparent_1px)] [background-size:64px_64px] ${isDragging ? 'bg-indigo-500/10' : ''}`}
             onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
             onDragLeave={() => setIsDragging(false)}
             onDrop={(e) => {
                e.preventDefault(); setIsDragging(false);
                const file = e.dataTransfer.files[0];
                if (file) handleUpload(file);
             }}
           >
              {isDragging && (
                  <div className="absolute inset-0 z-50 flex items-center justify-center bg-indigo-900/60 backdrop-blur-sm animate-in fade-in duration-300 pointer-events-none border-4 border-indigo-500 m-4 rounded-[2.5rem]">
                      <div className="flex flex-col items-center gap-4 text-white">
                          <div className="p-6 bg-indigo-500 rounded-full shadow-2xl animate-bounce">
                              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4 4m0 0l-4-4m4 4V4" /></svg>
                          </div>
                          <span className="text-xl font-black uppercase tracking-[0.2em] shadow-black drop-shadow-lg">Drop to Upload Variant</span>
                      </div>
                  </div>
              )}

              <div className="flex-1 relative group p-6 md:p-12 flex items-center justify-center min-h-0 overflow-hidden">
                 {currentImgUrl ? (
                    <div className="relative max-w-full max-h-full flex items-center justify-center animate-in zoom-in-95 duration-700 w-full h-full">
                        {selectedAsset.type === 'video' ? (
                            <video 
                                src={currentImgUrl} 
                                controls 
                                className="max-w-full max-h-full object-contain shadow-2xl rounded-[2rem] border border-[var(--md-sys-color-outline-variant)]"
                            />
                        ) : (
                            <img 
                                src={currentImgUrl} 
                                className="max-w-full max-h-full object-contain shadow-[0_40px_100px_rgba(0,0,0,0.5)] rounded-[2rem] cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-1000 ease-out border border-[var(--md-sys-color-outline-variant)]" 
                                alt={selectedAssetName}
                                draggable={true}
                                onDragStart={handlePreviewDragStart}
                                onClick={() => openLightbox(currentImgUrl!, selectedAssetName)}
                            />
                        )}
                        
                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleDeleteVariant(); }}
                                className="p-3 bg-red-600/90 text-white rounded-xl backdrop-blur-md shadow-lg hover:bg-red-500 active:scale-95 transition-all border border-white/10"
                                title="Delete this variant"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    </div>
                 ) : (
                    <label className="flex flex-col items-center justify-center opacity-40 gap-8 w-full h-full cursor-pointer hover:opacity-70 transition-opacity group/upload border-2 border-dashed border-transparent hover:border-indigo-500/30 rounded-[3rem] m-8 bg-transparent hover:bg-[var(--md-sys-color-surface-container)]/20">
                       <input type="file" className="hidden" accept={selectedAsset.type === 'video' ? "video/*" : "image/*"} onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                       <div className={`text-8xl transition-all duration-1000 leading-none ${isDragging ? 'scale-110 text-indigo-500 blur-none' : 'grayscale blur-[1px] group-hover/upload:grayscale-0 group-hover/upload:text-indigo-400'}`}>
                          <svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d={selectedTypeConfig.icon} /></svg>
                       </div>
                       <div className="text-center space-y-3">
                           <span className="text-[11px] font-black uppercase tracking-[0.6em] block text-[var(--md-sys-color-on-surface-variant)] group-hover/upload:text-[var(--md-sys-color-on-surface)] transition-colors">
                              {t('initializeVisualLayer')}
                           </span>
                           <p className="text-[10px] text-[var(--md-sys-color-outline)] font-bold uppercase tracking-[0.2em] group-hover/upload:text-indigo-400 transition-colors">CLICK TO UPLOAD / DRAG FILE</p>
                       </div>
                    </label>
                 )}

                 {variants.length > 1 && (
                    <div className="absolute inset-x-0 bottom-6 flex justify-center z-30 pointer-events-none">
                       <div className="flex items-center gap-3 bg-[var(--md-sys-color-surface)]/80 backdrop-blur-xl px-4 py-2.5 rounded-2xl pointer-events-auto border border-[var(--md-sys-color-outline-variant)] shadow-2xl">
                           <button onClick={() => cycleView(-1)} className="p-2 text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] rounded-xl hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg></button>
                           <div className="flex items-center gap-2 px-2">
                               {variants.map((v, i) => (
                                   <button 
                                     key={v.id} 
                                     onClick={() => setViewIndex(i)}
                                     className={`h-2 rounded-full transition-all duration-300 ${i === viewIndex ? 'w-8 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'w-2 bg-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-on-surface-variant)]'}`} 
                                   />
                               ))}
                           </div>
                           <button onClick={() => cycleView(1)} className="p-2 text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] rounded-xl hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M9 5l7 7-7 7" /></svg></button>
                       </div>
                    </div>
                 )}
              </div>

              <div className="h-20 shrink-0 bg-[var(--md-sys-color-surface-container)]/80 border-t border-[var(--md-sys-color-outline-variant)] px-8 flex items-center justify-between z-30 backdrop-blur-3xl">
                  <div className="flex items-center gap-4">
                     <label className="cursor-pointer px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white transition-all active:scale-95 shadow-lg">
                        <input type="file" className="hidden" accept={selectedAsset.type === 'video' ? "video/*" : "image/*"} onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                        {t('uploadNew')}
                     </label>
                     {variants.length > 0 && (
                         <button 
                            onClick={handleDeleteVariant}
                            className="px-6 py-3 rounded-2xl bg-[var(--md-sys-color-surface-container-high)] border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-lg"
                         >
                            DELETE_VARIANT
                         </button>
                     )}
                  </div>
                  <button 
                    onClick={() => selectedAssetName && currentVariant && setActiveAssetVariant(selectedAssetName, currentVariant.id)} 
                    disabled={!currentVariant || selectedAsset.activeVariantId === currentVariant.id} 
                    className={`px-10 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] shadow-xl transition-all active:scale-95 border-2 ${selectedAsset.activeVariantId === currentVariant?.id ? 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-outline)] border-transparent shadow-none' : `${selectedTypeConfig.btnClass} text-white border-${selectedTypeConfig.color}-400/40 shadow-${selectedTypeConfig.color}-600/40`}`}
                  >
                    {selectedAsset.activeVariantId === currentVariant?.id ? t('protoActive') : t('deployAsRef')}
                  </button>
              </div>
           </div>

           <div className="w-full xl:w-[480px] bg-[var(--md-sys-color-surface-container)] border-l border-[var(--md-sys-color-outline-variant)] transition-all duration-500 ease-in-out relative flex flex-col overflow-hidden shadow-2xl z-40">
              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10 pb-32">
                 
                 {targetShot && (
                     <section className="space-y-5 animate-in slide-in-from-top-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-lg animate-pulse" />
                            <h3 className="text-[11px] font-black text-indigo-500 uppercase tracking-[0.3em]">{t('deploymentMatrixLabel')}</h3>
                        </div>
                        <div className="p-6 bg-[var(--md-sys-color-surface-container-high)]/40 rounded-[2.5rem] border border-[var(--md-sys-color-outline-variant)]">
                            <p className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-widest text-center mb-4">{t('deploymentMatrixDesc')}</p>
                            <div className="grid grid-cols-3 gap-2 aspect-square max-w-[240px] mx-auto">
                                {Array.from({ length: 9 }).map((_, i) => {
                                    const isLinked = targetShot.cell_assets?.[i]?.includes(selectedAssetName || '');
                                    const isOver = dragOverCell === i;
                                    return (
                                        <button
                                            key={i}
                                            onClick={() => handleToggleCellLink?.(i)}
                                            onDragOver={(e) => { e.preventDefault(); setDragOverCell(i); }}
                                            onDragLeave={() => setDragOverCell(null)}
                                            onDrop={(e) => handleCellDrop(e, i)}
                                            className={`rounded-xl border-2 transition-all flex items-center justify-center relative overflow-hidden aspect-square ${
                                                isOver 
                                                ? 'border-indigo-500 bg-indigo-500/20 scale-105 shadow-xl z-10'
                                                : isLinked 
                                                    ? 'border-emerald-500/50 bg-emerald-500/10'
                                                    : 'border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] hover:border-[var(--md-sys-color-outline)]'
                                            }`}
                                        >
                                            <span className={`text-xs font-black ${isLinked ? 'text-emerald-500' : 'text-[var(--md-sys-color-outline)]'}`}>{i + 1}</span>
                                            {isLinked && <div className="absolute inset-0 bg-emerald-500/10" />}
                                            <div className="absolute top-1 right-1">
                                                {isLinked ? (
                                                    <svg className="w-2.5 h-2.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7"/></svg>
                                                ) : (
                                                    <svg className="w-2.5 h-2.5 text-[var(--md-sys-color-outline)] opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M12 4v16m8-8H4"/></svg>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                     </section>
                 )}

                 <section className="space-y-5">
                    <div className="flex items-center gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full ${selectedTypeConfig.bg} shadow-lg`} />
                        <h3 className="text-[11px] font-black text-[var(--md-sys-color-on-surface)] uppercase tracking-[0.3em]">{t('metadata')}</h3>
                    </div>
                    <div className="bg-[var(--md-sys-color-surface-container-high)]/40 rounded-[2rem] p-6 border border-[var(--md-sys-color-outline-variant)] space-y-6">
                        <div className="space-y-3">
                            <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest block px-1">{t('description')}</span>
                            <textarea
                                value={selectedAsset.description || ''}
                                onChange={(e) => updateAssetDescription(selectedAssetName, e.target.value)}
                                className="w-full text-xs text-[var(--md-sys-color-on-surface)] leading-relaxed bg-[var(--md-sys-color-surface)]/40 p-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] min-h-[100px] max-h-[160px] outline-none focus:border-[var(--md-sys-color-primary)] focus:bg-[var(--md-sys-color-surface)] transition-all resize-none custom-scrollbar shadow-inner placeholder:italic"
                                placeholder="Visual traits, style cues..."
                            />
                        </div>

                        {selectedAsset.type === 'scene' && selectedAssetName && (
                            <div className="space-y-4 pt-4 border-t border-[var(--md-sys-color-outline-variant)] animate-in slide-in-from-top-2">
                                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest block px-1">Scene Parameters</span>
                                <div className="space-y-3">
                                    <input 
                                        value={selectedAsset.sceneMetadata?.location || ''}
                                        onChange={(e) => updateAssetMetadata(selectedAssetName, { location: e.target.value })}
                                        placeholder="Location (e.g. Victorian Hallway)"
                                        className="w-full bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-emerald-500/50 transition-all placeholder:[var(--md-sys-color-outline)]"
                                    />
                                    <div className="flex gap-3">
                                        <input 
                                            value={selectedAsset.sceneMetadata?.timeOfDay || ''}
                                            onChange={(e) => updateAssetMetadata(selectedAssetName, { timeOfDay: e.target.value })}
                                            placeholder="Time (e.g. Night)"
                                            className="flex-1 bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-emerald-500/50 transition-all placeholder:[var(--md-sys-color-outline)]"
                                        />
                                        <input 
                                            value={selectedAsset.sceneMetadata?.mood || ''}
                                            onChange={(e) => updateAssetMetadata(selectedAssetName, { mood: e.target.value })}
                                            placeholder="Mood (e.g. Tense)"
                                            className="flex-1 bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-emerald-500/50 transition-all placeholder:[var(--md-sys-color-outline)]"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="space-y-4 pt-4 border-t border-[var(--md-sys-color-outline-variant)]">
                            <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest block px-1">{t('tags')}</span>
                            <div className="flex flex-wrap gap-2">
                                {selectedAsset.tags?.map(tag => (
                                    <span key={tag} className={`flex items-center gap-2 px-3 py-1.5 bg-${selectedTypeConfig.color}-500/10 text-${selectedTypeConfig.color}-600 dark:text-${selectedTypeConfig.color}-300 border border-${selectedTypeConfig.color}-500/20 rounded-xl text-[10px] font-bold uppercase tracking-tight group/tag transition-colors`}>
                                        {tag}
                                        <button onClick={() => handleRemoveTag(tag)} className="opacity-30 group-hover/tag:opacity-100 hover:text-red-400 transition-all">
                                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M6 18L18 6M6 6l12 12"/></svg>
                                        </button>
                                    </span>
                                ))}
                            </div>
                            <div className="flex gap-3">
                                <input 
                                  value={newTag}
                                  onChange={(e) => setNewTag(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                                  className="flex-1 bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-indigo-500/50 transition-all placeholder:[var(--md-sys-color-outline)]"
                                  placeholder={t('addTag')}
                                />
                                <button onClick={handleAddTag} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg transition-all active:scale-95">+</button>
                            </div>
                        </div>
                    </div>
                 </section>

                 {/* DELETE ASSET BUTTON MOVED HERE FOR SAFE UX */}
                 <div className="pt-4 border-t border-[var(--md-sys-color-outline-variant)] flex justify-end">
                    <button 
                        onClick={handleDeleteAsset}
                        className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 hover:bg-red-500/90 text-red-500 hover:text-white rounded-xl transition-all text-[10px] font-black uppercase tracking-widest border border-red-500/20 active:scale-95 shadow-sm"
                        title={t('deleteAction')}
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        {t('deleteAction')}
                    </button>
                 </div>
              </div>
           </div>
        </div>
     </div>
  );
};
