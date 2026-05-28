
import { useState, useMemo, useEffect, useCallback } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useVideoGenerator } from '../useVideoGenerator';
import { useTimelineInteraction } from '../ui/useTimelineInteraction';
import { Shot, GlobalTaskStatus, VideoGenerationMeta } from '../../types';
import { SORA2_VIDEO_PROMPT_CONSTRUCTOR, StoryboardContext } from '../../prompts/index';
// Fixed: Removed createTextClient import from geminiService.
import { GoogleGenAI } from "@google/genai";
import { apiDispatcher } from '../../services/queueService';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { VideoServiceFactory, resolveVideoProviderId } from '../../services/video/VideoServiceFactory';

export function useVideoStudioController() {
  const { user } = useAuth();
  const { 
    currentProject, getShotVideo, getStoryboardImage, saveShotVideo,
    lang, isGlobalStyleEnabled,
    globalStyle, style,
    apiConfig 
  } = useGlobalContext();
  
  const { generateVideo, error: videoError } = useVideoGenerator();
  const { addToast } = useToast();

  const [activeShotId, setActiveShotId] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [globalTaskStatus, setGlobalTaskStatus] = useState<GlobalTaskStatus | null>(null);

  useEffect(() => {
    const unsub = apiDispatcher.subscribe((status) => setGlobalTaskStatus(status));
    return unsub;
  }, []);

  const [motionStrength, setMotionStrength] = useState(5); 
  const [duration, setDuration] = useState<5 | 10>(5);
  const [useSourceImage, setUseSourceImage] = useState(true);
  const [customPrompt, setCustomPrompt] = useState('');

  const activeShot = useMemo(() => {
      if (!currentProject?.analysis?.scenes || !activeShotId) return null;
      for (const scene of currentProject.analysis.scenes) {
          if (!scene?.beats) continue;
          for (const beat of scene.beats) {
              const found = beat?.shots?.find(s => s.shot_id === activeShotId);
              if (found) return found;
          }
      }
      return null;
  }, [currentProject, activeShotId]);

  const timelineUI = useTimelineInteraction(activeShot, (shot) => setActiveShotId(shot.shot_id));

  const activeVideoTask = useMemo(() => {
      if (!activeShot || !globalTaskStatus?.activeDetails) return null;
      return globalTaskStatus.activeDetails.find(t => t.tag === `video-${activeShot.shot_id}`);
  }, [globalTaskStatus, activeShot]);

  const isGenerating = !!activeVideoTask;
  const progress = activeVideoTask?.progress || 0;

  const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!activeShotId && timelineUI.timelineItems.length > 0) {
      setActiveShotId(timelineUI.timelineItems[0].id);
    }
  }, [timelineUI.timelineItems.length, activeShotId]);

  useEffect(() => {
      let isMounted = true;
      const loadMedia = async () => {
          if (activeShotId && activeShot) {
              try {
                const vUrl = await getShotVideo(activeShotId);
                const iUrl = await getStoryboardImage(activeShotId);
                if (isMounted) {
                    setCurrentVideoUrl(vUrl);
                    setCurrentImageUrl(iUrl);
                    setCustomPrompt(activeShot.narrative_desc || '');
                }
              } catch (e) {
                console.warn("[VideoStudio] Failed to load media:", e);
              }
          }
      };
      loadMedia();
      return () => { isMounted = false; };
  }, [activeShotId, activeShot, getShotVideo, getStoryboardImage]);

  const handleEnhancePrompt = async () => {
      if (!customPrompt.trim()) return;
      
      if (!apiConfig.zenmux) {
          addToast("Zenmux API Key Missing. Please configure it in Settings.", "error");
          return;
      }

      setIsEnhancing(true);
      try {
          // Fixed: Instantiating GoogleGenAI directly using process.env.API_KEY.
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const response = await ai.models.generateContent({
              model: 'gemini-3-flash-preview',
              contents: `Rewrite this video prompt to be hyper-realistic and cinematic for AI video generation. Input: "${customPrompt}"`
          });
          const enhanced = response.text?.trim();
          if (enhanced) setCustomPrompt(enhanced);
      } catch (e: any) { 
          addToast("Enhance failed: " + (e.message || "Unknown error"), "error"); 
      } finally { 
          setIsEnhancing(false); 
      }
  };

  const resolveContext = useCallback((shot: Shot): StoryboardContext => {
      if (!currentProject?.analysis) return { shotDesc: shot.narrative_desc };
      let sceneHeader = '';
      let beatSummary = '';
      for (const s of currentProject.analysis.scenes) {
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

  const handleGenerate = async () => {
      if (!activeShot || !user) return;
      
      const providerId = resolveVideoProviderId(apiConfig);
      const provider = VideoServiceFactory.getProvider(providerId, apiConfig);
      const effectiveStyle = isGlobalStyleEnabled ? globalStyle : style;
      
      const finalPrompt = SORA2_VIDEO_PROMPT_CONSTRUCTOR(
          customPrompt || activeShot.narrative_desc,
          effectiveStyle,
          activeShot.audiovisual_content?.camera_movement || "Cinematic",
          motionStrength.toString(),
          resolveContext(activeShot),
          activeShot.audiovisual_content
      );

      await generateVideo(
          finalPrompt,
          useSourceImage ? currentImageUrl || undefined : undefined,
          { 
              duration, 
              motionStrength,
              aspectRatio: (currentProject?.metadata?.aspectRatio === '9:16' ? '9:16' : '16:9')
          },
          async (url) => {
              const response = await fetch(url);
              const blob = await response.blob();
              const metadata: VideoGenerationMeta = {
                  prompt: finalPrompt,
                  baseImageUsed: useSourceImage && !!currentImageUrl,
                  timestamp: Date.now(),
                  model: provider.modelId,
                  providerId: providerId,
                  generationParams: { duration, motionStrength }
              };
              await saveShotVideo(activeShot.shot_id, blob, metadata);
              addToast(`Video generated via ${provider.name}`, "success");
          },
          providerId,
          activeShot.shot_id,
          activeShot.formatted_id
      );
  };

  const selectShotById = useCallback((shotId: string) => {
      setActiveShotId(shotId);
  }, []);

  return {
    lang,
    activeShot,
    isGenerating,
    progress,
    error: videoError,
    customPrompt,
    setCustomPrompt,
    motionStrength,
    setMotionStrength,
    duration,
    setDuration,
    useSourceImage,
    setUseSourceImage,
    currentImageUrl,
    currentVideoUrl,
    handleGenerate,
    handleEnhancePrompt,
    isEnhancing,
    selectShotById,
    timelineUI
  };
}
