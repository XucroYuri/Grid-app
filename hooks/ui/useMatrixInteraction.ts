
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { useDictation } from '../useDictation';

/**
 * HEADLESS LOGIC HOOK
 * Handles interaction logic for the Matrix Editor
 */
export function useMatrixInteraction(
  editablePrompts: string[],
  originalPrompts: string[],
  onPromptChange: (index: number, value: string) => void,
  onUndo: () => void,
  onRedo: () => void,
  onQuickGenerate: () => void,
  shotId?: string
) {
  const { lang, currentProject, updateCellDirective } = useGlobalContext();
  const t = useTranslation(lang);
  
  const [selectedIndex, setSelectedIndex] = useState(4); 
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<{type: 'single' | 'all'} | null>(null);

  const { isListening, isSupported, toggleListening } = useDictation(lang, (text) => {
    const current = (editablePrompts && editablePrompts[selectedIndex]) || '';
    onPromptChange(selectedIndex, current + text);
  });

  const handleCopySingle = useCallback(async () => {
    const text = (editablePrompts && editablePrompts[selectedIndex]) || '';
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        setCopyFeedback({ type: 'single' });
        setTimeout(() => setCopyFeedback(null), 2000);
    } catch (err) { console.error('Failed to copy', err); }
  }, [editablePrompts, selectedIndex]);

  const handleCopyAll = useCallback(async () => {
    if (!editablePrompts) return;
    const title = currentProject?.metadata.title || "Untitled Project";
    const header = `GCDir Storyboard Matrix Export\nProject: ${title}\n---------------------------\n\n`;
    const body = editablePrompts.map((p, i) => `Panel ${i+1}: ${p || '(No instruction)'}`).join('\n');
    
    try {
        await navigator.clipboard.writeText(header + body);
        setCopyFeedback({ type: 'all' });
        setTimeout(() => setCopyFeedback(null), 2000);
    } catch (err) { console.error('Failed to copy all', err); }
  }, [currentProject, editablePrompts]);

  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
        if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                onQuickGenerate();
            }
            return;
        } 
        
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            setSelectedIndex(prev => {
                let next = prev;
                if (e.key === 'ArrowUp') next = prev - 3;
                if (e.key === 'ArrowDown') next = prev + 3;
                if (e.key === 'ArrowLeft') next = (prev % 3 === 0) ? prev : prev - 1;
                if (e.key === 'ArrowRight') next = ((prev + 1) % 3 === 0) ? prev : prev + 1;
                return (next >= 0 && next <= 8) ? next : prev;
            });
        }

        if ((e.ctrlKey || e.metaKey)) {
            if (e.shiftKey && e.key === 'C') { 
                e.preventDefault();
                handleCopyAll();
            } else if (e.key === 'c' && !e.shiftKey) { 
                e.preventDefault();
                handleCopySingle();
            } else if (e.key === 'z') {
                e.preventDefault();
                onUndo();
            } else if (e.key === 'y') {
                e.preventDefault();
                onRedo();
            }
        }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [handleCopyAll, handleCopySingle, onQuickGenerate, onUndo, onRedo]);

  const isModified = useMemo(() => {
    if (!editablePrompts || !originalPrompts) return false;
    return JSON.stringify(editablePrompts) !== JSON.stringify(originalPrompts);
  }, [editablePrompts, originalPrompts]);

  const isCurrentModified = useMemo(() => {
      if (!editablePrompts || !originalPrompts) return false;
      return editablePrompts[selectedIndex] !== originalPrompts[selectedIndex];
  }, [editablePrompts, originalPrompts, selectedIndex]);

  const currentDirectives = useMemo(() => {
    if (!shotId || !currentProject) return null;
    let found = null;
    for (const scene of currentProject.analysis.scenes) {
      for (const beat of scene.beats) {
        const shot = beat.shots?.find(s => s.shot_id === shotId);
        if (shot) {
          found = shot.cell_directives?.[selectedIndex] || {};
          break;
        }
      }
      if (found) break;
    }
    return found;
  }, [currentProject, shotId, selectedIndex]);

  const handleDirectiveChange = (key: 'camera' | 'lighting' | 'mood', val: string) => {
    if (shotId) updateCellDirective(shotId, selectedIndex, key, val);
  };

  const formatRelativeTime = (ts: number) => {
    const diff = (Date.now() - ts) / 1000;
    if (diff < 60) return lang === 'zh' ? '刚刚' : 'Just now';
    if (diff < 3600) return lang === 'zh' ? `${Math.floor(diff / 60)}m 前` : `${Math.floor(diff / 60)}m ago`;
    return new Date(ts).toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return {
    selectedIndex, setSelectedIndex,
    isHistoryOpen, setIsHistoryOpen,
    copyFeedback, isModified, isCurrentModified,
    isListening, isSupported, toggleListening,
    handleCopySingle, handleCopyAll, formatRelativeTime,
    currentDirectives, handleDirectiveChange
  };
}
