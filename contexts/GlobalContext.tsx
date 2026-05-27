
import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { ProjectProvider, useProjectContext } from './ProjectContext';
import { UIConfigProvider, useUIConfigContext } from './UIConfigContext';

// Define the aggregated interface to match the original GlobalContextType for backward compatibility
type GlobalContextType = ReturnType<typeof useProjectContext> & ReturnType<typeof useUIConfigContext>;

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

// Internal component to merge contexts
const ContextMerger: React.FC<{ children: ReactNode }> = ({ children }) => {
  const project = useProjectContext();
  const ui = useUIConfigContext();

  const value = useMemo(() => ({
    ...project,
    ...ui
  }), [project, ui]);

  return (
    <GlobalContext.Provider value={value}>
      {children}
    </GlobalContext.Provider>
  );
};

export const GlobalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <UIConfigProvider>
      <ProjectProvider>
        <ContextMerger>
          {children}
        </ContextMerger>
      </ProjectProvider>
    </UIConfigProvider>
  );
};

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};
