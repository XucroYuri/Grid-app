
import { UserProfile } from './UserProfile';
import { useHeaderInteraction } from '../hooks/ui/useHeaderInteraction';
import { GlobalTaskStatus } from '../types';
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  onOpenAssetManager: () => void;
  globalTaskStatus?: GlobalTaskStatus;
  onOpenQueueManager?: () => void; 
  onOpenProKey?: () => void; 
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenAssetManager, globalTaskStatus, onOpenQueueManager, onOpenProKey
}) => {
  const { user } = useAuth();
  const {
    isSettingsOpen, setIsSettingsOpen,
    settingsRef,
    modules,
    t
  } = useHeaderInteraction();

  const userStats = globalTaskStatus?.userStats;
  const myActive = (userStats?.activeRendering || 0) + (userStats?.activeReasoning || 0) + (userStats?.activeAnalysis || 0);
  const myQueued = userStats?.myQueued || 0;
  const isProcessing = myActive > 0;
  const isIdle = !isProcessing && myQueued === 0;

  const actionBtnBase = "hidden sm:flex items-center justify-center gap-2 px-4 h-9 rounded-full transition-all active:scale-95 border outline-none";

  return (
    <header className="px-3 py-3 z-50 flex items-center justify-center select-none">
      <div className={`w-full backdrop-blur-xl rounded-2xl h-16 px-4 flex items-center justify-between transition-all duration-1000 ${isProcessing ? 'bg-[var(--md-sys-color-surface)]/95 border border-indigo-500/30 shadow-glow' : 'bg-[var(--md-sys-color-surface)]/80 border border-[var(--glass-border)] shadow-sm'}`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] leading-none">GCDir</h1>
            <span className="text-[9px] font-black uppercase tracking-widest bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)] px-1.5 py-0.5 rounded border border-[var(--md-sys-color-primary)]/20">v3.0 Beta</span>
          </div>
          <nav className="hidden 2xl:flex items-center gap-1 ml-4 pl-4 border-l border-[var(--md-sys-color-outline-variant)]">
             {modules.map((mod) => (
                <button key={mod.id} onClick={mod.action} className={`px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all ${mod.active ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-low)]'}`}>
                   {mod.label}
                </button>
             ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
            <button onClick={onOpenAssetManager} className={`${actionBtnBase} bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:opacity-90 border-transparent`}>
                <span className="text-[11px] font-bold uppercase tracking-wider">{t('navAssets')}</span>
            </button>

            <button onClick={onOpenQueueManager} className={`${actionBtnBase} ${isIdle ? 'bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface-variant)] border-[var(--md-sys-color-outline-variant)]' : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30'}`}>
                <span className="text-[11px] font-bold uppercase tracking-wider">{isIdle ? 'Tasks' : 'Processing'}</span>
                {!isIdle && <span className="text-[10px] font-mono font-black ml-2">{myActive}/{myQueued}</span>}
            </button>

            <div className="h-6 w-px bg-[var(--md-sys-color-outline-variant)] opacity-50 mx-1 hidden sm:block" />

            <div className="relative" ref={settingsRef}>
                <button onClick={() => setIsSettingsOpen(!isSettingsOpen)} className="w-9 h-9 rounded-full overflow-hidden border border-[var(--md-sys-color-outline-variant)] hover:border-[var(--md-sys-color-primary)] transition-all">
                    {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-indigo-500 text-white text-xs font-bold">{user?.name?.charAt(0)}</div>}
                </button>
                {isSettingsOpen && (
                    <div className="absolute top-full right-0 mt-3 z-50">
                        <UserProfile 
                          onClose={() => setIsSettingsOpen(false)} 
                          onOpenProKey={onOpenProKey}
                        />
                    </div>
                )}
            </div>
        </div>
      </div>
    </header>
  );
};