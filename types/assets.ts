
export type AssetType = 'character' | 'scene' | 'prop' | 'storyboard' | 'storyboard_cell' | 'image_combine' | 'video';

export interface AssetGenConfig {
  promptOverride?: string;
  style?: string;
  aspectRatio?: '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
  imageSize?: '1K' | '2K' | '4K';
  referenceImages?: string[]; // Array of base64 strings for structure/pose
  styleReferenceImage?: string; // Single base64 string for Art Style DNA
}

export interface AssetReference {
  name: string;
  image?: string; // base64
  storageId?: string;
  type?: AssetType;
}

export interface AssetVariant {
  id: string;
  storageId: string;
  timestamp: number;
  source: 'upload' | 'ai-gen';
  config?: AssetGenConfig;
}

export interface SceneMetadata {
  location?: string;
  timeOfDay?: string;
  mood?: string;
}

export interface AssetDetail {
  type: AssetType;
  description: string;
  storageId?: string; 
  variants?: AssetVariant[];
  activeVariantId?: string;
  tags?: string[];
  sceneMetadata?: SceneMetadata;
}

/**
 * Legacy Character Detail interface for migration support as required by types/project.ts.
 */
export interface CharacterDetail {
  description: string;
}

export interface AssetTypeConfig {
  color: string;
  icon: string;
  label: string;
  bg: string;
  border: string;
  activeClass: string;
  btnClass: string;
}
