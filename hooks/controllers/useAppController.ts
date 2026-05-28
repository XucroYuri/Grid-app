
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from '../../i18n';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useScriptProcessor } from '../useScriptProcessor';
import { useShotGenerator } from '../useShotGenerator';
import { useVideoGenerator } from '../useVideoGenerator';
import { useSidebarState } from '../useSidebarState';
import { useUndoRedo } from '../useUndoRedo';
import { useAuth } from '../../contexts/AuthContext';
import { apiDispatcher } from '../../services/queueService';
import { Shot, GlobalTaskStatus, VideoGenerationMeta } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import { constructStoryboardPrompt } from '../../services/geminiService';
import { SORA2_VIDEO_PROMPT_CONSTRUCTOR, StoryboardContext } from '../../prompts/index';
import { VideoServiceFactory, resolveVideoProviderId } from '../../services/video/VideoServiceFactory';

export function useAppController() {
  const { user } = useAuth();
  const isMounted = useRef(true);
  const { 
    lang, script, style, aspectRatio, imageSize,
    currentProject, historyMeta,
    loadProject, saveProject, deleteProject, clearHistory, updateProjectTitle,
    updateAnalysisPartially, updateAnalysisForProject,
    saveStoryboardImage, saveShotVideo, getStoryboardImage, getShotVideo,
    resolvedAssetMap, addAsset, addAssetToShot, removeAssetFromShot,
    addAssetToCell, removeAssetFromCell, updateAssetRef,
    isGlobalStyleEnabled, globalStyle, apiConfig, bindAssetToEntity
  } = useGlobalContext();

  const t = useTranslation(lang);
  const { addToast } = useToast();

  const sidebar = useSidebarState();
  const processor = useScriptProcessor();
  const shotGenerator = useShotGenerator();
  const videoGenerator = useVideoGenerator();
  const promptHistory = useUndoRedo<string[]>([]);

  const [activeShotId, setActiveShotId] = useState<string | null>(null);
  const [isProjectLoading, setIsProjectLoading] = useState(false); 
  
  useEffect(() => {
      isMounted.current = true;
      return () => { isMounted.current = false; };
  }, []);

  const flattenedShots = useMemo(() => {
      if (!currentProject?.analysis?.scenes) return [];
      const list: Shot[] = [];
      currentProject.analysis.scenes.forEach(s => {
          if (!s.beats) return;
          s.beats.forEach(b => {
              if (b.shots) list.push(...b.shots);
          });
      });
      return list;
  }, [currentProject?.analysis]);

  const activeShotIndex = useMemo(() => {
      if (!activeShotId) return -1;
      return flattenedShots.findIndex(s => s.shot_id === activeShotId);
  }, [flattenedShots, activeShotId]);

  const activeShot = useMemo(() => {
      if (activeShotIndex === -1) return null;
      return flattenedShots[activeShotIndex];
  }, [flattenedShots, activeShotIndex]);

  const activeShotRef = useRef<Shot | null>(null); 
  
  const [globalTaskStatus, setGlobalTaskStatus] = useState<GlobalTaskStatus>({
      globalStats: { activeReasoning: 0, activeRendering: 0, activeAnalysis: 0, totalQueued: 0 },
      userStats: { activeReasoning: 0, activeRendering: 0, activeAnalysis: 0, myQueued: 0 },
      activeDetails: [],
      queuedDetails: []
  });

  const renderingShots = useMemo(() => {
      const set = new Set<string>();
      globalTaskStatus.activeDetails.forEach(task => {
          if (task.module === 'STORYBOARD' && task.type === 'RENDERING' && task.metadata?.shotId) {
              set.add(task.metadata.shotId);
          }
      });
      return set;
  }, [globalTaskStatus.activeDetails]);

  const activeShotVideoTask = useMemo(() => {
      if (!activeShot || !globalTaskStatus?.activeDetails) return null;
      return globalTaskStatus.activeDetails.find(t => t.tag === `video-${activeShot.shot_id}`);
  }, [globalTaskStatus, activeShot]);

  const videoProgress = activeShotVideoTask?.progress || 0;

  useEffect(() => { activeShotRef.current = activeShot; }, [activeShot]);

  useEffect(() => {
      if (activeShot?.grid_prompt_matrix) {
          promptHistory.reset([...activeShot.grid_prompt_matrix]);
      }
  }, [activeShot?.shot_id]); 

  useEffect(() => {
      if (!activeShotId && flattenedShots.length > 0) {
          setActiveShotId(flattenedShots[0].shot_id);
          sidebar.openTree();
      }
  }, [activeShotId, flattenedShots, sidebar.openTree]);

  useEffect(() => {
      const unsub = apiDispatcher.subscribe((status) => {
          if (!isMounted.current) return;
          const myActive = status.activeDetails.filter(t => t.ownerId === user?.id);
          const myQueued = status.queuedDetails.filter(t => t.ownerId === user?.id);
          setGlobalTaskStatus({
              ...status,
              userStats: {
                  activeReasoning: myActive.filter(t => t.type === 'REASONING').length,
                  activeRendering: myActive.filter(t => t.type === 'RENDERING').length,
                  activeAnalysis: myActive.filter(t => t.type === 'ANALYSIS').length,
                  myQueued: myQueued.length
              }
          });
      });
      return unsub;
  }, [user]);

  const [workingTitle, setWorkingTitle] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<{ id: string | number, type: string } | null>(null);
  const [previewPrompt, setPreviewPrompt] = useState<string | null>(null);
  const [currentStoryboardUrl, setCurrentStoryboardUrl] = useState<string | null>(null);
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null);
  const [isAssetManagerOpen, setIsAssetManagerOpen] = useState(false);
  const [isQueueManagerOpen, setIsQueueManagerOpen] = useState(false);
  const [assetPickerTarget, setAssetPickerTarget] = useState<{ shotId: string, cellIndex?: number, bindingEntity?: string } | null>(null);

  const resolveContext = useCallback((shot: Shot): StoryboardContext => {
      if (!currentProject?.analysis) return { shotDesc: shot.narrative_desc };
      let sceneHeader = '';
      let beatSummary = '';
      for (const s of currentProject.analysis.scenes) {
          if (!s.beats) continue;
          for (const b of s.beats) {
              if (b.shots?.some((sh: any) => sh.shot_id === shot.shot_id)) {
                  sceneHeader = s.header;
                  beatSummary = b.summary;
                  break;
              }
          }
          if (sceneHeader) break;
      }
      return {
          projectTitle: currentProject.metadata.title,
          sceneHeader, beatSummary, shotDesc: shot.narrative_desc
      };
  }, [currentProject]);

  useEffect(() => {
      if (activeShot) {
          getStoryboardImage(activeShot.shot_id).then(url => {
              if (isMounted.current) setCurrentStoryboardUrl(url);
          });
          getShotVideo(activeShot.shot_id).then(url => {
              if (isMounted.current) setCurrentVideoUrl(url);
          });
      } else {
          setCurrentStoryboardUrl(null);
          setCurrentVideoUrl(null);
      }
  }, [activeShot?.shot_id, currentProject?.metadata.version, getStoryboardImage, getShotVideo]); 

  const handleAnalyze = async () => {
      let targetProjectId = currentProject?.metadata.id || null;
      const persistAnalysis = async (partial: any) => {
          if (!partial?.script_meta || !Array.isArray(partial.scenes)) return;
          if (!targetProjectId) {
              targetProjectId = await saveProject(script, partial, style, aspectRatio, imageSize);
          } else {
              await updateAnalysisForProject(targetProjectId, partial);
          }
      };

      const res = await processor.analyze(script, style, lang, async (partial) => {
          if (!isMounted.current) return;
          await persistAnalysis(partial);
      });
      
      if (!isMounted.current) return;

      if (res) {
          await persistAnalysis(res);
          if (res.scenes[0]?.beats?.[0]?.shots?.[0]) {
              setActiveShotId(res.scenes[0].beats[0].shots[0].shot_id);
              sidebar.openTree();
          }
          addToast("Analysis complete and assets synced", "success");
      }
  };

  const handleResumeAnalysis = async () => {
      if (!currentProject?.analysis) return;
      const res = await processor.resume(currentProject.analysis, script, async (partial) => {
          await updateAnalysisPartially(partial);
      });
      if (isMounted.current && res) await updateAnalysisPartially(res);
  };

  const handleLoadHistory = async (item: any) => {
      setIsProjectLoading(true);
      try {
        const proj = await loadProject(item.id);
        if (isMounted.current && proj && proj.analysis?.scenes[0]?.beats?.[0]?.shots?.[0]) {
            setActiveShotId(proj.analysis.scenes[0].beats[0].shots[0].shot_id);
            sidebar.openTree();
        }
      } finally {
        if (isMounted.current) setTimeout(() => setIsProjectLoading(false), 300);
      }
  };

  const handleGenerateImage = async (shot: Shot) => {
      if (!user) return;
      const context = resolveContext(shot);
      const prompts = promptHistory.state;
      const currentStyle = isGlobalStyleEnabled ? globalStyle : style;

      const base64 = await shotGenerator.generateShot({
          userId: user.id,
          shot: { ...shot, grid_prompt_matrix: prompts },
          prompts, style: currentStyle, aspectRatio, imageSize,
          resolvedCharacterMap: resolvedAssetMap,
          genericErrorMessage: t('genFailed'),
          assets: currentProject?.assets,
          priority: 'LOW', context
      });

      if (isMounted.current && base64) {
          await saveStoryboardImage(shot.shot_id, base64, {
              aspectRatio, imageSize, style: currentStyle, timestamp: Date.now()
          });
          addToast("Storyboard generated", "success");
      }
  };

  const handleGenerateVideo = async (promptOverride: string, useImage: boolean = true) => {
      if (!activeShot || !currentProject) return;
      const context = resolveContext(activeShot);
      const coreAction = promptOverride || activeShot.narrative_desc;
      const effectiveStyle = isGlobalStyleEnabled ? globalStyle : style;
      const shotMeta = activeShot.audiovisual_content;
      
      const providerId = resolveVideoProviderId(apiConfig);
      const provider = VideoServiceFactory.getProvider(providerId, apiConfig);
      let videoPrompt = SORA2_VIDEO_PROMPT_CONSTRUCTOR(coreAction, effectiveStyle, shotMeta?.camera_movement || "Cinematic", "Medium", context, shotMeta);

      let base64Image: string | undefined = undefined;
      if (useImage && currentStoryboardUrl) {
          try {
              const resp = await fetch(currentStoryboardUrl);
              const blob = await resp.blob();
              base64Image = await new Promise((resolve) => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.readAsDataURL(blob);
              });
          } catch (e) { console.warn(e); }
      }
      
      await videoGenerator.generateVideo(
          videoPrompt, base64Image, { aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9' },
          async (url) => {
              const response = await fetch(url);
              const blob = await response.blob();
              const timestamp = Date.now();
              const metadata: VideoGenerationMeta = {
                  prompt: videoPrompt, baseImageUsed: !!base64Image, timestamp,
                  model: provider.modelId,
                  providerId, generationParams: { useImage }
              };
              await saveShotVideo(activeShot.shot_id, blob, metadata);
              if (isMounted.current) addToast(`Video generated via ${provider.name}`, "success");
          }, 
          providerId,
          activeShot.shot_id,
          activeShot.formatted_id
      );
  };

  const handleShotSelect = (shot: Shot) => {
      setActiveShotId(shot.shot_id);
      if (window.innerWidth < 1024) sidebar.closeAll();
  };

  const handlePrevShot = () => {
      if (activeShotIndex > 0) {
          setActiveShotId(flattenedShots[activeShotIndex - 1].shot_id);
      }
  };

  const handleNextShot = () => {
      if (activeShotIndex !== -1 && activeShotIndex < flattenedShots.length - 1) {
          setActiveShotId(flattenedShots[activeShotIndex + 1].shot_id);
      }
  };

  const handleOpenLibraryForShot = (shotId: string) => {
      setAssetPickerTarget({ shotId });
      setIsAssetManagerOpen(true);
  };

  const handleOpenLibraryForCell = (shotId: string, cellIndex: number) => {
      setAssetPickerTarget({ shotId, cellIndex });
      setIsAssetManagerOpen(true);
  };

  const handleOpenLibraryForEntity = (shotId: string, entityName: string) => {
      setAssetPickerTarget({ shotId, bindingEntity: entityName });
      setIsAssetManagerOpen(true);
  };

  const handleSelectAssetForTarget = async (assetName: string) => {
      if (!assetPickerTarget) return;
      const { shotId, cellIndex, bindingEntity } = assetPickerTarget;
      
      if (bindingEntity) {
          await bindAssetToEntity(bindingEntity, assetName);
      } else if (cellIndex !== undefined) {
          await addAssetToCell(shotId, cellIndex, assetName);
      } else {
          await addAssetToShot(shotId, assetName);
      }
      setIsAssetManagerOpen(false);
      setAssetPickerTarget(null);
  };

  const handleCloseAssetManager = () => {
      setIsAssetManagerOpen(false);
      setAssetPickerTarget(null);
  };

  const handleDownloadImage = async () => {
      if (!currentStoryboardUrl || !activeShot) return;
      const link = document.createElement('a');
      link.href = currentStoryboardUrl;
      link.download = activeShot.formatted_id || `Shot_${activeShot.shot_id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handlePreviewFullPrompt = () => {
      if (!activeShot) return;
      const p = constructStoryboardPrompt(
          promptHistory.state, 
          isGlobalStyleEnabled ? globalStyle : style,
          "", 
          activeShot.characters || [],
          (activeShot.cell_assets || Array(9).fill(null)).map(c => c || []),
          resolveContext(activeShot)
      );
      setPreviewPrompt(p);
  };

  const handleTitleBlur = async () => {
      if (workingTitle.trim() && currentProject && workingTitle !== currentProject.metadata.title) {
          await updateProjectTitle(workingTitle.trim());
      }
  };

  return {
    sidebar, processor, isProjectLoading,
    generator: {
        ...shotGenerator,
        isGeneratingVideo: !!activeShotVideoTask,
        videoProgress,
        handleGenerateVideo,
        error: shotGenerator.error 
    },
    promptHistory, activeShot, renderingShots, currentStoryboardUrl, currentVideoUrl,
    isAssetManagerOpen, setIsAssetManagerOpen, isQueueManagerOpen, setIsQueueManagerOpen,
    globalTaskStatus, assetPickerTarget, workingTitle, setWorkingTitle, copyFeedback,
    previewPrompt, setPreviewPrompt, historyMeta, currentProject, resolvedAssetMap,
    handleAnalyze, handleResumeAnalysis, handleShotSelect, handlePrevShot, handleNextShot,
    shotNavigation: { 
        canPrev: activeShotIndex > 0, 
        canNext: activeShotIndex !== -1 && activeShotIndex < flattenedShots.length - 1 
    },
    handleOpenLibraryForShot, handleOpenLibraryForCell, handleOpenLibraryForEntity,
    handleSelectAssetForTarget, handleCloseAssetManager,
    handleAssetUpload: (name: string, file: File | null) => file && updateAssetRef(name, file, 'character'),
    addAssetToShot: (name: string) => activeShot && addAssetToShot(activeShot.shot_id, name),
    removeAssetFromShot: (name: string) => activeShot && removeAssetFromShot(activeShot.shot_id, name),
    handleGenerateImage, handleDownloadImage, handlePreviewFullPrompt,
    handleLoadHistory, deleteProject, clearHistory, handleTitleBlur,
    handleCancelTask: (id: string) => user?.id && apiDispatcher.cancelTask(id, user.id),
    handlePrioritizeTask: (id: string) => user?.id && apiDispatcher.prioritizeTask(id, user.id),
    copyToClipboard: (text: string, id: string | number, type: string) => {
        navigator.clipboard.writeText(text);
        setCopyFeedback({ id, type });
        setTimeout(() => { if (isMounted.current) setCopyFeedback(null); }, 2000);
    },
    handleManualSave: async (title: string) => currentProject && await updateProjectTitle(String(title)),
    t, lang
  };
}
