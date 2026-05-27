
import { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { AssetType, Shot, AssetTypeConfig } from '../../types';

// Validation Constants (Synchronized with Manager)
const MAX_FILE_SIZE_MB = 50; // Increased for Video
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];

const validateAssetFile = (file: File, t: (key: any) => string): boolean => {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        alert(t('errFileType') || "Invalid file type. Only JPG, PNG, WEBP, GIF, MP4 allowed.");
        return false;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        alert(t('errFileSize') || "File too large. Max 50MB.");
        return false;
    }
    return true;
};

export function useAssetStripInteraction(
  activeShot: Shot,
  resolvedAssets: Record<string, string>,
  onUploadAsset: (name: string, file: File | null) => void,
  onAddAssetToShot: (name: string) => void,
  onRemoveAssetFromShot: (name: string) => void
) {
  const { currentProject, addAsset, lang } = useGlobalContext();
  const t = useTranslation(lang);
  
  // State
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerTab, setPickerTab] = useState<'all' | AssetType>('all');
  const [creationType, setCreationType] = useState<AssetType>('character');
  const [creationDesc, setCreationDesc] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);

  // Asset Upload Feedback State
  const [loadingAssets, setLoadingAssets] = useState<Set<string>>(new Set());
  const [successAssets, setSuccessAssets] = useState<Set<string>>(new Set());
  const prevAssetsRef = useRef(resolvedAssets);

  // Feedback Loop for Uploads
  useEffect(() => {
    const prev = prevAssetsRef.current;
    const changed = new Set<string>();
    Object.keys(resolvedAssets).forEach(key => {
        if (prev[key] !== resolvedAssets[key]) changed.add(key);
    });

    if (changed.size > 0) {
        setLoadingAssets(prevLoading => {
            const next = new Set(prevLoading);
            changed.forEach(k => next.delete(k));
            return next;
        });
        setSuccessAssets(prevSuccess => {
            const next = new Set(prevSuccess);
            changed.forEach(k => next.add(k));
            return next;
        });
        setTimeout(() => {
            setSuccessAssets(prevSuccess => {
                const next = new Set(prevSuccess);
                changed.forEach(k => next.delete(k));
                return next;
            });
        }, 2500);
    }
    prevAssetsRef.current = resolvedAssets;
  }, [resolvedAssets]);

  // Click Outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    if (isPickerOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isPickerOpen]);

  // Sync creation type
  useEffect(() => {
    if (pickerTab !== 'all') {
        setCreationType(pickerTab);
    }
  }, [pickerTab]);

  // Derived Data
  const shotAssets = useMemo(() => activeShot.characters || [], [activeShot.characters]);
  const allAssets = useMemo(() => currentProject?.assets || {}, [currentProject?.assets]);
  
  const availableAssets = useMemo(() => {
    const names = Object.keys(allAssets);
    if (!pickerSearch) {
       return names.sort((a, b) => a.localeCompare(b));
    }
    
    const searchLower = pickerSearch.toLowerCase();
    return names
      .filter(name => {
        const matchesName = name.toLowerCase().includes(searchLower);
        const matchesDesc = allAssets[name]?.description?.toLowerCase().includes(searchLower);
        return matchesName || matchesDesc;
      })
      .sort((a, b) => a.localeCompare(b));
  }, [allAssets, pickerSearch]);

  const getAssetType = (name: string) => allAssets[name]?.type || 'character';

  const displayedPickerAssets = useMemo(() => {
    if (pickerTab === 'all') return availableAssets;
    return availableAssets.filter(n => getAssetType(n) === pickerTab);
  }, [availableAssets, pickerTab, allAssets]);

  const isExactMatch = useMemo(() => {
      return Object.keys(allAssets).some(n => n.toLowerCase() === pickerSearch.trim().toLowerCase());
  }, [allAssets, pickerSearch]);

  // Handlers
  const handleUploadWrapper = useCallback((name: string, file: File | null) => {
      if (file) {
          if (!validateAssetFile(file, t)) return;
          setLoadingAssets(prev => new Set(prev).add(name));
          onUploadAsset(name, file);
      }
  }, [onUploadAsset, t]);

  const handleCreateAndLink = async () => {
     const name = pickerSearch.trim();
     if (!name) return;
     
     if (!allAssets[name]) {
         await addAsset(name, creationType, creationDesc.trim());
     }
     
     onAddAssetToShot(name);
     
     setPickerSearch('');
     setCreationDesc('');
  };

  const handleToggleAsset = (name: string) => {
    if (shotAssets.includes(name)) onRemoveAssetFromShot(name);
    else onAddAssetToShot(name);
  };

  // Helper for UI
  const getAssetTypeConfig = (nameOrType: string | AssetType): AssetTypeConfig => {
      let type: AssetType = 'character';
      if (['character', 'scene', 'prop', 'storyboard', 'storyboard_cell', 'image_combine', 'video'].includes(nameOrType)) type = nameOrType as AssetType;
      else type = getAssetType(nameOrType);

      switch(type) {
          case 'scene': return { 
              color: 'emerald',
              bg: 'bg-emerald-500', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
              border: 'border-emerald-500/40', activeClass: 'bg-emerald-600 border-emerald-500 text-white', btnClass: 'bg-emerald-600 hover:bg-emerald-500',
              label: t('typeScene')
          };
          case 'prop': return { 
              color: 'amber',
              bg: 'bg-amber-500', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
              border: 'border-amber-500/40', activeClass: 'bg-amber-600 border-amber-500 text-white', btnClass: 'bg-amber-600 hover:bg-amber-500',
              label: t('typeProp')
          };
          case 'storyboard': return {
              color: 'violet',
              bg: 'bg-violet-500', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
              border: 'border-violet-500/40', activeClass: 'bg-violet-600 border-violet-500 text-white', btnClass: 'bg-violet-600 hover:bg-violet-600',
              label: t('typeStoryboard')
          };
          case 'storyboard_cell': return {
              color: 'pink',
              bg: 'bg-pink-500', icon: 'M4 6a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
              border: 'border-pink-500/40', activeClass: 'bg-pink-600 border-pink-500 text-white', btnClass: 'bg-pink-600 hover:bg-pink-500',
              label: t('typeStoryboardCell')
          };
          case 'image_combine': return {
              color: 'cyan',
              bg: 'bg-cyan-500', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
              border: 'border-cyan-500/40', activeClass: 'bg-cyan-600 border-cyan-500 text-white', btnClass: 'bg-cyan-600 hover:bg-cyan-500',
              label: t('typeImageCombine')
          };
          case 'video': return {
              color: 'rose',
              bg: 'bg-rose-500', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
              border: 'border-rose-500/40', activeClass: 'bg-rose-600 border-rose-500 text-white', btnClass: 'bg-rose-600 hover:bg-rose-500',
              label: t('typeVideo')
          };
          default: return { 
              color: 'indigo',
              bg: 'bg-indigo-500', icon: 'M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z',
              border: 'border-indigo-500/40', activeClass: 'bg-indigo-600 border-indigo-500 text-white', btnClass: 'bg-indigo-600 hover:bg-indigo-500',
              label: t('typeCharacter')
          };
      }
  };

  const getPlaceholder = (type: AssetType) => {
    const typeLabel = t(`type${type.charAt(0).toUpperCase() + type.slice(1).replace(/_([a-z])/g, (m, c) => c.toUpperCase())}` as any) || type;
    return `${t('describePrompt')} (${typeLabel}...)`;
  };

  return {
    isPickerOpen, setIsPickerOpen,
    pickerSearch, setPickerSearch,
    pickerTab, setPickerTab,
    creationType, setCreationType,
    creationDesc, setCreationDesc,
    pickerRef,
    
    loadingAssets, successAssets, 
    
    shotAssets, displayedPickerAssets, isExactMatch,
    
    handleUploadWrapper,
    handleCreateAndLink,
    handleToggleAsset,
    
    getAssetTypeConfig,
    getPlaceholder,
    t, lang
  };
}
