
export * from './core';
export * from './assets';
export * from './script';
export * from './project';

import { Shot } from './script';
import { AssetType } from './assets';
import { PromptVersion } from './project';
import { AspectRatio, ImageSize } from './core';

/**
 * UI 组件契约 (Contracts)
 */

export interface CustomStyle {
  id: string;
  label: string;
  value: string;
}

export interface IMatrixDirectiveProps {
  editablePrompts: string[];
  originalPrompts: string[];
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  isHistoryOpen: boolean;
  setIsHistoryOpen: (open: boolean) => void;
  isModified: boolean;
  isCurrentModified: boolean;
  isGenerating: boolean;
  isListening: boolean;
  isSupported: boolean;
  copyFeedback: { type: 'single' | 'all' } | null;
  savedVersions: PromptVersion[];
  canUndo: boolean;
  canRedo: boolean;
  
  // Cell Asset Logic
  cellAssets: string[]; // List of asset names linked to current selectedIndex
  allAvailableAssets: string[];
  resolvedAssets: Record<string, string>;
  onAddAssetToCell: (assetName: string) => void;
  onRemoveAssetFromCell: (assetName: string) => void;
  onOpenLibrary?: () => void; // NEW: Trigger for full Asset Manager picker

  // Actions
  onPromptChange: (index: number, value: string) => void;
  onReset: () => void;
  onQuickGenerate: () => void;
  onSaveSnapshot: () => void;
  onRestoreSnapshot: (prompts: string[]) => void;
  onDeleteSnapshot: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleDictation: () => void;
  onCopySingle: () => void;
  onCopyAll: () => void;
  
  // Utils
  formatTime: (ts: number) => string;
}

export interface IAssetStripProps {
  activeShot: Shot;
  shotAssets: string[];
  resolvedAssets: Record<string, string>;
  isPickerOpen: boolean;
  setIsPickerOpen: (open: boolean) => void;
  pickerSearch: string;
  setPickerSearch: (s: string) => void;
  pickerTab: 'all' | AssetType;
  setPickerTab: (t: 'all' | AssetType) => void;
  creationType: AssetType;
  setCreationType: (t: AssetType) => void;
  creationDesc: string;
  setCreationDesc: (s: string) => void;
  isExactMatch: boolean;
  loadingAssets: Set<string>;
  successAssets: Set<string>;
  generatingAssets: Set<string>;
  displayedPickerAssets: string[];
  
  // Actions
  onUpload: (name: string, file: File | null) => void;
  onToggleAssetLink: (name: string) => void;
  onCreateAndLink: () => void;
  onCreateLinkAndGenerate: () => void;
  onRemoveAsset: (name: string) => void;
  onPreview: (url: string, name: string) => void;
  
  // Binding support
  onBindEntity: (entityName: string) => void;
}
