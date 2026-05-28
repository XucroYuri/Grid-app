import { describe, expect, it } from 'vitest';
import { VideoServiceFactory, resolveVideoProviderId } from '../VideoServiceFactory';
import { SoraProvider } from '../providers/SoraProvider';
import { VolcengineSeedanceProvider } from '../providers/VolcengineSeedanceProvider';
import { APIConfig } from '../../../contexts/UIConfigContext';

const baseConfig: APIConfig = {
  zenmux: '',
  sorahk: '',
  volcengine: ''
};

describe('VideoServiceFactory', () => {
  it('honors an explicit provider selection', () => {
    expect(resolveVideoProviderId({
      ...baseConfig,
      sorahk: 'sora-key',
      volcengine: 'ark-key',
      videoProvider: 'volcengine-seedance'
    })).toBe('volcengine-seedance');
  });

  it('defaults to Seedance when only a Volcengine key is configured', () => {
    expect(resolveVideoProviderId({ ...baseConfig, volcengine: 'ark-key' })).toBe('volcengine-seedance');
  });

  it('keeps Sora.hk as the compatibility fallback', () => {
    expect(resolveVideoProviderId({ ...baseConfig, sorahk: 'sora-key' })).toBe('sora-hk');
    expect(resolveVideoProviderId(baseConfig)).toBe('sora-hk');
  });

  it('creates a Seedance provider when requested', () => {
    const provider = VideoServiceFactory.getProvider('volcengine-seedance', {
      ...baseConfig,
      volcengine: 'ark-key'
    });

    expect(provider).toBeInstanceOf(VolcengineSeedanceProvider);
    expect(provider.id).toBe('volcengine-seedance');
  });

  it('creates a Sora provider when requested', () => {
    const provider = VideoServiceFactory.getProvider('sora-hk', {
      ...baseConfig,
      sorahk: 'sora-key'
    });

    expect(provider).toBeInstanceOf(SoraProvider);
    expect(provider.id).toBe('sora-hk');
  });
});
