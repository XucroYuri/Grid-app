
import { HistoryMetadata, FullProjectState, ScriptAnalysis, AssetDetail, ShotGenerationMeta, AspectRatio, ImageSize, PromptVersion, User } from '../types';
import { imageRepository, base64ToBlob } from '../services/storage/imageRepository';

const META_STORAGE_KEY = 'gc-history-meta-v2';

// Helper to create small thumbnail for localStorage
const createThumbnail = (base64: string, maxWidth = 100): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const aspect = img.height / img.width;
      canvas.width = maxWidth;
      canvas.height = maxWidth * aspect;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.5));
      } else {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = base64;
  });
};

export interface PortableProject {
  version: string;
  metadata: HistoryMetadata;
  analysis: ScriptAnalysis;
  assets?: Record<string, AssetDetail>;
  shotMetadata?: Record<string, ShotGenerationMeta>;
  shotNotes?: Record<string, string>;
  promptVersions?: Record<string, PromptVersion[]>;
  manualCharacters?: string[]; // Legacy
  characterDetails?: Record<string, { description: string }>; // Legacy
  fileAssets: {
    storyboards: Record<string, string>;
    assets: Record<string, string>;
    characters?: Record<string, string>; // Legacy
  };
}

export function useProjectPersistence(currentUser?: User) {
  
  const getMetaList = (): HistoryMetadata[] => {
    try {
      const saved = localStorage.getItem(META_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load history metadata", e);
      return [];
    }
  };

  const saveMetaList = (list: HistoryMetadata[]) => {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(list));
  };

  const clearMetaList = () => {
    localStorage.removeItem(META_STORAGE_KEY);
  };

  const createNewProject = async (
    script: string,
    analysis: ScriptAnalysis,
    style: string,
    aspectRatio: AspectRatio,
    imageSize: ImageSize
  ): Promise<FullProjectState> => {
    const id = crypto.randomUUID();
    const currentUserId = currentUser?.id || 'anonymous';
    
    // [SAFETY] Check for valid analysis structure to prevent crashes
    const title = analysis?.script_meta?.title || "Untitled Episode";
    const summary = analysis?.script_meta?.summary || "";

    const newMeta: HistoryMetadata = {
      id,
      ownerId: currentUserId,
      version: 1,
      lastModifiedBy: currentUserId,
      timestamp: Date.now(),
      script: script.substring(0, 100) + '...',
      title,
      summary,
      style,
      aspectRatio,
      imageSize,
      shotCount: 0
    };

    // Hydrate Assets from Analysis
    const initialAssets: Record<string, AssetDetail> = {};
    if (analysis && analysis.extracted_assets) {
      analysis.extracted_assets.forEach(a => {
        initialAssets[a.name] = {
          type: a.type,
          description: a.description,
          tags: ['AI_EXTRACTED']
        };
      });
    }

    const newState: FullProjectState = {
      version: 1,
      ownerId: currentUserId,
      metadata: newMeta,
      analysis: analysis || { script_meta: { title: "Error", summary: "Failed" }, scenes: [] },
      storyboardMap: {},
      assets: initialAssets,
      shotMetadata: {},
      shotNotes: {},
      promptVersions: {}
    };

    await imageRepository.saveProjectState(id, newState);
    return newState;
  };

  const loadProjectState = async (id: string): Promise<FullProjectState | null> => {
    try {
      const projectState = await imageRepository.loadProjectState(id);
      if (!projectState) return null;

      // --- MIGRATION LOGIC (V1 -> V2 -> MultiUser) ---
      if (!projectState.ownerId) projectState.ownerId = 'legacy_owner';
      if (!projectState.version) projectState.version = 1;
      if (!projectState.metadata.ownerId) projectState.metadata.ownerId = 'legacy_owner';
      if (!projectState.metadata.version) projectState.metadata.version = 1;

      // 2. Asset System Migration
      if (!projectState.assets) {
        projectState.assets = {};
        if (projectState.characterRefMap) {
          Object.entries(projectState.characterRefMap).forEach(([name, storageId]) => {
             if (!projectState.assets[name]) {
               projectState.assets[name] = { type: 'character', description: '', storageId };
             }
          });
        }
        if (projectState.manualCharacters) {
          projectState.manualCharacters.forEach(name => {
            if (!projectState.assets[name]) {
              projectState.assets[name] = { type: 'character', description: '' };
            }
          });
        }
        if (projectState.characterDetails) {
          Object.entries(projectState.characterDetails).forEach(([name, det]) => {
            if (projectState.assets[name]) {
              projectState.assets[name].description = det.description;
            } else {
               projectState.assets[name] = { type: 'character', description: det.description };
            }
          });
        }
      }
      
      if (!projectState.shotNotes) projectState.shotNotes = {};
      if (!projectState.promptVersions) projectState.promptVersions = {};
      if (!projectState.shotMetadata) projectState.shotMetadata = {};
      
      return projectState;
    } catch (e) {
      console.error("Failed to load project", e);
      return null;
    }
  };

  const saveProjectState = async (project: FullProjectState) => {
    const currentOnDisk = await imageRepository.loadProjectState(project.metadata.id);
    
    // Optimistic Concurrency Check
    if (currentOnDisk && currentOnDisk.version > project.version) {
        console.warn(`OCC Warning: Disk(${currentOnDisk.version}) > Memory(${project.version}).`);
        throw new Error("VERSION_CONFLICT");
    }

    const nextVersion = (currentOnDisk?.version || project.version || 0) + 1;
    
    const updatedProject: FullProjectState = {
        ...project,
        version: nextVersion,
        metadata: {
            ...project.metadata,
            version: nextVersion,
            lastModifiedBy: currentUser?.id || 'anonymous',
            timestamp: Date.now()
        }
    };

    await imageRepository.saveProjectState(project.metadata.id, updatedProject);
    return updatedProject;
  };

  /**
   * Atomic Update with Automatic Retry Policy.
   * Use this for high-concurrency partial updates (assets, shot generation).
   */
  const updateProject = async (id: string, reducer: (prev: FullProjectState) => FullProjectState): Promise<FullProjectState> => {
    let attempts = 0;
    const maxAttempts = 5;
    
    while (attempts < maxAttempts) {
        try {
            const current = await loadProjectState(id);
            if (!current) throw new Error("Project not found");
            
            // Permission Check
            if (currentUser && current.ownerId !== 'anonymous' && current.ownerId !== 'legacy_owner' && current.ownerId !== currentUser.id) {
                 throw new Error("PERMISSION_DENIED");
            }

            const updated = reducer(current);
            
            // We use the version from the freshly loaded 'current' state, so saveProjectState 
            // should accept it unless a race condition happened *during* the reducer execution (unlikely in JS single thread) 
            // or between load and save (possible).
            const finalState = await saveProjectState(updated);
            return finalState;
        } catch (e: any) {
            if (e.message === "VERSION_CONFLICT") {
                attempts++;
                // Exponential Jitter Backoff (Increased base delay for higher concurrency tolerance)
                await new Promise(r => setTimeout(r, Math.random() * 100 * Math.pow(2, attempts)));
                continue;
            }
            throw e;
        }
    }
    throw new Error("VERSION_CONFLICT"); // Exhausted retries
  };

  const deleteProjectState = async (id: string) => {
    const project = await imageRepository.loadProjectState(id);
    if (project) {
        if (currentUser && project.ownerId !== 'anonymous' && project.ownerId !== 'legacy_owner' && project.ownerId !== currentUser.id) {
             throw new Error("PERMISSION_DENIED");
        }
        for (const uuid of Object.values(project.storyboardMap)) {
            await imageRepository.delete(uuid);
        }
        for (const asset of Object.values(project.assets)) {
            if (asset.storageId) await imageRepository.delete(asset.storageId);
            asset.variants?.forEach(async v => await imageRepository.delete(v.storageId));
        }
    }
    await imageRepository.deleteProjectState(id);
  };

  const saveImage = async (blob: Blob): Promise<string> => {
    return await imageRepository.save(blob);
  };

  const generateThumbnail = async (base64: string) => {
    return await createThumbnail(base64);
  };

  const exportProjectToJSON = async (project: FullProjectState): Promise<string> => {
    const blobToBase64 = (blob: Blob): Promise<string> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    };

    const portableAssets = {
      storyboards: {} as Record<string, string>,
      assets: {} as Record<string, string>
    };

    for (const [shotId, uuid] of Object.entries(project.storyboardMap)) {
      try {
        const blob = await imageRepository.load(uuid);
        if (blob) portableAssets.storyboards[shotId] = await blobToBase64(blob);
      } catch (e) { console.warn(`Skipping missing asset ${uuid}`); }
    }

    for (const [name, detail] of Object.entries(project.assets)) {
      if (detail.storageId) {
        try {
          const blob = await imageRepository.load(detail.storageId);
          if (blob) portableAssets.assets[name] = await blobToBase64(blob);
        } catch (e) { console.warn(`Skipping missing asset ref ${detail.storageId}`); }
      }
      if (detail.variants) {
          for (const variant of detail.variants) {
              try {
                  const b = await imageRepository.load(variant.storageId);
                  if (b) portableAssets.assets[`${name}_v_${variant.id}`] = await blobToBase64(b);
              } catch (e) {}
          }
      }
    }

    const portableProject: PortableProject = {
      version: '3.0',
      metadata: project.metadata,
      analysis: project.analysis,
      assets: project.assets,
      shotMetadata: project.shotMetadata,
      shotNotes: project.shotNotes,
      promptVersions: project.promptVersions,
      fileAssets: portableAssets
    };

    return "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(portableProject));
  };

  const parseImportFile = async (file: File): Promise<PortableProject> => {
    const text = await file.text();
    try {
      return JSON.parse(text) as PortableProject;
    } catch (e) {
      throw new Error("Invalid JSON format");
    }
  };

  const importProjectData = async (data: PortableProject): Promise<FullProjectState> => {
    const newId = crypto.randomUUID();
    const currentUserId = currentUser?.id || 'anonymous';
    
    // Reset ownership on import
    const newMeta: HistoryMetadata = { 
        ...data.metadata, 
        id: newId, 
        ownerId: currentUserId,
        version: 1,
        lastModifiedBy: currentUserId,
        timestamp: Date.now() 
    };
    
    const newStoryboardMap: Record<string, string> = {};
    const newAssets: Record<string, AssetDetail> = data.assets || {}; 

    if (data.fileAssets?.storyboards) {
      for (const [shotId, base64] of Object.entries(data.fileAssets.storyboards)) {
        try {
          const blob = base64ToBlob(base64);
          const uuid = await imageRepository.save(blob);
          newStoryboardMap[shotId] = uuid;
        } catch (e) { console.error(`Failed to import shot image ${shotId}`, e); }
      }
    }

    const importAssetImages = async (sourceMap: Record<string, string>) => {
        for (const [key, base64] of Object.entries(sourceMap)) {
            try {
              const blob = base64ToBlob(base64);
              const uuid = await imageRepository.save(blob);
              
              if (key.includes('_v_')) {
                  const [name, , vid] = key.split('_v_');
                  const asset = newAssets[name];
                  if (asset && asset.variants) {
                      const variant = asset.variants.find(v => v.id === vid);
                      if (variant) variant.storageId = uuid;
                  }
              } else if (newAssets[key]) {
                  newAssets[key].storageId = uuid;
              } else {
                  newAssets[key] = { type: 'character', description: '', storageId: uuid };
              }
            } catch (e) { console.error(`Failed to import asset image ${key}`, e); }
        }
    };

    if (data.fileAssets?.assets) await importAssetImages(data.fileAssets.assets);

    const newProjectState: FullProjectState = {
      version: 1,
      ownerId: currentUserId,
      metadata: newMeta,
      analysis: data.analysis,
      storyboardMap: newStoryboardMap,
      assets: newAssets,
      shotMetadata: data.shotMetadata || {},
      shotNotes: data.shotNotes || {},
      promptVersions: data.promptVersions || {}
    };

    await imageRepository.saveProjectState(newId, newProjectState);
    return newProjectState;
  };

  return {
    getMetaList,
    saveMetaList,
    clearMetaList,
    createNewProject,
    loadProjectState,
    saveProjectState,
    updateProject, // New Atomic Updater
    deleteProjectState,
    saveImage,
    generateThumbnail,
    exportProjectToJSON,
    parseImportFile,
    importProjectData
  };
}
