
import React from 'react';
import { useShotToolbarInteraction } from '../../hooks/ui/useShotToolbarInteraction';
import { AspectRatio, ImageSize } from '../../types';

interface ShotToolbarProps {
  onGenerate: () => void;
  isGenerating: boolean;
  readOnly?: boolean;
}

export const ShotToolbar: React.FC<ShotToolbarProps> = ({ onGenerate, isGenerating, readOnly = false }) => {
  const { 
    aspectRatio, setAspectRatio, 
    imageSize, setImageSize, 
    style, setStyle, 
    isStyleOpen, setIsStyleOpen, 
    isAddingStyle, setIsAddingStyle,
    newStyleTitle, setNewStyleTitle,
    handleSaveCurrentAsCustom,
    deleteCustomStyle,
    presets, customStyles, t
  } = useShotToolbarInteraction();

  return (
    <div className="flex flex-col gap-4 p-4 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-sm backdrop-blur-sm relative z-40">
         <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-[var(--md-sys-color-outline)] uppercase tracking-widest">{t('directorConsole')}</h3>
            <div className="relative">
                <button 
                    onClick={() => setIsStyleOpen(!isStyleOpen)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${isStyleOpen ? 'bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]' : 'bg-[var(--md-sys-color-surface-container-high)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
                    title={t('styleLabel')}
                >
                   <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
                   <span className="text-[9px] font-bold uppercase tracking-wider">{t('styleLabel')}</span>
                </button>
                {isStyleOpen && (
                   <>
                     <div className="fixed inset-0 z-40" onClick={() => { setIsStyleOpen(false); setIsAddingStyle(false); }} />
                     <div className="absolute top-full right-0 mt-2 w-[300px] sm:w-[360px] bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 origin-top-right max-h-[70vh] overflow-y-auto custom-scrollbar">
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-[10px] font-black text-[var(--md-sys-color-outline)] uppercase tracking-widest block">{t('describeStyle')}</label>
                            {style.trim() && !isAddingStyle && !readOnly && (
                                <button 
                                    onClick={() => setIsAddingStyle(true)}
                                    className="text-[9px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-wider flex items-center gap-1 transition-colors"
                                >
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 4v16m8-8H4"/></svg>
                                    {t('saveStyle')}
                                </button>
                            )}
                        </div>

                        {isAddingStyle ? (
                            <div className="bg-blue-600/5 border border-blue-500/20 rounded-xl p-3 mb-4 space-y-3 animate-in slide-in-from-top-2">
                                <input 
                                    autoFocus
                                    value={newStyleTitle} 
                                    onChange={(e) => setNewStyleTitle(e.target.value)} 
                                    placeholder={t('styleName')}
                                    className="w-full bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-lg px-3 py-2 text-[10px] font-bold text-[var(--md-sys-color-on-surface)] outline-none focus:border-blue-500/50"
                                />
                                <div className="flex gap-2">
                                    <button onClick={() => setIsAddingStyle(false)} className="flex-1 py-1.5 bg-[var(--md-sys-color-surface-container-high)] text-[10px] font-black uppercase text-[var(--md-sys-color-on-surface-variant)] rounded-lg hover:bg-[var(--md-sys-color-surface-container-highest)] transition-colors">{t('cancel')}</button>
                                    <button onClick={handleSaveCurrentAsCustom} className="flex-[2] py-1.5 bg-[var(--md-sys-color-primary)] text-[10px] font-black uppercase text-[var(--md-sys-color-on-primary)] rounded-lg hover:bg-[var(--md-sys-color-primary-container)] transition-all">{t('create')}</button>
                                </div>
                            </div>
                        ) : (
                            <textarea 
                                value={style}
                                onChange={(e) => setStyle(e.target.value)}
                                disabled={readOnly}
                                className={`w-full h-20 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-lg p-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface)] focus:ring-1 focus:ring-blue-500/50 outline-none resize-none mb-4 custom-scrollbar ${readOnly ? 'cursor-not-allowed opacity-70' : ''}`}
                                placeholder={t('describeStyle')}
                            />
                        )}
                        
                        <div className="space-y-4">
                            <div>
                                <div className="text-[9px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest mb-2 px-1">Library Presets</div>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {presets.map(p => (
                                        <button 
                                            key={p.label} 
                                            onClick={() => setStyle(p.value)} 
                                            disabled={readOnly}
                                            className={`px-2.5 py-2 rounded-lg text-[9px] font-bold border transition-all text-left truncate ${style === p.value ? 'bg-blue-600/20 border-blue-500 text-blue-500' : 'bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:border-[var(--md-sys-color-outline)]'} ${readOnly ? 'cursor-not-allowed opacity-70' : ''}`}
                                            title={p.value}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {customStyles.length > 0 && (
                                <div>
                                    <div className="text-[9px] font-black text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest mb-2 px-1">{t('myStyles')}</div>
                                    <div className="grid grid-cols-1 gap-1.5">
                                        {customStyles.map(s => (
                                            <div key={s.id} className="group relative flex items-center">
                                                <button 
                                                    onClick={() => setStyle(s.value)} 
                                                    disabled={readOnly}
                                                    className={`flex-1 px-3 py-2.5 rounded-xl border transition-all text-left truncate pr-10 text-[10px] font-bold ${style === s.value ? 'bg-blue-600/10 border-blue-500 text-blue-500' : 'bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-high)]'} ${readOnly ? 'cursor-not-allowed opacity-70' : ''}`}
                                                    title={s.value}
                                                >
                                                    {s.label}
                                                </button>
                                                {!readOnly && (
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); deleteCustomStyle(s.id); }}
                                                        className="absolute right-2 p-1.5 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-red-500/10"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                     </div>
                   </>
                )}
            </div>
         </div>

         <div className="grid grid-cols-2 gap-2">
            <div className="relative group">
               <select 
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  disabled={isGenerating || readOnly}
                  className={`w-full appearance-none bg-[var(--md-sys-color-surface-container-high)] hover:bg-[var(--md-sys-color-surface-container-highest)] text-[10px] font-black text-[var(--md-sys-color-on-surface)] py-2 pl-3 pr-7 rounded-lg outline-none cursor-pointer uppercase tracking-wider transition-colors border border-[var(--md-sys-color-outline-variant)] focus:border-blue-500/50 ${readOnly ? 'cursor-not-allowed opacity-70' : ''}`}
               >
                 {(Object.values(AspectRatio) as string[]).map(r => <option key={r} value={r}>{r}</option>)}
               </select>
               <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--md-sys-color-outline)]">
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
               </div>
            </div>

            <div className="flex bg-[var(--md-sys-color-surface-container-high)] p-1 rounded-lg border border-[var(--md-sys-color-outline-variant)]">
               {[ImageSize.SIZE_1K, ImageSize.SIZE_2K, ImageSize.SIZE_4K].map((size) => (
                   <button
                       key={size}
                       onClick={() => size === ImageSize.SIZE_1K ? setImageSize(size) : null}
                       disabled={isGenerating || readOnly || size !== ImageSize.SIZE_1K}
                       className={`flex-1 rounded-md text-[9px] font-black transition-all relative ${
                           imageSize === size 
                           ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] shadow-sm' 
                           : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                       } ${size !== ImageSize.SIZE_1K ? 'opacity-40 grayscale cursor-not-allowed pointer-events-none' : ''}`}
                       title={size !== ImageSize.SIZE_1K ? "2K/4K 暂不可用" : ""}
                   >
                       {size}
                       {size !== ImageSize.SIZE_1K && (
                           <div className="absolute -top-1 -right-1 text-[7px] text-white bg-red-500 rounded-full w-2.5 h-2.5 flex items-center justify-center border border-white">!</div>
                       )}
                   </button>
               ))}
            </div>
         </div>

         <button 
           onClick={onGenerate}
           disabled={isGenerating || readOnly}
           className={`flex w-full py-3 rounded-xl font-bold text-xs uppercase tracking-[0.2em] transition-all shadow-sm items-center justify-center gap-2 ${
             isGenerating || readOnly
               ? 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-outline)] cursor-not-allowed border border-[var(--md-sys-color-outline-variant)]' 
               : 'bg-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary)] border border-transparent active:scale-[0.98]'
           }`}
         >
           {isGenerating ? (
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
           ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
           )}
           {isGenerating ? t('generating') : t('matrixTitle')}
         </button>
      </div>
  );
};
