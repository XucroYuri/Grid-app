
import { useState } from 'react';
import { VideoServiceFactory, resolveVideoProviderId } from '../services/video/VideoServiceFactory';
import { apiDispatcher } from '../services/queueService';
import { useAuth } from '../contexts/AuthContext';
import { useUIConfigContext } from '../contexts/UIConfigContext';
import type { VideoProviderId } from '../services/video/types';

interface VideoOptions {
    duration?: number;
    aspectRatio?: '16:9' | '9:16';
    motionStrength?: number;
}

const POLLING_INTERVAL_MS = 5000;
const MAX_POLLING_ATTEMPTS = 120; 

export function useVideoGenerator() {
  const { user } = useAuth();
  const { apiConfig } = useUIConfigContext();
  const [error, setError] = useState<string | null>(null);
  
  const generateVideo = async (
    prompt: string,
    imageInput: string | undefined,
    options: VideoOptions,
    onSuccess: (url: string) => Promise<void>,
    providerId?: VideoProviderId,
    shotId?: string,
    shotLabel?: string
  ) => {
    if (!user) {
        setError("Authentication required for video generation");
        return;
    }

    const resolvedProviderId = resolveVideoProviderId(apiConfig, providerId);
    const providerKey = resolvedProviderId === 'volcengine-seedance' ? apiConfig.volcengine : apiConfig.sorahk;

    // Check key availability based on provider
    if (resolvedProviderId === 'sora-hk' && !providerKey) {
        setError("Sora.hk Key required for Sora generation.");
        return;
    }

    if (resolvedProviderId === 'volcengine-seedance' && !providerKey) {
        setError("Volcengine Ark API Key required for Seedance generation.");
        return;
    }

    const provider = VideoServiceFactory.getProvider(resolvedProviderId, apiConfig);
    setError(null);

    // Identify if using custom key for routing
    const useCustomKey = !!providerKey;

    try {
      await apiDispatcher.enqueue(
          user.id, 'RENDERING', 'STORYBOARD', `Generating Video: ${shotLabel || 'Active Shot'}`,
          async (taskId, signal) => {
              const opId = await provider.generate({ 
                  prompt,
                  imageInput,
                  aspectRatio: options.aspectRatio || '16:9',
                  duration: options.duration,
                  modelParams: { motionStrength: options.motionStrength }
              });

              let attempts = 0;
              while (attempts < MAX_POLLING_ATTEMPTS) {
                  if (signal.aborted) throw new Error("TASK_ABORTED_BY_USER");
                  const status = await provider.checkStatus(opId);
                  if (status.status === 'SUCCEEDED' && status.resultUrl) {
                      apiDispatcher.updateTaskProgress(taskId, 100);
                      await onSuccess(status.resultUrl);
                      return status.resultUrl;
                  }
                  if (status.status === 'FAILED') throw new Error(status.error || "Generation failed.");
                  apiDispatcher.updateTaskProgress(taskId, status.progress || Math.min(attempts * 2, 90));
                  await new Promise(r => setTimeout(r, POLLING_INTERVAL_MS)); 
                  attempts++;
              }
              throw new Error("Video generation timed out.");
          },
          'HIGH', 
          shotId ? `video-${shotId}` : undefined, 
          shotId ? { shotId } : undefined,
          useCustomKey // Enable Fast Lane
      );
    } catch (e: any) {
      if (e.message !== "TASK_ABORTED_BY_USER") setError(e.message);
    }
  };

  return { generateVideo, error, resetVideoError: () => setError(null) };
}
