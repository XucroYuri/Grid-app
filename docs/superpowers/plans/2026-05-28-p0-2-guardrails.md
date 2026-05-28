# P0.2 Guardrails Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the remaining P0.1 guardrail gaps around read-only writes, ScriptEditor actions, stale L0 state, and browser verification readiness.

**Architecture:** Keep the fix inside existing context/controller/component boundaries. `ProjectContext` remains the single write-permission gate, `useScriptEditorController` owns ScriptEditor behavior, and `ScriptInspector` only reflects disabled UI state passed from the controller. Tests should prove the guardrails at both context and controller/component layers.

**Tech Stack:** React 19, Vite 6, TypeScript, Vitest, jsdom, Testing Library.

---

## Review Baseline

- Current branch: `main`
- Current head: `a8166ef test: add P0 regression verification suite`
- Verification before this plan:
  - `npm run typecheck`: pass
  - `npm run test`: pass, 9 files / 15 tests
  - `npm run build`: pass, with existing `/index.css` and large chunk warnings
- Browser readiness issue:
  - `http://localhost:3000/` returns `503 Service Unavailable`
  - No process is listening on TCP port 3000

## Files

- Modify: `contexts/ProjectContext.tsx`
- Modify: `hooks/controllers/useScriptEditorController.ts`
- Modify: `components/Modules/ScriptEditor.tsx`
- Modify: `components/Modules/ScriptEditor/ScriptInspector.tsx`
- Modify: `contexts/__tests__/ProjectContext.test.tsx`
- Modify: `hooks/controllers/__tests__/useScriptEditorController.test.tsx`
- Modify: `components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx`

---

### Task 1: Guard `modifyProject` In `ProjectContext`

**Files:**
- Modify: `contexts/ProjectContext.tsx`
- Test: `contexts/__tests__/ProjectContext.test.tsx`

- [ ] **Step 1: Add a failing read-only test for `modifyProject`**

In `contexts/__tests__/ProjectContext.test.tsx`, update the hoisted mocks so the mock `modifyProject` can be asserted:

```ts
const mocks = vi.hoisted(() => ({
  modifyProject: vi.fn(),
  updateAnalysisForProject: vi.fn(),
  consoleWarn: vi.fn()
}));
```

Then change the `useHistoryManager` mock to expose `mocks.modifyProject`:

```ts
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
```

Add this probe and test:

```tsx
const ModifyProbe = () => {
  const projectContext = useProjectContext();

  return (
    <button onClick={() => void projectContext.modifyProject(prev => prev)}>
      Modify Project
    </button>
  );
};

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
```

- [ ] **Step 2: Run the targeted test and confirm failure**

Run:

```bash
npm run test -- contexts/__tests__/ProjectContext.test.tsx
```

Expected: the new direct modification test fails because `modifyProject` is still exposed unguarded.

- [ ] **Step 3: Wrap and override `modifyProject`**

In `contexts/ProjectContext.tsx`, add the wrapper near the other guarded functions:

```ts
const wrappedModifyProject = useCallback((...args: Parameters<typeof historyManager.modifyProject>) =>
  withSafeCheck(() => historyManager.modifyProject(...args)), [historyManager, withSafeCheck]);
```

Then override it in the provider value after `...historyManager`:

```ts
const value = {
  ...historyManager,
  modifyProject: wrappedModifyProject,
  // Override with guarded versions
  addAsset: wrappedAddAsset,
  addAssetToShot: wrappedAddAssetToShot,
  removeAssetFromShot: wrappedRemoveAssetFromShot,
  updateAssetRef: wrappedUpdateAssetRef,
  updateAssetDescription: updateAssetDescriptionWrapper,
  addAssetToCell: wrappedAddAssetToCell,
  removeAssetFromCell: wrappedRemoveAssetFromCell,
  saveShotVideo: wrappedSaveShotVideo as unknown as typeof historyManager.saveShotVideo,
  updateShotDuration: wrappedUpdateShotDuration,
  reorderShot: wrappedReorderShot,
  updateAnalysisForProject: wrappedUpdateAnalysisForProject,
  isLive: collab.isLive,
  collaborators: collab.collaborators,
  toggleLive,
  isReadOnly,
  updateAssetTags,
  updateAssetMetadata,
  bulkUpdateAssets,
  updateCellDirective,
  savePromptVersion,
  deletePromptVersion,
  updateShotNote,
  bindAssetToEntity
};
```

- [ ] **Step 4: Run the targeted test and confirm pass**

Run:

```bash
npm run test -- contexts/__tests__/ProjectContext.test.tsx
```

Expected: both read-only protection tests pass.

- [ ] **Step 5: Commit**

```bash
git add contexts/ProjectContext.tsx contexts/__tests__/ProjectContext.test.tsx
git commit -m "fix(project): guard direct project modification"
```

---

### Task 2: Add ScriptEditor Read-only Gating

**Files:**
- Modify: `hooks/controllers/useScriptEditorController.ts`
- Modify: `components/Modules/ScriptEditor.tsx`
- Modify: `components/Modules/ScriptEditor/ScriptInspector.tsx`
- Test: `hooks/controllers/__tests__/useScriptEditorController.test.tsx`
- Test: `components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx`

- [ ] **Step 1: Write failing controller tests**

In `hooks/controllers/__tests__/useScriptEditorController.test.tsx`, add `isReadOnly: false` to the default `mocks.globalContext`.

```ts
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
```

Add tests:

```ts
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
```

- [ ] **Step 2: Write failing component tests**

In `components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx`, add a read-only render:

```tsx
it('disables AI actions when the script editor is read-only', () => {
  render(
    <ScriptInspector
      stats={{ sceneCount: 1, totalDialogues: 0, sortedChars: [], props: [] }}
      inspectorTab="BREAKDOWN"
      setInspectorTab={vi.fn()}
      isProcessing={false}
      scriptHasContent
      readOnly
      handleMagicFormat={vi.fn()}
      canProceedToStoryboard
      handleProceedToStoryboarding={vi.fn()}
    />
  );

  expect(screen.getByRole('button', { name: /Run Format/i })).toBeDisabled();
  expect(screen.getByRole('button', { name: /Proceed to Storyboarding/i })).toBeDisabled();
});
```

- [ ] **Step 3: Run targeted tests and confirm failure**

Run:

```bash
npm run test -- hooks/controllers/__tests__/useScriptEditorController.test.tsx components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx
```

Expected: tests fail because no read-only prop or controller guard exists yet.

- [ ] **Step 4: Implement controller guard**

In `hooks/controllers/useScriptEditorController.ts`, destructure `isReadOnly` from global context:

```ts
const {
  script, setScript, currentProject, modifyProject, saveProject, updateAnalysisForProject,
  style, aspectRatio, imageSize, lang, setActiveModule, isReadOnly
} = useGlobalContext();
```

Add early returns:

```ts
const handleMagicFormat = async () => {
  if (!script.trim() || !user) return;
  if (isReadOnly) {
    addToast('Project is read-only', 'error');
    return;
  }

  if (!hasGeminiRuntimeKey()) {
    addToast('Gemini API Key Missing', 'error');
    return;
  }

  // existing body
};
```

```ts
const handleProceedToStoryboarding = async () => {
  if (!structuredScript || !user) return;
  if (isReadOnly) {
    addToast('Project is read-only', 'error');
    return;
  }

  // existing body
};
```

Return `isReadOnly` from the hook:

```ts
return {
  script,
  setScript,
  isProcessing,
  structuredScript,
  setStructuredScript,
  viewMode,
  setViewMode,
  inspectorTab,
  setInspectorTab,
  jsonError,
  setJsonError,
  stats,
  isReadOnly,
  handleMagicFormat,
  handleExportJson: () => {
    // existing body
  },
  handleProceedToStoryboarding
};
```

- [ ] **Step 5: Implement component disabled state**

In `components/Modules/ScriptEditor/ScriptInspector.tsx`, add `readOnly` to props:

```ts
readOnly?: boolean;
```

Destructure with a default:

```ts
readOnly = false,
```

Disable Magic Format:

```tsx
disabled={readOnly || isProcessing || !scriptHasContent}
```

Disable Proceed:

```tsx
disabled={readOnly || isProcessing || !handleProceedToStoryboarding}
```

In `components/Modules/ScriptEditor.tsx`, pass the controller state:

```tsx
readOnly={editorCtrl.isReadOnly}
```

- [ ] **Step 6: Run targeted tests and confirm pass**

Run:

```bash
npm run test -- hooks/controllers/__tests__/useScriptEditorController.test.tsx components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx
```

Expected: controller and component read-only tests pass.

- [ ] **Step 7: Commit**

```bash
git add hooks/controllers/useScriptEditorController.ts components/Modules/ScriptEditor.tsx components/Modules/ScriptEditor/ScriptInspector.tsx hooks/controllers/__tests__/useScriptEditorController.test.tsx components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx
git commit -m "fix(script-editor): block read-only AI actions"
```

---

### Task 3: Fix L0 Hydration Side Effect And Stale State

**Files:**
- Modify: `hooks/controllers/useScriptEditorController.ts`
- Test: `hooks/controllers/__tests__/useScriptEditorController.test.tsx`

- [ ] **Step 1: Write a failing stale-state test**

In `hooks/controllers/__tests__/useScriptEditorController.test.tsx`, add:

```ts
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
```

- [ ] **Step 2: Run the targeted test and confirm failure**

Run:

```bash
npm run test -- hooks/controllers/__tests__/useScriptEditorController.test.tsx
```

Expected: stale-state test fails because `structuredScript` is not cleared.

- [ ] **Step 3: Replace render-phase `useMemo` with `useEffect`**

In `hooks/controllers/useScriptEditorController.ts`, change the import:

```ts
import { useState, useMemo, useEffect } from 'react';
```

Replace the existing hydration block:

```ts
useMemo(() => {
  if (currentProject?.analysis?.l0_data) {
    setStructuredScript(currentProject.analysis.l0_data as any);
  }
}, [currentProject?.metadata.id]);
```

with:

```ts
useEffect(() => {
  setStructuredScript((currentProject?.analysis?.l0_data as ProductionScript | undefined) ?? null);
}, [currentProject?.metadata.id, currentProject?.analysis?.l0_data]);
```

- [ ] **Step 4: Run targeted test and confirm pass**

Run:

```bash
npm run test -- hooks/controllers/__tests__/useScriptEditorController.test.tsx
```

Expected: all ScriptEditor controller tests pass.

- [ ] **Step 5: Commit**

```bash
git add hooks/controllers/useScriptEditorController.ts hooks/controllers/__tests__/useScriptEditorController.test.tsx
git commit -m "fix(script-editor): clear stale L0 state"
```

---

### Task 4: Restore Browser Verification Entry

**Files:**
- No source files expected

- [ ] **Step 1: Start the dev server**

Run:

```bash
npm run dev -- --host 127.0.0.1 --port 3000
```

Expected: Vite reports a local URL at `http://127.0.0.1:3000/`. Keep the process running for browser checks.

- [ ] **Step 2: Confirm localhost responds**

Run:

```bash
curl -s -I http://127.0.0.1:3000/ | sed -n '1,8p'
```

Expected first line:

```text
HTTP/1.1 200 OK
```

- [ ] **Step 3: Browser smoke check**

Open or refresh the in-app browser at:

```text
http://localhost:3000/
```

Expected: the Grid-Cine Director app shell loads instead of a 503 page.

---

### Task 5: Full Verification And Review

**Files:**
- No source files expected unless verification reveals a regression

- [ ] **Step 1: Run typecheck**

```bash
npm run typecheck
```

Expected: exits 0.

- [ ] **Step 2: Run tests**

```bash
npm run test
```

Expected: exits 0 and includes the new read-only / stale-state tests.

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Expected: exits 0. Existing `/index.css` and large chunk warnings may remain unchanged.

- [ ] **Step 4: Review the P0.2 diff**

```bash
git log --oneline --decorate --max-count=8
git diff HEAD~3..HEAD -- contexts/ProjectContext.tsx hooks/controllers/useScriptEditorController.ts components/Modules/ScriptEditor.tsx components/Modules/ScriptEditor/ScriptInspector.tsx contexts/__tests__/ProjectContext.test.tsx hooks/controllers/__tests__/useScriptEditorController.test.tsx components/Modules/ScriptEditor/__tests__/ScriptInspector.test.tsx
```

Expected: only the planned guardrail and tests changed.

- [ ] **Step 5: Request code review**

Use `superpowers:requesting-code-review` with:

```text
DESCRIPTION: P0.2 guardrails for read-only project writes, ScriptEditor AI actions, L0 hydration cleanup, and browser verification readiness.
PLAN_OR_REQUIREMENTS: docs/superpowers/plans/2026-05-28-p0-2-guardrails.md
BASE_SHA: a8166ef
HEAD_SHA: current HEAD after Task 3 commits
```

Expected: no Critical or Important findings remain before proceeding to P0.3 or P1 planning.

