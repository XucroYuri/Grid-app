
export type Language = 'zh' | 'en';

export enum AspectRatio {
  RATIO_16_9 = '16:9',
  RATIO_4_3 = '4:3',
  RATIO_1_1 = '1:1',
  RATIO_3_4 = '3:4',
  RATIO_9_16 = '9:16',
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K',
}

// User Identity
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'director' | 'viewer';
  color: string;
}

// Global Task Classification
export type TaskType = 'REASONING' | 'RENDERING' | 'ANALYSIS';
export type TaskModule = 'SCRIPT' | 'STORYBOARD' | 'ASSETS' | 'SYSTEM'; 
export type TaskPriority = 'HIGH' | 'LOW';

export interface TaskPayload {
  id: string;
  ownerId: string;
  type: TaskType;
  module: TaskModule;
  label: string;
  priority: TaskPriority;
  tag?: string;
  timestamp: number;
  progress?: number; 
  metadata?: Record<string, any>; 
}

// Snapshot of queue state for UI consumption
export interface GlobalTaskStatus {
  globalStats: {
    activeReasoning: number;
    activeRendering: number;
    activeAnalysis: number;
    totalQueued: number;
  };
  userStats: {
    activeReasoning: number;
    activeRendering: number;
    activeAnalysis: number;
    myQueued: number;
  };
  activeDetails: TaskPayload[];
  queuedDetails: TaskPayload[];
}

export interface Collaborator {
  id: string;
  name: string;
  color: string;
  lastActive: number;
  isGenerating?: boolean;
}
