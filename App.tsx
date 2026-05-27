
import React, { useRef, useState, useEffect } from 'react';
import { useAppController } from './hooks/controllers/useAppController';
import { useAuth } from './contexts/AuthContext';
import { useUIConfigContext } from './contexts/UIConfigContext';
import { ToastProvider } from './contexts/ToastContext';
import { ToastContainer } from './components/Toast';

// Components
import { MainLayout } from './components/Layout/MainLayout';
import { Header } from './components/Header';
import { Console } from './components/Sidebar/Console';
import { AnalysisTree } from './components/Sidebar/AnalysisTree';
import { AssetManager } from './components/Main/AssetManager';
import { QueueManager } from './components/QueueManager';
import { MobileNavBar } from './components/MobileNavBar';
import { LoginScreen } from './components/Login/LoginScreen';
import { PromptPreviewModal } from './components/PromptPreviewModal';
import { ScriptEditor } from './components/Modules/ScriptEditor'; 
import { VideoStudio } from './components/Modules/VideoStudio'; 
import { TimelinePanel } from './components/Timeline/TimelinePanel';
import { APIKeyManager } from './components/Settings/APIKeyManager';

// Atomic UI Components
import { ShotHeader } from './components/Main/ShotHeader';
import { PreviewMonitor } from './components/Main/PreviewMonitor';
import { ShotControlPanel } from './components/Main/ShotControlPanel';

// Fixed: Removed redundant declare global block for AIStudio and window.aistudio.

interface DashboardViewProps {
    onOpenProKey: () => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ onOpenProKey }) => {
  const ctrl = useAppController();
  const { setIsHeaderVisible } = useUIConfigContext();

  const lastScrollY = useRef(0);
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      if (window.innerWidth >= 1024) return;
      const currentScrollY = e.currentTarget.scrollTop;
      const delta = currentScrollY - lastScrollY.current;
      if (currentScrollY > 50 && delta > 10) {
          setIsHeaderVisible(false);
      } else if (delta < -10 || currentScrollY < 50) {
          setIsHeaderVisible(true);
      }
      lastScrollY.current = currentScrollY;
  };

  return (
    <>
      <MainLayout
        isSidebarLeftOpen={ctrl.sidebar.isConsoleOpen}
        isSidebarRightOpen={ctrl.sidebar.isTreeOpen}
        onOverlayClick={ctrl.sidebar.closeAll}
        header={
          <Header 
            onOpenAssetManager={() => ctrl.setIsAssetManagerOpen(true)}
            globalTaskStatus={ctrl.globalTaskStatus}
            onOpenQueueManager={() => ctrl.setIsQueueManagerOpen(true)}
            onOpenProKey={onOpenProKey}
          />
        }
        sidebarLeft={
            <div className="h-full overflow-y-auto custom-scrollbar p-4 lg:p-6 pb-20 lg:pb-0" onScroll={handleScroll}>
                <Console 
                    isAnalyzing={ctrl.processor.isAnalyzing} 
                    analysisStage={ctrl.processor.analysisStage}
                    onAnalyze={ctrl.handleAnalyze} 
                    onResume={ctrl.handleResumeAnalysis}
                    error={ctrl.processor.error}
                    history={ctrl.historyMeta as any} 
                    currentHistoryId={ctrl.currentProject?.metadata.id || null}
                    onLoadHistory={ctrl.handleLoadHistory}
                    onDeleteHistory={(id) => confirm(ctrl.t('deleteAction')+'?') && ctrl.deleteProject(id)}
                    onClearHistory={ctrl.clearHistory}
                    onSaveSession={ctrl.handleManualSave}
                />
            </div>
        }
        sidebarRight={
            <div className="h-full overflow-y-auto custom-scrollbar p-4 lg:p-6 pb-32" onScroll={handleScroll}>
                {ctrl.currentProject?.analysis && (
                <AnalysisTree 
                    lang={ctrl.lang}
                    analysis={ctrl.currentProject.analysis}
                    scriptTitle={ctrl.workingTitle} 
                    setScriptTitle={ctrl.setWorkingTitle}
                    onTitleBlur={ctrl.handleTitleBlur} 
                    activeShot={ctrl.activeShot} 
                    onShotSelect={ctrl.handleShotSelect}
                    hasStoryboard={(id) => !!ctrl.currentProject?.storyboardMap[id]}
                    onCopyShot={(txt, id) => ctrl.copyToClipboard(txt, id, 'shot-sidebar')}
                    copyFeedback={ctrl.copyFeedback}
                    renderingShots={ctrl.renderingShots}
                    onPrev={ctrl.handlePrevShot}
                    onNext={ctrl.handleNextShot}
                    canPrev={ctrl.shotNavigation.canPrev}
                    canNext={ctrl.shotNavigation.canNext}
                />
                )}
            </div>
        }
        mobileNav={
            <MobileNavBar 
                lang={ctrl.lang}
                onToggleScript={ctrl.sidebar.toggleConsoleSafe}
                onToggleShots={ctrl.sidebar.toggleTreeSafe}
                onToggleAssets={() => ctrl.setIsAssetManagerOpen(true)}
                isScriptOpen={ctrl.sidebar.isConsoleOpen}
                isShotsOpen={ctrl.sidebar.isTreeOpen}
                isAssetManagerOpen={ctrl.isAssetManagerOpen}
            />
        }
        footer={null}
        bottomPanel={
            <TimelinePanel 
                activeShot={ctrl.activeShot} 
                onShotSelect={ctrl.handleShotSelect} 
            />
        }
      >
            {ctrl.isProjectLoading && (
                <div className="absolute inset-0 z-[100] bg-[var(--md-sys-color-background)]/80 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in">
                    <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500">Loading_Project</span>
                </div>
            )}

            {ctrl.activeShot ? (
                <>
                   <div className="shrink-0 z-20 px-4 md:px-6 lg:px-10 py-4 bg-[var(--md-sys-color-surface)]/95 backdrop-blur-xl border-b border-[var(--md-sys-color-outline-variant)] shadow-sm">
                      <div className="max-w-[1800px] mx-auto">
                        <ShotHeader 
                           activeShot={ctrl.activeShot} 
                           resolvedAssets={ctrl.resolvedAssetMap}
                           onLinkAsset={() => ctrl.handleOpenLibraryForShot(ctrl.activeShot!.shot_id)}
                           onPrev={ctrl.handlePrevShot}
                           onNext={ctrl.handleNextShot}
                           canPrev={ctrl.shotNavigation.canPrev}
                           canNext={ctrl.shotNavigation.canNext}
                        />
                      </div>
                   </div>
                   <div className="flex-1 overflow-y-auto custom-scrollbar px-4 md:px-6 lg:px-10 py-6 md:py-8 pb-32" onScroll={handleScroll}>
                     <div className="max-w-[1800px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex flex-col lg:flex-row gap-8 items-start">
                          <PreviewMonitor 
                             lang={ctrl.lang}
                             currentStoryboardUrl={ctrl.currentStoryboardUrl}
                             currentVideoUrl={ctrl.currentVideoUrl}
                             isGeneratingVideo={ctrl.generator.isGeneratingVideo}
                             videoProgress={ctrl.generator.videoProgress}
                             savedMeta={ctrl.currentProject?.shotMetadata?.[ctrl.activeShot.shot_id]}
                             isGenerating={ctrl.renderingShots.has(ctrl.activeShot.shot_id)}
                             onDownload={ctrl.handleDownloadImage}
                             error={ctrl.generator.error}
                             onRetry={() => ctrl.handleGenerateImage(ctrl.activeShot!)}
                             filename={ctrl.activeShot.formatted_id || `Shot_${ctrl.activeShot.shot_id}`}
                          />
                          <ShotControlPanel 
                             activeShot={ctrl.activeShot}
                             editablePrompts={ctrl.promptHistory.state}
                             onChangePrompt={(i, v) => { const n = [...ctrl.promptHistory.state]; n[i] = v; ctrl.promptHistory.set(n); }}
                             onResetPrompts={() => ctrl.promptHistory.reset([...ctrl.activeShot!.grid_prompt_matrix])}
                             onGenerate={() => ctrl.handleGenerateImage(ctrl.activeShot!)}
                             onGenerateVideo={ctrl.generator.handleGenerateVideo}
                             isGenerating={ctrl.renderingShots.has(ctrl.activeShot.shot_id)}
                             isGeneratingVideo={ctrl.generator.isGeneratingVideo}
                             resolvedAssets={ctrl.resolvedAssetMap}
                             onUploadAsset={ctrl.handleAssetUpload}
                             onAddAssetToShot={ctrl.addAssetToShot}
                             onRemoveAssetFromShot={ctrl.removeAssetFromShot}
                             onOpenLibraryForCell={ctrl.handleOpenLibraryForCell}
                             onBindEntity={(entity) => ctrl.handleOpenLibraryForEntity(ctrl.activeShot!.shot_id, entity)}
                             onUndo={ctrl.promptHistory.undo}
                             onRedo={ctrl.promptHistory.redo}
                             canUndo={ctrl.promptHistory.canUndo}
                             canRedo={ctrl.promptHistory.canRedo}
                             onPreviewPrompt={ctrl.handlePreviewFullPrompt}
                          />
                        </div>
                     </div>
                   </div>
                </>
              ) : (
                 <div className="flex-1 flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
                    <h3 className="text-base font-medium text-[var(--md-sys-color-outline)] text-center max-w-md leading-relaxed opacity-70">
                        {ctrl.t('noAnalysis')}
                    </h3>
                 </div>
              )}
      </MainLayout>
      <AssetManager 
        isOpen={ctrl.isAssetManagerOpen} 
        onClose={ctrl.handleCloseAssetManager} 
        pickerTarget={ctrl.assetPickerTarget}
        onSelectForTarget={ctrl.handleSelectAssetForTarget}
        activeShot={ctrl.activeShot}
      />
      <QueueManager 
        isOpen={ctrl.isQueueManagerOpen}
        onClose={() => ctrl.setIsQueueManagerOpen(false)}
        status={ctrl.globalTaskStatus}
        onCancelTask={ctrl.handleCancelTask}
        onPrioritizeTask={ctrl.handlePrioritizeTask}
      />
    </>
  );
};

export const App: React.FC = () => {
  const { activeModule } = useUIConfigContext();
  const { user, loading } = useAuth();
  const [isKeyManagerOpen, setIsKeyManagerOpen] = useState(false);

  const openKeyManager = () => setIsKeyManagerOpen(true);

  if (loading) {
      return (
          <div className="h-screen w-screen flex flex-col items-center justify-center bg-[var(--md-sys-color-background)]">
              <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6" />
              <span className="text-xs font-black uppercase tracking-[0.4em] text-indigo-500">Initializing_Director_Core</span>
          </div>
      );
  }

  if (!user) return <LoginScreen />;

  return (
      <ToastProvider>
          {activeModule === 'script' ? (
              <ScriptEditor onOpenProKey={openKeyManager} />
          ) : activeModule === 'video' ? (
              <VideoStudio onOpenProKey={openKeyManager} />
          ) : (
              <DashboardView onOpenProKey={openKeyManager} />
          )}
          <ToastContainer />
          {isKeyManagerOpen && (
              <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
                  <APIKeyManager onClose={() => setIsKeyManagerOpen(false)} />
              </div>
          )}
      </ToastProvider>
  );
};

export default App;
