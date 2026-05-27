
/**
 * DEPRECATED: Use services/video/VideoServiceFactory instead.
 * 
 * Sora.hk Video Generation Service
 * Legacy implementation kept for reference during migration.
 */
import { logError } from '../utils/errorUtils';

export const startVideoGeneration = async () => {
    throw new Error("startVideoGeneration in videoService.ts is deprecated. Use VideoServiceFactory.");
};

export const checkVideoStatus = async () => {
    throw new Error("checkVideoStatus in videoService.ts is deprecated. Use VideoServiceFactory.");
};
