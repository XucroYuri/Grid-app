
import { useCallback, useMemo, useState } from 'react';

export function useSidebarState() {
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isTreeOpen, setIsTreeOpen] = useState(false);

  const toggleConsoleSafe = useCallback(() => {
    setIsConsoleOpen(prev => {
      if (!prev) setIsTreeOpen(false);
      return !prev;
    });
  }, []);

  const toggleTreeSafe = useCallback(() => {
    setIsTreeOpen(prev => {
      if (!prev) setIsConsoleOpen(false);
      return !prev;
    });
  }, []);

  const closeAll = useCallback(() => {
    setIsConsoleOpen(false);
    setIsTreeOpen(false);
  }, []);

  const openConsole = useCallback(() => {
    setIsTreeOpen(false);
    setIsConsoleOpen(true);
  }, []);
  
  const openTree = useCallback(() => {
    setIsConsoleOpen(false);
    setIsTreeOpen(true);
  }, []);

  return useMemo(() => ({
    isConsoleOpen,
    isTreeOpen,
    toggleConsoleSafe,
    toggleTreeSafe,
    closeAll,
    openConsole,
    openTree,
    setIsConsoleOpen,
    setIsTreeOpen
  }), [closeAll, isConsoleOpen, isTreeOpen, openConsole, openTree, toggleConsoleSafe, toggleTreeSafe]);
}
