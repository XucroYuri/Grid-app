import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useVideoGenerator } from '../useVideoGenerator';

const mocks = vi.hoisted(() => ({
  enqueue: vi.fn(),
  updateTaskProgress: vi.fn(),
  getProvider: vi.fn(),
  apiConfig: {
    zenmux: '',
    sorahk: '',
    volcengine: '',
    videoProvider: undefined as undefined | 'sora-hk' | 'volcengine-seedance'
  }
}));

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-1' } })
}));

vi.mock('../../contexts/UIConfigContext', () => ({
  useUIConfigContext: () => ({ apiConfig: mocks.apiConfig })
}));

vi.mock('../../services/queueService', () => ({
  apiDispatcher: {
    enqueue: mocks.enqueue,
    updateTaskProgress: mocks.updateTaskProgress
  }
}));

vi.mock('../../services/video/VideoServiceFactory', () => ({
  VideoServiceFactory: {
    getProvider: mocks.getProvider
  },
  resolveVideoProviderId: (config: typeof mocks.apiConfig) =>
    config.videoProvider || (config.volcengine ? 'volcengine-seedance' : 'sora-hk')
}));

describe('useVideoGenerator provider routing', () => {
  beforeEach(() => {
    mocks.enqueue.mockReset();
    mocks.updateTaskProgress.mockReset();
    mocks.getProvider.mockReset();
    mocks.enqueue.mockResolvedValue('queued');
    mocks.getProvider.mockReturnValue({
      id: 'volcengine-seedance',
      name: 'Volcengine Seedance 2.0',
      generate: vi.fn(),
      checkStatus: vi.fn()
    });
    mocks.apiConfig = {
      zenmux: '',
      sorahk: '',
      volcengine: '',
      videoProvider: undefined
    };
  });

  it('blocks Seedance generation when the selected Volcengine key is missing', async () => {
    mocks.apiConfig.videoProvider = 'volcengine-seedance';
    const { result } = renderHook(() => useVideoGenerator());

    await act(async () => {
      await result.current.generateVideo('prompt', undefined, {}, vi.fn());
    });

    expect(mocks.enqueue).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(result.current.error).toBe('Volcengine Ark API Key required for Seedance generation.');
    });
  });

  it('routes to the configured provider and marks provider-owned keys as BYOK lane work', async () => {
    mocks.apiConfig.volcengine = 'ark-key';
    mocks.apiConfig.videoProvider = 'volcengine-seedance';
    const { result } = renderHook(() => useVideoGenerator());

    await act(async () => {
      await result.current.generateVideo('prompt', 'https://example.com/ref.png', { duration: 5 }, vi.fn(), undefined, 'shot-1', 'SHOT 1');
    });

    expect(mocks.getProvider).toHaveBeenCalledWith('volcengine-seedance', mocks.apiConfig);
    expect(mocks.enqueue).toHaveBeenCalledWith(
      'user-1',
      'RENDERING',
      'STORYBOARD',
      'Generating Video: SHOT 1',
      expect.any(Function),
      'HIGH',
      'video-shot-1',
      { shotId: 'shot-1' },
      true
    );
  });
});
