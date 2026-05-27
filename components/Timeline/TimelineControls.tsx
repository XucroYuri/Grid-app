
import React from 'react';
import { useTranslation } from '../../i18n';
import { useGlobalContext } from '../../contexts/GlobalContext';

interface TimelineControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  isLooping: boolean;
  onToggleLoop: () => void;
}

export const TimelineControls: React.FC<TimelineControlsProps> = ({
  isPlaying, onTogglePlay, onStop, speed, onSpeedChange, isLooping, onToggleLoop
}) => {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);

  return (
    <div className="flex items-center gap-2 p-1 bg-[var(--md-sys-color-surface-container)] rounded-xl border border-[var(--md-sys-color-outline-variant)] shadow-sm">
        {/* Play/Pause */}
        <button 
            onClick={onTogglePlay}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${isPlaying ? 'bg-amber-500 text-white shadow-md' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] hover:text-[var(--md-sys-color-on-surface)]'}`}
            title={isPlaying ? t('pause') : t('play')}
        >
            {isPlaying ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
        </button>

        {/* Stop */}
        <button 
            onClick={onStop}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--md-sys-color-on-surface-variant)] hover:text-red-500 hover:bg-[var(--md-sys-color-surface-container-high)] transition-all"
            title="Stop"
        >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
        </button>

        <div className="w-px h-4 bg-[var(--md-sys-color-outline-variant)] mx-1" />

        {/* Loop Toggle */}
        <button 
            onClick={onToggleLoop}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${isLooping ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
            title={t('loop')}
        >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>

        {/* Speed Toggle */}
        <button 
            onClick={() => onSpeedChange(speed === 1 ? 2 : speed === 2 ? 0.5 : 1)}
            className="px-2 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-all min-w-[36px]"
            title={t('speed')}
        >
            {speed}x
        </button>
    </div>
  );
};