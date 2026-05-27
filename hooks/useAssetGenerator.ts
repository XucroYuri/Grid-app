
import { useState, useRef, useEffect } from 'react';
import { generateReferenceImage } from '../services/geminiService';
import { AssetType, AssetGenConfig } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useUIConfigContext } from '../contexts/UIConfigContext';
import { apiDispatcher } from '../services/queueService';

export function useAssetGenerator() {
  const { user } = useAuth();
  const { apiConfig } = useUIConfigContext();
  const [generatingAssets, setGeneratingAssets] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const generateAsset = async (
    name: string, 
    description: string, 
    type: AssetType, 
    config: AssetGenConfig
  ): Promise<string | null> => {
    if (!user) return null;
    
    if (!apiConfig.zenmux) {
        setError("Zenmux API Key missing for Image Generation.");
        return null;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setGeneratingAssets(prev => new Set(prev).add(name));
    setError(null);
    
    const useCustomKey = !!apiConfig.zenmux;

    try {
      const base64 = await apiDispatcher.enqueue(
          user.id,
          'RENDERING',
          'ASSETS',
          `Generating Asset: ${name}`,
          async (taskId, signal) => {
              // Fixed: Removed the 9th argument apiConfig.zenmux from generateReferenceImage call.
              return await generateReferenceImage(
                user.id,
                config.promptOverride?.trim() || description.trim() || name, 
                config.style || "Cinematic, high quality", 
                type,
                config.aspectRatio || '1:1',
                config.imageSize || '1K',
                config.referenceImages || [],
                config.styleReferenceImage
              );
          },
          'LOW',
          `asset-${name}`,
          undefined,
          useCustomKey // Enable Fast Lane
      );
      
      return base64;
    } catch (e: any) {
      if (e.name === 'AbortError' || e.message === 'TASK_ABORTED' || e.message === "TASK_CANCELLED_BY_USER") {
          console.log("Asset generation aborted.");
          return null;
      }
      console.error("Asset Gen Failed", e);
      setError(e.message || "Failed to generate asset image");
      return null;
    } finally {
      setGeneratingAssets(prev => {
        const next = new Set(prev);
        next.delete(name);
        return next;
      });
    }
  };

  return { generateAsset, generatingAssets, error };
}
