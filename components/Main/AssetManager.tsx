
import React, { useState, useEffect } from 'react';
import { useAssetManagerInteraction } from '../../hooks/ui/useAssetManagerInteraction';
import { AssetSidebar } from '../AssetManager/AssetSidebar';
import { AssetCreationModal } from '../AssetManager/AssetCreationModal';
import { AssetDetail } from '../AssetManager/AssetDetail';
import { Shot } from '../../types';

interface AssetManagerProps {
  isOpen: boolean;
  onClose: () => void;
  pickerTarget?: { shotId: string, cellIndex?: number, bindingEntity?: string } | null;
  onSelectForTarget?: (assetName: string) => void;
  activeShot?: Shot | null;
}

export const AssetManager: React.FC<AssetManagerProps> = ({ isOpen, onClose, pickerTarget, onSelectForTarget, activeShot }) => {
  const { sidebarProps, creationProps, detailProps, bulkActions, deleteConfirmProps, t } = useAssetManagerInteraction(isOpen, pickerTarget, onSelectForTarget, activeShot);
  
  const [mobileView, setMobileView] = useState<'LIST' | 'DETAIL'>('LIST');

  const handleSelectAsset = (name: string) => {
    sidebarProps.setSelectedAssetName(name);
    setMobileView('DETAIL');
  };

  const handleSetIsCreating = (isCreating: boolean) => {
    sidebarProps.setIsCreating(isCreating);
    if (isCreating) setMobileView('DETAIL');
  };

  const handleMobileBack = () => {
    setMobileView('LIST');
  };

  useEffect(() => {
    if (isOpen && !pickerTarget) setMobileView('LIST');
  }, [isOpen, pickerTarget]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4 md:p-8">
      <div className="bg-[var(--md-sys-color-surface)] w-full h-full max-w-[1600px] max-h-[900px] rounded-[1.75rem] shadow-2xl flex overflow-hidden relative border border-[var(--md-sys-color-outline-variant)]">
        
        <button 
           onClick={onClose}
           className="absolute top-4 right-4 z-[120] p-2 text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] bg-[var(--md-sys-color-surface-container)] hover:bg-[var(--md-sys-color-surface-container-high)] rounded-full transition-all active:scale-95"
           title={t('cancel')}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
            <div className={`
                ${mobileView === 'LIST' ? 'flex' : 'hidden'} 
                md:flex flex-col w-full md:w-[360px] lg:w-[400px] h-full z-10 bg-[var(--md-sys-color-surface-container-low)] border-r border-[var(--md-sys-color-outline-variant)]
            `}>
                <AssetSidebar 
                    {...sidebarProps} 
                    setSelectedAssetName={handleSelectAsset} 
                    setIsCreating={handleSetIsCreating}
                />
            </div>

            <div className={`
                ${mobileView === 'DETAIL' ? 'flex' : 'hidden'} 
                md:flex flex-1 flex-col bg-[var(--md-sys-color-surface)] relative min-w-0 min-h-0 h-full
            `}>
              <AssetCreationModal 
                  {...creationProps} 
                  setIsCreating={(b) => {
                      creationProps.setIsCreating(b);
                      if (!b) setMobileView('LIST');
                  }}
              />
              
              {!detailProps.selectedAssetName && !creationProps.isCreating ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-[var(--md-sys-color-on-surface-variant)] opacity-60">
                      <div className="w-32 h-32 rounded-[2rem] border-2 border-dashed border-[var(--md-sys-color-outline)] flex items-center justify-center mb-6">
                          <div className="w-16 h-16 rounded-xl bg-[var(--md-sys-color-surface-container-high)]" />
                      </div>
                      <p className="text-sm font-medium tracking-widest uppercase">{t('selectAssetPrompt') || 'Please select an asset'}</p>
                  </div>
              ) : (
                 <div className="flex-1 flex flex-col relative min-h-0">
                    <AssetDetail 
                        {...detailProps} 
                        onMobileBack={handleMobileBack}
                    />
                    
                    {pickerTarget && detailProps.selectedAssetName && (
                     <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[60] w-auto animate-in slide-in-from-bottom-6">
                        <button 
                            onClick={() => onSelectForTarget?.(detailProps.selectedAssetName!)}
                            className="px-8 py-3 bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] rounded-full text-sm font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center gap-3"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M5 13l4 4L19 7"/></svg>
                            {pickerTarget.bindingEntity 
                              ? `Associate with '${pickerTarget.bindingEntity}'`
                              : pickerTarget.cellIndex !== undefined 
                                ? t('deployToPanel').replace('{index}', (pickerTarget.cellIndex + 1).toString()) 
                                : t('linkToGlobalShot')}
                        </button>
                     </div>
                    )}
                 </div>
              )}
            </div>
        </div>

        {sidebarProps.isBulkMode && sidebarProps.bulkSelection.size > 0 && (
           <div className="absolute bottom-8 left-8 z-[110] bg-[var(--md-sys-color-inverse-surface)] text-[var(--md-sys-color-inverse-on-surface)] p-4 rounded-xl shadow-xl flex items-center gap-4 animate-in slide-in-from-bottom-4">
              <span className="font-bold px-2">{sidebarProps.bulkSelection.size} Selected</span>
              <button onClick={bulkActions.bulkDelete} className="text-red-300 hover:text-red-200 font-bold uppercase text-xs tracking-wider">{t('deleteAction')}</button>
              <button onClick={() => sidebarProps.setIsBulkMode(false)} className="text-[var(--md-sys-color-inverse-on-surface)] opacity-70 hover:opacity-100 font-bold uppercase text-xs tracking-wider">{t('cancel')}</button>
           </div>
        )}

        {deleteConfirmProps && deleteConfirmProps.isOpen && (
           <div className="absolute inset-0 z-[150] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={deleteConfirmProps.onCancel}>
              <div className="bg-[var(--md-sys-color-surface)] rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4" onClick={e => e.stopPropagation()}>
                  <h3 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">{t('confirmDeleteAsset')}</h3>
                  <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
                      {t('deleteAssetDesc')} <br/><strong>{deleteConfirmProps.assetName}</strong>
                  </p>
                  <div className="flex justify-end gap-2 pt-2">
                      <button onClick={deleteConfirmProps.onCancel} className="px-4 py-2 text-sm font-bold text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary-container)] rounded-full transition-colors">{t('cancel')}</button>
                      <button onClick={deleteConfirmProps.onConfirm} className="px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 rounded-full transition-colors">{t('deleteAsset')}</button>
                  </div>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};
