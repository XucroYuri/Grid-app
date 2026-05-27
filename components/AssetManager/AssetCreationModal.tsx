
import React, { useState, useEffect } from 'react';
import { AssetType } from '../../types';
import { useLightbox } from '../Lightbox';

interface AssetCreationModalProps {
  isCreating: boolean;
  setIsCreating: (b: boolean) => void;
  newAssetName: string;
  setNewAssetName: (s: string) => void;
  newAssetType: AssetType;
  setNewAssetType: (t: AssetType) => void;
  newAssetDesc: string;
  setNewAssetDesc: (s: string) => void;
  newAssetFile: File | null;
  setNewAssetFile: (f: File | null) => void;
  newSceneLoc: string;
  setNewSceneLoc: (s: string) => void;
  newSceneTime: string;
  setNewSceneTime: (s: string) => void;
  newSceneMood: string;
  setNewSceneMood: (s: string) => void;
  previewUrl: string | null;
  handleCreate: () => void;
  resetForm: () => void;
  isSubmitting?: boolean;
  getPlaceholder: (t: AssetType) => string;
  t: (key: any) => string;
}

export const AssetCreationModal: React.FC<AssetCreationModalProps> = ({
  isCreating, setIsCreating,
  newAssetName, setNewAssetName,
  newAssetType, setNewAssetType,
  newAssetDesc, setNewAssetDesc,
  newAssetFile, setNewAssetFile,
  newSceneLoc, setNewSceneLoc,
  newSceneTime, setNewSceneTime,
  newSceneMood, setNewSceneMood,
  previewUrl,
  handleCreate, resetForm,
  isSubmitting = false,
  getPlaceholder,
  t
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const { openLightbox } = useLightbox();

  useEffect(() => {
    if (!isCreating) return;
    const handlePaste = (e: ClipboardEvent) => {
      const item = e.clipboardData?.items[0];
      if (item?.type.startsWith('image/') || item?.type.startsWith('video/')) {
        const file = item.getAsFile();
        if (file) setNewAssetFile(file);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isCreating, setNewAssetFile]);

  if (!isCreating) return null;

  const creatableTypes: AssetType[] = ['character', 'scene', 'prop', 'video'];

  const getTypeIcon = (type: AssetType) => {
    switch(type) {
        case 'character': return 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z';
        case 'scene': return 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z';
        case 'prop': return 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4';
        case 'video': return 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z';
        default: return 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';
    }
  };

  const isValid = newAssetName.trim().length > 0;

  return (
     <div className="absolute inset-0 z-[80] bg-[var(--md-sys-color-surface)] flex flex-col animate-in slide-in-from-right-4 duration-300">
         
         {/* 1. Clean Header */}
         <div className="shrink-0 h-16 px-6 border-b border-[var(--md-sys-color-outline-variant)] flex items-center justify-between bg-[var(--md-sys-color-surface)]/80 backdrop-blur-xl z-20">
             <div className="flex items-center gap-4">
                 <button onClick={() => setIsCreating(false)} className="p-2 -ml-2 rounded-full hover:bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                 </button>
                 <h3 className="text-sm font-bold text-[var(--md-sys-color-on-surface)] uppercase tracking-wider">{t('createAssetTitle')}</h3>
             </div>
         </div>

         {/* 2. Simplified Body */}
         <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8 bg-[var(--md-sys-color-surface-container-low)]">
            <div className="max-w-5xl mx-auto h-full flex flex-col lg:flex-row gap-8">
                
                {/* Left Column: Form Inputs */}
                <div className="flex-1 flex flex-col gap-6">
                    
                    {/* Asset Name */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-wide flex items-center gap-1">
                            {t('assetNamePlaceholder')} <span className="text-red-500">*</span>
                        </label>
                        <input 
                            autoFocus
                            value={newAssetName}
                            onChange={(e) => setNewAssetName(e.target.value)}
                            disabled={isSubmitting}
                            className={`w-full bg-[var(--md-sys-color-surface)] border rounded-xl px-4 py-3 text-sm font-medium text-[var(--md-sys-color-on-surface)] outline-none transition-all placeholder:text-[var(--md-sys-color-outline)] ${!isValid && newAssetName ? 'border-red-500/50' : 'border-[var(--md-sys-color-outline-variant)] focus:border-[var(--md-sys-color-primary)]'}`}
                            placeholder={t('assetNameExample')}
                        />
                    </div>

                    {/* Asset Type */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-wide">
                            {t('typeLabel')}
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {creatableTypes.map(type => (
                                <button
                                    key={type}
                                    onClick={() => setNewAssetType(type)}
                                    disabled={isSubmitting}
                                    className={`flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg border transition-all ${
                                        newAssetType === type 
                                        ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]' 
                                        : 'border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]'
                                    }`}
                                >
                                    <svg className="w-5 h-5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d={getTypeIcon(type)} />
                                    </svg>
                                    <span className="text-[10px] font-bold uppercase tracking-tight truncate w-full text-center">
                                        {t(`type${type.charAt(0).toUpperCase() + type.slice(1).replace(/_([a-z])/g, (m, c) => c.toUpperCase())}` as any)}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Scene Specific Metadata */}
                    {newAssetType === 'scene' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[var(--md-sys-color-surface)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] animate-in slide-in-from-top-2">
                            <div className="space-y-2 sm:col-span-2">
                                <label className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('labelLocation')}</label>
                                <input 
                                    value={newSceneLoc}
                                    onChange={(e) => setNewSceneLoc(e.target.value)}
                                    disabled={isSubmitting}
                                    placeholder={t('phLocation')}
                                    className="w-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-indigo-500/50 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('labelTimeOfDay')}</label>
                                <input 
                                    value={newSceneTime}
                                    onChange={(e) => setNewSceneTime(e.target.value)}
                                    disabled={isSubmitting}
                                    placeholder={t('phTimeOfDay')}
                                    className="w-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-indigo-500/50 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('labelMood')}</label>
                                <input 
                                    value={newSceneMood}
                                    onChange={(e) => setNewSceneMood(e.target.value)}
                                    disabled={isSubmitting}
                                    placeholder={t('phMood')}
                                    className="w-full bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-2.5 text-xs text-[var(--md-sys-color-on-surface)] outline-none focus:border-indigo-500/50 transition-all"
                                />
                            </div>
                        </div>
                    )}

                    {/* Description */}
                    <div className="space-y-2 flex-1 flex flex-col">
                        <label className="text-xs font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-wide">
                            {t('descLabel')}
                        </label>
                        <textarea 
                            value={newAssetDesc}
                            onChange={(e) => setNewAssetDesc(e.target.value)}
                            disabled={isSubmitting}
                            className="w-full flex-1 min-h-[120px] bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl px-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] leading-relaxed outline-none focus:border-[var(--md-sys-color-primary)] transition-all resize-none custom-scrollbar placeholder:text-[var(--md-sys-color-outline)]"
                            placeholder={getPlaceholder(newAssetType)}
                        />
                    </div>
                </div>

                {/* Right Column: Upload */}
                <div className="w-full lg:w-[320px] xl:w-[360px] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-wide">
                            {t('uploadAction')}
                        </label>
                        <span className="text-[9px] font-bold text-[var(--md-sys-color-on-surface-variant)] opacity-70 uppercase bg-[var(--md-sys-color-surface-container)] px-2 py-0.5 rounded">{t('optional')}</span>
                    </div>
                    
                    <div 
                        className={`flex-1 min-h-[300px] lg:min-h-0 rounded-2xl border-2 border-dashed transition-all relative group overflow-hidden bg-[var(--md-sys-color-surface)] ${
                            isDragging 
                            ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)]/10' 
                            : previewUrl 
                                ? 'border-[var(--md-sys-color-outline-variant)]' 
                                : 'border-[var(--md-sys-color-outline-variant)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container)]'
                        }`}
                        onDragOver={(e) => {
                            if (!isSubmitting) { e.preventDefault(); setIsDragging(true); }
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault(); setIsDragging(false);
                            if (isSubmitting) return;
                            const file = e.dataTransfer.files[0];
                            if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) setNewAssetFile(file);
                        }}
                    >
                        <input id="asset-upload" type="file" className="hidden" accept="image/*,video/*" disabled={isSubmitting} onChange={(e) => setNewAssetFile(e.target.files?.[0] || null)} />
                        
                        {previewUrl ? (
                            <div className="relative w-full h-full flex items-center justify-center p-4 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+PHBhdGggZD0iTTAgMGgxNnYxNkgweiIgZmlsbD0ibm9uZSIvPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIHg9IjAiIHk9IjAiIGZpbGw9InJnYmEoMCwwLDAsMC4wNSkiLz48L3N2Zz4=')]">
                                {newAssetFile?.type.startsWith('video/') ? (
                                    <video src={previewUrl} className="max-w-full max-h-full object-contain rounded-lg shadow-sm" controls />
                                ) : (
                                    <img 
                                        src={previewUrl} 
                                        className="max-w-full max-h-full object-contain rounded-lg shadow-sm cursor-zoom-in" 
                                        alt="Preview"
                                        onClick={(e) => { e.stopPropagation(); openLightbox(previewUrl!, newAssetName); }}
                                    />
                                )}
                                
                                {!isSubmitting && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setNewAssetFile(null); }}
                                        className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500 text-white rounded-full transition-colors backdrop-blur-sm"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                )}
                            </div>
                        ) : (
                            <label htmlFor="asset-upload" className="w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer p-6 text-center">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isDragging ? 'bg-[var(--md-sys-color-primary)] text-white scale-110' : 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-outline)] group-hover:text-[var(--md-sys-color-primary)]'}`}>
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs font-bold text-[var(--md-sys-color-on-surface)]">
                                        {isDragging ? t('dropToUpload') : t('dragDropLabel')}
                                    </span>
                                    <p className="text-[10px] text-[var(--md-sys-color-outline)] font-medium">JPG, PNG, MP4 (Max 50MB)</p>
                                </div>
                            </label>
                        )}
                    </div>
                </div>
            </div>
         </div>

         {/* 3. Fixed Footer */}
         <div className="shrink-0 p-4 lg:px-8 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] flex items-center justify-end gap-3 z-30">
             <button 
               onClick={() => { setIsCreating(false); resetForm(); }} 
               disabled={isSubmitting}
               className="px-6 py-2.5 rounded-xl hover:bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] text-xs font-bold uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50"
             >
                {t('cancel')}
             </button>
             
             <button 
               onClick={handleCreate} 
               disabled={!isValid || isSubmitting} 
               className="px-6 py-2.5 rounded-xl bg-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary)] hover:text-[var(--md-sys-color-on-primary-container)] text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center gap-2"
             >
                {!isSubmitting && <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                {t('create')}
             </button>
         </div>
     </div>
  );
};
