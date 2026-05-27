
import React, { useRef, useEffect, useState, useMemo } from 'react';
import { TimelineItem } from '../../hooks/ui/useTimelineInteraction';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useGlobalContext } from '../../contexts/GlobalContext';

interface TimelineTrackProps {
  items: TimelineItem[];
  activeIndex: number;
  onShotSelect: (shotId: string) => void;
  onDurationChange: (shotId: string, duration: number) => void;
  isPlaying: boolean;
}

interface SortableShotCardProps {
    item: TimelineItem;
    isActive: boolean;
    onClick: () => void;
    onDurationChange: (d: number) => void;
    imageUrl: string | null;
    hasVideo: boolean;
}

// [PERFORMANCE]: Memoized component to prevent re-renders on sibling/parent updates
const SortableShotCard = React.memo<SortableShotCardProps>(({ 
    item, isActive, onClick, onDurationChange, imageUrl, hasVideo 
}) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div 
            ref={setNodeRef} 
            style={style} 
            className={`flex-shrink-0 flex flex-col gap-2 group relative snap-start transition-all duration-300 ${isActive ? 'scale-105 z-10' : 'hover:scale-105'}`}
        >
            <div 
                className={`relative w-32 aspect-video rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-[var(--md-sys-color-surface-container-high)] active:scale-95 ${isActive ? 'border-[var(--md-sys-color-primary)] ring-4 ring-[var(--md-sys-color-primary)]/20 shadow-lg' : 'border-[var(--md-sys-color-outline-variant)] hover:border-[var(--md-sys-color-outline)]'}`}
                onClick={onClick}
            >
                {imageUrl ? (
                    <>
                        <img 
                            src={imageUrl} 
                            onLoad={() => setIsLoaded(true)}
                            className={`w-full h-full object-cover transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`} 
                            alt={item.shot.formatted_id ?? 'Shot'} 
                        />
                        {!isLoaded && (
                            <div className="absolute inset-0 bg-[var(--md-sys-color-surface-container-highest)] animate-pulse" />
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-[var(--md-sys-color-outline)]">
                        <span className="text-[9px] font-black uppercase text-center leading-tight">No Preview</span>
                    </div>
                )}
                
                <div className="absolute top-1 right-1 flex gap-1 z-30">
                    {hasVideo && (
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)] border border-white/20" />
                    )}
                </div>

                <div 
                    {...attributes} 
                    {...listeners} 
                    className="absolute inset-x-0 top-0 h-4 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 hover:bg-white/5 transition-opacity z-20"
                />
            </div>

            <div className="flex items-center justify-between px-1 min-w-0">
                <span className={`text-[9px] font-mono font-bold truncate flex-1 pr-2 ${isActive ? 'text-[var(--md-sys-color-primary)]' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}>
                    {item.shot.formatted_id || `#${item.index + 1}`}
                </span>
                <div className="flex items-center shrink-0">
                    <input 
                        type="text" 
                        inputMode="decimal"
                        value={item.duration / 1000} 
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) onDurationChange(val * 1000);
                        }}
                        className="w-8 bg-transparent text-right text-[10px] font-mono font-black text-[var(--md-sys-color-on-surface)] outline-none"
                    />
                    <span className="text-[8px] font-bold text-[var(--md-sys-color-outline)] ml-0.5">S</span>
                </div>
            </div>
        </div>
    );
});

SortableShotCard.displayName = 'SortableShotCard';

export const TimelineTrack: React.FC<TimelineTrackProps> = ({ 
  items, activeIndex, onShotSelect, onDurationChange, isPlaying 
}) => {
  const { currentProject, blobUrlCache } = useGlobalContext();
  const trackRef = useRef<HTMLDivElement>(null);

  // [PERFORMANCE]: Pre-calculate visibility flags to avoid deep object access inside the render loop
  const displayItems = useMemo(() => {
    const videoMap = currentProject?.videoMap || {};
    const storyboardMap = currentProject?.storyboardMap || {};
    
    return items.map(item => ({
        ...item,
        hasVideo: !!videoMap[item.id],
        imageUrl: storyboardMap[item.id] ? blobUrlCache[storyboardMap[item.id]] : null
    }));
  }, [items, currentProject?.videoMap, currentProject?.storyboardMap, blobUrlCache]);

  useEffect(() => {
      if (trackRef.current && activeIndex !== -1) {
          const activeEl = trackRef.current.querySelector(`[data-active="true"]`);
          if (activeEl) {
              activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
      }
  }, [activeIndex]);

  return (
    <div 
        ref={trackRef}
        className="flex gap-4 overflow-x-auto custom-scrollbar pb-3 px-4 snap-x min-h-[140px] items-center"
    >
        {displayItems.map((item) => (
            <div key={item.id} data-active={activeIndex === item.index}>
                <SortableShotCard
                    item={item}
                    isActive={activeIndex === item.index}
                    onClick={() => onShotSelect(item.id)}
                    onDurationChange={(d) => onDurationChange(item.id, d)}
                    imageUrl={item.imageUrl}
                    hasVideo={item.hasVideo}
                />
            </div>
        ))}
        <div className="w-20 shrink-0" />
    </div>
  );
};
