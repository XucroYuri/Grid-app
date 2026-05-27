
import React, { useState, useRef, useLayoutEffect } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { useDictation } from '../useDictation';

export function useConsoleInteraction(isAnalyzing: boolean, onAnalyze: () => void) {
  const { lang, script, setScript } = useGlobalContext();
  const t = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<'editor' | 'history'>('editor');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const selectionRef = useRef<{start: number, end: number} | null>(null);

  // Restore cursor position after script updates
  useLayoutEffect(() => {
    if (selectionRef.current && textareaRef.current) {
        textareaRef.current.setSelectionRange(selectionRef.current.start, selectionRef.current.end);
        selectionRef.current = null;
    }
  }, [script]);

  const handleScriptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      selectionRef.current = { start: e.target.selectionStart, end: e.target.selectionEnd };
      setScript(e.target.value);
  };

  // Dictation Logic with cursor preservation
  const { isListening, isSupported, toggleListening } = useDictation(lang, (text) => {
      const textarea = textareaRef.current;
      if (textarea) {
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const newCursorPos = start + text.length;
          
          // Schedule cursor restoration for after the state update render
          selectionRef.current = { start: newCursorPos, end: newCursorPos };
          
          setScript(prev => prev.substring(0, start) + text + prev.substring(end));
      } else {
          setScript(prev => prev + text);
      }
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isAnalyzing && script.trim()) {
        onAnalyze();
      }
    }
  };

  return {
    activeTab, setActiveTab,
    textareaRef,
    isListening, isSupported, toggleListening,
    handleKeyDown,
    handleScriptChange,
    script, setScript,
    t, lang
  };
}
