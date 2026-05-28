import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useScriptEditorController } from '../useScriptEditorController';
import { AspectRatio, ImageSize, ProductionScript, ScriptAnalysis, User } from '../../../types';

const l0: ProductionScript = {
  Screenplay: {
    Metadata: { Title: 'Signal Bloom' },
    ScriptSequence: [
      {
        Scene: {
          SceneHeading: { Location: 'INT. OBSERVATORY', Time: 'MIDNIGHT' },
          SceneContent: [
            {
              Action: {
                Text: 'The glass dome opens above the console.',
                Props: ['signal key'],
                Camera: 'slow crane up'
              }
            }
          ]
        }
      }
    ]
  }
};

const partialAnalysis: ScriptAnalysis = {
  script_meta: { title: 'Partial', summary: 'Partial cuts' },
  scenes: []
};

const finalAnalysis: ScriptAnalysis = {
  script_meta: { title: 'Final', summary: 'Final cuts' },
  extracted_assets: [{ name: 'signal key', type: 'prop', description: 'A brass key' }],
  scenes: []
};

const user: User = {
  id: 'director-1',
  name: 'Director',
  email: 'director@example.com',
  role: 'director',
  color: '#fff'
};

const mocks = vi.hoisted(() => ({
  globalContext: {} as any,
  uiConfig: { apiConfig: { zenmux: '', sorahk: '' } },
  addToast: vi.fn(),
  enqueue: vi.fn(),
  runStandardizer: vi.fn(),
  analyze: vi.fn()
}));

vi.mock('../../../contexts/GlobalContext', () => ({
  useGlobalContext: () => mocks.globalContext
}));

vi.mock('../../../contexts/UIConfigContext', () => ({
  useUIConfigContext: () => mocks.uiConfig
}));

vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({ user })
}));

vi.mock('../../../contexts/ToastContext', () => ({
  useToast: () => ({ addToast: mocks.addToast })
}));

vi.mock('../../../services/queueService', () => ({
  apiDispatcher: {
    enqueue: mocks.enqueue
  }
}));

vi.mock('../../../services/gemini/analysisService', () => ({
  runStandardizer: mocks.runStandardizer
}));

vi.mock('../../useScriptProcessor', () => ({
  useScriptProcessor: () => ({
    analyze: mocks.analyze,
    resume: vi.fn(),
    cancel: vi.fn(),
    isAnalyzing: false,
    analysisStage: 0,
    error: null,
    reset: vi.fn()
  })
}));

describe('useScriptEditorController P0.1 hardening', () => {
  beforeEach(() => {
    vi.stubEnv('API_KEY', 'gemini-test-key');
    vi.stubEnv('GEMINI_API_KEY', 'gemini-test-key');
    mocks.addToast.mockReset();
    mocks.enqueue.mockReset();
    mocks.runStandardizer.mockReset();
    mocks.analyze.mockReset();
    mocks.uiConfig.apiConfig = { zenmux: '', sorahk: '' };
    mocks.globalContext = {
      script: 'INT. OBSERVATORY - MIDNIGHT',
      setScript: vi.fn(),
      currentProject: null,
      modifyProject: vi.fn(),
      saveProject: vi.fn(async () => 'project-1'),
      updateAnalysisForProject: vi.fn(),
      style: 'Cinematic',
      aspectRatio: AspectRatio.RATIO_16_9,
      imageSize: ImageSize.SIZE_1K,
      lang: 'en',
      setActiveModule: vi.fn(),
      isReadOnly: false
    };
  });

  it('runs Magic Format with the Gemini runtime key without requiring a Zenmux key', async () => {
    mocks.runStandardizer.mockResolvedValue(l0);
    mocks.enqueue.mockImplementation(async (_ownerId, _lane, _module, _label, task) => task());
    const { result } = renderHook(() => useScriptEditorController());

    await act(async () => {
      await result.current.handleMagicFormat();
    });

    expect(mocks.enqueue).toHaveBeenCalledOnce();
    expect(mocks.runStandardizer).toHaveBeenCalledWith('INT. OBSERVATORY - MIDNIGHT');
    expect(mocks.addToast).not.toHaveBeenCalledWith('Zenmux API Key Missing', 'error');
  });

  it('blocks Magic Format when the current project is read-only', async () => {
    mocks.globalContext.isReadOnly = true;
    const { result } = renderHook(() => useScriptEditorController());

    await act(async () => {
      await result.current.handleMagicFormat();
    });

    expect(mocks.enqueue).not.toHaveBeenCalled();
    expect(mocks.runStandardizer).not.toHaveBeenCalled();
    expect(mocks.addToast).toHaveBeenCalledWith('Project is read-only', 'error');
  });

  it('serializes L0 metadata into the storyboard flow and persists partial/final analysis on one project id', async () => {
    mocks.analyze.mockImplementation(async (screenplayText, _style, _lang, onPartialUpdate) => {
      expect(screenplayText).toContain('[Props: signal key]');
      expect(screenplayText).toContain('[Camera: slow crane up]');
      await onPartialUpdate(partialAnalysis);
      return finalAnalysis;
    });
    const { result } = renderHook(() => useScriptEditorController());

    act(() => {
      result.current.setStructuredScript(l0);
    });

    await act(async () => {
      await result.current.handleProceedToStoryboarding();
    });

    await waitFor(() => {
      expect(mocks.globalContext.saveProject).toHaveBeenCalledOnce();
    });
    expect(mocks.globalContext.updateAnalysisForProject).toHaveBeenCalledOnce();
    expect(mocks.globalContext.updateAnalysisForProject).toHaveBeenCalledWith(
      'project-1',
      expect.objectContaining({
        source_type: 'l0_json',
        l0_data: l0,
        script_meta: finalAnalysis.script_meta
      })
    );
    expect(mocks.globalContext.setActiveModule).toHaveBeenCalledWith('dashboard');
  });

  it('blocks Proceed to Storyboarding when the current project is read-only', async () => {
    mocks.globalContext.isReadOnly = true;
    const { result } = renderHook(() => useScriptEditorController());

    act(() => {
      result.current.setStructuredScript(l0);
    });

    await act(async () => {
      await result.current.handleProceedToStoryboarding();
    });

    expect(mocks.analyze).not.toHaveBeenCalled();
    expect(mocks.globalContext.saveProject).not.toHaveBeenCalled();
    expect(mocks.addToast).toHaveBeenCalledWith('Project is read-only', 'error');
  });

  it('clears structured script when switching to a project without L0 data', async () => {
    mocks.globalContext.currentProject = {
      metadata: { id: 'project-with-l0' },
      analysis: { l0_data: l0 }
    };

    const { result, rerender } = renderHook(() => useScriptEditorController());

    await waitFor(() => {
      expect(result.current.structuredScript).toEqual(l0);
    });

    mocks.globalContext.currentProject = {
      metadata: { id: 'project-without-l0' },
      analysis: {}
    };

    rerender();

    await waitFor(() => {
      expect(result.current.structuredScript).toBeNull();
    });
  });
});
