
import { useState, useRef, useEffect, useCallback } from 'react';
import { Language } from '../types';

export const useDictation = (lang: Language, onResult: (text: string) => void) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Use ref to keep callback current without triggering effect re-runs
  const onResultRef = useRef(onResult);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error", event.error);
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
      if (recognitionRef.current) {
          recognitionRef.current.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
      }
  }, [lang]);

  useEffect(() => {
      if (!recognitionRef.current) return;
      
      // Bind the result handler once (or when lang changes, though ref approach allows static binding usually)
      recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
              if (event.results[i].isFinal) {
                  finalTranscript += event.results[i][0].transcript;
              }
          }
          if (finalTranscript) {
              // Add a space before English text if needed, simplified here
              const textToAppend = (lang === 'en' && finalTranscript.trim().length > 0) ? ' ' + finalTranscript : finalTranscript;
              // Call the ref
              onResultRef.current(textToAppend);
          }
      };
  }, [lang]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;
    
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Failed to start recognition", e);
      }
    }
  }, [isListening]);

  return { isListening, isSupported, toggleListening };
};
