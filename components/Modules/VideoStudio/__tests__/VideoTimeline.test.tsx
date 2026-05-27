import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { VideoTimeline } from '../VideoTimeline';

vi.mock('../../../../contexts/GlobalContext', () => ({
  useGlobalContext: () => ({
    lang: 'en',
    currentProject: { storyboardMap: { 'shot-1': 'img-1', 'shot-2': 'img-2' }, videoMap: {} },
    blobUrlCache: {
      'img-1': 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
      'img-2': 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='
    }
  })
}));

describe('VideoTimeline selection', () => {
  it('pauses playback without resetting when a shot is selected', () => {
    const pausePlayback = vi.fn();
    const stopPlayback = vi.fn();
    const onSelectShotId = vi.fn();

    render(
      <VideoTimeline
        items={[
          { id: 'shot-1', index: 0, duration: 2000, shot: { shot_id: 'shot-1', formatted_id: 'SHOT 1' } as any },
          { id: 'shot-2', index: 1, duration: 2000, shot: { shot_id: 'shot-2', formatted_id: 'SHOT 2' } as any }
        ]}
        activeIndex={0}
        onSelectShotId={onSelectShotId}
        controller={{
          isPlaying: true,
          togglePlayback: vi.fn(),
          pausePlayback,
          stopPlayback,
          playbackSpeed: 1,
          setPlaybackSpeed: vi.fn(),
          isLooping: false,
          setIsLooping: vi.fn(),
          sensors: [],
          handleDragEnd: vi.fn(),
          handleDurationChange: vi.fn()
        }}
      />
    );

    fireEvent.click(screen.getByAltText('SHOT 2').closest('div')!);

    expect(pausePlayback).toHaveBeenCalledOnce();
    expect(stopPlayback).not.toHaveBeenCalled();
    expect(onSelectShotId).toHaveBeenCalledWith('shot-2');
  });
});
