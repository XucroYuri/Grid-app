
import { useState, useRef, useCallback, useEffect } from 'react';
import { analyzeScriptIncremental } from '../services/geminiService';
import { apiDispatcher } from '../services/queueService';
import { ScriptAnalysis, Language } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface UseScriptProcessorReturn {
  analyze: (script: string, style: string, lang: Language, onPartialUpdate?: (a: ScriptAnalysis) => Promise<void>) => Promise<ScriptAnalysis | null>;
  resume: (currentAnalysis: ScriptAnalysis, script: string, onPartialUpdate?: (a: ScriptAnalysis) => Promise<void>) => Promise<ScriptAnalysis | null>;
  cancel: () => void;
  isAnalyzing: boolean;
  analysisStage: number; 
  error: string | null;
  reset: () => void;
}

export function useScriptProcessor(): UseScriptProcessorReturn {
  const { user } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const activeRunId = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
    }
    
    if (activeRunId.current && user) {
        apiDispatcher.cancelByTag(activeRunId.current, user.id);
    }

    setIsAnalyzing(false);
    setError("Analysis Terminated by User");
  }, [user]);

  const runInternal = async (
    script: string,
    lang: Language = 'en',
    onPartialUpdate?: (a: ScriptAnalysis) => Promise<void>,
    resumeFrom?: ScriptAnalysis,
    style: string = "Cinematic"
  ) => {
      if (!script.trim()) return null;
      if (!user) {
          setError("User not authenticated");
          return null;
      }
      
      if (isAnalyzing) return null;

      setIsAnalyzing(true);
      setError(null);
      setAnalysisStage(resumeFrom ? 2 : 1);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const result = await analyzeScriptIncremental(
            user.id, 
            script, 
            style,
            lang,
            async (partial, stage, runId) => {
                if (activeRunId.current && runId !== activeRunId.current) return;
                if (!activeRunId.current) activeRunId.current = runId;
                
                setAnalysisStage(stage);
                if (onPartialUpdate) await onPartialUpdate(partial);
            }, 
            controller.signal,
            resumeFrom
        );
        
        setAnalysisStage(6);
        setIsAnalyzing(false);
        activeRunId.current = null;
        return result;
      } catch (err: any) {
        if (err.message === "PROCESS_ABORTED_BY_USER" || err.name === "AbortError") {
            setIsAnalyzing(false);
            setError("Analysis Terminated");
            return null;
        }

        console.error("Pipeline Analysis Error:", err);
        setError(err.message || 'Analysis failed');
        setIsAnalyzing(false);
        activeRunId.current = null;
        return null;
      }
  }

  const analyze = async (
    script: string, 
    style: string, 
    lang: Language, 
    onPartialUpdate?: (a: ScriptAnalysis) => Promise<void>
  ) => {
      return runInternal(script, lang, onPartialUpdate, undefined, style);
  };

  const resume = async (
    currentAnalysis: ScriptAnalysis,
    script: string,
    onPartialUpdate?: (a: ScriptAnalysis) => Promise<void>
  ) => {
      const inferredLang = (currentAnalysis.script_meta as any).detected_language === 'zh' ? 'zh' : 'en';
      return runInternal(script, inferredLang, onPartialUpdate, currentAnalysis);
  };

  const reset = () => {
    setAnalysisStage(0);
    setError(null);
    setIsAnalyzing(false);
    activeRunId.current = null;
  };

  return { analyze, resume, cancel, isAnalyzing, analysisStage, error, reset };
}
