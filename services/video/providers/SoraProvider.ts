
import { IVideoProvider, VideoGenerationParams, VideoStatusResponse, VideoOperationStatus } from '../types';
import { logError } from '../../../utils/errorUtils';

/**
 * [SORA.HK ADAPTER]
 * Optimized for https://api.sora.hk/v1 
 */

interface SoraTaskResponse {
    code: number;
    msg: string;
    data?: {
        id: string;
        status: number; // 1: queue, 2: processing, 3: success, 4: fail
        progress: string; // e.g. "50%"
        url?: string;
        fail_reason?: string;
    };
}

interface SoraCreateResponse {
    code: number;
    msg: string;
    data: {
        id: string;
    };
}

const opCache = new Map<string, { status: VideoStatusResponse, timestamp: number }>();

export class SoraProvider implements IVideoProvider {
    readonly id = 'sora-hk' as const;
    readonly name = 'Sora (via Sora.hk)';
    readonly modelId = 'sora-1.0';
    readonly capabilities = {
        supportsTextToVideo: true,
        supportsImageToVideo: true,
        supportedAspectRatios: ['16:9', '9:16'] as Array<'16:9' | '9:16'>,
        supportedDurations: [5, 10]
    };
    private apiKey: string;
    private baseUrl = 'https://api.sora.hk/v1';

    constructor(apiKey?: string) {
        // [ADAPTIVE AUTH] Strict Requirement
        this.apiKey = apiKey || process.env.API_KEY || '';
    }

    async generate(params: VideoGenerationParams): Promise<string> {
        if (!this.apiKey) throw new Error("AUTH_MISSING: Sora.hk API Key is required.");

        const payload = {
            prompt: params.prompt,
            aspect_ratio: params.aspectRatio === '9:16' ? '9:16' : '16:9',
            model: this.modelId,
            duration: params.duration || 10,
            image_url: params.imageInput && params.imageInput.startsWith('http') ? params.imageInput : undefined,
            input_image: params.imageInput && !params.imageInput.startsWith('http') ? params.imageInput : undefined
        };

        try {
            const res = await fetch(`${this.baseUrl}/tasks`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data: SoraCreateResponse = await res.json();
            
            if (data.code !== 200 && data.code !== 0) {
                if (data.code === 1012) throw new Error("Sora.hk: 账户余额不足。");
                throw new Error(data.msg || "Sora.hk: 任务初始化失败。");
            }

            return data.data.id;
        } catch (e: any) {
            throw new Error(logError('SoraHk_Create', e));
        }
    }

    async checkStatus(jobId: string): Promise<VideoStatusResponse> {
        const cached = opCache.get(jobId);
        if (cached && (cached.status.status === 'SUCCEEDED' || cached.status.status === 'FAILED')) {
            return cached.status;
        }

        try {
            const res = await fetch(`${this.baseUrl}/tasks/${jobId}`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` }
            });

            if (!res.ok) throw new Error(`轮询失败，状态码: ${res.status}`);

            const json: SoraTaskResponse = await res.json();
            const task = json.data;

            if (!task) throw new Error("Sora.hk: 未返回任务元数据。");

            let status: VideoOperationStatus = 'PROCESSING';
            let resultUrl: string | undefined;
            let error: string | undefined;
            let progress = 0;

            switch (task.status) {
                case 3: // Success
                    status = 'SUCCEEDED';
                    resultUrl = task.url;
                    progress = 100;
                    break;
                case 4: // Fail
                    status = 'FAILED';
                    error = task.fail_reason || "服务器端视频生成失败。";
                    break;
                case 1: // Queued
                    status = 'PENDING';
                    progress = 5;
                    break;
                case 2: // Processing
                default:
                    status = 'PROCESSING';
                    progress = parseInt(task.progress) || 20;
                    break;
            }

            const response: VideoStatusResponse = { status, progress, resultUrl, error };
            opCache.set(jobId, { status: response, timestamp: Date.now() });
            return response;

        } catch (e: any) {
            console.warn('[SoraHk_Poll] 暂时性网络错误:', e);
            return { status: 'PROCESSING', progress: cached?.status.progress || 0 };
        }
    }
}
