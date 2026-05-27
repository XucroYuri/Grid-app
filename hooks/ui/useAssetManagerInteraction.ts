
import { useState, useMemo, useCallback, useEffect } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { AssetType, AssetDetail, AssetVariant, SceneMetadata, Shot } from '../../types';

/**
 * [LOGIC TEAM]
 * GCDir Asset Manager Logic Core v3.1
 * - Removed Image Generation capabilities
 * - Improved Asset Image Resolution
 */
export function useAssetManagerInteraction(
  isOpen: boolean,
  pickerTarget?: { shotId: string, cellIndex?: number, bindingEntity?: string } | null,
  onSelectForTarget?: (assetName: string) => void,
  activeShot?: Shot | null
) {
  const { 
    lang, currentProject, addAsset, updateAssetRef, deleteAssetGlobally,
    setActiveAssetVariant, deleteAssetVariant, updateAssetTags, 
    updateAssetDescription, updateAssetMetadata,
    addAssetToCell, blobUrlCache, resolvedAssetMap
  } = useGlobalContext();
  
  const t = useTranslation(lang);

  // --- Sidebar State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | AssetType>('all');
  const [selectedAssetName, setSelectedAssetName] = useState<string | null>(null);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [bulkSelection, setBulkSelection] = useState<Set<string>>(new Set());

  // --- Creation State ---
  const [isCreating, setIsCreating] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetType, setNewAssetType] = useState<AssetType>('character');
  const [newAssetDesc, setNewAssetDesc] = useState('');
  const [newAssetFile, setNewAssetFile] = useState<File | null>(null);
  const [creationPreviewUrl, setCreationPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Scene Specific Creation Fields
  const [newSceneLoc, setNewSceneLoc] = useState('');
  const [newSceneTime, setNewSceneTime] = useState('');
  const [newSceneMood, setNewSceneMood] = useState('');

  // --- Detail View State ---
  const [viewIndex, setViewIndex] = useState(0);

  // --- Delete Confirmation ---
  const [deleteConfirm, setDeleteConfirm] = useState<{isOpen: boolean, assetName: string} | null>(null);

  // --- Derived Data ---
  const assets = currentProject?.assets || {};
  
  const filteredAssetNames = useMemo(() => {
    return Object.keys(assets).filter(name => {
      const asset = assets[name];
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          asset.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || asset.type === filterType;
      return matchesSearch && matchesType;
    }).sort();
  }, [assets, searchQuery, filterType]);

  const selectedAsset = selectedAssetName ? assets[selectedAssetName] : null;
  const variants = useMemo(() => selectedAsset?.variants || [], [selectedAsset]);
  const currentVariant = variants[viewIndex];
  
  const resolveUrl = (storageId: string | undefined) => {
      if (!storageId) return null;
      if (storageId.startsWith('http') || storageId.startsWith('blob:')) return storageId;
      return blobUrlCache[storageId] || null;
  };

  const currentImgUrl = useMemo(() => {
    if (currentVariant) return resolveUrl(currentVariant.storageId);
    return resolveUrl(selectedAsset?.storageId);
  }, [currentVariant, selectedAsset, blobUrlCache]);

  // Sync view index when selection changes
  useEffect(() => {
    if (selectedAsset?.activeVariantId && variants.length > 0) {
        const idx = variants.findIndex(v => v.id === selectedAsset.activeVariantId);
        if (idx !== -1) setViewIndex(idx);
        else setViewIndex(variants.length - 1);
    } else {
        setViewIndex(variants.length > 0 ? variants.length - 1 : 0);
    }
  }, [selectedAssetName, variants.length]);

  const resetCreationForm = useCallback(() => {
    setNewAssetName('');
    setNewAssetType('character');
    setNewAssetDesc('');
    setNewAssetFile(null);
    setCreationPreviewUrl(null);
    setNewSceneLoc('');
    setNewSceneTime('');
    setNewSceneMood('');
  }, []);

  useEffect(() => {
    if (newAssetFile) {
      const url = URL.createObjectURL(newAssetFile);
      setCreationPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [newAssetFile]);

  // --- Handlers ---

  const handleCreate = async () => {
    if (!newAssetName.trim()) return;
    setIsSubmitting(true);
    try {
      const sceneMeta = newAssetType === 'scene' ? {
          location: newSceneLoc.trim(),
          timeOfDay: newSceneTime.trim(),
          mood: newSceneMood.trim()
      } : undefined;

      await addAsset(newAssetName.trim(), newAssetType, newAssetDesc.trim(), sceneMeta);
      
      if (newAssetFile) {
        await updateAssetRef(newAssetName.trim(), newAssetFile, newAssetType);
      }
      setSelectedAssetName(newAssetName.trim());
      setIsCreating(false);
      resetCreationForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeConfig = (type: AssetType) => {
    const configs: Record<AssetType, any> = {
        character: { color: 'indigo', bg: 'bg-indigo-500', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', label: t('typeCharacter'), btnClass: 'bg-indigo-600 hover:bg-indigo-500' },
        scene: { color: 'emerald', bg: 'bg-emerald-500', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z', label: t('typeScene'), btnClass: 'bg-emerald-600 hover:bg-emerald-500' },
        prop: { color: 'amber', bg: 'bg-amber-500', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', label: t('typeProp'), btnClass: 'bg-amber-600 hover:bg-amber-500' },
        video: { color: 'rose', bg: 'bg-rose-500', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', label: t('typeVideo'), btnClass: 'bg-rose-600 hover:bg-rose-500' },
        storyboard: { color: 'violet', bg: 'bg-violet-500', icon: 'M15 10', label: t('typeStoryboard'), btnClass: '' },
        storyboard_cell: { color: 'pink', bg: 'bg-pink-500', icon: 'M4 6', label: t('typeStoryboardCell'), btnClass: '' },
        image_combine: { color: 'cyan', bg: 'bg-cyan-500', icon: 'M4 5', label: t('typeImageCombine'), btnClass: '' }
    };
    return configs[type] || configs.character;
  };

  const targetLinkedAssets = useMemo(() => {
    const linked = new Set<string>();
    if (activeShot) {
      if (activeShot.characters) {
        activeShot.characters.forEach(c => linked.add(c));
      }
      if (activeShot.cell_assets) {
        activeShot.cell_assets.forEach(cell => {
          if (cell) cell.forEach(c => linked.add(c));
        });
      }
    }
    return linked;
  }, [activeShot]);

  return {
    sidebarProps: {
      searchQuery, setSearchQuery,
      filterType, setFilterType,
      setIsCreating,
      filteredAssetNames,
      selectedAssetName, setSelectedAssetName,
      isBulkMode, setIsBulkMode,
      bulkSelection, toggleBulkSelection: (name: string) => {
        setBulkSelection(prev => {
            const next = new Set(prev);
            if (next.has(name)) next.delete(name);
            else next.add(name);
            return next;
        });
      },
      assets,
      resolvedAssetMap, // Passed for Thumbnail resolution
      getTypeConfig,
      targetLinkedAssets,
      t, lang
    },
    creationProps: {
      isCreating, setIsCreating,
      newAssetName, setNewAssetName,
      newAssetType, setNewAssetType,
      newAssetDesc, setNewAssetDesc,
      newAssetFile, setNewAssetFile,
      newSceneLoc, setNewSceneLoc,
      newSceneTime, setNewSceneTime,
      newSceneMood, setNewSceneMood,
      previewUrl: creationPreviewUrl,
      handleCreate,
      resetForm: resetCreationForm,
      isSubmitting,
      getPlaceholder: (type: AssetType) => `${t('describePrompt')} (${type}...)`,
      t
    },
    detailProps: {
      selectedAssetName, selectedAsset,
      selectedTypeConfig: selectedAsset ? getTypeConfig(selectedAsset.type) : {} as any,
      variants, viewIndex, setViewIndex,
      currentVariant, currentImgUrl,
      handleUpload: (file: File) => selectedAssetName && updateAssetRef(selectedAssetName, file, assets[selectedAssetName].type),
      handleDeleteAsset: () => selectedAssetName && setDeleteConfirm({isOpen: true, assetName: selectedAssetName}),
      handleDeleteVariant: () => selectedAssetName && currentVariant && deleteAssetVariant(selectedAssetName, currentVariant.id),
      setActiveAssetVariant,
      updateAssetTags, updateAssetDescription, updateAssetMetadata,
      cycleView: (dir: number) => {
          const next = viewIndex + dir;
          if (next >= 0 && next < variants.length) setViewIndex(next);
          else if (next < 0) setViewIndex(variants.length - 1);
          else setViewIndex(0);
      },
      t, pickerTarget, onSelectForTarget,
      handleToggleCellLink: (idx: number) => {
          if (!pickerTarget?.shotId || !selectedAssetName) return;
          addAssetToCell(pickerTarget.shotId, idx, selectedAssetName);
      },
      onMobileBack: () => setSelectedAssetName(null)
    },
    bulkActions: {
      bulkDelete: async () => {
          for (const name of Array.from(bulkSelection)) {
              await deleteAssetGlobally(name);
          }
          setBulkSelection(new Set());
          setIsBulkMode(false);
      }
    },
    deleteConfirmProps: {
        isOpen: !!deleteConfirm,
        assetName: deleteConfirm?.assetName || '',
        onConfirm: async () => {
            if (deleteConfirm) {
                await deleteAssetGlobally(deleteConfirm.assetName);
                setDeleteConfirm(null);
                setSelectedAssetName(null);
            }
        },
        onCancel: () => setDeleteConfirm(null)
    },
    t
  };
}
