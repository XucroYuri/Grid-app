import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useHistoryManager } from '../useHistoryManager';
import { AspectRatio, ImageSize, ScriptAnalysis, User } from '../../types';

const projectStore = new Map<string, any>();

vi.mock('../../services/storage/imageRepository', () => ({
  imageRepository: {
    saveProjectState: vi.fn(async (id: string, state: any) => {
      projectStore.set(id, structuredClone(state));
    }),
    loadProjectState: vi.fn(async (id: string) => {
      const state = projectStore.get(id);
      return state ? structuredClone(state) : null;
    }),
    deleteProjectState: vi.fn(async (id: string) => {
      projectStore.delete(id);
    }),
    save: vi.fn(async () => 'local_img_test'),
    load: vi.fn(async () => null),
    delete: vi.fn()
  },
  base64ToBlob: vi.fn()
}));

const user: User = {
  id: 'user-1',
  name: 'Director',
  email: 'director@example.com',
  role: 'director',
  color: '#fff'
};

const analysis = (title: string, assetName?: string): ScriptAnalysis => ({
  script_meta: { title, summary: `${title} summary` },
  extracted_assets: assetName
    ? [{ name: assetName, type: 'prop', description: `${assetName} desc` }]
    : [],
  scenes: []
});

describe('useHistoryManager analysis persistence', () => {
  beforeEach(() => {
    projectStore.clear();
    localStorage.clear();
  });

  it('updates analysis for an existing project id without creating duplicate history entries', async () => {
    const { result } = renderHook(() => useHistoryManager(user));
    let projectId = '';

    await act(async () => {
      projectId = await result.current.saveProject(
        'draft script',
        analysis('Draft'),
        'Cinematic',
        AspectRatio.RATIO_16_9,
        ImageSize.SIZE_1K
      );
    });

    await act(async () => {
      await result.current.updateAnalysisForProject(projectId, analysis('Final', 'Compass'));
    });

    await waitFor(() => {
      expect(result.current.historyMeta).toHaveLength(1);
      expect(result.current.currentProject?.metadata.id).toBe(projectId);
      expect(result.current.currentProject?.analysis.script_meta.title).toBe('Final');
      expect(result.current.currentProject?.assets.Compass.description).toBe('Compass desc');
    });
  });
});
