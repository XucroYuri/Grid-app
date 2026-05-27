
import { useState, useRef } from 'react';
import { generateStoryboardImage } from '../services/geminiService';
import { Shot, AspectRatio, ImageSize, AssetReference, AssetDetail } from '../types';
import { apiDispatcher } from '../services/queueService';
import { StoryboardContext } from '../prompts/index';
import { useUIConfigContext } from '../contexts/UIConfigContext';

interface GenerateShotParams {
  userId: string;
  shot: Shot;
  prompts: string[];
  style: string;
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  resolvedCharacterMap: Record<string, string>; 
  genericErrorMessage: string;
  assets?: Record<string, AssetDetail>; 
  priority?: 'HIGH' | 'LOW';
  context?: StoryboardContext;
}

export function useShotGenerator() {
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { apiConfig } = useUIConfigContext();

  const resetError = () => setError(null);

  const generateShot = async (params: GenerateShotParams): Promise<string | null> => {
    const {
        userId, shot, prompts, style, aspectRatio, imageSize,
        resolvedCharacterMap, genericErrorMessage, assets,
        priority = 'LOW', context
    } = params;

    if (!apiConfig.zenmux) {
        setError("Missing Zenmux API Key. Please configure it in Settings.");
        return null;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    setError(null);

    // Determine if using custom key (Basic check: if zenmux key exists, we treat it as BYOK context for now)
    // In a strict environment we might compare against a default env key, but here presence implies capability.
    const useCustomKey = !!apiConfig.zenmux;

    try {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');

      const allAssetNames = new Set<string>(shot.characters || []);
      if (shot.cell_assets) {
          shot.cell_assets.forEach(cell => {
              cell?.forEach(name => allAssetNames.add(name));
          });
      }

      if (context?.sceneHeader && assets) {
          const sceneHeaderClean = context.sceneHeader.split('(')[0].trim().toLowerCase();
          const matchingSceneAsset = Object.keys(assets).find(name => {
              const nLower = name.toLowerCase();
              return nLower === sceneHeaderClean || sceneHeaderClean.includes(nLower) || nLower.includes(sceneHeaderClean);
          });
          if (matchingSceneAsset && assets[matchingSceneAsset].type === 'scene') allAssetNames.add(matchingSceneAsset);
      }

      const refs: AssetReference[] = [];
      const assetDescriptions: string[] = [];

      for (const name of Array.from(allAssetNames)) {
          if (signal.aborted) break;
          const blobUrl = resolvedCharacterMap[name];
          if (blobUrl) {
            try {
              const resp = await fetch(blobUrl, { signal });
              const blob = await resp.blob();
              const base64: string = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
              });
              refs.push({ name, image: base64, type: assets?.[name]?.type || 'character' });
            } catch (e) { console.warn(e); }
          }
          const assetDetail = assets?.[name];
          if (assetDetail) {
              assetDescriptions.push(`[${assetDetail.type.toUpperCase()}] "${name}"${assetDetail.description ? `: ${assetDetail.description}` : ''}`);
          }
      }

      const enrichedContext: StoryboardContext = {
          ...context,
          shotDesc: shot.narrative_desc,
          assets: assetDescriptions.length > 0 ? assetDescriptions.join('\n') : undefined
      };

      const base64Url = await apiDispatcher.enqueue(
        userId, 'RENDERING', 'STORYBOARD', `Rendering Shot: ${shot.formatted_id}`, 
        // Fixed: Removed the 9th argument apiConfig.zenmux from generateStoryboardImage call.
        () => generateStoryboardImage(
          userId, prompts.map((action, i) => {
            const dir = shot.cell_directives?.[i];
            if (!dir) return action;
            return `${action}\n   (CAMERA: ${dir.camera || ''}, LIGHTING: ${dir.lighting || ''}, MOOD: ${dir.mood || ''})`;
          }), 
          style, aspectRatio, imageSize, refs,
          (shot.cell_assets || Array(9).fill(null)).map(cell => cell || []),
          enrichedContext
        ),
        priority, 
        `shot-${shot.shot_id}`, 
        { shotId: shot.shot_id },
        useCustomKey // Enable Fast Lane
      );
      
      return base64Url;
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message === "TASK_CANCELLED_BY_USER") return null;
      setError(genericErrorMessage || err.message || "Generation Failed");
      return null;
    }
  };

  return { generateShot, error, resetError };
}
