import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useVideoStudioController } from '../useVideoStudioController';

const shot = {
  shot_id: 'shot-1',
  formatted_id: 'SHOT 1',
  narrative_desc: 'A quiet dolly-in toward the console.',
  audiovisual_content: {
    camera_movement: 'slow dolly'
  }
};

const mocks = vi.hoisted(() => ({
  generateVideo: vi.fn(),
  saveShotVideo: vi.fn(),
  addToast: vi.fn()
}));

vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-1' } })
}));

vi.mock('../../../contexts/GlobalContext', () => ({
  useGlobalContext: () => ({
    currentProject: {
      metadata: {
        id: 'project-1',
        title: 'Seedance Project',
        aspectRatio: '16:9'
      },
      analysis: {
        scenes: [
          {
            header: 'INT. STUDIO - NIGHT',
            beats: [
              {
                summary: 'The director prepares a video take.',
                shots: [shot]
              }
            ]
          }
        ]
      }
    },
    getShotVideo: vi.fn(async () => null),
    getStoryboardImage: vi.fn(async () => 'https://example.com/storyboard.png'),
    saveShotVideo: mocks.saveShotVideo,
    lang: 'en',
    isGlobalStyleEnabled: false,
    globalStyle: 'Global cinematic',
    style: 'Local cinematic',
    apiConfig: {
      zenmux: '',
      sorahk: '',
      volcengine: 'ark-key',
      videoProvider: 'volcengine-seedance'
    }
  })
}));

vi.mock('../../../contexts/ToastContext', () => ({
  useToast: () => ({ addToast: mocks.addToast })
}));

vi.mock('../../useVideoGenerator', () => ({
  useVideoGenerator: () => ({
    generateVideo: mocks.generateVideo,
    error: null
  })
}));

vi.mock('../../ui/useTimelineInteraction', () => ({
  useTimelineInteraction: () => ({
    timelineItems: [{ id: 'shot-1', index: 0, duration: 5000, shot }],
    activeIndex: 0,
    isPlaying: false,
    togglePlayback: vi.fn(),
    pausePlayback: vi.fn(),
    stopPlayback: vi.fn(),
    playbackSpeed: 1,
    setPlaybackSpeed: vi.fn(),
    isLooping: false,
    setIsLooping: vi.fn(),
    sensors: [],
    handleDragEnd: vi.fn(),
    handleDurationChange: vi.fn()
  })
}));

vi.mock('../../../services/queueService', () => ({
  apiDispatcher: {
    subscribe: vi.fn(() => vi.fn())
  }
}));

describe('useVideoStudioController provider metadata', () => {
  beforeEach(() => {
    mocks.generateVideo.mockReset();
    mocks.saveShotVideo.mockReset();
    mocks.addToast.mockReset();
    vi.stubGlobal('fetch', vi.fn(async () => ({
      blob: async () => new Blob(['video'], { type: 'video/mp4' })
    })));
    mocks.generateVideo.mockImplementation(async (_prompt, _image, _options, onSuccess) => {
      await onSuccess('https://example.com/video.mp4');
    });
  });

  it('uses the selected Seedance provider for generation metadata and success messaging', async () => {
    const { result } = renderHook(() => useVideoStudioController());

    await waitFor(() => {
      expect(result.current.activeShot?.shot_id).toBe('shot-1');
    });
    await waitFor(() => {
      expect(result.current.currentImageUrl).toBe('https://example.com/storyboard.png');
    });

    await act(async () => {
      await result.current.handleGenerate();
    });

    expect(mocks.generateVideo).toHaveBeenCalledWith(
      expect.any(String),
      'https://example.com/storyboard.png',
      expect.objectContaining({ duration: 5, aspectRatio: '16:9' }),
      expect.any(Function),
      'volcengine-seedance',
      'shot-1',
      'SHOT 1'
    );
    expect(mocks.saveShotVideo).toHaveBeenCalledWith(
      'shot-1',
      expect.any(Blob),
      expect.objectContaining({
        model: 'doubao-seedance-2-0-260128',
        providerId: 'volcengine-seedance'
      })
    );
    expect(mocks.addToast).toHaveBeenCalledWith('Video generated via Volcengine Seedance 2.0', 'success');
  });
});
