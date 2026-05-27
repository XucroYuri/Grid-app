
import { IVideoProvider } from './types';
import { SoraProvider } from './providers/SoraProvider';
import { APIConfig } from '../../contexts/UIConfigContext';

export class VideoServiceFactory {
    static getProvider(providerId: string, apiConfig: APIConfig): IVideoProvider {
        // [ARCHITECTURE] Enforce Sora.hk for all video generation
        return new SoraProvider(apiConfig.sorahk);
    }
}
