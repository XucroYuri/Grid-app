
import { useState, useMemo, useEffect } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useAuth } from '../../contexts/AuthContext';
import { runStandardizer } from '../../services/gemini/analysisService';
import { apiDispatcher } from '../../services/queueService';
import { ProductionScript, ScriptAnalysis } from '../../types';
import { useToast } from '../../contexts/ToastContext';
import { useScriptProcessor } from '../useScriptProcessor';
import { serializeProductionScriptForStoryboard } from '../../services/screenplaySerializer';
import { hasGeminiRuntimeKey } from '../../services/gemini/keyStatus';

export type EditorViewMode = 'WRITER' | 'CODE' | 'PREVIEW';
export type InspectorTab = 'BREAKDOWN' | 'LINT';

export function useScriptEditorController() {
  const {
    script, setScript, currentProject, modifyProject, saveProject, updateAnalysisForProject,
    style, aspectRatio, imageSize, lang, setActiveModule, isReadOnly
  } = useGlobalContext();
  const { user } = useAuth();
  const { addToast } = useToast();
  const processor = useScriptProcessor();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [structuredScript, setStructuredScript] = useState<ProductionScript | null>(null);
  const [viewMode, setViewMode] = useState<EditorViewMode>('WRITER');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('BREAKDOWN');
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
      setStructuredScript((currentProject?.analysis?.l0_data as ProductionScript | undefined) ?? null);
  }, [currentProject?.metadata.id, currentProject?.analysis?.l0_data]);

  const stats = useMemo(() => {
      if (!structuredScript?.Screenplay?.ScriptSequence) return null;
      const charCounts: Record<string, number> = {};
      const propMap: Record<string, Set<string>> = {}; 
      let sceneCount = 0;
      let totalDialogues = 0;
      structuredScript.Screenplay.ScriptSequence.forEach(item => {
          if (item.Scene) {
              sceneCount++;
              const loc = item.Scene.SceneHeading?.Location || `SCENE ${sceneCount}`;
              item.Scene.SceneContent?.forEach((content: any) => {
                  if (content.Dialogue?.Character) {
                      const char = content.Dialogue.Character.toUpperCase().trim();
                      charCounts[char] = (charCounts[char] || 0) + 1;
                      totalDialogues++;
                  }
                  if (content.Action?.Props) {
                      content.Action.Props.forEach((p: string) => {
                          const prop = p.toLowerCase().trim();
                          if (!propMap[prop]) propMap[prop] = new Set();
                          propMap[prop].add(loc);
                      });
                  }
              });
          }
      });
      return { sceneCount, totalDialogues, sortedChars: Object.entries(charCounts).sort(([, a], [, b]) => b - a), props: Object.entries(propMap).map(([k, v]) => ({ name: k, scenes: Array.from(v) })) };
  }, [structuredScript]);

  const handleMagicFormat = async () => {
      if (!script.trim() || !user) return;
      if (isReadOnly) {
          addToast('Project is read-only', 'error');
          return;
      }
      
      if (!hasGeminiRuntimeKey()) {
          addToast("Gemini API Key Missing", "error");
          return;
      }

      setIsProcessing(true);
      try {
          const result = await apiDispatcher.enqueue<ProductionScript>(
              user.id, 'ANALYSIS', 'SCRIPT', 'Magic Format (L0)', 
              // Fixed: Removed apiConfig.zenmux from runStandardizer call.
              () => runStandardizer(script), 'HIGH'
          );
          setStructuredScript(result);
          
          if (currentProject) {
              await modifyProject(prev => ({
                  ...prev,
                  analysis: {
                      ...prev.analysis,
                      l0_data: result
                  }
              }));
          }

          setViewMode('PREVIEW');
          addToast("Script standardized", "success");
      } catch (e: any) {
          addToast(e.message || "Formatting failed", "error");
      } finally { setIsProcessing(false); }
  };

  const handleProceedToStoryboarding = async () => {
      if (!structuredScript || !user) return;
      if (isReadOnly) {
          addToast('Project is read-only', 'error');
          return;
      }

      const storyboardScript = serializeProductionScriptForStoryboard(structuredScript);
      if (!storyboardScript.trim()) {
          addToast("No screenplay content to storyboard", "error");
          return;
      }

      setIsProcessing(true);
      let targetProjectId = currentProject?.metadata.id || null;
      const enrichAnalysis = (analysis: ScriptAnalysis): ScriptAnalysis => ({
          ...analysis,
          source_type: 'l0_json',
          l0_data: structuredScript
      });

      const persistAnalysis = async (analysis: ScriptAnalysis) => {
          if (!analysis?.script_meta || !Array.isArray(analysis.scenes)) return;
          const enriched = enrichAnalysis(analysis);
          if (!targetProjectId) {
              targetProjectId = await saveProject(storyboardScript, enriched, style, aspectRatio, imageSize);
          } else {
              await updateAnalysisForProject(targetProjectId, enriched);
          }
      };

      try {
          const result = await processor.analyze(storyboardScript, style, lang, persistAnalysis);
          if (result) {
              await persistAnalysis(result);
              setActiveModule('dashboard');
              addToast("Storyboard cuts generated", "success");
          }
      } catch (e: any) {
          addToast(e.message || "Storyboarding failed", "error");
      } finally {
          setIsProcessing(false);
      }
  };

  return { script, setScript, isProcessing, structuredScript, setStructuredScript, viewMode, setViewMode, inspectorTab, setInspectorTab, jsonError, setJsonError, stats, isReadOnly, handleMagicFormat, handleExportJson: () => {
      if (!structuredScript) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(structuredScript, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `script_${Date.now()}.json`; a.click();
  }, handleProceedToStoryboarding };
}
