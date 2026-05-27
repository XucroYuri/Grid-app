
export type VideoOperationStatus = 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED';

export interface VideoGenerationParams {
    prompt: string;
    imageInput?: string; // base64
    aspectRatio?: '16:9' | '9:16';
    duration?: number; // Added for Sora support
    modelParams?: Record<string, any>;
}

export interface VideoStatusResponse {
    status: VideoOperationStatus;
    resultUrl?: string;
    error?: string;
    progress?: number;
}

export interface IVideoProvider {
    readonly id: string;
    readonly name: string;
    
    // Core generation method
    generate(params: VideoGenerationParams): Promise<string>; // Returns Job ID
    
    // Status check
    checkStatus(jobId: string): Promise<VideoStatusResponse>;
}
