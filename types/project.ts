
import { AspectRatio, ImageSize } from './core';
import { ScriptAnalysis } from './script';
import { AssetDetail, CharacterDetail } from './assets';

// Lightweight Metadata (LocalStorage)
export interface HistoryMetadata {
  id: string;
  ownerId: string; // NEW: Ownership
  version: number; // NEW: OCC
  lastModifiedBy?: string; // NEW: Audit
  timestamp: number;
  script: string;
  title: string;
  summary: string;
  style: string;
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  shotCount: number;
  thumbnailUrl?: string;
}

// Snapshot of parameters used for a specific shot generation
export interface ShotGenerationMeta {
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  style: string;
  timestamp: number;
}

// NEW: Video Generation Metadata
export interface VideoGenerationMeta {
  prompt: string;
  baseImageUsed: boolean;
  timestamp: number;
  model: string;
  providerId?: string; // Architecture Upgrade: Track provider
  generationParams?: any; // Architecture Upgrade: Store specific params
}

export interface PromptVersion {
  id: string;
  timestamp: number;
  prompts: string[];
  label?: string;
}

// Full Project State (IndexedDB)
export interface FullProjectState {
  version: number; // NEW: Internal Version Counter
  ownerId: string; // NEW: Project Owner
  metadata: HistoryMetadata;
  analysis: ScriptAnalysis;
  storyboardMap: Record<string, string>; // shot_id -> ObjectStorageKey (UUID)
  videoMap?: Record<string, string>; // shot_id -> ObjectStorageKey (UUID) for Video
  
  shotMetadata?: Record<string, ShotGenerationMeta>; 
  videoMetadata?: Record<string, VideoGenerationMeta>; // NEW: Video Metadata
  
  // Unified Asset System
  assets: Record<string, AssetDetail>; 
  
  // Prompt Versioning
  promptVersions?: Record<string, PromptVersion[]>;
  
  // Private Notes
  shotNotes?: Record<string, string>; // shot_id -> note text

  // Legacy fields for migration
  characterRefMap?: Record<string, string>; 
  manualCharacters?: string[];
  characterDetails?: Record<string, CharacterDetail>; 
}

// Segregated Interfaces for Infrastructure Independence
export interface IImageRepository {
  save(blob: Blob): Promise<string>; // Returns UUID/Key
  load(key: string): Promise<Blob | null>;
  delete(key: string): Promise<void>;
}

export interface IProjectRepository {
  saveProjectState(id: string, state: FullProjectState): Promise<void>;
  loadProjectState(id: string): Promise<FullProjectState | null>;
  deleteProjectState(id: string): Promise<void>;
}

// Alias for List View compatibility
export type HistoryItem = HistoryMetadata;
