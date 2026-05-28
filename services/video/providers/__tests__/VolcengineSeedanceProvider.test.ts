import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VolcengineSeedanceProvider } from '../VolcengineSeedanceProvider';

const fetchMock = vi.fn();

const mockJsonResponse = (body: unknown, ok = true, status = 200) => ({
  ok,
  status,
  json: vi.fn(async () => body)
});

describe('VolcengineSeedanceProvider', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates a Seedance video task with text and image content', async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: 'task-1' }));
    const provider = new VolcengineSeedanceProvider('ark-key');

    const taskId = await provider.generate({
      prompt: 'A wide cinematic shot',
      imageInput: 'https://example.com/reference.png',
      aspectRatio: '9:16',
      duration: 5
    });

    expect(taskId).toBe('task-1');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer ark-key',
          'Content-Type': 'application/json'
        })
      })
    );

    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload).toMatchObject({
      model: 'doubao-seedance-2-0-260128',
      ratio: '9:16',
      duration: 5,
      watermark: false,
      generate_audio: false
    });
    expect(payload.content).toEqual([
      { type: 'text', text: 'A wide cinematic shot' },
      {
        type: 'image_url',
        image_url: { url: 'https://example.com/reference.png' },
        role: 'reference_image'
      }
    ]);
  });

  it('passes supported Seedance modelParams without changing the public params shape', async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ id: 'task-2' }));
    const provider = new VolcengineSeedanceProvider('ark-key');

    await provider.generate({
      prompt: 'Locked camera shot',
      aspectRatio: '16:9',
      duration: 10,
      modelParams: {
        resolution: '720p',
        framespersecond: 24,
        seed: 1234,
        camera_fixed: true,
        return_last_frame: true,
        service_tier: 'standard'
      }
    });

    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload).toMatchObject({
      resolution: '720p',
      framespersecond: 24,
      seed: 1234,
      camera_fixed: true,
      return_last_frame: true,
      service_tier: 'standard'
    });
  });

  it.each([
    ['queued', 'PENDING', 5],
    ['running', 'PROCESSING', 45],
    ['succeeded', 'SUCCEEDED', 100],
    ['failed', 'FAILED', 100],
    ['expired', 'FAILED', 100],
    ['cancelled', 'FAILED', 100]
  ] as const)('maps %s status to %s', async (remoteStatus, expectedStatus, expectedProgress) => {
    const jobId = `task-${remoteStatus}`;
    fetchMock.mockResolvedValueOnce(mockJsonResponse({
      id: jobId,
      status: remoteStatus,
      content: { video_url: 'https://example.com/video.mp4' },
      error: { message: 'remote failed' }
    }));
    const provider = new VolcengineSeedanceProvider('ark-key');

    const result = await provider.checkStatus(jobId);

    expect(fetchMock).toHaveBeenCalledWith(
      `https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks/${jobId}`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ Authorization: 'Bearer ark-key' })
      })
    );
    expect(result.status).toBe(expectedStatus);
    expect(result.progress).toBe(expectedProgress);
  });

  it('returns the generated video url when Seedance succeeds', async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({
      id: 'task-1',
      status: 'succeeded',
      content: { video_url: 'https://example.com/video.mp4' }
    }));
    const provider = new VolcengineSeedanceProvider('ark-key');

    await expect(provider.checkStatus('task-1')).resolves.toMatchObject({
      status: 'SUCCEEDED',
      resultUrl: 'https://example.com/video.mp4'
    });
  });

  it('surfaces create-task API errors', async () => {
    fetchMock.mockResolvedValueOnce(mockJsonResponse({ error: { message: 'invalid ratio' } }, false, 400));
    const provider = new VolcengineSeedanceProvider('ark-key');

    await expect(provider.generate({ prompt: 'bad request' })).rejects.toThrow(/invalid ratio/);
  });
});
