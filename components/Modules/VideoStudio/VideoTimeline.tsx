
import React, { useMemo } from 'react';
import { TimelineItem } from '../../../hooks/ui/useTimelineInteraction';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { TimelineTrack } from '../../Timeline/TimelineTrack';
import { TimelineControls } from '../../Timeline/TimelineControls';

interface VideoTimelineProps {
  items: TimelineItem[];
  activeIndex: number;
  onSelectShotId: (id: string) => void;
  controller: {
    isPlaying: boolean;
    togglePlayback: () => void;
    pausePlayback: () => void;
    stopPlayback: () => void;
    playbackSpeed: number;
    setPlaybackSpeed: (s: number) => void;
    isLooping: boolean;
    setIsLooping: (b: boolean) => void;
    sensors: any;
    handleDragEnd: (event: any) => void;
    handleDurationChange: (id: string, d: number) => void;
  };
}

export const VideoTimeline: React.FC<VideoTimelineProps> = ({ 
    items, activeIndex, onSelectShotId, controller 
}) => {
  const isEmpty = items.length === 0;

  // [PERFORMANCE]: Stabilize the ID list for dnd-kit
  const itemIds = useMemo(() => items.map(i => i.id), [items]);

  return (
    <div className="h-64 bg-[var(--md-sys-color-surface-container-lowest)] border-t border-[var(--md-sys-color-outline-variant)] flex flex-col animate-in slide-in-from-bottom-4">
        {/* Toolbar */}
        <div className="h-12 border-b border-[var(--md-sys-color-outline-variant)] px-6 flex items-center justify-between bg-[var(--md-sys-color-surface-container)]">
            <div className="flex items-center gap-4">
                <span className="text-xs font-black uppercase tracking-widest text-[var(--md-sys-color-on-surface)]">
                    Sequence Editor
                </span>
                {!isEmpty && (
                    <span className="text-[10px] font-mono text-[var(--md-sys-color-outline)] border border-[var(--md-sys-color-outline-variant)] px-2 rounded-full animate-in fade-in">
                        {items.length} Shots
                    </span>
                )}
            </div>
            {!isEmpty && (
                <TimelineControls 
                    isPlaying={controller.isPlaying}
                    onTogglePlay={controller.togglePlayback}
                    onStop={controller.stopPlayback}
                    speed={controller.playbackSpeed}
                    onSpeedChange={controller.setPlaybackSpeed}
                    isLooping={controller.isLooping}
                    onToggleLoop={() => controller.setIsLooping(!controller.isLooping)}
                />
            )}
        </div>

        {/* Content Area */}
        <div className="flex-1 min-h-0 bg-black/20 p-4 relative overflow-hidden">
            {isEmpty ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 opacity-30 select-none">
                    <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">No Scenes to Edit</span>
                </div>
            ) : (
                <DndContext 
                    sensors={controller.sensors} 
                    collisionDetection={closestCenter} 
                    onDragEnd={controller.handleDragEnd}
                >
                    <SortableContext 
                        items={itemIds} 
                        strategy={horizontalListSortingStrategy}
                    >
                        <TimelineTrack 
                            items={items}
                            activeIndex={activeIndex}
                            onShotSelect={(id) => {
                                controller.pausePlayback();
                                onSelectShotId(id);
                            }}
                            onDurationChange={controller.handleDurationChange}
                            isPlaying={controller.isPlaying}
                        />
                    </SortableContext>
                </DndContext>
            )}
        </div>
    </div>
  );
};
