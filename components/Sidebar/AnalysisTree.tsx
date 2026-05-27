
import React, { useEffect, useMemo } from 'react';
import { ScriptAnalysis, Shot, Language } from '../../types';
import { useAnalysisTreeInteraction } from '../../hooks/ui/useAnalysisTreeInteraction';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableShotItemProps {
  shot: Shot;
  globalIndex: number;
  isActive: boolean;
  isRendering: boolean;
  isReasoning: boolean;
  hasImg: boolean;
  onSelect: () => void;
  t: (key: any) => string;
}

const SortableShotItem: React.FC<SortableShotItemProps> = React.memo(({ 
  shot, globalIndex, isActive, isRendering, isReasoning, hasImg, onSelect, t 
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: shot.shot_id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  const label = `SHOT ${globalIndex.toString().padStart(2, '0')}`;

  return (
    <div ref={setNodeRef} style={style} className={`relative group/shot transition-opacity duration-200 ${isDragging ? 'opacity-30' : 'opacity-100'}`}>
      <button 
        onClick={(e) => { e.preventDefault(); onSelect(); }} 
        id={`shot-card-${shot.shot_id}`}
        className={`w-full text-left p-4 rounded-2xl transition-all duration-300 group relative overflow-hidden border outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset active:scale-[0.98] ${
          isActive 
          ? 'bg-[var(--md-sys-color-primary-container)] border-[var(--md-sys-color-primary)] shadow-lg shadow-blue-500/10 scale-[1.02] z-10' 
          : 'bg-transparent border-transparent hover:bg-[var(--md-sys-color-surface-container)] hover:border-[var(--md-sys-color-outline-variant)]'
        }`}
      >
        {isRendering && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500 animate-progress-indefinite" />
        )}

        <div className="flex items-center justify-between mb-2 relative z-10">
          <div className="flex items-center gap-3">
            <div 
                {...attributes} 
                {...listeners} 
                className={`p-1 -ml-1 cursor-grab active:cursor-grabbing transition-opacity ${isActive ? 'opacity-60 text-blue-600' : 'opacity-0 group-hover/shot:opacity-40 hover:opacity-100 text-[var(--md-sys-color-on-surface-variant)]'}`}
                onClick={(e) => e.stopPropagation()}
            >
               <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 007 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 007 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 007 14zm6-12a2 2 0 1 0 .001 4.001A2 2 0 0013 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0013 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0013 14z" /></svg>
            </div>
            
            <span className={`text-[11px] font-mono font-black flex items-center gap-2 ${isActive ? 'text-[var(--md-sys-color-on-primary-container)]' : 'text-[var(--md-sys-color-on-surface-variant)] group-hover:text-[var(--md-sys-color-on-surface)]'}`}>
              <span className={isActive ? 'text-blue-600 dark:text-blue-400' : ''}>{label}</span>
              {shot.formatted_id && (
                  <span className="opacity-40 font-normal hidden sm:inline">{shot.formatted_id}</span>
              )}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
             {isRendering ? (
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
             ) : isReasoning ? (
                 <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
             ) : hasImg ? (
                 <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
             ) : (
                 <div className="w-2 h-2 rounded-full bg-[var(--md-sys-color-surface-container-highest)]" />
             )}
          </div>
        </div>

        <p className={`text-[12px] leading-relaxed line-clamp-2 relative z-10 transition-colors ${
            isActive 
            ? 'text-[var(--md-sys-color-on-surface)] font-semibold' 
            : 'text-[var(--md-sys-color-on-surface-variant)] group-hover:text-[var(--md-sys-color-on-surface)]'
        }`}>
          {shot.narrative_desc || 'No visual description'}
        </p>
      </button>
    </div>
  );
});

SortableShotItem.displayName = 'SortableShotItem';

interface AnalysisTreeProps {
  lang: Language;
  analysis: ScriptAnalysis;
  scriptTitle: string;
  setScriptTitle: (s: string) => void;
  onTitleBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  onTitleKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  activeShot: Shot | null;
  onShotSelect: (shot: Shot) => void;
  hasStoryboard: (shotId: string) => boolean;
  onCopyShot: (text: string, id: string) => void;
  copyFeedback: { id: string | number; type: string; text?: string } | null;
  renderingShots?: Set<string>;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
}

export const AnalysisTree: React.FC<AnalysisTreeProps> = ({
  lang, analysis, scriptTitle, setScriptTitle, onTitleBlur, onTitleKeyDown, 
  activeShot, onShotSelect, hasStoryboard, onCopyShot, copyFeedback,
  renderingShots = new Set(),
  onPrev, onNext, canPrev, canNext
}) => {
  const { t } = useAnalysisTreeInteraction(lang);
  const { reorderShot } = useGlobalContext();
  
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderShot(active.id as string, over.id as string);
    }
  };

  // 性能优化与去重：采用 Map 加速查找，同时作为去重集合
  const shotMetadataMap = useMemo(() => {
    const map = new Map<string, { index: number }>();
    if (!analysis?.scenes) return map;
    
    let counter = 0;
    analysis.scenes.forEach(scene => {
      scene.beats?.forEach(beat => {
        beat.shots?.forEach(shot => {
          // 仅保留第一次出现的镜头 ID
          if (!map.has(shot.shot_id)) {
            map.set(shot.shot_id, { index: ++counter });
          }
        });
      });
    });
    return map;
  }, [analysis]);

  const allShotIds = useMemo(() => Array.from(shotMetadataMap.keys()), [shotMetadataMap]);

  useEffect(() => {
    if (activeShot?.shot_id) {
      const el = document.getElementById(`shot-card-${activeShot.shot_id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeShot?.shot_id]);

  // 渲染侧边树时使用 seenIds 进行局部去重，解决图 2 反馈的问题
  const seenIdsInRender = new Set<string>();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="shrink-0 p-6 space-y-4 bg-gradient-to-b from-[var(--md-sys-color-surface)] to-transparent z-30">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] font-mono">
                {t('projectTitleLabel')}
              </label>
              <div className="flex items-center gap-1">
                  <button disabled={!canPrev} onClick={onPrev} className="p-1.5 rounded-lg hover:bg-[var(--md-sys-color-surface-container-high)] disabled:opacity-20 transition-all text-[var(--md-sys-color-on-surface-variant)]">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button disabled={!canNext} onClick={onNext} className="p-1.5 rounded-lg hover:bg-[var(--md-sys-color-surface-container-high)] disabled:opacity-20 transition-all text-[var(--md-sys-color-on-surface-variant)]">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M9 5l7 7-7 7" /></svg>
                  </button>
              </div>
          </div>
          <input 
            type="text" 
            value={scriptTitle} 
            onChange={(e) => setScriptTitle(e.target.value)} 
            onBlur={onTitleBlur} 
            onKeyDown={onTitleKeyDown} 
            className="w-full bg-transparent border-b border-[var(--md-sys-color-outline-variant)] py-1 text-lg font-black text-[var(--md-sys-color-on-surface)] focus:border-blue-500 outline-none transition-colors uppercase tracking-tight"
            placeholder={t('untitledProject')}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-32">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={allShotIds} strategy={verticalListSortingStrategy}>
            {analysis?.scenes?.map((scene, sIdx) => (
              <div key={scene.scene_id} className="mb-8 last:mb-0">
                <div className="px-4 py-2 bg-[var(--md-sys-color-surface-container-high)]/80 backdrop-blur-sm rounded-xl mb-3 sticky top-0 z-20 shadow-sm border border-[var(--md-sys-color-outline-variant)]">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 flex items-center justify-between">
                    <span className="truncate pr-4">Scene {sIdx + 1}: {scene.header}</span>
                    <span className="opacity-40 font-mono shrink-0">SC-{sIdx+1}</span>
                  </h4>
                </div>
                
                <div className="space-y-1">
                  {scene.beats?.map((beat) => (
                    <div key={beat.beat_id} className="space-y-1">
                      {beat.shots?.map((shot) => {
                        // 局部去重判断：若该镜头已在本轮渲染中出现，则跳过
                        if (seenIdsInRender.has(shot.shot_id)) return null;
                        seenIdsInRender.add(shot.shot_id);

                        const meta = shotMetadataMap.get(shot.shot_id);
                        return (
                          <SortableShotItem
                            key={shot.shot_id}
                            shot={shot}
                            globalIndex={meta?.index || 0}
                            isActive={activeShot?.shot_id === shot.shot_id}
                            isRendering={renderingShots.has(shot.shot_id)}
                            isReasoning={!shot.is_reasoning_complete}
                            hasImg={hasStoryboard(shot.shot_id)}
                            onSelect={() => onShotSelect(shot)}
                            t={t}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </SortableContext>
        </DndContext>

        {allShotIds.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-center opacity-30 px-6">
                <svg className="w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <p className="text-xs uppercase font-black tracking-widest leading-relaxed">{t('noAnalysis')}</p>
            </div>
        )}
      </div>
    </div>
  );
};
