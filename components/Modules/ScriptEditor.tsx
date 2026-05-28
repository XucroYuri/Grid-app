
import React from 'react';
import { useScriptEditorController } from '../../hooks/controllers/useScriptEditorController';
import { MainLayout } from '../Layout/MainLayout';
import { ScriptExplorer } from './ScriptEditor/ScriptExplorer';
import { ScriptInspector } from './ScriptEditor/ScriptInspector';
import { ScriptWorkspace } from './ScriptEditor/ScriptWorkspace';
import { Header } from '../Header';
import { MobileNavBar } from '../MobileNavBar';
import { useAppController } from '../../hooks/controllers/useAppController'; // Need global app controls for header

interface ScriptEditorProps {
  onOpenProKey: () => void;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({ onOpenProKey }) => {
  const editorCtrl = useScriptEditorController();
  // We need generic app controller just to pass required props to shared Header
  // In a cleaner refactor, Header props would be less coupled or Context-based.
  const appCtrl = useAppController(); 

  return (
    <MainLayout
      isSidebarLeftOpen={true} // Always open in this Zen mode, or controllable
      isSidebarRightOpen={true}
      onOverlayClick={() => {}} // No-op for now on desktop
      header={
        <Header 
          onOpenAssetManager={() => appCtrl.setIsAssetManagerOpen(true)}
          globalTaskStatus={appCtrl.globalTaskStatus}
          onOpenQueueManager={() => appCtrl.setIsQueueManagerOpen(true)}
          // Fixed: Changed onOpenAPIKeys to onOpenProKey to match Header props.
          onOpenProKey={onOpenProKey}
        />
      }
      sidebarLeft={
        <ScriptExplorer 
            structuredScript={editorCtrl.structuredScript} 
            sceneCount={editorCtrl.stats?.sceneCount} 
        />
      }
      sidebarRight={
        <ScriptInspector 
            stats={editorCtrl.stats}
            inspectorTab={editorCtrl.inspectorTab}
            setInspectorTab={editorCtrl.setInspectorTab}
            isProcessing={editorCtrl.isProcessing}
            scriptHasContent={!!editorCtrl.script.trim()}
            readOnly={editorCtrl.isReadOnly}
            handleMagicFormat={editorCtrl.handleMagicFormat}
            canProceedToStoryboard={!!editorCtrl.structuredScript}
            handleProceedToStoryboarding={editorCtrl.handleProceedToStoryboarding}
        />
      }
      mobileNav={
        <MobileNavBar 
            lang={appCtrl.lang}
            onToggleScript={() => {}} // TODO: Local toggle for mobile script views
            onToggleShots={() => {}}
            onToggleAssets={() => appCtrl.setIsAssetManagerOpen(true)}
            isScriptOpen={true}
            isShotsOpen={false}
            isAssetManagerOpen={appCtrl.isAssetManagerOpen}
        />
      }
      // Fixed: Add required footer prop.
      footer={null}
    >
      <ScriptWorkspace 
          script={editorCtrl.script}
          setScript={editorCtrl.setScript}
          structuredScript={editorCtrl.structuredScript}
          setStructuredScript={editorCtrl.setStructuredScript}
          viewMode={editorCtrl.viewMode}
          setViewMode={editorCtrl.setViewMode}
          isProcessing={editorCtrl.isProcessing}
          jsonError={editorCtrl.jsonError}
          setJsonError={editorCtrl.setJsonError}
          handleExportJson={editorCtrl.handleExportJson}
      />
    </MainLayout>
  );
};
