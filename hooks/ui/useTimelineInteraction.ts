
import { useState, useMemo, useEffect, useRef } from 'react';
import { Shot } from '../../types';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { 
  DndContext, 
  DragEndEvent, 
  PointerSensor, 
  useSensor, 
  useSensors,
  closestCenter 
} from '@dnd-kit/core';

export interface TimelineItem {
  id: string; 
  shot: Shot;
  index: number;
  duration: number;
}

export function useTimelineInteraction(
  activeShot: Shot | null, 
  onShotSelect: (shot: Shot) => void
) {
  const { currentProject, reorderShot, updateShotDuration, blobUrlCache } = useGlobalContext();
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isLooping, setIsLooping] = useState(false);
  const playbackTimerRef = useRef<number | null>(null);

  const timelineItems = useMemo<TimelineItem[]>(() => {
    if (!currentProject?.analysis?.scenes) return [];
    const items: TimelineItem[] = [];
    let globalIndex = 0;
    
    currentProject.analysis.scenes.forEach(scene => {
      if (!scene?.beats) return;
      scene.beats.forEach(beat => {
        if (!beat?.shots) return;
        beat.shots.forEach(shot => {
          items.push({
            id: shot.shot_id,
            shot,
            index: globalIndex++,
            duration: shot.duration ?? 2000 
          });
        });
      });
    });
    return items;
  }, [currentProject?.analysis, currentProject?.metadata?.version]);

  const currentIndex = useMemo(() => {
    if (!activeShot) return -1;
    return timelineItems.findIndex(item => item.id === activeShot.shot_id);
  }, [activeShot, timelineItems]);

  useEffect(() => {
      if (isPlaying && currentIndex !== -1 && currentIndex < timelineItems.length - 1) {
          const nextShotId = timelineItems[currentIndex + 1].id;
          const storageId = currentProject?.storyboardMap?.[nextShotId];
          if (storageId && blobUrlCache?.[storageId]) {
              const img = new Image();
              img.src = blobUrlCache[storageId];
          }
      }
  }, [currentIndex, isPlaying, timelineItems, currentProject, blobUrlCache]);

  useEffect(() => {
    if (isPlaying && currentIndex !== -1) {
      const currentItem = timelineItems[currentIndex];
      if (!currentItem) {
          setIsPlaying(false);
          return;
      }

      const duration = (currentItem.duration || 2000) / playbackSpeed;
      
      playbackTimerRef.current = window.setTimeout(() => {
        const nextIndex = currentIndex + 1;
        if (nextIndex < timelineItems.length) {
          onShotSelect(timelineItems[nextIndex].shot);
        } else {
          if (isLooping) {
            onShotSelect(timelineItems[0].shot);
          } else {
            setIsPlaying(false);
          }
        }
      }, duration);
    }

    return () => {
      if (playbackTimerRef.current) window.clearTimeout(playbackTimerRef.current);
    };
  }, [isPlaying, currentIndex, timelineItems, playbackSpeed, isLooping, onShotSelect]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderShot(active.id as string, over.id as string);
    }
  };

  const togglePlayback = () => setIsPlaying(!isPlaying);
  const pausePlayback = () => setIsPlaying(false);
  const stopPlayback = () => { setIsPlaying(false); if(timelineItems.length) onShotSelect(timelineItems[0].shot); };
  
  const handleDurationChange = (shotId: string, newDuration: number) => {
      updateShotDuration(shotId, Math.max(500, newDuration));
  };

  return {
    timelineItems,
    currentIndex,
    isPlaying,
    togglePlayback,
    pausePlayback,
    stopPlayback,
    playbackSpeed,
    setPlaybackSpeed,
    isLooping,
    setIsLooping,
    sensors,
    handleDragEnd,
    handleDurationChange,
    closestCenter
  };
}
