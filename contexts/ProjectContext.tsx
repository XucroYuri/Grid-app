
import React, { createContext, useContext, ReactNode, useCallback, useMemo, useRef } from 'react';
import { useHistoryManager } from '../hooks/useHistoryManager';
import { useCollaboration } from '../hooks/useCollaboration';
import { useAuth } from './AuthContext';
import { FullProjectState, ScriptAnalysis, Collaborator, AssetType, SceneMetadata, VideoGenerationMeta } from '../types';
import { useUIConfigContext } from './UIConfigContext';

type ProjectContextType = ReturnType<typeof useHistoryManager> & {
  isLive: boolean;
  collaborators: Collaborator[];
  toggleLive: () => void;
  isReadOnly: boolean;
  // Specific Actions
  updateAssetTags: (name: string, tags: string[]) => void;
  updateAssetMetadata: (name: string, meta: SceneMetadata) => void;
  bulkUpdateAssets: (names: string[], updates: { type?: AssetType; tags?: string[] }) => void;
  updateCellDirective: (shotId: string, cellIndex: number, key: 'camera' | 'lighting' | 'mood', value: string) => void;
  savePromptVersion: (shotId: string, prompts: string[]) => Promise<void>;
  deletePromptVersion: (shotId: string, versionId: string) => Promise<void>;
  updateShotNote: (shotId: string, note: string) => Promise<void>;
  bindAssetToEntity: (entityName: string, assetName: string | null) => Promise<void>;
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { setScript } = useUIConfigContext();
  const historyManager = useHistoryManager(user || undefined);
  
  const isBroadcastingRef = useRef(false);

  // Sync Logic for Collab
  const handleRemoteStateChange = useCallback((remoteState: Partial<FullProjectState>) => {
      // Logic to merge remote state into local historyManager via modifyProject
      if (remoteState.metadata && historyManager.currentProject) {
          // historyManager.modifyProject(prev => ({ ...prev, ...remoteState }));
      }
  }, [historyManager]);

  const collab = useCollaboration(
      historyManager.currentProject?.metadata.id || null, 
      user || null, 
      handleRemoteStateChange
  );

  const isReadOnly = useMemo(() => {
      if (historyManager.currentProject && user) {
          const owner = historyManager.currentProject.ownerId;
          if (owner === 'anonymous' || owner === 'legacy_owner') return false;
          return owner !== user.id;
      }
      return false;
  }, [user, historyManager.currentProject]);

  const toggleLive = () => {
      if (collab.isLive) collab.leaveRoom();
      else if (historyManager.currentProject) collab.joinRoom(historyManager.currentProject.metadata.id);
  };

  const withSafeCheck = useCallback(async function<T>(fn: () => Promise<T>): Promise<T | undefined> {
      if (isReadOnly) {
          console.warn("Operation blocked: Read-only mode.");
          return undefined;
      }
      return await fn();
  }, [isReadOnly]);

  // --- Wrapped Actions ---

  const updateAssetTags = useCallback((name: string, tags: string[]) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => ({
            ...proj,
            assets: { ...proj.assets, [name]: { ...proj.assets[name], tags } }
        }));
        if (collab.isLive) collab.broadcastChange('assets', historyManager.currentProject?.assets);
    }), [historyManager, collab, withSafeCheck]);

  const updateAssetDescriptionWrapper = useCallback((name: string, description: string) => 
    withSafeCheck(async () => {
        await historyManager.updateAssetDescription(name, description);
        if (collab.isLive) collab.broadcastChange('assets', historyManager.currentProject?.assets);
    }), [historyManager, collab, withSafeCheck]);

  const updateAssetMetadata = useCallback((name: string, meta: SceneMetadata) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => ({
            ...proj,
            assets: { 
                ...proj.assets, 
                [name]: { 
                    ...proj.assets[name], 
                    sceneMetadata: { ...(proj.assets[name].sceneMetadata || {}), ...meta } 
                } 
            }
        }));
        if (collab.isLive) collab.broadcastChange('assets', historyManager.currentProject?.assets);
    }), [historyManager, collab, withSafeCheck]);

  const bulkUpdateAssets = useCallback((names: string[], updates: { type?: AssetType; tags?: string[] }) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => {
            const newAssets = { ...proj.assets };
            names.forEach(name => {
                if (newAssets[name]) {
                    newAssets[name] = { 
                        ...newAssets[name], 
                        ...(updates.type ? { type: updates.type } : {}),
                        ...(updates.tags ? { tags: updates.tags } : {})
                    };
                }
            });
            return { ...proj, assets: newAssets };
        });
        if (collab.isLive) collab.broadcastChange('assets', historyManager.currentProject?.assets);
    }), [historyManager, collab, withSafeCheck]);

  const updateCellDirective = useCallback((shotId: string, cellIndex: number, key: 'camera' | 'lighting' | 'mood', value: string) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => {
            const newAnalysis = JSON.parse(JSON.stringify(proj.analysis));
            for (const s of newAnalysis.scenes) {
                for (const b of s.beats) {
                    const shot = b.shots?.find((sh: any) => sh.shot_id === shotId);
                    if (shot) {
                        if (!shot.cell_directives) shot.cell_directives = Array(9).fill(null);
                        if (!shot.cell_directives[cellIndex]) shot.cell_directives[cellIndex] = {};
                        shot.cell_directives[cellIndex][key] = value;
                        return { ...proj, analysis: newAnalysis };
                    }
                }
            }
            return proj;
        });
    }), [historyManager, withSafeCheck]);

  const savePromptVersion = useCallback(async (shotId: string, prompts: string[]) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => {
            const currentVersions = proj.promptVersions?.[shotId] || [];
            const newVersion = { id: crypto.randomUUID(), timestamp: Date.now(), prompts };
            return {
                ...proj,
                promptVersions: { ...proj.promptVersions, [shotId]: [newVersion, ...currentVersions].slice(0, 10) }
            };
        });
    }), [historyManager, withSafeCheck]);

  const deletePromptVersion = useCallback(async (shotId: string, versionId: string) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => {
            const currentVersions = proj.promptVersions?.[shotId] || [];
            return {
                ...proj,
                promptVersions: { ...proj.promptVersions, [shotId]: currentVersions.filter(v => v.id !== versionId) }
            };
        });
    }), [historyManager, withSafeCheck]);

  const updateShotNote = useCallback(async (shotId: string, note: string) => 
    withSafeCheck(async () => {
        await historyManager.modifyProject(proj => ({
            ...proj,
            shotNotes: { ...proj.shotNotes, [shotId]: note }
        }));
    }), [historyManager, withSafeCheck]);

  const bindAssetToEntity = useCallback(async (entityName: string, assetName: string | null) => 
    withSafeCheck(async () => {
        await historyManager.bindAssetToEntity(entityName, assetName);
        if (collab.isLive) collab.broadcastChange('characterRefMap', historyManager.currentProject?.characterRefMap);
    }), [historyManager, collab, withSafeCheck]);

  // Wrap base history methods
  const wrappedAddAsset = useCallback((...args: Parameters<typeof historyManager.addAsset>) => 
      withSafeCheck(() => historyManager.addAsset(...args)), [historyManager, withSafeCheck]);
  
  const wrappedAddAssetToShot = useCallback((...args: Parameters<typeof historyManager.addAssetToShot>) => 
      withSafeCheck(() => historyManager.addAssetToShot(...args)), [historyManager, withSafeCheck]);

  const wrappedRemoveAssetFromShot = useCallback((...args: Parameters<typeof historyManager.removeAssetFromShot>) => 
      withSafeCheck(() => historyManager.removeAssetFromShot(...args)), [historyManager, withSafeCheck]);

  const wrappedUpdateAssetRef = useCallback((...args: Parameters<typeof historyManager.updateAssetRef>) => 
      withSafeCheck(() => historyManager.updateAssetRef(...args)), [historyManager, withSafeCheck]);

  const wrappedAddAssetToCell = useCallback((...args: Parameters<typeof historyManager.addAssetToCell>) => 
      withSafeCheck(() => historyManager.addAssetToCell(...args)), [historyManager, withSafeCheck]);

  const wrappedRemoveAssetFromCell = useCallback((...args: Parameters<typeof historyManager.removeAssetFromCell>) => 
      withSafeCheck(() => historyManager.removeAssetFromCell(...args)), [historyManager, withSafeCheck]);

  const wrappedSaveShotVideo = useCallback((...args: Parameters<typeof historyManager.saveShotVideo>) => 
      withSafeCheck(() => historyManager.saveShotVideo(...args)), [historyManager, withSafeCheck]);

  const wrappedUpdateShotDuration = useCallback((...args: Parameters<typeof historyManager.updateShotDuration>) =>
      withSafeCheck(() => historyManager.updateShotDuration(...args)), [historyManager, withSafeCheck]);

  const wrappedReorderShot = useCallback((...args: Parameters<typeof historyManager.reorderShot>) =>
      withSafeCheck(() => historyManager.reorderShot(...args)), [historyManager, withSafeCheck]);

  const wrappedModifyProject = useCallback((...args: Parameters<typeof historyManager.modifyProject>) =>
      withSafeCheck(() => historyManager.modifyProject(...args)), [historyManager, withSafeCheck]);

  const wrappedUpdateAnalysisForProject = useCallback((...args: Parameters<typeof historyManager.updateAnalysisForProject>) =>
      withSafeCheck(() => historyManager.updateAnalysisForProject(...args)), [historyManager, withSafeCheck]);

  const value = {
    ...historyManager,
    modifyProject: wrappedModifyProject,
    // Override with guarded versions
    addAsset: wrappedAddAsset,
    addAssetToShot: wrappedAddAssetToShot,
    removeAssetFromShot: wrappedRemoveAssetFromShot,
    updateAssetRef: wrappedUpdateAssetRef,
    updateAssetDescription: updateAssetDescriptionWrapper,
    addAssetToCell: wrappedAddAssetToCell,
    removeAssetFromCell: wrappedRemoveAssetFromCell,
    saveShotVideo: wrappedSaveShotVideo as unknown as typeof historyManager.saveShotVideo,
    updateShotDuration: wrappedUpdateShotDuration,
    reorderShot: wrappedReorderShot,
    updateAnalysisForProject: wrappedUpdateAnalysisForProject,
    // Collab
    isLive: collab.isLive,
    collaborators: collab.collaborators,
    toggleLive,
    isReadOnly,
    // New Actions
    updateAssetTags,
    updateAssetMetadata,
    bulkUpdateAssets,
    updateCellDirective,
    savePromptVersion,
    deletePromptVersion,
    updateShotNote,
    bindAssetToEntity
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjectContext = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProjectContext must be used within ProjectProvider");
  }
  return context;
};
