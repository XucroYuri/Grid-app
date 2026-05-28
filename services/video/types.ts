
export type VideoOperationStatus = 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED';

export type VideoProviderId = 'sora-hk' | 'volcengine-seedance';

export interface VideoProviderCapabilities {
    supportsTextToVideo: boolean;
    supportsImageToVideo: boolean;
    supportedAspectRatios: Array<'16:9' | '9:16'>;
    supportedDurations: number[];
}

export interface VideoGenerationParams {
    prompt: string;
    imageInput?: string; // base64
    aspectRatio?: '16:9' | '9:16';
    duration?: number; // Added for Sora support
    modelParams?: Record<string, unknown>;
}

export interface VideoStatusResponse {
    status: VideoOperationStatus;
    resultUrl?: string;
    error?: string;
    progress?: number;
}

export interface IVideoProvider {
    readonly id: VideoProviderId;
    readonly name: string;
    readonly modelId: string;
    readonly capabilities: VideoProviderCapabilities;
    
    // Core generation method
    generate(params: VideoGenerationParams): Promise<string>; // Returns Job ID
    
    // Status check
    checkStatus(jobId: string): Promise<VideoStatusResponse>;
}
