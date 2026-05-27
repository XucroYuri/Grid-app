
import { useState, useRef, useEffect } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { useDictation } from '../useDictation';

export function useShotNotesInteraction(shotId: string) {
  const { lang, currentProject, updateShotNote } = useGlobalContext();
  const t = useTranslation(lang);
  const [isNotesOpen, setIsNotesOpen] = useState(false); // Changed default to false
  const [noteText, setNoteText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Ref to hold latest text for unmount saving
  const noteTextRef = useRef(noteText);
  useEffect(() => { noteTextRef.current = noteText; }, [noteText]);

  // Dictation with cursor insertion support
  const { isListening, isSupported, toggleListening } = useDictation(lang, (text) => {
    setNoteText(prev => {
        const textarea = textareaRef.current;
        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            
            const newValue = prev.substring(0, start) + text + prev.substring(end);
            
            // Maintain cursor position after update
            setTimeout(() => {
                if (textareaRef.current) {
                    const newCursorPos = start + text.length;
                    textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
                    textareaRef.current.focus();
                }
            }, 0);
            
            return newValue;
        }
        return prev + text;
    });
  });

  // Sync notes when active shot changes
  useEffect(() => {
    if (currentProject) {
        setNoteText(currentProject.shotNotes?.[shotId] || '');
    }
  }, [shotId, currentProject?.shotNotes]);

  // Auto-save on unmount (e.g. switching shots without blurring)
  useEffect(() => {
    return () => {
      if (noteTextRef.current && noteTextRef.current !== (currentProject?.shotNotes?.[shotId] || '')) {
         updateShotNote(shotId, noteTextRef.current);
      }
    };
  }, [shotId, updateShotNote, currentProject]);

  const handleNoteBlur = () => {
    updateShotNote(shotId, noteText);
  };

  return {
    isNotesOpen, setIsNotesOpen,
    noteText, setNoteText,
    textareaRef,
    handleNoteBlur,
    isListening, isSupported, toggleListening,
    t
  };
}
