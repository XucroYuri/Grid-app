
import React, { useState } from 'react';
import { useLightbox } from '../../Lightbox';
import { AssetVariant, AssetDetail as AssetDetailType, AssetTypeConfig, AssetGenConfig, CustomStyle, SceneMetadata, Shot } from '../../../types';

interface AssetDetailProps {
  selectedAssetName: string | null;
  selectedAsset: AssetDetailType | null;
  selectedTypeConfig: AssetTypeConfig;
  variants: AssetVariant[];
  viewIndex: number;
  setViewIndex: (i: number) => void;
  currentVariant: AssetVariant | undefined;
  currentImgUrl: string | null;
  generatingAssets: Set<string>;
  customStyles: CustomStyle[];
  stylePresets: { label: string; value: string }[];
  genOptions: AssetGenConfig;
  setGenOptions: React.Dispatch<React.SetStateAction<AssetGenConfig>>;
  handleUpload: (file: File) => void;
  handleGenerate: () => void;
  handleDeleteAsset: () => void;
  handleDeleteVariant: () => void;
  handleAddGenReference: (file: File) => void;
  handlePickAssetAsReference: (name: string) => void;
  removeGenReference: (idx: number) => void;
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
  generatingAssets,
  customStyles,
  stylePresets,
  genOptions, setGenOptions,
  handleUpload, handleGenerate, handleDeleteAsset, handleDeleteVariant, 
  handleAddGenReference, handlePickAssetAsReference, removeGenReference,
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
  const [isRefsDragging, setIsRefsDragging] = useState(false);
  const [isGenPanelOpen, setIsGenPanelOpen] = useState(true);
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

  const isGenerating = generatingAssets.has(selectedAssetName);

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

  const handleRefsDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsRefsDragging(false);
      const assetName = e.dataTransfer.getData('gcdir/asset-name');
      if (assetName) {
          handlePickAssetAsReference(assetName);
      } else {
          const file = e.dataTransfer.files[0];
          if (file && file.type.startsWith('image/')) handleAddGenReference(file);
      }
  };

  const handleStyleRefUpload = (file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
          setGenOptions(prev => ({
              ...prev,
              styleReferenceImage: reader.result as string
          }));
      };
      reader.readAsDataURL(file);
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

  const ratios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
  const sizes = ["1K", "2K", "4K"];

  const refImages = genOptions.referenceImages || [];
  const hasMaxRefs = refImages.length >= 10;

  return (
     <div 
        className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--md-sys-color-surface)] relative" 
        onPaste={(e) => {
            const item = e.clipboardData?.items[0];
            if (item?.type.startsWith('image/') || item?.type.startsWith('video/')) {
                const file = item.getAsFile();
                if (file) {
                    if (isGenPanelOpen && file.type.startsWith('image/')) handleAddGenReference(file);
                    else handleUpload(file);
                }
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
           
           <div className="flex items-center gap-3">
               <button 
                  onClick={() => setIsGenPanelOpen(!isGenPanelOpen)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${isGenPanelOpen ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-[var(--md-sys-color-surface-container-high)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
               >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  <span>{isGenPanelOpen ? t('hideSynth') : t('showSynth')}</span>
               </button>
               <button 
                 onClick={handleDeleteAsset}
                 className="p-3 rounded-xl bg-red-950/30 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20 shadow-lg active:scale-95"
                 title={t('deleteAction')}
               >
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
               </button>
           </div>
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
                        
                        {isGenerating && (
                            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-2xl flex flex-col items-center justify-center gap-6 rounded-[2rem]">
                                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                                <span className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.5em] animate-pulse">RENDERING_CORE</span>
                            </div>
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
                        <input type="file" className="hidden" accept={selectedAsset.type === 'video' ? "video/*" : "image/*"} onChange={(e) => handleUpload(e.target.files?.[0]!)} />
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

           <div className={`bg-[var(--md-sys-color-surface-container)] border-l border-[var(--md-sys-color-outline-variant)] transition-all duration-500 ease-in-out relative flex flex-col overflow-hidden shadow-2xl z-40 ${isGenPanelOpen ? 'w-full xl:w-[480px]' : 'w-0 opacity-0 pointer-events-none'}`}>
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
                                placeholder="Enter visual description..."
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

                 <section className="space-y-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`w-2.5 h-2.5 rounded-full transition-colors ${hasMaxRefs ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]' : 'bg-indigo-500 shadow-lg'}`} />
                            <h3 className={`text-[11px] font-black uppercase tracking-[0.3em] ${hasMaxRefs ? 'text-red-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                                {t('characterDNA')} ({refImages.length}/10)
                            </h3>
                        </div>
                        <div className="flex gap-2">
                            {refImages.length > 0 && (
                                <button 
                                    onClick={() => setGenOptions(prev => ({ ...prev, referenceImages: [] }))}
                                    className="text-[9px] font-black text-red-500 hover:text-red-400 uppercase tracking-widest border border-red-500/20 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                                >
                                    {t('clearAll')}
                                </button>
                            )}
                            {!hasMaxRefs && (
                                <label className="cursor-pointer text-[9px] font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-white uppercase tracking-widest border border-indigo-500/30 px-4 py-1.5 rounded-xl hover:bg-indigo-600/10 dark:hover:bg-indigo-600 transition-all">
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleAddGenReference(e.target.files[0])} />
                                    + {t('addSlot') || 'ADD_SLOT'}
                                </label>
                            )}
                        </div>
                    </div>
                    
                    <div 
                        className={`grid grid-cols-5 gap-3 bg-[var(--md-sys-color-surface-container-high)]/40 p-5 rounded-[2rem] border transition-all min-h-[120px] ${isRefsDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-[var(--md-sys-color-outline-variant)]'}`}
                        onDragOver={(e) => (e.preventDefault(), setIsRefsDragging(true))}
                        onDragLeave={() => setIsRefsDragging(false)}
                        onDrop={handleRefsDrop}
                    >
                        {refImages.map((ref, i) => (
                           <div key={i} className="aspect-square relative group rounded-xl overflow-hidden border border-white/10 bg-[var(--md-sys-color-surface)] shadow-xl">
                               <img src={ref} className="w-full h-full object-cover" alt="" />
                               <button 
                                 onClick={() => removeGenReference(i)}
                                 className="absolute inset-0 flex items-center justify-center bg-red-600/60 opacity-0 group-hover:opacity-100 transition-all backdrop-blur-[2px]"
                               >
                                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}><path d="M6 18L18 6M6 6l12 12"/></svg>
                                </button>
                           </div>
                        ))}

                        {!hasMaxRefs && (
                            <div className="aspect-square rounded-xl border-2 border-dashed border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] flex items-center justify-center text-[var(--md-sys-color-outline)] font-black text-xs group/newslot hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all duration-300 cursor-pointer">
                               <div className="flex flex-col items-center gap-1">
                                   <svg className="w-6 h-6 group-hover/newslot:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 4v16m8-8H4"/></svg>
                                   <span className="text-[8px] tracking-tighter uppercase">{refImages.length + 1}</span>
                               </div>
                            </div>
                        )}
                    </div>
                    
                    <p className="text-[9px] text-[var(--md-sys-color-on-surface-variant)] font-bold uppercase tracking-widest text-center px-4">
                        {hasMaxRefs ? `* ${t('refCapReached') || 'REF_CAP_REACHED'}` : "* DRAG_ITEMS_HERE_OR_PASTE_DNA"}
                    </p>
                 </section>

                 <section className="space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg" />
                        <h3 className="text-[11px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-[0.3em]">{t('synthesisEngine')}</h3>
                    </div>

                    <div className="space-y-8 bg-[var(--md-sys-color-surface-container)] rounded-[2.5rem] p-6 border border-[var(--md-sys-color-outline-variant)] shadow-inner">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest">{t('artStyleDna')}</span>
                                <span className="text-[9px] font-mono text-[var(--md-sys-color-outline)]">PRESETS + CUSTOM</span>
                            </div>
                            
                            <div className="flex gap-3">
                                <div className="shrink-0">
                                    {genOptions.styleReferenceImage ? (
                                        <div className="w-24 h-24 rounded-2xl border border-emerald-500/50 relative group overflow-hidden shadow-2xl">
                                            <img src={genOptions.styleReferenceImage} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="Style Ref" />
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-all">
                                                <button 
                                                    onClick={() => setGenOptions(prev => ({ ...prev, styleReferenceImage: undefined }))}
                                                    className="p-2 rounded-full bg-red-500 hover:bg-red-400 text-white shadow-lg"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M6 18L18 6M6 6l12 12"/></svg>
                                                </button>
                                            </div>
                                            <div className="absolute bottom-0 inset-x-0 bg-emerald-900/90 text-[7px] font-black text-white text-center py-1 uppercase tracking-widest">STYLE_DNA</div>
                                        </div>
                                    ) : (
                                        <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] hover:bg-[var(--md-sys-color-surface-container-highest)] hover:border-indigo-500/40 flex flex-col items-center justify-center cursor-pointer group transition-all duration-300">
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleStyleRefUpload(e.target.files[0])} />
                                            <svg className="w-6 h-6 text-[var(--md-sys-color-outline)] group-hover:text-indigo-400 mb-2 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            <span className="text-[8px] font-black text-[var(--md-sys-color-outline)] uppercase tracking-tight text-center leading-tight px-2 group-hover:text-[var(--md-sys-color-on-surface)]">ADD STYLE REFERENCE</span>
                                        </label>
                                    )}
                                </div>

                                <div className="flex-1 grid grid-cols-2 gap-2 max-h-[180px] overflow-y-auto custom-scrollbar pr-1">
                                    {customStyles.map(s => (
                                        <button 
                                            key={s.id}
                                            onClick={() => setGenOptions(prev => ({ ...prev, style: s.value }))}
                                            className={`px-3 py-2.5 rounded-xl text-[9px] font-black border transition-all truncate text-left relative overflow-hidden ${genOptions.style === s.value ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl scale-[1.02]' : 'bg-[var(--md-sys-color-surface)] border-[var(--md-sys-color-outline-variant)] text-indigo-600 dark:text-indigo-300 hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
                                        >
                                            {genOptions.style === s.value && <div className="absolute top-0 right-0 w-2 h-2 bg-white rounded-bl-lg" />}
                                            {s.label}
                                        </button>
                                    ))}
                                    {stylePresets.map(s => (
                                        <button 
                                            key={s.label}
                                            onClick={() => setGenOptions(prev => ({ ...prev, style: s.value }))}
                                            className={`px-3 py-2.5 rounded-xl text-[9px] font-black border transition-all truncate text-left relative overflow-hidden ${genOptions.style === s.value ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl scale-[1.02]' : 'bg-[var(--md-sys-color-surface)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:border-[var(--md-sys-color-outline)]'}`}
                                        >
                                            {genOptions.style === s.value && <div className="absolute top-0 right-0 w-2 h-2 bg-white rounded-bl-lg" />}
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('frameRatio')}</span>
                                <div className="grid grid-cols-2 gap-2">
                                    {ratios.map(r => (
                                        <button 
                                            key={r}
                                            onClick={() => setGenOptions(prev => ({ ...prev, aspectRatio: r as any }))}
                                            className={`px-2 py-2 rounded-xl text-[10px] font-black border transition-all ${genOptions.aspectRatio === r ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg' : 'bg-[var(--md-sys-color-surface)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                                        >
                                            {r}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('physicalResolution')}</span>
                                <div className="flex flex-col gap-2">
                                    {sizes.map(s => (
                                        <button 
                                            key={s}
                                            onClick={() => s === '1K' ? setGenOptions(prev => ({ ...prev, imageSize: s as any })) : null}
                                            disabled={s !== '1K'}
                                            className={`flex-1 py-2 rounded-xl text-[10px] font-black border transition-all relative ${genOptions.imageSize === s ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-[var(--md-sys-color-surface)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'} ${s !== '1K' ? 'opacity-40 grayscale cursor-not-allowed pointer-events-none' : ''}`}
                                        >
                                            {s}
                                            {s !== '1K' && <div className="absolute -top-1 -right-1 text-[7px] text-white bg-red-500 rounded-full w-2.5 h-2.5 flex items-center justify-center border border-white">!</div>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <span className="text-[10px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('overlayPrompt')}</span>
                            <textarea 
                                value={genOptions.promptOverride || ''}
                                onChange={(e) => setGenOptions(prev => ({ ...prev, promptOverride: e.target.value }))}
                                placeholder="Override or append logic to the asset description..."
                                className="w-full bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl p-5 text-xs text-[var(--md-sys-color-on-surface)] leading-relaxed outline-none focus:border-indigo-500/50 resize-none h-28 placeholder:[var(--md-sys-color-outline)] shadow-inner custom-scrollbar"
                            />
                        </div>

                        <button 
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className={`w-full py-6 rounded-[2rem] flex items-center justify-center gap-4 transition-all active:scale-[0.98] shadow-[0_25px_60px_rgba(0,0,0,0.6)] border-2 ${
                                isGenerating ? 'bg-[var(--md-sys-color-surface-container-high)] border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-outline)] cursor-wait' : 'bg-gradient-to-r from-indigo-600 to-violet-600 border-indigo-400/20 text-white hover:scale-[1.02] hover:shadow-indigo-500/50'
                            }`}
                        >
                            {isGenerating ? (
                                <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                            ) : (
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            )}
                            <span className="text-sm font-black uppercase tracking-[0.4em]">{isGenerating ? 'PROCESSING' : t('runCoreSynthesis')}</span>
                        </button>
                    </div>
                 </section>
              </div>
           </div>
        </div>
     </div>
  );
};
