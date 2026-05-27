
import React from 'react';
import { useVideoStudioController } from '../../hooks/controllers/useVideoStudioController';
import { VideoTimeline } from './VideoStudio/VideoTimeline';
import { GenerationPanel } from './VideoStudio/GenerationPanel';
import { MainLayout } from '../Layout/MainLayout';
import { Header } from '../Header';
import { useAppController } from '../../hooks/controllers/useAppController';
import { MobileNavBar } from '../MobileNavBar';

interface VideoStudioProps {
  onOpenProKey: () => void;
}

export const VideoStudio: React.FC<VideoStudioProps> = ({ onOpenProKey }) => {
  const ctrl = useVideoStudioController();
  const appCtrl = useAppController(); // Shared header logic

  return (
    <MainLayout
      isSidebarLeftOpen={false} // Clean view
      isSidebarRightOpen={true} // Controls open
      onOverlayClick={() => {}}
      header={
        <Header 
          onOpenAssetManager={() => appCtrl.setIsAssetManagerOpen(true)}
          globalTaskStatus={appCtrl.globalTaskStatus}
          onOpenQueueManager={() => appCtrl.setIsQueueManagerOpen(true)}
          // Fixed: Changed onOpenAPIKeys to onOpenProKey to match Header props.
          onOpenProKey={onOpenProKey}
        />
      }
      sidebarLeft={null}
      sidebarRight={
          <GenerationPanel 
             activeShot={ctrl.activeShot}
             isGenerating={ctrl.isGenerating}
             progress={ctrl.progress}
             error={ctrl.error}
             prompt={ctrl.customPrompt}
             setPrompt={ctrl.setCustomPrompt}
             motionStrength={ctrl.motionStrength}
             setMotionStrength={ctrl.setMotionStrength}
             duration={ctrl.duration}
             setDuration={ctrl.setDuration}
             useSourceImage={ctrl.useSourceImage}
             setUseSourceImage={ctrl.setUseSourceImage}
             hasSourceImage={!!ctrl.currentImageUrl}
             onGenerate={ctrl.handleGenerate}
             onEnhancePrompt={ctrl.handleEnhancePrompt}
             isEnhancing={ctrl.isEnhancing}
          />
      }
      mobileNav={
        <MobileNavBar 
            lang={ctrl.lang}
            onToggleScript={() => {}} 
            onToggleShots={() => {}}
            onToggleAssets={() => appCtrl.setIsAssetManagerOpen(true)}
            isScriptOpen={false}
            isShotsOpen={false}
            isAssetManagerOpen={appCtrl.isAssetManagerOpen}
        />
      }
      // Fixed: Add required footer prop.
      footer={null}
      bottomPanel={
          <VideoTimeline 
             items={ctrl.timelineUI.timelineItems}
             activeIndex={ctrl.timelineUI.currentIndex}
             onSelectShotId={ctrl.selectShotById}
             controller={ctrl.timelineUI}
          />
      }
    >
      {/* Main Preview Area */}
      <div className="flex-1 flex flex-col items-center justify-center bg-black/90 relative overflow-hidden">
          {ctrl.currentVideoUrl ? (
              <video 
                  src={ctrl.currentVideoUrl}
                  controls
                  autoPlay
                  loop
                  className="max-w-full max-h-[calc(100vh-20rem)] shadow-2xl rounded-lg"
                  key={ctrl.currentVideoUrl} // Force reload on change
              />
          ) : ctrl.currentImageUrl ? (
              <img 
                  src={ctrl.currentImageUrl}
                  className="max-w-full max-h-[calc(100vh-20rem)] object-contain opacity-80 rounded-lg shadow-2xl"
                  alt="Shot Preview"
              />
          ) : (
              <div className="flex flex-col items-center gap-4 opacity-30">
                  <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-[var(--md-sys-color-outline)] flex items-center justify-center">
                      <svg className="w-8 h-8 text-[var(--md-sys-color-outline)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  </div>
                  <div className="text-zinc-500 font-mono text-xs uppercase tracking-widest">Select a shot to begin</div>
              </div>
          )}
          
          {ctrl.isGenerating && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 backdrop-blur-sm">
                  <div className="relative">
                      <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
                      <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-[10px] font-bold text-white">{ctrl.progress}%</span>
                      </div>
                  </div>
                  <div className="text-indigo-400 font-bold tracking-widest uppercase text-xs animate-pulse">
                      Generating Video...
                  </div>
              </div>
          )}
      </div>
    </MainLayout>
  );
};
