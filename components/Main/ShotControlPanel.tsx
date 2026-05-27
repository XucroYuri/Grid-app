
import React, { useState, useMemo } from 'react';
import { Shot } from '../../types';
import { MatrixDirective } from './MatrixDirective';
import { ShotToolbar } from './ShotToolbar';
import { LinkedAssetStrip } from './LinkedAssetStrip';
import { VideoGenerationModal } from './VideoGenerationModal';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useMatrixInteraction } from '../../hooks/ui/useMatrixInteraction';
import { useTranslation } from '../../i18n';

interface ShotControlPanelProps {
  activeShot: Shot;
  editablePrompts: string[];
  onChangePrompt: (index: number, value: string) => void;
  onResetPrompts: () => void;
  onGenerate: () => void;
  onGenerateVideo?: (prompt: string, useImage: boolean) => void; 
  isGenerating: boolean;
  isGeneratingVideo?: boolean;
  resolvedAssets: Record<string, string>;
  onUploadAsset: (name: string, file: File | null) => void;
  onAddAssetToShot: (name: string) => void;
  onRemoveAssetFromShot: (name: string) => void;
  onOpenLibraryForCell: (shotId: string, cellIndex: number) => void;
  onBindEntity: (entityName: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onPreviewPrompt?: () => void; 
}

export const ShotControlPanel: React.FC<ShotControlPanelProps> = ({
  activeShot, editablePrompts, onChangePrompt, onResetPrompts, onGenerate, onGenerateVideo,
  isGenerating, isGeneratingVideo, resolvedAssets, onUploadAsset, onAddAssetToShot, onRemoveAssetFromShot,
  onOpenLibraryForCell, onBindEntity, onUndo, onRedo, canUndo, canRedo,
  onPreviewPrompt
}) => {
  const { 
    currentProject, 
    savePromptVersion, 
    deletePromptVersion,
    addAssetToCell,
    removeAssetFromCell,
    getStoryboardImage, 
    isReadOnly,
    lang
  } = useGlobalContext();

  const t = useTranslation(lang);

  const [isContextOpen, setIsContextOpen] = useState(false);
  
  // Video Modal State
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoModalPrompt, setVideoModalPrompt] = useState('');
  const [videoSourceImage, setVideoSourceImage] = useState<string | null>(null);

  const matrixUI = useMatrixInteraction(
    editablePrompts || [], 
    activeShot.grid_prompt_matrix || [], 
    onChangePrompt, 
    onUndo, 
    onRedo, 
    onGenerate,
    activeShot.shot_id
  );

  const currentCellAssets = activeShot.cell_assets?.[matrixUI.selectedIndex] || [];
  const allProjectAssets = Object.keys(currentProject?.assets || {});

  // Identify parent beat context for the active shot
  const beatContext = useMemo(() => {
    if (!currentProject?.analysis?.scenes) return null;
    for (const scene of currentProject.analysis.scenes) {
      for (const beat of scene.beats) {
        if (beat.shots?.some(s => s.shot_id === activeShot.shot_id)) {
          return {
            summary: beat.summary,
            script: beat.raw_script_slice,
            shotMeta: activeShot.audiovisual_content
          };
        }
      }
    }
    return null;
  }, [currentProject, activeShot.shot_id, activeShot.audiovisual_content]);

  const handleVideoClick = async () => {
      if (!onGenerateVideo) return;
      const defaultPrompt = (editablePrompts && editablePrompts[4]?.trim()) || activeShot.narrative_desc;
      setVideoModalPrompt(defaultPrompt);
      const url = await getStoryboardImage(activeShot.shot_id);
      setVideoSourceImage(url);
      setIsVideoModalOpen(true);
  };

  const confirmVideoGeneration = (finalPrompt: string, useImage: boolean) => {
      if (onGenerateVideo) {
          onGenerateVideo(finalPrompt, useImage);
          setIsVideoModalOpen(false);
      }
  };

  // Helper to render the rich script data
  const renderScriptContent = () => {
      const meta = beatContext?.shotMeta;
      
      if (!meta && beatContext?.script) {
          return <div className="whitespace-pre-wrap">{beatContext.script}</div>;
      }
      
      if (!meta) return <div className="text-xs italic opacity-50">No script data available.</div>;

      return (
          <div className="flex flex-col gap-2 font-mono">
              <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                      meta.type === 'dialogue' ? 'bg-blue-500/10 border-blue-500/30 text-blue-500' :
                      meta.type === 'action' ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' :
                      'bg-[var(--md-sys-color-outline)]/10 border-[var(--md-sys-color-outline)]/30 text-[var(--md-sys-color-outline)]'
                  }`}>
                      {meta.type}
                  </span>
                  {meta.character && <span className="font-bold text-[var(--md-sys-color-on-surface)]">{meta.character} {meta.extension && <span className="text-[var(--md-sys-color-outline)] text-[10px]">({meta.extension})</span>}</span>}
              </div>
              
              {meta.parenthetical && <div className="text-[10px] text-[var(--md-sys-color-outline)] italic pl-2">({meta.parenthetical})</div>}
              
              {meta.dialogue && <div className="pl-2 border-l-2 border-blue-500/30 text-[var(--md-sys-color-on-surface)] leading-relaxed">“{meta.dialogue}”</div>}
              
              {meta.visual_description && <div className="text-[var(--md-sys-color-on-surface-variant)] text-[11px] leading-relaxed">{meta.visual_description}</div>}

              <div className="flex flex-wrap gap-2 mt-1">
                  {meta.camera_movement && <span className="text-[9px] bg-indigo-500/10 text-indigo-500 px-1 rounded">CAM: {meta.camera_movement}</span>}
                  {meta.lighting && <span className="text-[9px] bg-amber-500/10 text-amber-500 px-1 rounded">LIT: {meta.lighting}</span>}
                  {meta.audio_cues?.map((sfx, i) => <span key={i} className="text-[9px] bg-red-500/10 text-red-500 px-1 rounded">SFX: {sfx}</span>)}
                  {meta.vfx_cues?.map((vfx, i) => <span key={i} className="text-[9px] bg-purple-500/10 text-purple-500 px-1 rounded">VFX: {vfx}</span>)}
                  {meta.music_cues?.map((bgm, i) => <span key={i} className="text-[9px] bg-pink-500/10 text-pink-500 px-1 rounded">BGM: {bgm}</span>)}
              </div>
          </div>
      );
  };

  return (
    <div className="w-full lg:w-[360px] xl:w-[480px] flex flex-col gap-6 shrink-0 pb-safe">
      <ShotToolbar onGenerate={onGenerate} isGenerating={isGenerating} readOnly={isReadOnly} />
      
      <div className="h-px bg-[var(--md-sys-color-outline-variant)] w-full opacity-20" />
      
      <LinkedAssetStrip 
        activeShot={activeShot} 
        resolvedAssets={resolvedAssets} 
        onUploadAsset={onUploadAsset} 
        onAddAssetToShot={onAddAssetToShot} 
        onRemoveAssetFromShot={onRemoveAssetFromShot} 
        readOnly={isReadOnly}
        onBindEntity={onBindEntity}
      />
      
      {beatContext && (
        <div className="border border-[var(--md-sys-color-outline-variant)] rounded-xl bg-[var(--md-sys-color-surface-container)] overflow-hidden">
             <button 
                 onClick={() => setIsContextOpen(!isContextOpen)} 
                 className="w-full px-3 py-2 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors"
             >
                 <div className="flex items-center gap-2">
                     <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                     <span>Script Context</span>
                 </div>
                 <svg className={`w-3 h-3 transition-transform ${isContextOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
             </button>
             
             {isContextOpen && (
                 <div className="p-3 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] space-y-3 animate-in slide-in-from-top-2">
                     <div>
                        <span className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-widest block mb-1">Beat Summary</span>
                        <p className="text-xs text-[var(--md-sys-color-on-surface)] leading-relaxed italic">
                            {beatContext.summary || "No summary available."}
                        </p>
                     </div>
                     <div>
                        <span className="text-[9px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-widest block mb-1">Source Text</span>
                        <div className="text-xs text-[var(--md-sys-color-on-surface-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3 rounded-lg border border-[var(--md-sys-color-outline-variant)] max-h-48 overflow-y-auto custom-scrollbar">
                            {renderScriptContent()}
                        </div>
                     </div>
                 </div>
             )}
        </div>
      )}

      <div className="h-px bg-[var(--md-sys-color-outline-variant)] w-full opacity-20" />

      <MatrixDirective 
         {...matrixUI}
         isReasoning={!activeShot.is_reasoning_complete} 
         editablePrompts={editablePrompts || []}
         originalPrompts={activeShot.grid_prompt_matrix || []}
         isGenerating={isGenerating}
         canUndo={canUndo}
         canRedo={canRedo}
         savedVersions={currentProject?.promptVersions?.[activeShot.shot_id] || []}
         onPromptChange={onChangePrompt}
         onReset={onResetPrompts}
         onQuickGenerate={onGenerate}
         onSaveSnapshot={() => savePromptVersion(activeShot.shot_id, editablePrompts)}
         onRestoreSnapshot={(p) => p.forEach((txt, i) => onChangePrompt(i, txt))}
         onDeleteSnapshot={(vid) => deletePromptVersion(activeShot.shot_id, vid)}
         onUndo={onUndo}
         onRedo={onRedo}
         onToggleDictation={matrixUI.toggleListening}
         onCopySingle={matrixUI.handleCopySingle}
         onCopyAll={matrixUI.handleCopyAll}
         formatTime={matrixUI.formatRelativeTime}
         cellAssets={currentCellAssets}
         allAvailableAssets={allProjectAssets}
         resolvedAssets={resolvedAssets}
         onAddAssetToCell={(name) => addAssetToCell(activeShot.shot_id, matrixUI.selectedIndex, name)}
         onRemoveAssetFromCell={(name) => removeAssetFromCell(activeShot.shot_id, matrixUI.selectedIndex, name)}
         onOpenLibrary={() => onOpenLibraryForCell(activeShot.shot_id, matrixUI.selectedIndex)}
         currentDirectives={matrixUI.currentDirectives}
         onDirectiveChange={matrixUI.handleDirectiveChange}
         readOnly={isReadOnly}
         onPreviewPrompt={onPreviewPrompt}
      />

      <VideoGenerationModal 
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onConfirm={confirmVideoGeneration}
        initialPrompt={videoModalPrompt}
        sourceImageUrl={videoSourceImage}
        isGenerating={isGeneratingVideo || false}
      />
    </div>
  );
};
