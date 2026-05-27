
import React, { useState } from 'react';
import { TimelineTrack } from './TimelineTrack';
import { TimelineControls } from './TimelineControls';
import { useTimelineInteraction } from '../../hooks/ui/useTimelineInteraction';
import { Shot } from '../../types';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';

interface TimelinePanelProps {
  activeShot: Shot | null;
  onShotSelect: (shot: Shot) => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({ activeShot, onShotSelect }) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);
  const [isExpanded, setIsExpanded] = useState(false); // Start collapsed

  const {
    timelineItems,
    currentIndex,
    isPlaying,
    togglePlayback,
    stopPlayback,
    playbackSpeed,
    setPlaybackSpeed,
    isLooping,
    setIsLooping,
    sensors,
    handleDragEnd,
    handleDurationChange,
    closestCenter
  } = useTimelineInteraction(activeShot, onShotSelect);

  if (timelineItems.length === 0) return null; // Don't show if empty

  return (
    <div className={`
        fixed bottom-0 left-0 right-0 z-40 bg-[var(--md-sys-color-surface)]/95 backdrop-blur-xl border-t border-[var(--md-sys-color-outline-variant)] shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-transform duration-300 ease-in-out flex flex-col
        ${isExpanded ? 'translate-y-0' : 'translate-y-[calc(100%-2.5rem)]'}
    `}>
        {/* Drag Handle / Header */}
        <div 
            className="h-10 flex items-center justify-between px-6 cursor-pointer hover:bg-[var(--md-sys-color-surface-container)] transition-colors border-b border-[var(--md-sys-color-outline-variant)]/50"
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <svg className={`w-4 h-4 text-[var(--md-sys-color-primary)] transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" /></svg>
                    <span className="text-xs font-black uppercase tracking-widest text-[var(--md-sys-color-on-surface)]">{t('timelineView')}</span>
                </div>
                <span className="text-[10px] font-mono text-[var(--md-sys-color-outline)] border border-[var(--md-sys-color-outline-variant)] px-2 rounded-full">
                    {timelineItems.length} Shots
                </span>
            </div>

            {isExpanded && (
                <div onClick={(e) => e.stopPropagation()}>
                    <TimelineControls 
                        isPlaying={isPlaying}
                        onTogglePlay={togglePlayback}
                        onStop={stopPlayback}
                        speed={playbackSpeed}
                        onSpeedChange={setPlaybackSpeed}
                        isLooping={isLooping}
                        onToggleLoop={() => setIsLooping(!isLooping)}
                    />
                </div>
            )}
        </div>

        {/* Content Area */}
        <div className="h-48 pt-4 pb-2 bg-[var(--md-sys-color-surface-container-lowest)]">
            <DndContext 
                sensors={sensors} 
                collisionDetection={closestCenter} 
                onDragEnd={handleDragEnd}
            >
                <SortableContext 
                    items={timelineItems.map(i => i.id)} 
                    strategy={horizontalListSortingStrategy}
                >
                    <TimelineTrack 
                        items={timelineItems}
                        activeIndex={currentIndex}
                        onShotSelect={(id) => {
                            const shot = timelineItems.find(i => i.id === id)?.shot;
                            if (shot) onShotSelect(shot);
                        }}
                        onDurationChange={handleDurationChange}
                        isPlaying={isPlaying}
                    />
                </SortableContext>
                
                {/* Drag Overlay could go here for smoother visuals */}
            </DndContext>
        </div>
    </div>
  );
};