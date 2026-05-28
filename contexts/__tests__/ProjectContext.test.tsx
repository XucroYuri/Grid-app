import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectProvider, useProjectContext } from '../ProjectContext';
import { ScriptAnalysis, User } from '../../types';

const mocks = vi.hoisted(() => ({
  modifyProject: vi.fn(),
  updateAnalysisForProject: vi.fn(),
  consoleWarn: vi.fn()
}));

const viewer: User = {
  id: 'viewer-1',
  name: 'Viewer',
  email: 'viewer@example.com',
  role: 'director',
  color: '#fff'
};

const analysis: ScriptAnalysis = {
  script_meta: { title: 'Readonly Update', summary: 'Blocked' },
  scenes: []
};

const project = {
  ownerId: 'owner-1',
  metadata: { id: 'project-1', title: 'Shared', timestamp: 1, version: 1 },
  analysis,
  assets: {},
  storyboardMap: {},
  videoMap: {}
};

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: viewer })
}));

vi.mock('../../contexts/UIConfigContext', () => ({
  useUIConfigContext: () => ({ setScript: vi.fn() })
}));

vi.mock('../../hooks/useCollaboration', () => ({
  useCollaboration: () => ({
    isLive: false,
    collaborators: [],
    joinRoom: vi.fn(),
    leaveRoom: vi.fn(),
    broadcastChange: vi.fn()
  })
}));

vi.mock('../../hooks/useHistoryManager', () => ({
  useHistoryManager: () => ({
    currentProject: project,
    historyMeta: [],
    blobUrlCache: {},
    resolvedAssetMap: {},
    modifyProject: mocks.modifyProject,
    addAsset: vi.fn(),
    addAssetToShot: vi.fn(),
    removeAssetFromShot: vi.fn(),
    updateAssetRef: vi.fn(),
    updateAssetDescription: vi.fn(),
    addAssetToCell: vi.fn(),
    removeAssetFromCell: vi.fn(),
    saveShotVideo: vi.fn(),
    updateShotDuration: vi.fn(),
    reorderShot: vi.fn(),
    bindAssetToEntity: vi.fn(),
    updateAnalysisForProject: mocks.updateAnalysisForProject
  })
}));

const ReadonlyProbe = () => {
  const projectContext = useProjectContext();

  return (
    <button onClick={() => void projectContext.updateAnalysisForProject('project-1', analysis)}>
      Update Analysis
    </button>
  );
};

const ModifyProbe = () => {
  const projectContext = useProjectContext();

  return (
    <button onClick={() => void projectContext.modifyProject(prev => prev)}>
      Modify Project
    </button>
  );
};

describe('ProjectContext read-only protections', () => {
  beforeEach(() => {
    mocks.modifyProject.mockReset();
    mocks.updateAnalysisForProject.mockReset();
    mocks.consoleWarn.mockReset();
    vi.spyOn(console, 'warn').mockImplementation(mocks.consoleWarn);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks id-based analysis updates when the current project is read-only', async () => {
    render(
      <ProjectProvider>
        <ReadonlyProbe />
      </ProjectProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /update analysis/i }));

    await waitFor(() => {
      expect(mocks.consoleWarn).toHaveBeenCalledWith('Operation blocked: Read-only mode.');
    });
    expect(mocks.updateAnalysisForProject).not.toHaveBeenCalled();
  });

  it('blocks direct project modification when the current project is read-only', async () => {
    render(
      <ProjectProvider>
        <ModifyProbe />
      </ProjectProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /modify project/i }));

    await waitFor(() => {
      expect(mocks.consoleWarn).toHaveBeenCalledWith('Operation blocked: Read-only mode.');
    });
    expect(mocks.modifyProject).not.toHaveBeenCalled();
  });
});
