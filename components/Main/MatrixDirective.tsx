
import React, { useState, useRef, useEffect } from 'react';
import { IMatrixDirectiveProps } from '../../types';
import { useTranslation } from '../../i18n';
import { useGlobalContext } from '../../contexts/GlobalContext';

// Updated labels to match L4 Simultaneous Multi-Cam Logic
const CAMERA_ANGLES = [
  "Master Shot / Wide", "Long Shot / Side", "High Angle / Top",
  "OTS (A -> B)", "Two Shot / Profile", "OTS (B -> A)",
  "MCU (Char A)", "MCU (Char B)", "Insert / Detail"
];

export const MatrixDirective: React.FC<IMatrixDirectiveProps & { 
    isReasoning?: boolean, 
    currentDirectives?: any, 
    onDirectiveChange?: any, 
    readOnly?: boolean,
    onPreviewPrompt?: () => void 
}> = (props) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);
  const pickerRef = useRef<HTMLDivElement>(null);
  const [isCellPickerOpen, setIsCellPickerOpen] = useState(false);

  const {
    editablePrompts, originalPrompts, selectedIndex, setSelectedIndex,
    isModified, isCurrentModified,
    isGenerating, canUndo, canRedo,
    cellAssets, allAvailableAssets, resolvedAssets,
    onAddAssetToCell, onRemoveAssetFromCell, onOpenLibrary,
    onPromptChange, onReset, onQuickGenerate,
    onUndo, onRedo, onCopyAll,
    isReasoning = false,
    currentDirectives, onDirectiveChange,
    readOnly = false,
    onPreviewPrompt
  } = props;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsCellPickerOpen(false);
      }
    };
    if (isCellPickerOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCellPickerOpen]);

  // Update Placeholders to reflect "Physicalized" attributes
  const directivesConfig = [
      { key: 'camera', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', ph: lang === 'zh' ? '运镜 (如: 仰拍, 推镜头)' : 'Camera (e.g. Low Angle)' },
      { key: 'lighting', icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 0A9 9 0 115.636 5.636m12.728 12.728L5.636 5.636', ph: lang === 'zh' ? '光位 (如: 轮廓光, 顶光)' : 'Lighting (e.g. Rim Light)' },
      { key: 'mood', icon: 'M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', ph: lang === 'zh' ? '氛围/色彩 (如: 冷蓝, 雾气)' : 'Atmosphere/Color (e.g. Cold, Fog)' }
  ];

  const getLabel = (index: number) => {
      // Use index to get the camera angle label
      return CAMERA_ANGLES[index];
  };

  return (
    <div className="w-full lg:w-[360px] xl:w-[480px] shrink-0 flex flex-col gap-6 relative p-1">
       
       {/* Reasoning Overlay */}
       {isReasoning && (
           <div className="absolute inset-0 z-50 bg-[var(--md-sys-color-background)]/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500 rounded-3xl border border-[var(--md-sys-color-outline-variant)]/20 pointer-events-none">
              <div className="bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] px-6 py-4 rounded-2xl shadow-2xl flex flex-col items-center gap-3">
                 <div className="flex gap-2">
                    <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: '200ms' }} />
                    <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: '400ms' }} />
                 </div>
                 <span className="text-xs font-bold uppercase tracking-widest">
                    {lang === 'zh' ? '正在推演多机位矩阵...' : 'Reasoning Multi-Cam Matrix...'}
                 </span>
              </div>
           </div>
       )}

       {/* Header Actions */}
       <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest flex items-center gap-2">
            {t('matrixHeader')}
          </h3>
          <div className="flex items-center gap-2">
             <button 
                onClick={onUndo} disabled={!canUndo || readOnly} 
                className="m3-icon-btn disabled:opacity-30" title="Undo"
             >
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
             </button>
             <button 
                onClick={onRedo} disabled={!canRedo || readOnly} 
                className="m3-icon-btn disabled:opacity-30" title="Redo"
             >
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" /></svg>
             </button>
             
             <div className="h-4 w-px bg-[var(--md-sys-color-outline-variant)] mx-1 opacity-50" />

             <button 
                onClick={onPreviewPrompt} 
                className="m3-icon-btn text-[var(--md-sys-color-tertiary)] hover:bg-[var(--md-sys-color-tertiary-container)] hover:text-[var(--md-sys-color-on-tertiary-container)]"
                title="Preview Prompt"
             >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
             </button>
             <button 
                onClick={onCopyAll} 
                className="m3-icon-btn text-[var(--md-sys-color-secondary)] hover:bg-[var(--md-sys-color-secondary-container)] hover:text-[var(--md-sys-color-on-secondary-container)]"
                title="Copy All"
             >
                {props.copyFeedback?.type === 'all' ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 v8a2 2 0 002 2z" /></svg>}
             </button>
          </div>
       </div>
       
       <div className="flex flex-col gap-6">
           {/* 1. Grid Selector */}
           <div className="flex flex-col sm:flex-row gap-6 items-start">
               {/* The 3x3 Grid Visualizer */}
               <div className="shrink-0 w-full sm:w-32 aspect-square sm:aspect-auto sm:h-32 bg-[var(--md-sys-color-surface-container)] rounded-2xl p-1.5 grid grid-cols-3 gap-1.5 shadow-inner border border-[var(--md-sys-color-outline-variant)]/20 mx-auto sm:mx-0 max-w-[240px] sm:max-w-none">
                   {Array.from({ length: 9 }).map((_, i) => {
                       const isActive = selectedIndex === i;
                       const isCellModified = editablePrompts[i] !== originalPrompts[i];
                       // Row indicators
                       let rowColor = 'text-[var(--md-sys-color-on-surface-variant)]';
                       if (i < 3) rowColor = 'text-blue-400'; // Establishing
                       else if (i < 6) rowColor = 'text-amber-400'; // Action
                       else rowColor = 'text-emerald-400'; // Detail

                       return (
                           <button 
                                key={i} 
                                onClick={() => setSelectedIndex(i)} 
                                className={`
                                    relative rounded-lg transition-all duration-200 border overflow-hidden flex flex-col items-center justify-center aspect-square active:scale-95
                                    ${isActive 
                                        ? 'bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] shadow-lg z-10 scale-105' 
                                        : 'bg-[var(--md-sys-color-surface-container-highest)] border-transparent hover:bg-[var(--md-sys-color-surface-dim)] text-[var(--md-sys-color-on-surface-variant)]'
                                    }
                                    ${isCellModified && !isActive ? 'border-[var(--md-sys-color-secondary)]/30 bg-[var(--md-sys-color-secondary-container)]/30' : ''}
                                `}
                           >
                               <span className={`text-[10px] font-black ${isActive ? 'text-white' : rowColor}`}>{i + 1}</span>
                               <span className="text-[6px] opacity-70 uppercase tracking-tighter leading-none mt-0.5 scale-75">{getLabel(i).split(' ')[0]}</span>
                               {isCellModified && <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[var(--md-sys-color-secondary)]" />}
                           </button>
                       );
                   })}
               </div>

               {/* Prompt Input Area */}
               <div className={`flex-1 w-full bg-[var(--md-sys-color-surface-container-low)] border rounded-2xl overflow-hidden transition-colors duration-300 flex flex-col min-h-[120px] sm:min-h-[140px] ${isCurrentModified ? 'border-[var(--md-sys-color-secondary)]/50' : 'border-[var(--md-sys-color-outline-variant)]/30'}`}>
                    <div className="flex items-center justify-between px-4 py-2 bg-[var(--md-sys-color-surface-container-high)] border-b border-[var(--md-sys-color-outline-variant)]/10">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest">
                                Panel {selectedIndex + 1}
                            </span>
                            <div className="h-3 w-px bg-[var(--md-sys-color-outline-variant)]" />
                            <span className="text-[10px] font-black text-[var(--md-sys-color-primary)] uppercase tracking-wide truncate max-w-[150px]">
                                {getLabel(selectedIndex)}
                            </span>
                        </div>
                        {isCurrentModified && <span className="text-[9px] font-black text-[var(--md-sys-color-secondary)] uppercase tracking-widest">Modified</span>}
                    </div>
                    <textarea 
                      value={editablePrompts[selectedIndex] || ''} 
                      onChange={(e) => onPromptChange(selectedIndex, e.target.value)} 
                      disabled={readOnly}
                      className={`w-full flex-1 bg-transparent p-4 text-sm leading-relaxed resize-none outline-none custom-scrollbar placeholder:text-[var(--md-sys-color-outline)] ${readOnly ? 'cursor-not-allowed opacity-70' : 'text-[var(--md-sys-color-on-surface)]'}`} 
                      placeholder={t('describeVisualAction')}
                    />
               </div>
           </div>

           {/* 2. Cinematic Directives */}
           <div className="space-y-3">
              <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest px-1">{t('cinematicDirectives')}</span>
              <div className="grid grid-cols-1 gap-3">
                 {directivesConfig.map(f => (
                     <div key={f.key} className="relative group">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.icon} /></svg>
                        </div>
                        <input 
                          value={currentDirectives?.[f.key] || ''} 
                          onChange={(e) => onDirectiveChange?.(f.key as any, e.target.value)}
                          placeholder={f.ph}
                          disabled={readOnly}
                          className="w-full m3-input py-3 pl-10 pr-4 text-xs font-medium text-[var(--md-sys-color-on-surface)] outline-none placeholder:text-[var(--md-sys-color-outline)]"
                        />
                     </div>
                 ))}
              </div>
           </div>

           {/* 3. Panel Asset Links */}
           <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                  <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest">{t('panelAssets')}</span>
                  {!readOnly && (
                      <div className="relative" ref={pickerRef}>
                          <button 
                            onClick={() => setIsCellPickerOpen(!isCellPickerOpen)} 
                            className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-white/5 rounded-lg transition-all"
                            title="Link Asset to Panel"
                          >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                          </button>
                          {isCellPickerOpen && (
                              <div className="absolute right-0 bottom-full mb-2 w-64 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)]/30 rounded-xl shadow-2xl z-50 p-2 max-h-60 overflow-y-auto custom-scrollbar animate-in zoom-in-95 origin-bottom-right">
                                  {allAvailableAssets.map(name => {
                                      const isLinked = cellAssets.includes(name);
                                      return (
                                          <button key={name} onClick={() => { isLinked ? onRemoveAssetFromCell(name) : onAddAssetToCell(name); setIsCellPickerOpen(false); }} className={`w-full flex items-center gap-3 p-2 rounded-lg text-left text-xs font-bold transition-all mb-1 ${isLinked ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]' : 'text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-highest)]'}`}>
                                              {isLinked ? '✓' : '+'} {name}
                                          </button>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  )}
              </div>
              
              <div className="flex flex-wrap gap-2 min-h-[44px] bg-[var(--md-sys-color-surface-container-low)] p-2 rounded-xl border border-[var(--md-sys-color-outline-variant)]/20">
                  {cellAssets.map(name => (
                      <div key={name} className="flex items-center gap-2 pl-1 pr-2 py-1 bg-[var(--md-sys-color-surface-container-high)] rounded-full border border-[var(--md-sys-color-outline-variant)]/10">
                          <div className="w-5 h-5 rounded-full overflow-hidden bg-black/20 border border-white/10">
                              {resolvedAssets[name] ? <img src={resolvedAssets[name]} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[8px] font-black text-slate-600">?</div>}
                          </div>
                          <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface)] max-w-[80px] truncate">{name}</span>
                          {!readOnly && <button onClick={() => onRemoveAssetFromCell(name)} className="w-4 h-4 flex items-center justify-center rounded-full hover:bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-error)] transition-colors"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg></button>}
                      </div>
                  ))}
                  {cellAssets.length === 0 && <span className="text-[10px] text-[var(--md-sys-color-outline)] font-medium italic p-1">{t('noCellAssets')}</span>}
              </div>
           </div>
       </div>
    </div>
  );
};
