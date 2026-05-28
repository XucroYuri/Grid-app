import { IVideoProvider, VideoGenerationParams, VideoOperationStatus, VideoStatusResponse } from '../types';
import { logError } from '../../../utils/errorUtils';

interface SeedanceCreateResponse {
    id?: string;
    task_id?: string;
    data?: {
        id?: string;
        task_id?: string;
    };
    error?: {
        message?: string;
        code?: string;
    };
    message?: string;
}

interface SeedanceStatusResponse {
    id?: string;
    status?: string;
    content?: {
        video_url?: string;
    };
    error?: {
        message?: string;
        code?: string;
    };
    fail_reason?: string;
    message?: string;
    data?: SeedanceStatusResponse;
}

const TERMINAL_CACHE = new Map<string, { status: VideoStatusResponse, timestamp: number }>();
const BASE_URL = 'https://ark.cn-beijing.volces.com/api/v3';
const TASKS_PATH = '/contents/generations/tasks';
const DEFAULT_MODEL = 'doubao-seedance-2-0-260128';

const ALLOWED_MODEL_PARAMS = [
    'resolution',
    'framespersecond',
    'seed',
    'camera_fixed',
    'return_last_frame',
    'service_tier'
] as const;

const getApiMessage = (body: any, fallback: string) => (
    body?.error?.message || body?.message || body?.msg || fallback
);

const getTaskId = (body: SeedanceCreateResponse) => (
    body.id || body.task_id || body.data?.id || body.data?.task_id
);

const getStatusBody = (body: SeedanceStatusResponse): SeedanceStatusResponse => (
    body.data ? getStatusBody(body.data) : body
);

const mapSeedanceStatus = (status?: string): { status: VideoOperationStatus; progress: number } => {
    switch ((status || '').toLowerCase()) {
        case 'queued':
            return { status: 'PENDING', progress: 5 };
        case 'running':
            return { status: 'PROCESSING', progress: 45 };
        case 'succeeded':
            return { status: 'SUCCEEDED', progress: 100 };
        case 'failed':
        case 'expired':
        case 'cancelled':
            return { status: 'FAILED', progress: 100 };
        default:
            return { status: 'PROCESSING', progress: 20 };
    }
};

export class VolcengineSeedanceProvider implements IVideoProvider {
    readonly id = 'volcengine-seedance' as const;
    readonly name = 'Volcengine Seedance 2.0';
    readonly modelId = DEFAULT_MODEL;
    readonly capabilities = {
        supportsTextToVideo: true,
        supportsImageToVideo: true,
        supportedAspectRatios: ['16:9', '9:16'] as Array<'16:9' | '9:16'>,
        supportedDurations: [5, 10]
    };

    private apiKey: string;
    private baseUrl: string;

    constructor(apiKey?: string, baseUrl: string = BASE_URL) {
        this.apiKey = apiKey || '';
        this.baseUrl = baseUrl.replace(/\/$/, '');
    }

    async generate(params: VideoGenerationParams): Promise<string> {
        if (!this.apiKey) throw new Error('AUTH_MISSING: Volcengine Ark API Key is required.');

        const modelParams = params.modelParams || {};
        const payload: Record<string, unknown> = {
            model: typeof modelParams.model === 'string' ? modelParams.model : this.modelId,
            content: this.buildContent(params),
            generate_audio: typeof modelParams.generate_audio === 'boolean'
                ? modelParams.generate_audio
                : (typeof modelParams.generateAudio === 'boolean' ? modelParams.generateAudio : false),
            ratio: params.aspectRatio || '16:9',
            duration: params.duration || 5,
            watermark: typeof modelParams.watermark === 'boolean' ? modelParams.watermark : false
        };

        for (const key of ALLOWED_MODEL_PARAMS) {
            if (modelParams[key] !== undefined) payload[key] = modelParams[key];
        }

        try {
            const res = await fetch(`${this.baseUrl}${TASKS_PATH}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            const body: SeedanceCreateResponse = await res.json().catch(() => ({}));

            if (!res.ok || body.error) {
                throw new Error(getApiMessage(body, `Volcengine Seedance: 任务初始化失败 (${res.status})`));
            }

            const taskId = getTaskId(body);
            if (!taskId) throw new Error('Volcengine Seedance: 未返回任务 ID。');
            return taskId;
        } catch (e: any) {
            throw new Error(logError('VolcengineSeedance_Create', e));
        }
    }

    async checkStatus(jobId: string): Promise<VideoStatusResponse> {
        const cached = TERMINAL_CACHE.get(jobId);
        if (cached && (cached.status.status === 'SUCCEEDED' || cached.status.status === 'FAILED')) {
            return cached.status;
        }

        try {
            const res = await fetch(`${this.baseUrl}${TASKS_PATH}/${encodeURIComponent(jobId)}`, {
                method: 'GET',
                headers: { Authorization: `Bearer ${this.apiKey}` }
            });
            const body: SeedanceStatusResponse = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(getApiMessage(body, `Volcengine Seedance: 轮询失败 (${res.status})`));
            }

            const task = getStatusBody(body);
            const mapped = mapSeedanceStatus(task.status);
            const response: VideoStatusResponse = {
                ...mapped,
                resultUrl: mapped.status === 'SUCCEEDED' ? task.content?.video_url : undefined,
                error: mapped.status === 'FAILED'
                    ? getApiMessage(task, task.fail_reason || 'Volcengine Seedance: 视频生成失败。')
                    : undefined
            };

            if (response.status === 'SUCCEEDED' || response.status === 'FAILED') {
                TERMINAL_CACHE.set(jobId, { status: response, timestamp: Date.now() });
            }
            return response;
        } catch (e: any) {
            console.warn('[VolcengineSeedance_Poll] 暂时性网络错误:', e);
            return { status: 'PROCESSING', progress: cached?.status.progress || 0 };
        }
    }

    private buildContent(params: VideoGenerationParams) {
        const content: Array<Record<string, unknown>> = [
            { type: 'text', text: params.prompt }
        ];

        if (params.imageInput) {
            content.push({
                type: 'image_url',
                image_url: { url: params.imageInput },
                role: 'reference_image'
            });
        }

        return content;
    }
}
