
import React, { useState, useEffect } from 'react';
import { Shot, AssetType } from '../../types';
import { useLightbox } from '../Lightbox';
import { useAssetStripInteraction } from '../../hooks/ui/useAssetStripInteraction';

interface LinkedAssetStripProps {
  activeShot: Shot;
  resolvedAssets: Record<string, string>;
  onUploadAsset: (name: string, file: File | null) => void;
  onAddAssetToShot: (name: string) => void;
  onRemoveAssetFromShot: (name: string) => void;
  readOnly?: boolean;
  onBindEntity: (entityName: string) => void;
}

export const LinkedAssetStrip: React.FC<LinkedAssetStripProps> = ({
  activeShot,
  resolvedAssets,
  onUploadAsset,
  onAddAssetToShot,
  onRemoveAssetFromShot,
  readOnly = false,
  onBindEntity
}) => {
  const { openLightbox } = useLightbox();
  const [dragOverAsset, setDragOverAsset] = useState<string | null>(null);
  const [hoveredAsset, setHoveredAsset] = useState<string | null>(null);
  
  const {
    isPickerOpen, setIsPickerOpen,
    pickerSearch, setPickerSearch,
    pickerTab, setPickerTab,
    creationType, setCreationType,
    creationDesc, setCreationDesc,
    pickerRef,
    loadingAssets,
    shotAssets, displayedPickerAssets, isExactMatch,
    handleUploadWrapper, handleCreateAndLink, handleToggleAsset,
    getAssetTypeConfig, getPlaceholder,
    t, lang
  } = useAssetStripInteraction(activeShot, resolvedAssets, onUploadAsset, onAddAssetToShot, onRemoveAssetFromShot);

  useEffect(() => {
    if (readOnly) return;
    const handlePaste = (e: ClipboardEvent) => {
      const item = e.clipboardData?.items[0];
      if (item?.type.startsWith('image/') || item?.type.startsWith('video/')) {
        const file = item.getAsFile();
        if (file && hoveredAsset) handleUploadWrapper(hoveredAsset, file);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [hoveredAsset, handleUploadWrapper, readOnly]);

  const currentTypeConfig = getAssetTypeConfig(creationType);
  const pickerTabs: ('all' | AssetType)[] = ['all', 'character', 'scene', 'prop', 'storyboard', 'storyboard_cell', 'image_combine', 'video'];

  const handleDragOver = (e: React.DragEvent, name: string) => { 
      if (readOnly) return;
      e.preventDefault(); 
      setDragOverAsset(name); 
  };
  const handleDragLeave = () => setDragOverAsset(null);
  const handleDrop = (e: React.DragEvent, name: string) => {
    e.preventDefault(); setDragOverAsset(null);
    if (readOnly) return;
    const file = e.dataTransfer.files[0];
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) handleUploadWrapper(name, file);
  };

  return (
    <div className="relative group/assets flex flex-col gap-2.5">
         <div className="flex items-center justify-between px-1">
            <h3 className="text-[11px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-[0.2em] flex items-center gap-3">
               {t('linkedAssets')}
               <span className="bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] px-2 py-0.5 rounded text-[10px] min-w-[1.8rem] text-center font-mono font-bold border border-[var(--md-sys-color-outline-variant)]">{shotAssets.length}</span>
            </h3>
         </div>

         <div className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1 no-scrollbar mask-gradient-r min-h-[5.5rem] items-center">
            {!readOnly && (
                <div className="relative shrink-0 z-30" ref={pickerRef}>
                    <button 
                        onClick={() => setIsPickerOpen(!isPickerOpen)}
                        className={`w-16 h-16 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 transition-all duration-200 active:scale-95 ${
                            isPickerOpen 
                            ? 'border-indigo-500 bg-indigo-500/10 text-indigo-500' 
                            : 'border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] hover:border-indigo-500/50 hover:text-indigo-500'
                        }`}
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 4v16m8-8H4" /></svg>
                        <span className="text-[10px] font-black uppercase tracking-wider">ADD</span>
                    </button>

                    {isPickerOpen && (
                        <div className="absolute left-0 top-full mt-2 w-[340px] bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 origin-top-left flex flex-col max-h-[480px]">
                            <div className="p-4 bg-[var(--md-sys-color-surface-container)]/95 backdrop-blur border-b border-[var(--md-sys-color-outline-variant)] space-y-4 z-10">
                                <div className="relative">
                                    <svg className="absolute left-3 top-3 w-4 h-4 text-[var(--md-sys-color-outline)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <input autoFocus value={pickerSearch} onChange={(e) => setPickerSearch(e.target.value)} placeholder={t('searchOrCreate')} className="w-full bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-indigo-500/50" />
                                </div>
                                <div className="flex gap-1.5 bg-[var(--md-sys-color-surface)] p-1.5 rounded-xl overflow-x-auto no-scrollbar">
                                    {pickerTabs.map(tab => {
                                        const active = pickerTab === tab;
                                        const cfg = tab === 'all' ? { activeClass: 'bg-[var(--md-sys-color-surface-container-highest)] text-[var(--md-sys-color-on-surface)] shadow-sm', label: 'All' } : getAssetTypeConfig(tab);
                                        return (
                                            <button key={tab} onClick={() => setPickerTab(tab)} className={`shrink-0 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${active ? cfg.activeClass : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}>{cfg.label}</button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="overflow-y-auto custom-scrollbar p-4 grid grid-cols-4 gap-3 bg-[var(--md-sys-color-surface)]">
                                {displayedPickerAssets.map(name => {
                                    const cfg = getAssetTypeConfig(name);
                                    const isLinked = shotAssets.includes(name);
                                    return (
                                        <button key={name} onClick={() => handleToggleAsset(name)} className={`group relative aspect-square rounded-xl border overflow-hidden transition-all ${isLinked ? `border-${cfg.color}-500 ring-2 ring-${cfg.color}-500/30 shadow-lg` : 'border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] hover:border-indigo-500/50'}`}>
                                            {resolvedAssets[name] ? <img src={resolvedAssets[name]} className={`w-full h-full object-cover ${isLinked ? 'opacity-100' : 'opacity-60'}`} /> : <div className="w-full h-full flex flex-col items-center justify-center p-1.5"><div className={`w-7 h-7 rounded-lg flex items-center justify-center ${cfg.bg} bg-opacity-20 text-${cfg.color}-600 dark:text-${cfg.color}-400`}><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d={cfg.icon} /></svg></div></div>}
                                            {isLinked && <div className={`absolute inset-0 flex items-center justify-center bg-${cfg.color}-500/10 backdrop-blur-[1px]`}><div className={`w-8 h-8 rounded-full ${cfg.bg} shadow-lg flex items-center justify-center`}><svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7"/></svg></div></div>}
                                            <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent pt-4"><div className="text-[9px] font-black text-white truncate text-center uppercase tracking-tighter">{name}</div></div>
                                        </button>
                                    )
                                })}
                            </div>
                            {pickerSearch.trim() && !isExactMatch && (
                                <div className="p-4 bg-[var(--md-sys-color-surface-container)] border-t border-[var(--md-sys-color-outline-variant)] animate-in slide-in-from-bottom-2">
                                    <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar">
                                        {['character', 'scene', 'prop', 'storyboard', 'storyboard_cell', 'image_combine', 'video'].map(t => {
                                            const cfg = getAssetTypeConfig(t as AssetType);
                                            return <button key={t} onClick={() => setCreationType(t as AssetType)} className={`shrink-0 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border ${creationType === t ? cfg.activeClass : 'border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}>{cfg.label}</button>;
                                        })}
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={handleCreateAndLink} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg ${currentTypeConfig.btnClass}`}>CREATE_LINK</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {shotAssets.map(name => {
               const img = resolvedAssets[name];
               const typeConfig = getAssetTypeConfig(name);
               const isDraggingOver = dragOverAsset === name;
               const isMissingAsset = !img;

               return (
                  <div 
                    key={name} 
                    className={`shrink-0 relative group/item w-16 h-16 rounded-xl bg-[var(--md-sys-color-surface-container)] border overflow-hidden cursor-pointer transition-all duration-300 ${isDraggingOver ? 'border-indigo-400 bg-indigo-500/20 scale-110 z-20 shadow-2xl' : img ? `border-[var(--md-sys-color-outline-variant)] hover:border-${typeConfig.color}-500/60 shadow-lg` : 'border-dashed border-[var(--md-sys-color-outline)]'}`}
                    onDragOver={(e) => handleDragOver(e, name)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, name)}
                    onMouseEnter={() => setHoveredAsset(name)}
                    onMouseLeave={() => setHoveredAsset(null)}
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        if (img) openLightbox(img, name);
                        else if (!readOnly) onBindEntity(name);
                    }}
                  >
                     <img src={img || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'} className={`w-full h-full object-cover transition-all duration-300 ${!img ? 'opacity-0' : ''} group-hover/item:scale-110`} />
                     {!img && !loadingAssets.has(name) && <div className="absolute inset-0 flex flex-col items-center justify-center p-1.5"><svg className={`w-6 h-6 mb-1 text-${typeConfig.color}-600 dark:text-${typeConfig.color}-500 opacity-60`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d={typeConfig.icon} /></svg><span className="text-[10px] font-black text-[var(--md-sys-color-outline)] uppercase text-center leading-none truncate w-full px-1 tracking-tighter">{name}</span></div>}
                     
                     {/* Missing Asset Warning */}
                     {isMissingAsset && !readOnly && !loadingAssets.has(name) && (
                         <div className="absolute top-1 right-1">
                             <div className="w-2 h-2 rounded-full bg-amber-500 shadow-sm animate-pulse" />
                         </div>
                     )}

                     <div className={`absolute top-1 left-1 w-5 h-5 rounded-lg flex items-center justify-center text-white ${typeConfig.bg} bg-opacity-90 shadow-lg z-10`}><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}><path strokeLinecap="round" strokeLinejoin="round" d={typeConfig.icon} /></svg></div>
                     
                     {!readOnly && (
                         <button onClick={(e) => {e.stopPropagation(); onRemoveAssetFromShot(name);}} className="absolute bottom-1 right-1 bg-black/40 hover:bg-red-500 text-white rounded-md p-1 opacity-0 group-hover/item:opacity-100 transition-all z-30"><svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={5}><path d="M6 18L18 6M6 6l12 12" /></svg></button>
                     )}
                     {(loadingAssets.has(name)) && <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20 backdrop-blur-[1px]"><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/></div>}
                  </div>
               )
            })}
         </div>
      </div>
  );
};
