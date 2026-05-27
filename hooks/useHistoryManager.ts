
import { useState, useEffect, useMemo, useCallback } from 'react';
import { HistoryMetadata, FullProjectState, ScriptAnalysis, AssetDetail, AssetType, AssetVariant, User, AspectRatio, ImageSize, VideoGenerationMeta, ShotGenerationMeta, SceneMetadata } from '../types';
import { imageRepository } from '../services/storage/imageRepository';
import { useProjectPersistence } from './useProjectPersistence';

export function useHistoryManager(currentUser?: User) {
  const persistence = useProjectPersistence(currentUser);
  
  const [historyMeta, setHistoryMeta] = useState<HistoryMetadata[]>([]);
  const [currentProject, setCurrentProject] = useState<FullProjectState | null>(null);
  const [blobUrlCache, setBlobUrlCache] = useState<Record<string, string>>({});

  useEffect(() => {
    setHistoryMeta(persistence.getMetaList());
  }, []);

  /**
   * Resolves a storage key (cloud URL or local ID) to a usable URL.
   * If local, it loads the blob and caches the ObjectURL.
   */
  const resolveStorageId = useCallback(async (key: string | undefined): Promise<string | null> => {
      if (!key) return null;
      
      // If it's a web URL or existing blob URL, return as is
      if (key.startsWith('http') || key.startsWith('blob:')) return key;
      
      // If it's a local key (e.g. local_img_uuid)
      if (key.startsWith('local_img_')) {
          if (blobUrlCache[key]) return blobUrlCache[key];
          
          try {
              const blob = await imageRepository.load(key);
              if (blob) {
                  const url = URL.createObjectURL(blob);
                  setBlobUrlCache(prev => ({ ...prev, [key]: url }));
                  return url;
              }
          } catch (e) {
              console.warn(`Failed to resolve local asset: ${key}`, e);
          }
      }
      return key; // Fallback
  }, [blobUrlCache]);

  // Eagerly resolve assets for the current project view
  useEffect(() => {
      if (!currentProject) return;
      
      const keysToResolve = new Set<string>();
      
      // Collect Asset keys
      // Fix: Add explicit type casting for Object.values of assets
      (Object.values(currentProject.assets) as AssetDetail[]).forEach(asset => {
          if (asset.storageId && asset.storageId.startsWith('local_img_')) keysToResolve.add(asset.storageId);
          asset.variants?.forEach(v => {
              if (v.storageId.startsWith('local_img_')) keysToResolve.add(v.storageId);
          });
      });

      // Collect Storyboard keys
      // Fix: Add explicit type casting for Object.values of storyboardMap
      (Object.values(currentProject.storyboardMap) as string[]).forEach(key => {
          if (key.startsWith('local_img_')) keysToResolve.add(key);
      });

      // Collect Video keys
      if (currentProject.videoMap) {
          // Fix: Add explicit type casting for Object.values of videoMap
          (Object.values(currentProject.videoMap) as string[]).forEach(key => {
              if (key.startsWith('local_img_')) keysToResolve.add(key);
          });
      }

      // Process
      keysToResolve.forEach(key => {
          if (!blobUrlCache[key]) {
              imageRepository.load(key).then(blob => {
                  if (blob) {
                      setBlobUrlCache(prev => ({ ...prev, [key]: URL.createObjectURL(blob) }));
                  }
              });
          }
      });
  }, [currentProject?.metadata.id, currentProject?.metadata.version]); // Re-run on version change

  const resolvedAssetMap = useMemo(() => {
      const map: Record<string, string> = {};
      if (!currentProject) return map;
      
      const assetToUrl: Record<string, string> = {};

      (Object.entries(currentProject.assets) as [string, AssetDetail][]).forEach(([name, asset]) => {
          let activeKey = asset.storageId;
          
          if (asset.activeVariantId && asset.variants) {
              const v = asset.variants.find(x => x.id === asset.activeVariantId);
              if (v) activeKey = v.storageId;
          } else if (asset.variants && asset.variants.length > 0) {
              activeKey = asset.variants[asset.variants.length - 1].storageId;
          }

          if (activeKey) {
              // Check cache for local, otherwise assume it's a URL
              const url = blobUrlCache[activeKey] || (activeKey.startsWith('http') ? activeKey : null);
              if (url) {
                  assetToUrl[name] = url;
                  map[name] = url;
              }
          }
      });

      if (currentProject.characterRefMap) {
          Object.entries(currentProject.characterRefMap).forEach(([entity, assetName]) => {
              const key = assetName as string;
              if (assetToUrl[key]) {
                  map[entity] = assetToUrl[key];
              }
          });
      }

      return map;
  }, [currentProject?.assets, currentProject?.characterRefMap, currentProject?.metadata.version, blobUrlCache]);

  const modifyProject = useCallback(async (reducer: (prev: FullProjectState) => FullProjectState) => {
      if (!currentProject) return null;
      try {
          const updated = await persistence.updateProject(currentProject.metadata.id, reducer);
          setCurrentProject(updated);
          
          const metaList = persistence.getMetaList();
          const idx = metaList.findIndex(m => m.id === updated.metadata.id);
          if (idx !== -1) {
              metaList[idx] = updated.metadata;
              persistence.saveMetaList(metaList);
              setHistoryMeta(metaList);
          }
          return updated;
      } catch (e) {
          console.error("Failed to modify project", e);
          return null;
      }
  }, [currentProject, persistence]);

  const updateAnalysisPartially = useCallback(async (analysis: ScriptAnalysis) => {
      await modifyProject(prev => {
          const newAssets = { ...prev.assets };
          if (analysis.extracted_assets) {
              analysis.extracted_assets.forEach(a => {
                  if (!newAssets[a.name]) {
                      newAssets[a.name] = {
                          type: a.type,
                          description: a.description,
                          tags: ['AI_EXTRACTED']
                      };
                  }
              });
          }
          return { ...prev, analysis, assets: newAssets };
      });
  }, [modifyProject]);

  const updateAnalysisForProject = useCallback(async (projectId: string, analysis: ScriptAnalysis) => {
      try {
          const updated = await persistence.updateProject(projectId, prev => {
              const newAssets = { ...prev.assets };
              if (analysis.extracted_assets) {
                  analysis.extracted_assets.forEach(a => {
                      if (!newAssets[a.name]) {
                          newAssets[a.name] = {
                              type: a.type,
                              description: a.description,
                              tags: ['AI_EXTRACTED']
                          };
                      }
                  });
              }
              return { ...prev, analysis, assets: newAssets };
          });

          setCurrentProject(updated);
          const metaList = persistence.getMetaList();
          const idx = metaList.findIndex(m => m.id === updated.metadata.id);
          if (idx !== -1) {
              metaList[idx] = updated.metadata;
              persistence.saveMetaList(metaList);
              setHistoryMeta(metaList);
          }
          return updated;
      } catch (e) {
          console.error("Failed to update project analysis", e);
          return null;
      }
  }, [persistence]);

  const loadProject = async (id: string) => {
      const proj = await persistence.loadProjectState(id);
      if (proj) setCurrentProject(proj);
      return proj;
  };

  const saveProject = async (script: string, analysis: ScriptAnalysis, style: string, ratio: AspectRatio, size: ImageSize) => {
      const newProj = await persistence.createNewProject(script, analysis, style, ratio, size);
      setCurrentProject(newProj);
      
      const list = persistence.getMetaList();
      list.unshift(newProj.metadata);
      persistence.saveMetaList(list);
      setHistoryMeta(list);
      return newProj.metadata.id;
  };

  const deleteProject = async (id: string) => {
      await persistence.deleteProjectState(id);
      const list = persistence.getMetaList().filter(x => x.id !== id);
      persistence.saveMetaList(list);
      setHistoryMeta(list);
      if (currentProject?.metadata.id === id) setCurrentProject(null);
  };

  const updateProjectTitle = async (title: string) => {
      await modifyProject(prev => ({
          ...prev,
          metadata: { ...prev.metadata, title, timestamp: Date.now() },
          analysis: {
              ...prev.analysis,
              script_meta: { ...prev.analysis.script_meta, title }
          }
      }));
  };

  const clearHistory = async () => {
      const list = persistence.getMetaList();
      for (const item of list) {
          await persistence.deleteProjectState(item.id);
      }
      persistence.clearMetaList();
      setHistoryMeta([]);
      setCurrentProject(null);
  };

  const saveStoryboardImage = async (shotId: string, base64: string, meta: ShotGenerationMeta) => {
      const res = await fetch(base64);
      const blob = await res.blob();
      const storageKey = await imageRepository.save(blob);
      
      // If local, immediately cache it to avoid flickering
      if (storageKey.startsWith('local_img_')) {
          setBlobUrlCache(prev => ({ ...prev, [storageKey]: URL.createObjectURL(blob) }));
      }
      
      await modifyProject(prev => {
          const timestamp = Date.now();
          const assetName = `SB_${shotId}`;
          
          const existingAsset = prev.assets[assetName] || {
              type: 'storyboard',
              description: `Generated storyboard for shot ${shotId}`,
              variants: [],
              tags: ['AUTO_GENERATED']
          };

          const newVariant: AssetVariant = {
              id: crypto.randomUUID(),
              storageId: storageKey,
              timestamp,
              source: 'ai-gen',
              config: {
                  style: meta.style,
                  aspectRatio: meta.aspectRatio,
                  imageSize: meta.imageSize
              }
          };

          return {
              ...prev,
              storyboardMap: {
                  ...prev.storyboardMap,
                  [shotId]: storageKey
              },
              shotMetadata: {
                  ...prev.shotMetadata,
                  [shotId]: meta
              },
              assets: {
                  ...prev.assets,
                  [assetName]: {
                      ...existingAsset,
                      activeVariantId: newVariant.id,
                      variants: [...(existingAsset.variants || []), newVariant]
                  }
              }
          };
      });
      return storageKey;
  };

  const saveShotVideo = async (shotId: string, blob: Blob, meta: VideoGenerationMeta) => {
      const storageKey = await imageRepository.save(blob);
      if (storageKey.startsWith('local_img_')) {
          setBlobUrlCache(prev => ({ ...prev, [storageKey]: URL.createObjectURL(blob) }));
      }

      await modifyProject(prev => ({
          ...prev,
          videoMap: {
              ...(prev.videoMap || {}),
              [shotId]: storageKey
          },
          videoMetadata: {
              ...(prev.videoMetadata || {}),
              [shotId]: meta
          }
      }));
  };

  const updateShotDuration = async (shotId: string, duration: number) => {
      await modifyProject(prev => {
          const newAnalysis = JSON.parse(JSON.stringify(prev.analysis));
          for (const s of newAnalysis.scenes) {
              for (const b of s.beats) {
                  const shot = b.shots?.find((sh: any) => sh.shot_id === shotId);
                  if (shot) {
                      shot.duration = duration;
                      return { ...prev, analysis: newAnalysis };
                  }
              }
          }
          return prev;
      });
  };

  const reorderShot = async (activeShotId: string, overShotId: string) => {
      await modifyProject(prev => {
          const newAnalysis = JSON.parse(JSON.stringify(prev.analysis));
          let sourceShot: any = null;
          let sourceSceneIndex = -1;
          let sourceBeatIndex = -1;
          let sourceShotIndex = -1;

          for(let sIdx=0; sIdx < newAnalysis.scenes.length; sIdx++) {
              const scene = newAnalysis.scenes[sIdx];
              for(let bIdx=0; bIdx < scene.beats.length; bIdx++) {
                  const beat = scene.beats[bIdx];
                  const shotIdx = beat.shots?.findIndex((sh: any) => sh.shot_id === activeShotId);
                  if (shotIdx !== -1 && shotIdx !== undefined) {
                      sourceShot = beat.shots[shotIdx];
                      sourceSceneIndex = sIdx;
                      sourceBeatIndex = bIdx;
                      sourceShotIndex = shotIdx;
                      break;
                  }
              }
              if (sourceShot) break;
          }

          if (!sourceShot) return prev;

          let targetSceneIndex = -1;
          let targetBeatIndex = -1;
          let targetShotIndex = -1;

          for(let sIdx=0; sIdx < newAnalysis.scenes.length; sIdx++) {
              const scene = newAnalysis.scenes[sIdx];
              for(let bIdx=0; bIdx < scene.beats.length; bIdx++) {
                  const beat = scene.beats[bIdx];
                  const shotIdx = beat.shots?.findIndex((sh: any) => sh.shot_id === overShotId);
                  if (shotIdx !== -1 && shotIdx !== undefined) {
                      targetSceneIndex = sIdx;
                      targetBeatIndex = bIdx;
                      targetShotIndex = shotIdx;
                      break;
                  }
              }
              if (targetShotIndex !== -1) break;
          }

          if (targetShotIndex === -1) return prev;

          newAnalysis.scenes[sourceSceneIndex].beats[sourceBeatIndex].shots.splice(sourceShotIndex, 1);
          newAnalysis.scenes[targetSceneIndex].beats[targetBeatIndex].shots.splice(targetShotIndex, 0, sourceShot);

          return { ...prev, analysis: newAnalysis };
      });
  };

  const bindAssetToEntity = async (entityName: string, assetName: string | null) => {
      await modifyProject(prev => {
          const newMap = { ...(prev.characterRefMap || {}) };
          if (assetName) newMap[entityName] = assetName;
          else delete newMap[entityName];
          return { ...prev, characterRefMap: newMap };
      });
  };

  return {
    historyMeta,
    currentProject,
    setCurrentProject,
    resolvedAssetMap,
    blobUrlCache, 
    modifyProject,
    updateAnalysisPartially,
    loadProject,
    saveProject,
    deleteProject,
    updateProjectTitle,
    clearHistory,
    saveStoryboardImage,
    saveShotVideo,
    updateShotDuration,
    reorderShot,
    updateAnalysisForProject,
    bindAssetToEntity,
    getStoryboardImage: async (id: string) => {
        const key = currentProject?.storyboardMap[id];
        return resolveStorageId(key);
    },
    getShotVideo: async (id: string) => {
        const key = currentProject?.videoMap?.[id];
        return resolveStorageId(key);
    },
    exportProject: () => currentProject ? persistence.exportProjectToJSON(currentProject) : Promise.reject("No Project"),
    importProject: async (file: File) => {
        const data = await persistence.parseImportFile(file);
        const newState = await persistence.importProjectData(data);
        setCurrentProject(newState);
        const list = persistence.getMetaList();
        if (!list.find(x => x.id === newState.metadata.id)) {
            list.unshift(newState.metadata);
            persistence.saveMetaList(list);
            setHistoryMeta(list);
        }
    },
    saveProjectState: persistence.saveProjectState,
    addAsset: async (name: string, type: AssetType, description: string, sceneMetadata?: SceneMetadata) => {
       await modifyProject(prev => ({
           ...prev,
           assets: { 
             ...prev.assets, 
             [name]: { 
               type, 
               description, 
               variants: [], 
               sceneMetadata: type === 'scene' ? sceneMetadata : undefined 
             } 
           }
       }));
    },
    updateAssetRef: async (name: string, file: File, type: AssetType) => {
       const storageKey = await imageRepository.save(file);
       if (storageKey.startsWith('local_img_')) {
           setBlobUrlCache(prev => ({ ...prev, [storageKey]: URL.createObjectURL(file) }));
       }

       await modifyProject(prev => {
           const asset = prev.assets[name] || { type, description: '', variants: [] };
           const newVariant = {
               id: crypto.randomUUID(),
               storageId: storageKey,
               timestamp: Date.now(),
               source: 'upload' as const
           };
           return {
               ...prev,
               assets: { 
                   ...prev.assets, 
                   [name]: { 
                       ...asset, 
                       type,
                       variants: [...(asset.variants || []), newVariant],
                       activeVariantId: newVariant.id
                   } 
               }
           };
       });
    },
    updateAssetDescription: async (name: string, description: string) => {
        await modifyProject(prev => ({
            ...prev,
            assets: { ...prev.assets, [name]: { ...prev.assets[name], description } }
        }));
    },
    deleteAssetGlobally: async (name: string) => {
        await modifyProject(prev => {
            const newAssets = { ...prev.assets };
            delete newAssets[name];
            return { ...prev, assets: newAssets };
        });
    },
    setActiveAssetVariant: async (name: string, variantId: string) => {
        await modifyProject(prev => ({
            ...prev,
            assets: { ...prev.assets, [name]: { ...prev.assets[name], activeVariantId: variantId } }
        }));
    },
    deleteAssetVariant: async (name: string, variantId: string) => {
        await modifyProject(prev => {
            const asset = prev.assets[name];
            if (!asset || !asset.variants) return prev;
            const newVariants = asset.variants.filter(v => v.id !== variantId);
            let newActiveId = asset.activeVariantId;
            if (newActiveId === variantId) {
                newActiveId = newVariants.length > 0 ? newVariants[newVariants.length - 1].id : undefined;
            }
            return {
                ...prev,
                assets: {
                    ...prev.assets,
                    [name]: { ...asset, variants: newVariants, activeVariantId: newActiveId }
                }
            };
        });
    },
    addAssetToShot: async (shotId: string, assetName: string) => {
        await modifyProject(prev => {
            const newAnalysis = JSON.parse(JSON.stringify(prev.analysis));
            let found = false;
            for(const s of newAnalysis.scenes) {
                for(const b of s.beats) {
                    const shot = b.shots.find((sh: any) => sh.shot_id === shotId);
                    if(shot) {
                        if(!shot.characters) shot.characters = [];
                        if(!shot.characters.includes(assetName)) shot.characters.push(assetName);
                        found = true;
                    }
                }
            }
            return found ? { ...prev, analysis: newAnalysis } : prev;
        });
    },
    removeAssetFromShot: async (shotId: string, assetName: string) => {
        await modifyProject(prev => {
            const newAnalysis = JSON.parse(JSON.stringify(prev.analysis));
            let found = false;
            for(const s of newAnalysis.scenes) {
                for(const b of s.beats) {
                    const shot = b.shots.find((sh: any) => sh.shot_id === shotId);
                    if(shot && shot.characters) {
                        shot.characters = shot.characters.filter((c: any) => c !== assetName);
                        found = true;
                    }
                }
            }
            return found ? { ...prev, analysis: newAnalysis } : prev;
        });
    },
    addAssetToCell: async (shotId: string, cellIndex: number, assetName: string) => {
        await modifyProject(prev => {
            const newAnalysis = JSON.parse(JSON.stringify(prev.analysis));
            let found = false;
            for(const s of newAnalysis.scenes) {
                for(const b of s.beats) {
                    const shot = b.shots.find((sh: any) => sh.shot_id === shotId);
                    if(shot) {
                        if(!shot.cell_assets) shot.cell_assets = Array(9).fill(null);
                        if(!shot.cell_assets[cellIndex]) shot.cell_assets[cellIndex] = [];
                        if(!shot.cell_assets[cellIndex].includes(assetName)) shot.cell_assets[cellIndex].push(assetName);
                        found = true;
                    }
                }
            }
            return found ? { ...prev, analysis: newAnalysis } : prev;
        });
    },
    removeAssetFromCell: async (shotId: string, cellIndex: number, assetName: string) => {
        await modifyProject(prev => {
            const newAnalysis = JSON.parse(JSON.stringify(prev.analysis));
            let found = false;
            for(const s of newAnalysis.scenes) {
                for(const b of s.beats) {
                    const shot = b.shots.find((sh: any) => sh.shot_id === shotId);
                    if(shot && shot.cell_assets && shot.cell_assets[cellIndex]) {
                        shot.cell_assets[cellIndex] = shot.cell_assets[cellIndex].filter((c: any) => c !== assetName);
                        found = true;
                    }
                }
            }
            return found ? { ...prev, analysis: newAnalysis } : prev;
        });
    }
  };
}
