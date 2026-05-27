
import { useState, useCallback, useRef } from 'react';

export function useUndoRedo<T>(initialState: T) {
  const [history, setHistory] = useState<{
    past: T[];
    present: T;
    future: T[];
  }>({
    past: [],
    present: initialState,
    future: [],
  });

  const lastUpdateTime = useRef<number>(0);

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    setHistory(curr => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      const newPast = curr.past.slice(0, curr.past.length - 1);
      return {
        past: newPast,
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(curr => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      const newFuture = curr.future.slice(1);
      return {
        past: [...curr.past, curr.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const set = useCallback((newPresent: T) => {
     const now = Date.now();
     // Merge updates if they happen within 500ms (typing)
     const shouldMerge = (now - lastUpdateTime.current) < 500;
     lastUpdateTime.current = now;

     setHistory(curr => {
       if (curr.present === newPresent) return curr;

       if (shouldMerge) {
         return {
           ...curr,
           present: newPresent,
           future: [] // Clear future on new change
         };
       }

       return {
         past: [...curr.past, curr.present],
         present: newPresent,
         future: []
       };
     });
  }, []);

  const reset = useCallback((newState: T) => {
    setHistory({
      past: [],
      present: newState,
      future: []
    });
    lastUpdateTime.current = 0;
  }, []);

  return {
    state: history.present,
    set,
    reset,
    undo,
    redo,
    canUndo,
    canRedo
  };
}
