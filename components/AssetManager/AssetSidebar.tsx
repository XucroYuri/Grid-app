
import React from 'react';
import { AssetType, AssetDetail, AssetTypeConfig } from '../../types';

interface AssetSidebarProps {
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  filterType: 'all' | AssetType;
  setFilterType: (t: 'all' | AssetType) => void;
  setIsCreating: (b: boolean) => void;
  filteredAssetNames: string[];
  selectedAssetName: string | null;
  setSelectedAssetName: (s: string) => void;
  isBulkMode: boolean;
  setIsBulkMode: (b: boolean) => void;
  bulkSelection: Set<string>;
  toggleBulkSelection: (s: string) => void;
  assets: Record<string, AssetDetail>;
  resolvedAssetMap?: Record<string, string>;
  getTypeConfig: (type: AssetType) => AssetTypeConfig;
  t: (key: any) => string;
  lang: string;
  pickerTarget?: { shotId: string, cellIndex?: number } | null;
  onSelectForTarget?: (name: string) => void;
  targetLinkedAssets?: Set<string>;
  onDeleteAsset?: (name: string) => void;
}

export const AssetSidebar: React.FC<AssetSidebarProps> = ({
  searchQuery, setSearchQuery,
  filterType, setFilterType,
  setIsCreating,
  filteredAssetNames,
  selectedAssetName, setSelectedAssetName,
  isBulkMode, setIsBulkMode,
  bulkSelection, toggleBulkSelection,
  assets,
  resolvedAssetMap,
  getTypeConfig,
  t,
  lang,
  targetLinkedAssets
}) => {
  const filterTabs: ('all' | AssetType)[] = ['all', 'character', 'scene', 'prop', 'video'];

  const renderAssetItem = (name: string) => {
    const asset = assets[name];
    const isActive = selectedAssetName === name && !isBulkMode;
    const isSelected = bulkSelection.has(name);
    const typeCfg = getTypeConfig(asset.type);
    
    // Use resolved map first (covers active variant resolution)
    let thumbUrl = resolvedAssetMap?.[name];
    
    // Fallback if resolved map doesn't cover it (e.g. newly created before full sync)
    if (!thumbUrl) {
       if (asset.activeVariantId && asset.variants) {
           const v = asset.variants.find(x => x.id === asset.activeVariantId);
           if (v) thumbUrl = v.storageId;
       } else if (asset.storageId) {
           thumbUrl = asset.storageId;
       }
    }

    const isVideo = asset.type === 'video';

    return (
      <div
        key={name}
        onClick={() => isBulkMode ? toggleBulkSelection(name) : setSelectedAssetName(name)}
        className={`
            group flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-all duration-200 relative active:scale-95
            ${isActive ? 'bg-[var(--md-sys-color-secondary-container)]' : 'hover:bg-[var(--md-sys-color-surface-container-high)]'}
            ${isSelected ? 'ring-2 ring-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)]' : ''}
        `}
      >
         {/* Selection Checkbox for Bulk Mode */}
         {isBulkMode && (
            <div className={`absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 bg-[var(--md-sys-color-surface)] ${isSelected ? 'border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary)]' : 'border-[var(--md-sys-color-outline)]'}`}>
               {isSelected && <svg className="w-3 h-3 text-[var(--md-sys-color-on-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7"/></svg>}
            </div>
         )}

         {/* Linked Indicator */}
         {targetLinkedAssets?.has(name) && !isBulkMode && (
             <div className="absolute top-2 right-2 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-[var(--md-sys-color-surface)] z-10 flex items-center justify-center shadow-sm">
                 <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
             </div>
         )}

         {/* Thumbnail Container */}
         <div className={`w-16 h-16 rounded-2xl overflow-hidden bg-[var(--md-sys-color-surface-container)] flex items-center justify-center shadow-sm border relative ${isActive ? 'ring-2 ring-[var(--md-sys-color-primary)] ring-offset-2 ring-offset-[var(--md-sys-color-surface)]' : targetLinkedAssets?.has(name) && !isBulkMode ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-[var(--md-sys-color-outline-variant)]'}`}>
            {thumbUrl && !isVideo ? (
              <img src={thumbUrl} className="w-full h-full object-cover" alt={name} />
            ) : isVideo ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900">
                    <svg className="w-8 h-8 text-rose-500" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    <span className="text-[7px] font-black uppercase tracking-tighter text-white/40 mt-0.5">MP4_CORE</span>
                </div>
            ) : (
              <svg className={`w-8 h-8 text-${typeCfg.color}-500 opacity-50`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d={typeCfg.icon} /></svg>
            )}
            
            {/* Type Icon Badge */}
            <div className={`absolute top-1 left-1 w-4 h-4 rounded-md flex items-center justify-center text-white ${typeCfg.bg} bg-opacity-90 shadow-sm`}>
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d={typeCfg.icon} /></svg>
            </div>
         </div>
         
         {/* Label */}
         <div className="text-center w-full">
            <div className={`text-[10px] font-black truncate w-full ${isActive ? 'text-[var(--md-sys-color-on-secondary-container)]' : 'text-[var(--md-sys-color-on-surface)]'}`}>{name}</div>
            <div className="text-[9px] text-[var(--md-sys-color-on-surface-variant)] opacity-70 truncate uppercase tracking-tighter">{typeCfg.label}</div>
         </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[var(--md-sys-color-surface-container-low)]">
      <div className="p-6 pb-2 flex flex-col gap-4 shrink-0">
        <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)] flex items-center gap-2">
                <div className="w-1 h-5 bg-[var(--md-sys-color-primary)] rounded-full" />
                {t('assetManagerTitle')}
            </h2>
            <button 
                onClick={() => setIsBulkMode(!isBulkMode)}
                className={`p-2 rounded-lg text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors ${isBulkMode ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' : ''}`}
                title={t('bulkEdit')}
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
            </button>
        </div>

        <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--md-sys-color-outline)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full bg-[var(--md-sys-color-surface-container-high)] rounded-xl pl-10 pr-4 py-3 text-sm text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-outline)] focus:outline-none focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/50 transition-all border-none"
            />
        </div>

        <button 
            onClick={() => setIsCreating(true)}
            className="w-full py-3 bg-[var(--md-sys-color-primary)] hover:opacity-90 text-[var(--md-sys-color-on-primary)] rounded-xl font-bold text-sm shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M12 4v16m8-8H4" /></svg>
            {t('addAssetBtn')}
        </button>

        <div className="flex flex-wrap gap-1.5 pt-1">
            {filterTabs.map(type => {
                const active = filterType === type;
                const cfg = type === 'all' ? { label: 'All', activeClass: 'bg-indigo-600 text-white' } : getTypeConfig(type as AssetType);
                return (
                    <button 
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all border ${active ? (cfg.activeClass || 'bg-indigo-600 text-white') : 'bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface-variant)] border-[var(--md-sys-color-outline-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
                    >
                        {cfg.label}
                    </button>
                )
            })}
        </div>
      </div>

      <div className="h-px bg-[var(--md-sys-color-outline-variant)] mx-6 my-2" />

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4">
         <div className="grid grid-cols-3 gap-2">
             {filteredAssetNames.map(renderAssetItem)}
         </div>
         {filteredAssetNames.length === 0 && (
             <div className="flex flex-col items-center justify-center py-20 opacity-30">
                 <span className="text-xs font-bold uppercase tracking-widest">{t('noAssetsFound')}</span>
             </div>
         )}
      </div>
    </div>
  );
};
