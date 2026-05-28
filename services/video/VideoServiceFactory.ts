
import { IVideoProvider, VideoProviderId } from './types';
import { SoraProvider } from './providers/SoraProvider';
import { VolcengineSeedanceProvider } from './providers/VolcengineSeedanceProvider';
import { APIConfig } from '../../contexts/UIConfigContext';

const isVideoProviderId = (value: unknown): value is VideoProviderId => (
    value === 'sora-hk' || value === 'volcengine-seedance'
);

export function resolveVideoProviderId(apiConfig: APIConfig, requestedProviderId?: string): VideoProviderId {
    if (isVideoProviderId(requestedProviderId)) return requestedProviderId;
    if (isVideoProviderId(apiConfig.videoProvider)) return apiConfig.videoProvider;
    if (apiConfig.volcengine) return 'volcengine-seedance';
    return 'sora-hk';
}

export class VideoServiceFactory {
    static getProvider(providerId: string | undefined, apiConfig: APIConfig): IVideoProvider {
        const resolvedProviderId = resolveVideoProviderId(apiConfig, providerId);
        switch (resolvedProviderId) {
            case 'volcengine-seedance':
                return new VolcengineSeedanceProvider(apiConfig.volcengine);
            case 'sora-hk':
            default:
                return new SoraProvider(apiConfig.sorahk);
        }
    }
}
